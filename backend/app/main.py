from datetime import datetime, date
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .db import init_db, get_conn, ensure_today_row, DB_PATH
from .tracker import start_tracker, stop_tracker, get_tracker_state
from .routes import router as api_router
from .dashboard import router as dashboard_router
from .chat import router as chat_router
from .scheduler import start_scheduler, stop_scheduler


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    ensure_today_row()
    start_tracker()
    start_scheduler()
    print(f"[NEXORA] DB ready at {DB_PATH}")
    print("[NEXORA] Tracker started")
    print("[NEXORA] Scheduler started")
    yield
    stop_scheduler()
    stop_tracker()
    print("[NEXORA] Tracker stopped")


app = FastAPI(title="NEXORA Backend", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)
app.include_router(dashboard_router)
app.include_router(chat_router)


@app.get("/api/health")
def health():
    return {
        "ok": True,
        "app": "NEXORA",
        "version": "1.0.0",
        "time": datetime.now().isoformat(),
    }


@app.get("/api/db/status")
def db_status():
    conn = get_conn()
    try:
        tables = [
            r["name"]
            for r in conn.execute(
                "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"
            ).fetchall()
        ]
        counts = {}
        for t in tables:
            counts[t] = conn.execute(f"SELECT COUNT(*) AS n FROM {t}").fetchone()["n"]
        return {
            "ok": True,
            "db_path": DB_PATH,
            "tables": tables,
            "row_counts": counts,
        }
    finally:
        conn.close()


@app.get("/api/tracker/status")
def tracker_status():
    return {"ok": True, **get_tracker_state()}


@app.get("/api/activity/today")
def activity_today():
    conn = get_conn()
    try:
        today = date.today().isoformat()
        rows = conn.execute(
            "SELECT app_category, SUM(active_seconds) AS active, SUM(idle_seconds) AS idle "
            "FROM activity_logs WHERE ts LIKE ? GROUP BY app_category",
            (f"{today}%",),
        ).fetchall()
        result = [dict(r) for r in rows]
        total_active = sum(r["active"] or 0 for r in result)
        total_idle = sum(r["idle"] or 0 for r in result)
        return {
            "ok": True,
            "day": today,
            "by_category": result,
            "total_active_sec": total_active,
            "total_idle_sec": total_idle,
        }
    finally:
        conn.close()
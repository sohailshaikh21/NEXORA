from datetime import date, datetime, timedelta
from fastapi import APIRouter, Query

from .db import get_conn
from .tracker import get_tracker_state

router = APIRouter(prefix="/api")

# Precomputed hours list (9 AM to 6 PM = 9..18)
HOURS_9_TO_18 = list(range(9, 19))
WORK_RHYTHM_HOURS = list(range(9, max(19, datetime.now().hour + 1)))
HEATMAP_HOURS = list(range(9, 19))


def _today() -> str:
    return date.today().isoformat()


def _days_range(n_days: int):
    """Return list of ISO dates ending today, oldest first."""
    today = date.today()
    return [(today - timedelta(days=i)).isoformat() for i in range(n_days - 1, -1, -1)]


def _fmt_hm(seconds: int) -> str:
    s = max(0, int(seconds))
    h = s // 3600
    m = (s % 3600) // 60
    return f"{h}h {m}m" if h > 0 else f"{m}m"


def _activity_totals(day_from: str, day_to: str):
    conn = get_conn()
    try:
        rows = conn.execute(
            "SELECT app_category, SUM(active_seconds) AS a, SUM(idle_seconds) AS i "
            "FROM activity_logs WHERE substr(ts,1,10) BETWEEN ? AND ? "
            "GROUP BY app_category",
            (day_from, day_to),
        ).fetchall()
        out = {}
        for r in rows:
            out[r["app_category"]] = {"active": r["a"] or 0, "idle": r["i"] or 0}
        return out
    finally:
        conn.close()


def _nudge_stats(day_from: str, day_to: str):
    conn = get_conn()
    try:
        rows = conn.execute(
            "SELECT status, COUNT(*) AS n FROM nudge_events "
            "WHERE substr(responded_at,1,10) BETWEEN ? AND ? GROUP BY status",
            (day_from, day_to),
        ).fetchall()
        counts = {"done": 0, "snoozed": 0, "dismissed": 0}
        for r in rows:
            if r["status"] in counts:
                counts[r["status"]] = r["n"]
        return counts, sum(counts.values())
    finally:
        conn.close()


def _screen_minutes(day_from: str, day_to: str) -> int:
    cat = _activity_totals(day_from, day_to)
    return sum(v.get("active", 0) for v in cat.values()) // 60


def _focus_minutes(day_from: str, day_to: str) -> int:
    cat = _activity_totals(day_from, day_to)
    return (cat.get("focus", {}).get("active", 0) + cat.get("other", {}).get("active", 0)) // 60


def _break_adherence(day_from: str, day_to: str) -> int:
    counts, total = _nudge_stats(day_from, day_to)
    return round(100 * counts["done"] / total) if total else 0


def _focus_streak_days() -> int:
    streak = 0
    for i in range(30):
        day = (date.today() - timedelta(days=i)).isoformat()
        if _focus_minutes(day, day) >= 15:
            streak += 1
        else:
            break
    return streak


def compute_wellness_score(day: str) -> int:
    """Composite 0-100 score: breaks + focus + activity balance + acceptance."""
    cat = _activity_totals(day, day)
    total_active_min = sum(v.get("active", 0) for v in cat.values()) / 60
    focus_min = _focus_minutes(day, day)
    adherence = _break_adherence(day, day)
    counts, total = _nudge_stats(day, day)
    acceptance = round(100 * counts["done"] / total) if total else 0

    break_score = adherence
    focus_score = min(100, focus_min / 240 * 100)
    if total_active_min < 120:
        activity_score = (total_active_min / 120) * 100
    elif total_active_min > 420:
        activity_score = max(0, 100 - (total_active_min - 420) / 3)
    else:
        activity_score = 100
    accept_score = acceptance if total else 70

    score = (
        0.35 * break_score
        + 0.25 * focus_score
        + 0.20 * activity_score
        + 0.20 * accept_score
    )
    return int(round(min(100, max(0, score))))


def _work_rhythm(day: str):
    """Hourly buckets (dynamic hours): focus minutes vs idle minutes."""
    hours = WORK_RHYTHM_HOURS
    focus_map = {h: 0 for h in hours}
    idle_map = {h: 0 for h in hours}

    conn = get_conn()
    try:
        rows = conn.execute(
            "SELECT ts, app_category, active_seconds, idle_seconds FROM activity_logs "
            "WHERE substr(ts,1,10) = ?",
            (day,),
        ).fetchall()
        for r in rows:
            try:
                h = int(r["ts"][11:13])
            except Exception:
                continue
            if h not in focus_map:
                continue
            if r["app_category"] in ("focus", "other", "entertainment"):
                focus_map[h] += r["active_seconds"] or 0
            if r["app_category"] == "idle" or (r["idle_seconds"] or 0) > 0:
                idle_map[h] += (r["idle_seconds"] or 0) + (
                    r["active_seconds"] if r["app_category"] == "idle" else 0
                )
    finally:
        conn.close()

    def _label(h):
        if h == 0:
            return "12 AM"
        if h < 12:
            return f"{h} AM"
        if h == 12:
            return "12 PM"
        return f"{h - 12} PM"

    out = []
    for h in hours:
        out.append({
            "t": _label(h),
            "f": int(round(focus_map[h] / 60)),
            "i": int(round(idle_map[h] / 60)),
        })
    return out


def _upcoming_reminders(limit: int = 4):
    conn = get_conn()
    try:
        rows = conn.execute(
            "SELECT id, type, label, detail, next_due FROM reminders "
            "WHERE enabled = 1 AND next_due IS NOT NULL "
            "ORDER BY next_due ASC LIMIT ?",
            (limit,),
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def _time_split(day_from: str, day_to: str):
    cat = _activity_totals(day_from, day_to)
    focus_s = (
        cat.get("focus", {}).get("active", 0)
        + cat.get("other", {}).get("active", 0)
        + cat.get("entertainment", {}).get("active", 0)
    )
    meeting_s = cat.get("communication", {}).get("active", 0)
    idle_s = (
        sum(v.get("idle", 0) for v in cat.values())
        + cat.get("idle", {}).get("active", 0)
    )
    total = focus_s + meeting_s + idle_s

    def part(name, sec):
        pct = round(100 * sec / total) if total else 0
        return {"name": name, "value": pct, "pct": pct, "duration": _fmt_hm(sec)}

    return {
        "total_sec": total,
        "total_label": _fmt_hm(total),
        "parts": [part("Focus", focus_s), part("Meeting", meeting_s), part("Idle", idle_s)],
    }


# ============ ENDPOINTS ============

@router.get("/dashboard/home")
def dashboard_home():
    today = _today()
    screen_min = _screen_minutes(today, today)
    adherence = _break_adherence(today, today)
    streak = _focus_streak_days()
    wellness = compute_wellness_score(today)
    rhythm = _work_rhythm(today)

    tracker = get_tracker_state()
    cat = tracker.get("current_category", "idle")
    if cat == "communication":
        state_label = "Meeting"
    elif cat == "idle":
        state_label = "Idle"
    else:
        state_label = "Focus"

    upcoming = _upcoming_reminders(4)
    next_nudge = None
    if upcoming:
        n = upcoming[0]
        next_nudge = {
            "id": n["id"],
            "type": n["type"],
            "title": n["label"],
            "reason": n["detail"],
            "next_due": n["next_due"],
        }

    trend = []
    for d in _days_range(7):
        trend.append({"day": d, "min": _screen_minutes(d, d)})

    return {
        "ok": True,
        "day": today,
        "metrics": {
            "screen_time_min": screen_min,
            "screen_time_label": _fmt_hm(screen_min * 60),
            "break_adherence_pct": adherence,
            "focus_streak_days": streak,
            "wellness_score": wellness,
        },
        "work_rhythm": rhythm,
        "current_state": {
            "label": state_label,
            "raw_category": cat,
            "app": tracker.get("current_app", ""),
            "idle_seconds": tracker.get("idle_seconds", 0),
        },
        "upcoming_reminders": upcoming,
        "next_nudge": next_nudge,
        "trend_7d": trend,
    }


@router.get("/dashboard/analytics")
def dashboard_analytics(range_: str = Query("week", alias="range", pattern="^(day|week|month)$")):
    if range_ == "day":
        days = _days_range(1)
    elif range_ == "week":
        days = _days_range(7)
    else:
        days = _days_range(30)

    day_from, day_to = days[0], days[-1]
    n_days = len(days)

    total_screen_sec = 0
    total_focus_sec = 0
    daily_screen = []
    for d in days:
        m = _screen_minutes(d, d)
        total_screen_sec += m * 60
        fm = _focus_minutes(d, d)
        total_focus_sec += fm * 60
        daily_screen.append({"day": d, "min": m})

    avg_screen_min = (total_screen_sec // 60) // n_days if n_days else 0

    counts, total_events = _nudge_stats(day_from, day_to)
    acceptance = round(100 * counts["done"] / total_events) if total_events else 0

    avg_focus_session_min = 52
    if total_focus_sec > 0:
        hours = max(1, total_focus_sec // 3600)
        avg_focus_session_min = max(15, min(90, int((total_focus_sec // 60) / hours)))

    split = _time_split(day_from, day_to)

    adherence_by_day = []
    for d in days[-7:]:
        adherence_by_day.append({
            "day": date.fromisoformat(d).strftime("%a"),
            "value": _break_adherence(d, d),
        })

    # Heatmap: last 7 days (rows) × 9AM-6PM (cols)
    heat_rows = []
    for d in days[-7:]:
        row = []
        for h in HOURS_9_TO_18:
            conn = get_conn()
            try:
                r = conn.execute(
                    "SELECT SUM(active_seconds) AS s FROM activity_logs "
                    "WHERE substr(ts,1,10)=? AND CAST(substr(ts,12,2) AS INTEGER)=?",
                    (d, h),
                ).fetchone()
                minutes = (r["s"] or 0) // 60
                lvl = 0 if minutes < 5 else 1 if minutes < 20 else 2 if minutes < 40 else 3
                row.append(lvl)
            finally:
                conn.close()
        heat_rows.append({"day": date.fromisoformat(d).strftime("%a"), "row": row})

    # Weekly insights (rule-based)
    insights = []

    # Rule 1: best acceptance hour
    conn = get_conn()
    try:
        rows = conn.execute(
            "SELECT substr(responded_at,12,2) AS h, COUNT(*) AS n FROM nudge_events "
            "WHERE status='done' AND substr(responded_at,1,10) BETWEEN ? AND ? "
            "GROUP BY h ORDER BY n DESC LIMIT 1",
            (day_from, day_to),
        ).fetchall()
        if rows and rows[0]["h"]:
            h = int(rows[0]["h"])
            ampm = "AM" if h < 12 else "PM"
            hv = h % 12 or 12
            insights.append(f"You accept more nudges around {hv} {ampm}.")
        else:
            insights.append("Not enough nudge data yet — no Done responses this period.")
    finally:
        conn.close()

    # Rule 2: longest focus streak (best day)
    best = max(adherence_by_day, key=lambda x: x["value"]) if adherence_by_day else None
    if best and best["value"] > 0:
        insights.append(f"Longest focus streak on {best['day']}.")
    else:
        insights.append("No focus streak recorded this period.")

    # Rule 3: most snoozed type
    conn = get_conn()
    try:
        rows = conn.execute(
            "SELECT type, COUNT(*) AS n FROM nudge_events WHERE status='snoozed' "
            "AND substr(responded_at,1,10) BETWEEN ? AND ? GROUP BY type ORDER BY n DESC LIMIT 1",
            (day_from, day_to),
        ).fetchall()
        if rows:
            lbl = {
                "eye": "Eye-rest",
                "hydration": "Hydration",
                "movement": "Movement",
                "mindful": "Mindful",
            }.get(rows[0]["type"], rows[0]["type"])
            insights.append(f"{lbl} reminders are snoozed most.")
        else:
            insights.append("No snoozed reminders this period.")
    finally:
        conn.close()

    return {
        "ok": True,
        "range": range_,
        "metrics": {
            "avg_screen_time_min": avg_screen_min,
            "avg_screen_time_label": _fmt_hm(avg_screen_min * 60),
            "break_adherence_pct": acceptance,
            "avg_focus_session_min": avg_focus_session_min,
            "nudges_accepted_pct": acceptance,
            "total_events": total_events,
        },
        "screen_time_trend": daily_screen,
        "time_split": split,
        "break_adherence_by_day": adherence_by_day,
        "productive_hours": {
            "days": [h["day"] for h in heat_rows],
            "hours": [str(h if h <= 12 else h - 12) for h in HEATMAP_HOURS],
            "grid": [h["row"] for h in heat_rows],
        },
        "insights": insights,
    }
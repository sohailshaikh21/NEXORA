from datetime import date, timedelta
from fastapi import APIRouter
from .db import get_conn

router = APIRouter(prefix="/api")

# Level tiers: (level, min_pts, next_tier_pts, label)
LEVELS = [
    (1, 0,    200,  "Wellness Beginner"),
    (2, 200,  500,  "Wellness Learner"),
    (3, 500,  850,  "Wellness Explorer"),
    (4, 850,  1200, "Mindful Pro"),
    (5, 1200, 2000, "Focus Master"),
    (6, 2000, None, "Zen Guide"),
]


@router.get("/profile")
def profile():
    conn = get_conn()
    try:
        today = date.today()

        # --- Nudge events ---
        rows = conn.execute(
            "SELECT status, COUNT(*) AS n FROM nudge_events WHERE status != 'pending' GROUP BY status"
        ).fetchall()
        counts = {r["status"]: r["n"] for r in rows}
        done = counts.get("done", 0)
        snoozed = counts.get("snoozed", 0)

        # --- Points: done +10, snoozed +2, focus min +1 ---
        nudge_points = done * 10 + snoozed * 2
        focus_row = conn.execute(
            "SELECT SUM(active_seconds) AS s FROM activity_logs "
            "WHERE app_category IN ('focus', 'other')"
        ).fetchone()
        focus_minutes = (focus_row["s"] or 0) // 60
        total_points = nudge_points + focus_minutes

        # --- Streak: consecutive days with >= 15 focus min ---
        streak = 0
        for i in range(60):
            d = (today - timedelta(days=i)).isoformat()
            r = conn.execute(
                "SELECT SUM(active_seconds) AS s FROM activity_logs "
                "WHERE substr(ts, 1, 10) = ? AND app_category IN ('focus', 'other')",
                (d,),
            ).fetchone()
            if (r["s"] or 0) >= 15 * 60:
                streak += 1
            else:
                break

        # --- Badges ---
        earned = []

        if done >= 1:
            earned.append({"id": "first_break", "label": "First Break", "type": "gold"})

        if streak >= 6:
            earned.append({"id": "streak_6", "label": "6-Day Streak", "type": "violet"})

        eye_done = conn.execute(
            "SELECT COUNT(*) AS n FROM nudge_events WHERE type = 'eye' AND status = 'done'"
        ).fetchone()["n"]
        if eye_done >= 5:
            earned.append({"id": "eye_pro", "label": "Eye Care Pro", "type": "blue"})

        if streak >= 10:
            earned.append({"id": "streak_10", "label": "10-Day Streak", "type": "gold"})

        mindful_done = conn.execute(
            "SELECT COUNT(*) AS n FROM nudge_events WHERE type = 'mindful' AND status = 'done'"
        ).fetchone()["n"]
        if mindful_done >= 10:
            earned.append({"id": "mindful_master", "label": "Mindful Master", "type": "violet"})

        early_done = conn.execute(
            "SELECT COUNT(*) AS n FROM nudge_events "
            "WHERE status = 'done' AND CAST(substr(responded_at, 12, 2) AS INTEGER) < 10"
        ).fetchone()["n"]
        if early_done >= 5:
            earned.append({"id": "early_bird", "label": "Early Bird", "type": "blue"})

        # --- Level ---
        level = 1
        level_label = "Wellness Beginner"
        xp_start = 0
        xp_next = 200
        for lvl, start, nxt, lbl in LEVELS:
            if nxt is None or total_points < nxt:
                level = lvl
                level_label = lbl
                xp_start = start
                xp_next = nxt if nxt is not None else start + 500
                break

        xp_progress = total_points - xp_start
        xp_needed = xp_next - xp_start

        return {
            "ok": True,
            "day": today.isoformat(),
            "points": total_points,
            "streak_days": streak,
            "level": level,
            "level_label": level_label,
            "xp_progress": xp_progress,
            "xp_needed": xp_needed,
            "xp_next_level": xp_next,
            "badges_count": len(earned),
            "badges": earned,
            "nudge_breakdown": counts,
            "focus_minutes": focus_minutes,
        }
    finally:
        conn.close()
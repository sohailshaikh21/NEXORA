import threading
from datetime import datetime, time as dt_time
from .db import get_conn, get_setting
from .tracker import get_tracker_state

_stop = threading.Event()
_thread = None


def _in_quiet_hours() -> bool:
    qs = get_setting("quiet_start", "")
    qe = get_setting("quiet_end", "")
    if not qs or not qe:
        return False
    try:
        sh, sm = [int(x) for x in qs.split(":")[:2]]
        eh, em = [int(x) for x in qe.split(":")[:2]]
    except Exception:
        return False
    now = datetime.now().time()
    s = dt_time(sh, sm)
    e = dt_time(eh, em)
    if s <= e:
        return s <= now < e
    return now >= s or now < e


def _pause_toggle_enabled() -> bool:
    """Dono settings keys ko respect karo (purani + nayi calendar wali)."""
    v1 = get_setting("pause_in_meetings", "1")
    if str(v1).strip().lower() in ("0", "false", "no", "off"):
        return False
    v2 = get_setting("pause_during_meetings", "")
    if str(v2).strip() != "" and str(v2).strip().lower() in ("0", "false", "no", "off"):
        return False
    return True


def _is_meeting_paused() -> bool:
    if not _pause_toggle_enabled():
        return False

    # 1. Local tracker: communication app (Zoom/Meet/Teams) active ho
    try:
        st = get_tracker_state()
        if st.get("current_category") == "communication":
            return True
    except Exception:
        pass

    # 2. Google Calendar: abhi busy/meeting slot active ho
    try:
        from .calendar_sync import is_in_meeting_now
        if is_in_meeting_now():
            return True
    except Exception as e:
        print("[scheduler] calendar pause check skipped:", e)

    return False


def _tick():
    try:
        now_iso = datetime.now().isoformat()
        conn = get_conn()
        try:
            rows = conn.execute(
                "SELECT id, type, next_due FROM reminders "
                "WHERE enabled = 1 AND next_due IS NOT NULL AND next_due <= ?",
                (now_iso,),
            ).fetchall()
            if not rows:
                return
            if _in_quiet_hours() or _is_meeting_paused():
                return
            for r in rows:
                exists = conn.execute(
                    "SELECT 1 FROM nudge_events WHERE reminder_id = ? AND status = 'pending' LIMIT 1",
                    (r["id"],),
                ).fetchone()
                if not exists:
                    conn.execute(
                        "INSERT INTO nudge_events (reminder_id, type, scheduled_at, status) "
                        "VALUES (?, ?, ?, 'pending')",
                        (r["id"], r["type"], r["next_due"]),
                    )
            conn.commit()
        finally:
            conn.close()
    except Exception as e:
        print("[scheduler] error:", e)


def _loop():
    while not _stop.is_set():
        _tick()
        _stop.wait(30)


def start_scheduler():
    global _thread
    if _thread and _thread.is_alive():
        return
    _stop.clear()
    _thread = threading.Thread(target=_loop, daemon=True)
    _thread.start()


def stop_scheduler():
    _stop.set()
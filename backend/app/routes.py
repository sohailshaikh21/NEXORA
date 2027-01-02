from datetime import datetime, date, timedelta, time as dt_time
from typing import Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from .db import get_conn, get_setting, set_setting
from .tracker import get_tracker_state

router = APIRouter(prefix="/api")

BOOL_KEYS = {
    "consent_track_apps", "consent_calendar", "consent_blink",
    "smart_timing", "pause_in_meetings", "dark_mode",
    "use_insights_in_chat", "save_chat_history", "blink_detection",
    "onboarding_done", "pin_enabled", "calendar_connected",
}

RULE_INTERVAL_MIN = {
    "every_60_min": 60,
    "every_90_min": 90,
    "every_120_min": 120,
}


def _to_bool(v: str) -> bool:
    return str(v).lower() in ("1", "true", "yes", "on")


def _to_str(v) -> str:
    if isinstance(v, bool):
        return "1" if v else "0"
    return str(v)


def compute_next_due(repeat_rule: str, start_time: str, from_dt: Optional[datetime] = None) -> str:
    now = from_dt or datetime.now()
    try:
        hh, mm = [int(x) for x in start_time.split(":")[:2]]
    except Exception:
        hh, mm = 9, 0
    base = now.replace(hour=hh, minute=mm, second=0, microsecond=0)
    if repeat_rule == "daily":
        if base <= now:
            base += timedelta(days=1)
        return base.isoformat()
    interval = RULE_INTERVAL_MIN.get(repeat_rule, 60)
    while base <= now:
        base += timedelta(minutes=interval)
    return base.isoformat()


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


def _is_meeting_paused() -> bool:
    if get_setting("pause_in_meetings", "1") == "0":
        return False
    st = get_tracker_state()
    return st.get("current_category") == "communication"


# ---------------- SETTINGS ----------------
@router.get("/settings")
def list_settings():
    conn = get_conn()
    try:
        rows = conn.execute("SELECT key, value FROM settings").fetchall()
        data = {}
        for r in rows:
            k, v = r["key"], r["value"]
            data[k] = _to_bool(v) if k in BOOL_KEYS else v
        return {"ok": True, "settings": data}
    finally:
        conn.close()


@router.put("/settings")
def update_settings(payload: dict):
    if not isinstance(payload, dict):
        raise HTTPException(400, "Body must be a JSON object")
    conn = get_conn()
    try:
        for k, v in payload.items():
            conn.execute(
                "INSERT INTO settings (key, value) VALUES (?, ?) "
                "ON CONFLICT(key) DO UPDATE SET value = excluded.value",
                (k, _to_str(v)),
            )
        conn.commit()
        return {"ok": True, "updated": list(payload.keys())}
    finally:
        conn.close()


# ---------------- REMINDERS ----------------
class ReminderCreate(BaseModel):
    type: str
    label: str
    detail: str = ""
    repeat_rule: str = "daily"
    start_time: str = "09:00"
    enabled: bool = True


class ReminderPatch(BaseModel):
    label: Optional[str] = None
    detail: Optional[str] = None
    repeat_rule: Optional[str] = None
    start_time: Optional[str] = None
    enabled: Optional[bool] = None


@router.get("/reminders")
def list_reminders():
    conn = get_conn()
    try:
        rows = conn.execute(
            "SELECT id, type, label, detail, repeat_rule, start_time, enabled, next_due "
            "FROM reminders ORDER BY id ASC"
        ).fetchall()
        items = []
        now = datetime.now()
        changed = False
        for r in rows:
            d = dict(r)
            d["enabled"] = bool(d.get("enabled", 1))
            if not d.get("next_due") and d["enabled"]:
                d["next_due"] = compute_next_due(d["repeat_rule"], d["start_time"], now)
                conn.execute("UPDATE reminders SET next_due = ? WHERE id = ?", (d["next_due"], d["id"]))
                changed = True
            items.append(d)
        if changed:
            conn.commit()
        return {"ok": True, "reminders": items}
    finally:
        conn.close()


@router.post("/reminders")
def create_reminder(body: ReminderCreate):
    next_due = compute_next_due(body.repeat_rule, body.start_time)
    conn = get_conn()
    try:
        cur = conn.execute(
            "INSERT INTO reminders (type, label, detail, repeat_rule, start_time, enabled, next_due) "
            "VALUES (?, ?, ?, ?, ?, ?, ?)",
            (body.type, body.label, body.detail, body.repeat_rule, body.start_time, 1 if body.enabled else 0, next_due),
        )
        conn.commit()
        rid = cur.lastrowid
        row = conn.execute("SELECT * FROM reminders WHERE id = ?", (rid,)).fetchone()
        d = dict(row)
        d["enabled"] = bool(d.get("enabled", 1))
        return {"ok": True, "reminder": d}
    finally:
        conn.close()


@router.patch("/reminders/{rid}")
def update_reminder(rid: int, body: ReminderPatch):
    conn = get_conn()
    try:
        row = conn.execute("SELECT * FROM reminders WHERE id = ?", (rid,)).fetchone()
        if not row:
            raise HTTPException(404, "Reminder not found")
        d = dict(row)
        if body.label is not None: d["label"] = body.label
        if body.detail is not None: d["detail"] = body.detail
        if body.repeat_rule is not None: d["repeat_rule"] = body.repeat_rule
        if body.start_time is not None: d["start_time"] = body.start_time
        if body.enabled is not None: d["enabled"] = 1 if body.enabled else 0

        if body.repeat_rule is not None or body.start_time is not None or body.enabled:
            d["next_due"] = compute_next_due(d.get("repeat_rule"), d.get("start_time")) if d.get("enabled", 1) else None

        conn.execute(
            "UPDATE reminders SET label=?, detail=?, repeat_rule=?, start_time=?, enabled=?, next_due=? WHERE id=?",
            (d.get("label"), d.get("detail"), d.get("repeat_rule"), d.get("start_time"), d.get("enabled", 1), d.get("next_due"), rid),
        )
        conn.commit()
        d["enabled"] = bool(d.get("enabled", 1))
        return {"ok": True, "reminder": d}
    finally:
        conn.close()


@router.delete("/reminders/{rid}")
def delete_reminder(rid: int):
    conn = get_conn()
    try:
        conn.execute("DELETE FROM reminders WHERE id = ?", (rid,))
        conn.commit()
        return {"ok": True}
    finally:
        conn.close()


# ---------------- NUDGES ----------------
class NudgeRespond(BaseModel):
    status: str
    snooze_min: int = 10


@router.post("/nudges/{rid}/respond")
def respond_nudge(rid: int, body: NudgeRespond):
    conn = get_conn()
    try:
        row = conn.execute("SELECT * FROM reminders WHERE id = ?", (rid,)).fetchone()
        if not row:
            raise HTTPException(404, "Reminder not found")
        d = dict(row)
        now = datetime.now()
        snooze = body.snooze_min if body.status == "snoozed" else 0

        pending = conn.execute(
            "SELECT id FROM nudge_events WHERE reminder_id = ? AND status = 'pending' "
            "ORDER BY id DESC LIMIT 1",
            (rid,),
        ).fetchone()
        if pending:
            conn.execute(
                "UPDATE nudge_events SET responded_at = ?, status = ?, snooze_min = ? WHERE id = ?",
                (now.isoformat(), body.status, snooze, pending["id"]),
            )
        else:
            conn.execute(
                "INSERT INTO nudge_events (reminder_id, type, scheduled_at, responded_at, status, snooze_min) "
                "VALUES (?, ?, ?, ?, ?, ?)",
                (rid, d["type"], d.get("next_due") or now.isoformat(), now.isoformat(), body.status, snooze),
            )

        if body.status == "snoozed":
            new_due = (now + timedelta(minutes=body.snooze_min)).isoformat()
        else:
            new_due = compute_next_due(d.get("repeat_rule"), d.get("start_time"), now) if d.get("enabled", 1) else None

        conn.execute("UPDATE reminders SET next_due = ? WHERE id = ?", (new_due, rid))
        conn.commit()
        return {"ok": True, "next_due": new_due}
    finally:
        conn.close()


@router.get("/nudges/recent")
def recent_nudges(limit: int = 10):
    conn = get_conn()
    try:
        rows = conn.execute(
            "SELECT ne.id, ne.reminder_id, ne.type, ne.scheduled_at, ne.responded_at, ne.status, ne.snooze_min, "
            "r.label, r.detail "
            "FROM nudge_events ne LEFT JOIN reminders r ON r.id = ne.reminder_id "
            "WHERE ne.status != 'pending' "
            "ORDER BY ne.id DESC LIMIT ?",
            (limit,),
        ).fetchall()
        return {"ok": True, "events": [dict(r) for r in rows]}
    finally:
        conn.close()


@router.get("/nudges/next")
def next_nudge():
    conn = get_conn()
    try:
        now_iso = datetime.now().isoformat()
        row = conn.execute(
            "SELECT id, type, label, detail, next_due FROM reminders "
            "WHERE enabled = 1 AND next_due IS NOT NULL ORDER BY next_due ASC LIMIT 1"
        ).fetchone()
        if not row:
            return {"ok": True, "nudge": None}
        d = dict(row)
        quiet = _in_quiet_hours()
        meeting = _is_meeting_paused()
        due = bool(d["next_due"] and d["next_due"] <= now_iso)
        if due and (quiet or meeting):
            due = False
        d["due_now"] = due
        d["quiet_hours"] = quiet
        d["meeting_paused"] = meeting
        return {"ok": True, "nudge": d}
    finally:
        conn.close()


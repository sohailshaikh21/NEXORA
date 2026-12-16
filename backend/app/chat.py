import re
from datetime import date, datetime
from typing import Optional
from fastapi import APIRouter
from pydantic import BaseModel

from .db import get_conn
from .tracker import get_tracker_state
from .dashboard import (
    _screen_minutes,
    _fmt_hm,
    _nudge_stats,
    _today,
)

router = APIRouter(prefix="/api")

DISTRESS_RE = re.compile(
    r"(stress|anxious|anxiety|overwhelm|sad|hopeless|panic|depress|cry|drained|burnt out|burnout|worthless|alone|lonely)",
    re.IGNORECASE,
)


class ChatSend(BaseModel):
    message: str
    conversation: str = "default"


def _save_message(conn, conversation: str, role: str, content: str):
    conn.execute(
        "INSERT INTO chat_messages (conversation, role, content, created_at) VALUES (?, ?, ?, ?)",
        (conversation, role, content, datetime.now().isoformat()),
    )


def _assistant_reply(text: str):
    """Rule-based safe reply + action chips (no external LLM needed)."""
    if DISTRESS_RE.search(text):
        return (
            "Thank you for sharing. If this feeling continues, please consider talking to a professional or someone you trust. I am here with a short breathing exercise whenever you are ready.",
            ["Breathing exercise", "Find support resources"],
        )
    low = text.lower()
    if "focus" in low or "distract" in low:
        return (
            "Try a 25-minute focus block with notifications muted. I can remind you to take a short break afterward.",
            ["Start 5-min break", "Set a reminder"],
        )
    if "eye" in low:
        return (
            "Try the 20-20-20 rule: every 20 minutes, look 20 feet away for 20 seconds. Shall I add an eye-rest reminder?",
            ["Set a reminder", "Take a break"],
        )
    if any(k in low for k in ("tired", "energy", "low")):
        return (
            "Low energy often improves with a short walk, some water, and a few deep breaths. Want to try a 2-minute breathing exercise?",
            ["Breathing exercise", "Take a break"],
        )
    if "water" in low or "hydrat" in low:
        return (
            "A glass of water sounds like a good next step. I can log hydration or remind you later.",
            ["Set a reminder", "Done"],
        )

    # default insight-based reply
    today = _today()
    screen_min = _screen_minutes(today, today)
    return (
        f"You've logged {_fmt_hm(screen_min * 60)} of screen time today. A short break and a glass of water could help. Want to set a quick reminder?",
        ["Set a reminder", "Take a break"],
    )


@router.get("/chat/history")
def chat_history(conversation: str = "default", limit: int = 100):
    conn = get_conn()
    try:
        rows = conn.execute(
            "SELECT id, role, content, created_at FROM chat_messages "
            "WHERE conversation = ? ORDER BY id ASC LIMIT ?",
            (conversation, limit),
        ).fetchall()
        return {"ok": True, "conversation": conversation, "messages": [dict(r) for r in rows]}
    finally:
        conn.close()


@router.post("/chat/send")
def chat_send(body: ChatSend):
    text = (body.message or "").strip()
    if not text:
        return {"ok": False, "error": "empty message"}

    conn = get_conn()
    try:
        _save_message(conn, body.conversation, "user", text)
        reply, chips = _assistant_reply(text)
        _save_message(conn, body.conversation, "assistant", reply)
        conn.commit()
        return {
            "ok": True,
            "conversation": body.conversation,
            "user_message": text,
            "assistant_message": reply,
            "action_chips": chips,
            "distress": bool(DISTRESS_RE.search(text)),
            "time": datetime.now().isoformat(),
        }
    finally:
        conn.close()


@router.get("/chat/insights")
def chat_insights():
    today = _today()
    screen_min = _screen_minutes(today, today)
    counts, total = _nudge_stats(today, today)
    tracker = get_tracker_state()
    cat = tracker.get("current_category", "idle")
    state_label = "Focus" if cat not in ("idle", "communication") else ("Meeting" if cat == "communication" else "Idle")

    return {
        "ok": True,
        "screen_time_label": _fmt_hm(screen_min * 60),
        "breaks_taken": counts["done"],
        "breaks_total": total,
        "breaks_label": f"{counts['done']} of {max(total, 9)}",
        "current_state": state_label,
    }


@router.delete("/chat/history")
def clear_chat_history(conversation: Optional[str] = None):
    conn = get_conn()
    try:
        if conversation:
            conn.execute("DELETE FROM chat_messages WHERE conversation = ?", (conversation,))
        else:
            conn.execute("DELETE FROM chat_messages")
        conn.commit()
        return {"ok": True}
    finally:
        conn.close()


# ---------------- DATA EXPORT / DELETE (Settings screen) ----------------

@router.get("/data/export")
def export_data():
    conn = get_conn()
    try:
        out = {}
        for table in ("settings", "reminders", "nudge_events", "activity_logs", "wellness_daily", "chat_messages"):
            rows = conn.execute(f"SELECT * FROM {table}").fetchall()
            out[table] = [dict(r) for r in rows]
        return {"ok": True, "exported_at": datetime.now().isoformat(), "data": out}
    finally:
        conn.close()


@router.post("/data/delete")
def delete_data():
    conn = get_conn()
    try:
        for table in ("chat_messages", "nudge_events", "activity_logs", "wellness_daily", "reminders"):
            conn.execute(f"DELETE FROM {table}")
        # keep settings keys but reset user-specific ones
        conn.execute("DELETE FROM settings WHERE key IN ('name','pin_hash')")
        conn.commit()
        return {"ok": True, "deleted_at": datetime.now().isoformat()}
    finally:
        conn.close()
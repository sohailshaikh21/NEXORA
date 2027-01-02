import re
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from .db import get_conn
from .tracker import get_tracker_state
from .dashboard import (
    _screen_minutes,
    _fmt_hm,
    _nudge_stats,
    _today,
)
from . import llm_config, llm_service, secret_store

router = APIRouter(prefix="/api")

DISTRESS_RE = re.compile(
    r"(stress|anxious|anxiety|overwhelm|sad|hopeless|panic|depress|cry|drained|burnt out|burnout|worthless|alone|lonely)",
    re.IGNORECASE,
)


class ChatSend(BaseModel):
    message: str
    conversation: str = "default"


class LLMSettingsBody(BaseModel):
    provider: str = "rules"
    model: Optional[str] = None
    api_key: Optional[str] = None


def _save_message(conn, conversation: str, role: str, content: str):
    conn.execute(
        "INSERT INTO chat_messages (conversation, role, content, created_at) VALUES (?, ?, ?, ?)",
        (conversation, role, content, datetime.now().isoformat()),
    )


def _load_history_for_llm(conn, conversation: str, limit: int = 10):
    rows = conn.execute(
        "SELECT role, content FROM chat_messages "
        "WHERE conversation = ? ORDER BY id DESC LIMIT ?",
        (conversation, limit),
    ).fetchall()

    out = []
    for row in reversed(rows):
        try:
            role = row["role"]
            content = row["content"]
        except (TypeError, IndexError):
            role, content = row[0], row[1]
        if role in ("user", "assistant") and content:
            out.append({"role": role, "content": content})
    return out


def _chips_for_llm(reply: str):
    low = (reply or "").lower()
    chips = []
    if any(w in low for w in ("breath", "breathing")):
        chips.append("Breathing exercise")
    if "break" in low:
        chips.append("Take a break")
    if any(w in low for w in ("reminder", "remind")):
        chips.append("Set a reminder")
    if any(w in low for w in ("water", "hydrat")):
        chips.append("Done")
    if not chips:
        chips = ["Take a break", "Set a reminder"]
    return chips[:2]


def _assistant_reply(text: str):
    """Rule-based safe reply + action chips (local fallback)."""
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

    today = _today()
    screen_min = _screen_minutes(today, today)
    return (
        f"You've logged {_fmt_hm(screen_min * 60)} of screen time today. A short break and a glass of water could help. Want to set a quick reminder?",
        ["Set a reminder", "Take a break"],
    )


async def _generate_reply(text: str, history: list):
    # Crisis check hamesha deterministic, LLM ko nahi jata
    if llm_service.is_crisis(text):
        return (
            llm_service.CRISIS_REPLY,
            ["Find support resources"],
            "safety",
            "safety",
            "crisis_keyword",
        )

    cfg = llm_config.load()
    provider_name = (cfg.get("provider") or "rules").lower()

    if provider_name in ("openai", "gemini"):
        result = await llm_service.respond(text, history)
        source = result.get("source", "fallback")

        if source == "llm":
            reply = result.get("reply") or ""
            return reply, _chips_for_llm(reply), "llm", result.get("provider", provider_name), None

        if source == "safety":
            return (
                result.get("reply", llm_service.CRISIS_REPLY),
                ["Find support resources"],
                "safety",
                "safety",
                result.get("fallback_reason"),
            )

        # missing key / timeout / error -> local rule-based fallback
        reply, chips = _assistant_reply(text)
        return reply, chips, "fallback", "rules", result.get("fallback_reason")

    # provider == rules
    reply, chips = _assistant_reply(text)
    return reply, chips, "fallback", "rules", "provider_rules"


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
async def chat_send(body: ChatSend):
    text = (body.message or "").strip()
    if not text:
        return {"ok": False, "error": "empty message"}

    conn = get_conn()
    try:
        history = _load_history_for_llm(conn, body.conversation, 10)
        _save_message(conn, body.conversation, "user", text)

        reply, chips, source, provider, fallback_reason = await _generate_reply(text, history)

        _save_message(conn, body.conversation, "assistant", reply)
        conn.commit()

        distress = bool(DISTRESS_RE.search(text)) or llm_service.is_crisis(text)

        return {
            "ok": True,
            "conversation": body.conversation,
            "user_message": text,
            "assistant_message": reply,
            "action_chips": chips,
            "distress": distress,
            "time": datetime.now().isoformat(),
            "source": source,
            "provider": provider,
            "fallback_reason": fallback_reason,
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
        "breaks_label": f"{counts['done']} of {max(total, 8)}",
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


# ---------------- LLM SETTINGS ----------------

@router.get("/settings/llm")
def get_llm_settings():
    cfg = llm_config.load()
    provider = (cfg.get("provider") or "rules").lower()

    key = None
    if provider in ("openai", "gemini"):
        key_name = "openai_api_key" if provider == "openai" else "gemini_api_key"
        key = secret_store.get_secret(key_name)

    return {
        "ok": True,
        "provider": provider,
        "model": cfg.get("model", ""),
        "key_configured": bool(key),
        "key_hint": f"â€¢â€¢â€¢â€¢{key[-4:]}" if key else None,
    }


@router.post("/settings/llm")
def set_llm_settings(body: LLMSettingsBody):
    provider = (body.provider or "rules").lower()
    if provider not in ("rules", "openai", "gemini"):
        raise HTTPException(status_code=400, detail="provider rules|openai|gemini hona chahiye")

    llm_config.save(provider, body.model or "")

    if body.api_key and body.api_key.strip() and provider != "rules":
        key_name = "openai_api_key" if provider == "openai" else "gemini_api_key"
        try:
            secret_store.set_secret(key_name, body.api_key)
        except RuntimeError as exc:
            raise HTTPException(status_code=500, detail=str(exc)) from exc

    return get_llm_settings()


@router.post("/settings/llm/test")
async def test_llm_settings():
    return await llm_service.test_connection()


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
        conn.execute("DELETE FROM settings WHERE key IN ('name','pin_hash')")
        conn.commit()
        return {"ok": True, "deleted_at": datetime.now().isoformat()}
    finally:
        conn.close()

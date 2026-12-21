import sqlite3
import os
import sys
from datetime import datetime, date

# ================= DB PATH =================
# Packaged Electron sets NEXORA_DATA_DIR to its per-user data directory so the
# database is never created beneath the read-only installation/resources path.
# Development continues to use backend/data.
env_data_dir = os.environ.get("NEXORA_DATA_DIR")
if env_data_dir:
    BASE_DIR = env_data_dir
elif getattr(sys, "frozen", False):
    BASE_DIR = os.path.join(
        os.environ.get("APPDATA") or os.path.expanduser("~"),
        "NEXORA",
    )
else:
    BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

DATA_DIR = os.path.join(BASE_DIR, "data")
DB_PATH = os.path.join(DATA_DIR, "nexora.db")


def get_conn():
    """Return a new SQLite connection (row_factory = dict-like rows)."""
    os.makedirs(DATA_DIR, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


SCHEMA = """
CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reminders (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    type         TEXT NOT NULL,
    label        TEXT NOT NULL,
    detail       TEXT,
    repeat_rule  TEXT NOT NULL,
    start_time   TEXT NOT NULL,
    enabled      INTEGER NOT NULL DEFAULT 1,
    next_due     TEXT,
    created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS nudge_events (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    reminder_id   INTEGER REFERENCES reminders(id) ON DELETE SET NULL,
    type          TEXT NOT NULL,
    scheduled_at  TEXT NOT NULL,
    responded_at  TEXT,
    status        TEXT NOT NULL,
    snooze_min    INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS activity_logs (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    ts             TEXT NOT NULL,
    app_category   TEXT NOT NULL,
    app_name       TEXT,
    active_seconds INTEGER NOT NULL DEFAULT 0,
    idle_seconds   INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS wellness_daily (
    day                  TEXT PRIMARY KEY,
    screen_time_min      INTEGER NOT NULL DEFAULT 0,
    break_adherence_pct  INTEGER NOT NULL DEFAULT 0,
    focus_sessions       INTEGER NOT NULL DEFAULT 0,
    nudges_accepted_pct  INTEGER NOT NULL DEFAULT 0,
    wellness_score       INTEGER NOT NULL DEFAULT 0,
    streak_days          INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS chat_messages (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation TEXT NOT NULL DEFAULT 'default',
    role         TEXT NOT NULL,
    content      TEXT NOT NULL,
    created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);
"""

DEFAULT_SETTINGS = {
    "name": "there",
    "work_start": "09:00",
    "work_end": "18:00",
    "work_days": "Mon,Tue,Wed,Thu,Fri",
    "nudge_frequency": "medium",
    "calendar_connected": "0",
    "pin_enabled": "0",
    "pin_hash": "",
    "consent_track_apps": "1",
    "consent_calendar": "1",
    "consent_blink": "0",
    "consent_version": "1",
    "smart_timing": "1",
    "pause_in_meetings": "1",
    "quiet_start": "19:00",
    "quiet_end": "09:00",
    "dark_mode": "0",
    "accent_color": "#7c3aed",
    "text_size": "medium",
    "use_insights_in_chat": "1",
    "save_chat_history": "1",
    "blink_detection": "0",
    "onboarding_done": "0",
}

DEFAULT_REMINDERS = [
    ("eye",       "Eye Rest",          "20-20-20 rule · 2 min",  "every_60_min",  "11:30"),
    ("hydration", "Hydration",         "Drink water",            "every_120_min", "13:00"),
    ("movement",  "Movement",          "Take a short walk",      "every_90_min",  "15:00"),
    ("mindful",   "Mindful Check-in",  "How are you feeling?",   "daily",         "17:00"),
]


def init_db():
    """Create tables and seed default settings + reminders if missing."""
    conn = get_conn()
    try:
        conn.executescript(SCHEMA)

        for k, v in DEFAULT_SETTINGS.items():
            conn.execute(
                "INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)",
                (k, v),
            )

        cur = conn.execute("SELECT COUNT(*) AS n FROM reminders")
        if cur.fetchone()["n"] == 0:
            for type_, label, detail, rule, start in DEFAULT_REMINDERS:
                conn.execute(
                    "INSERT INTO reminders (type, label, detail, repeat_rule, start_time) "
                    "VALUES (?, ?, ?, ?, ?)",
                    (type_, label, detail, rule, start),
                )

        conn.commit()
    finally:
        conn.close()


def get_setting(key: str, default: str = "") -> str:
    conn = get_conn()
    try:
        row = conn.execute("SELECT value FROM settings WHERE key = ?", (key,)).fetchone()
        return row["value"] if row else default
    finally:
        conn.close()


def set_setting(key: str, value: str):
    conn = get_conn()
    try:
        conn.execute(
            "INSERT INTO settings (key, value) VALUES (?, ?) "
            "ON CONFLICT(key) DO UPDATE SET value = excluded.value",
            (key, value),
        )
        conn.commit()
    finally:
        conn.close()


def ensure_today_row():
    """Make sure today's wellness row exists (zeros if new)."""
    conn = get_conn()
    try:
        today = date.today().isoformat()
        conn.execute(
            "INSERT OR IGNORE INTO wellness_daily (day) VALUES (?)", (today,)
        )
        conn.commit()
    finally:
        conn.close()

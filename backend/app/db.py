import os
import sys
import sqlite3  # only used for plaintext -> encrypted migration
from datetime import date, datetime

try:
    import apsw
    _APSW_AVAILABLE = True
except Exception:
    apsw = None
    _APSW_AVAILABLE = False

from . import secret_store

# ================= DB PATH =================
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

DB_KEY_NAME = "db_encryption_key"
_DB_KEY_CACHE = None


# ================= APSW -> sqlite3-compatible wrappers =================

def _parse_description(description):
    """APSW description = tuple of column-name strings.
    sqlite3 description = tuple of tuples. Handle both."""
    if not description:
        return ()
    keys = []
    for d in description:
        if isinstance(d, str):
            keys.append(d)
        elif isinstance(d, (tuple, list)) and d:
            keys.append(d[0])
        else:
            keys.append(str(d))
    return tuple(keys)


class Row:
    __slots__ = ("_keys", "_values", "_map", "_lower")

    def __init__(self, description, values):
        self._keys = _parse_description(description)
        self._values = tuple(values)
        self._map = dict(zip(self._keys, self._values))
        self._lower = {str(k).lower(): v for k, v in self._map.items()}

    def __getitem__(self, key):
        if isinstance(key, int):
            return self._values[key]
        if key in self._map:
            return self._map[key]
        if isinstance(key, str):
            return self._lower[key.lower()]
        raise KeyError(key)

    def get(self, key, default=None):
        if key in self._map:
            return self._map[key]
        if isinstance(key, str):
            return self._lower.get(key.lower(), default)
        return default

    def keys(self):
        return self._map.keys()

    def __iter__(self):
        return iter(self._map.items())

    def __contains__(self, key):
        if key in self._map:
            return True
        if isinstance(key, str):
            return key.lower() in self._lower
        return False

    def __repr__(self):
        return f"Row({self._map!r})"


class CursorWrapper:
    def __init__(self, cursor, connection):
        self._cursor = cursor
        self._connection = connection
        try:
            self._description = cursor.description
        except Exception:
            self._description = None

    def execute(self, sql, params=()):
        self._cursor.execute(sql, params)
        self._description = self._cursor.description
        return self

    def executemany(self, sql, seq):
        self._cursor.executemany(sql, seq)
        self._description = self._cursor.description
        return self

    def _desc(self):
        if not self._description:
            try:
                self._description = self._cursor.description
            except Exception:
                pass
        return self._description

    def fetchone(self):
        row = self._cursor.fetchone()
        if row is None:
            return None
        return Row(self._desc(), row)

    def fetchall(self):
        rows = self._cursor.fetchall()
        desc = self._desc()
        return [Row(desc, r) for r in rows]

    def __iter__(self):
        return self

    def __next__(self):
        row = self.fetchone()
        if row is None:
            raise StopIteration
        return row

    @property
    def lastrowid(self):
        try:
            return self._connection.last_insert_rowid()
        except Exception:
            try:
                return self._connection.lastrowid
            except Exception:
                return None

    @property
    def description(self):
        return self._desc()

    def close(self):
        try:
            self._cursor.close()
        except Exception:
            pass

class ConnectionWrapper:
    def __init__(self, conn):
        self._conn = conn

    def execute(self, sql, params=()):
        cur = self._conn.cursor()
        cur.execute(sql, params)
        return CursorWrapper(cur, self._conn)

    def executemany(self, sql, seq):
        cur = self._conn.cursor()
        cur.executemany(sql, seq)
        return CursorWrapper(cur, self._conn)

    def executescript(self, script):
        cur = self._conn.cursor()
        for stmt in script.split(";"):
            s = stmt.strip()
            if s:
                cur.execute(s)

    def cursor(self):
        return CursorWrapper(self._conn.cursor(), self._conn)

    def commit(self):
        try:
            if hasattr(self._conn, "commit"):
                self._conn.commit()
        except Exception:
            pass

    def rollback(self):
        try:
            if hasattr(self._conn, "rollback"):
                self._conn.rollback()
        except Exception:
            pass

    def close(self):
        try:
            self._conn.close()
        except Exception:
            pass

    def __getattr__(self, name):
        return getattr(self._conn, name)


# ================= SCHEMA =================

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
    ("eye",       "Eye Rest",          "20-20-20 rule - 2 min",  "every_60_min",  "11:30"),
    ("hydration", "Hydration",         "Drink water",            "every_120_min", "13:00"),
    ("movement",  "Movement",          "Take a short walk",      "every_90_min",  "15:00"),
    ("mindful",   "Mindful Check-in",  "How are you feeling?",   "daily",         "17:00"),
]


# ================= Encryption key + migration =================

def _is_plaintext_sqlite(path):
    try:
        with open(path, "rb") as f:
            return f.read(16).startswith(b"SQLite format 3\x00")
    except OSError:
        return False


def _migrate_plaintext_to_encrypted(plain_path, key):
    tmp_path = plain_path + ".enc.tmp"
    if os.path.exists(tmp_path):
        try:
            os.remove(tmp_path)
        except OSError:
            pass

    src = sqlite3.connect(plain_path)
    src.row_factory = sqlite3.Row
    dst = None
    try:
        dst = apsw.Connection(tmp_path)
        dcur = dst.cursor()
        dcur.execute("PRAGMA key = '" + key + "'")

        for stmt in SCHEMA.split(";"):
            s = stmt.strip()
            if s:
                dcur.execute(s)

        tables = [
            r[0]
            for r in src.execute(
                "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
            ).fetchall()
        ]

        dcur.execute("BEGIN")
        for table in tables:
            rows = src.execute("SELECT * FROM " + table).fetchall()
            if not rows:
                continue
            cols = list(rows[0].keys())
            col_list = ",".join(cols)
            placeholders = ",".join(["?"] * len(cols))
            for row in rows:
                vals = [row[c] for c in cols]
                dcur.execute(
                    "INSERT INTO " + table + " (" + col_list + ") VALUES (" + placeholders + ")",
                    vals,
                )
        dcur.execute("COMMIT")
    finally:
        try:
            if dst is not None:
                dst.close()
        except Exception:
            pass
        src.close()

    bak_path = plain_path + ".plain.bak"
    if os.path.exists(bak_path):
        try:
            os.remove(bak_path)
        except OSError:
            pass

    os.replace(plain_path, bak_path)
    os.replace(tmp_path, plain_path)

    for p in (bak_path, plain_path + "-wal", plain_path + "-shm"):
        try:
            if os.path.exists(p):
                os.remove(p)
        except OSError:
            pass


def _read_key_file():
    key_file = os.path.join(DATA_DIR, ".nexora_db_key")
    if os.path.exists(key_file):
        try:
            k = open(key_file, "r", encoding="utf-8").read().strip()
            return k or None
        except Exception:
            return None
    return None


def _write_key_file(key):
    try:
        os.makedirs(DATA_DIR, exist_ok=True)
        with open(os.path.join(DATA_DIR, ".nexora_db_key"), "w", encoding="utf-8") as f:
            f.write(key)
    except Exception:
        pass


def _try_key(path, key):
    conn = None
    try:
        conn = apsw.Connection(path)
        cur = conn.cursor()
        cur.execute("PRAGMA key = '" + key + "'")
        cur.execute("SELECT count(*) FROM sqlite_master")
        cur.fetchone()
        return True
    except Exception:
        return False
    finally:
        try:
            if conn is not None:
                conn.close()
        except Exception:
            pass


def _get_db_key():
    global _DB_KEY_CACHE
    if _DB_KEY_CACHE:
        return _DB_KEY_CACHE

    keyring_key = secret_store.get_secret(DB_KEY_NAME)
    file_key = _read_key_file()
    candidates = [k for k in (keyring_key, file_key) if k]

    if os.path.exists(DB_PATH) and not _is_plaintext_sqlite(DB_PATH):
        for k in candidates:
            if _try_key(DB_PATH, k):
                _DB_KEY_CACHE = k
                _write_key_file(k)
                try:
                    secret_store.set_secret(DB_KEY_NAME, k)
                except Exception:
                    pass
                return k

        ts = datetime.now().strftime("%Y%m%d%H%M%S")
        try:
            os.replace(DB_PATH, DB_PATH + ".unreadable-" + ts + ".bak")
        except Exception:
            pass
        for f in (DB_PATH + "-wal", DB_PATH + "-shm"):
            try:
                os.remove(f)
            except Exception:
                pass

    key = keyring_key or file_key
    if not key:
        import secrets
        key = secrets.token_urlsafe(32)

    _DB_KEY_CACHE = key
    _write_key_file(key)
    try:
        secret_store.set_secret(DB_KEY_NAME, key)
    except Exception:
        pass
    return key


def _ensure_db_ready():
    key = _get_db_key()
    if os.path.exists(DB_PATH) and _is_plaintext_sqlite(DB_PATH):
        _migrate_plaintext_to_encrypted(DB_PATH, key)
    return key


# ================= Public DB API =================

def fallback_plain_conn():
    os.makedirs(DATA_DIR, exist_ok=True)
    plain_path = os.path.join(DATA_DIR, "nexora_plain.db")
    conn = sqlite3.connect(plain_path)
    conn.row_factory = sqlite3.Row
    return conn


def get_conn():
    if not _APSW_AVAILABLE:
        return fallback_plain_conn()
    """Return a new encrypted APSW connection with dict-like rows."""
    os.makedirs(DATA_DIR, exist_ok=True)
    key = _ensure_db_ready()

    conn = apsw.Connection(DB_PATH)
    cur = conn.cursor()
    cur.execute(f"PRAGMA key = '{key}'")
    cur.execute("PRAGMA busy_timeout = 5000")
    cur.execute("PRAGMA foreign_keys = ON")
    return ConnectionWrapper(conn)


def _default_next_due(rule, start_time):
    from datetime import timedelta
    now = datetime.now()
    try:
        hh, mm = [int(x) for x in str(start_time).split(":")[:2]]
    except Exception:
        hh, mm = 9, 0
    dt = now.replace(hour=hh, minute=mm, second=0, microsecond=0)
    if dt <= now:
        if rule == "daily":
            dt += timedelta(days=1)
        else:
            step = {"every_60_min": 60, "every_90_min": 90, "every_120_min": 120}.get(rule, 60)
            while dt <= now:
                dt += timedelta(minutes=step)
    return dt.isoformat()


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
        row = cur.fetchone()
        if row is None or row["n"] == 0:
            for type_, label, detail, rule, start in DEFAULT_REMINDERS:
                conn.execute(
                    "INSERT INTO reminders (type, label, detail, repeat_rule, start_time, next_due) "
                    "VALUES (?, ?, ?, ?, ?, ?)",
                    (type_, label, detail, rule, start, _default_next_due(rule, start)),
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


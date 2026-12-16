import time
import threading
import platform
from datetime import datetime
import psutil

from .db import get_conn, get_setting

IS_WINDOWS = platform.system() == "Windows"

# ---------------- Windows API setup ----------------
if IS_WINDOWS:
    import ctypes
    from ctypes import wintypes
    user32 = ctypes.windll.user32
    kernel32 = ctypes.windll.kernel32

    class LASTINPUTINFO(ctypes.Structure):
        _fields_ = [("cbSize", wintypes.UINT), ("dwTime", wintypes.DWORD)]

    def get_idle_seconds():
        lii = LASTINPUTINFO()
        lii.cbSize = ctypes.sizeof(LASTINPUTINFO)
        if user32.GetLastInputInfo(ctypes.byref(lii)):
            millis = kernel32.GetTickCount() - lii.dwTime
            return millis / 1000.0
        return 0.0

    def get_active_process():
        try:
            hwnd = user32.GetForegroundWindow()
            if not hwnd:
                return None, ""
            pid = wintypes.DWORD()
            user32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
            try:
                proc = psutil.Process(pid.value)
                name = proc.name()
            except Exception:
                name = ""
            length = user32.GetWindowTextLengthW(hwnd)
            buf = ctypes.create_unicode_buffer(length + 1)
            user32.GetWindowTextW(hwnd, buf, length + 1)
            return name, buf.value
        except Exception:
            return None, ""
else:
    def get_idle_seconds():
        return 0.0

    def get_active_process():
        return None, ""


# ---------------- Categorization ----------------
COMM_APPS = ["teams", "slack", "zoom", "discord", "whatsapp", "skype", "meet"]
FOCUS_APPS = ["code", "pycharm", "idea", "word", "excel", "powerpoint", "notion", "obsidian", "figma", "sublime", "vim", "excel"]
ENT_APPS = ["spotify", "vlc", "netflix", "youtube", "twitch"]
BROWSER_APPS = ["chrome", "firefox", "edge", "brave", "opera", "safari"]


def categorize_app(name: str, title: str) -> str:
    n = (name or "").lower()
    t = (title or "").lower()
    if any(k in n for k in COMM_APPS):
        return "communication"
    if any(k in n for k in FOCUS_APPS):
        return "focus"
    if any(k in n for k in ENT_APPS):
        return "entertainment"
    if any(k in n for k in BROWSER_APPS):
        # browser: title se guess
        if any(k in t for k in ["youtube", "netflix", "instagram", "facebook", "twitter", "spotify", "twitch"]):
            return "entertainment"
        if any(k in t for k in ["meet.google", "teams.microsoft", "zoom"]):
            return "communication"
        return "focus"
    return "other"


# ---------------- Tracker state & loop ----------------
IDLE_THRESHOLD_SECONDS = 120   # 2 min se zyada idle = idle
SAMPLE_INTERVAL = 5            # har 5 sec sample
FLUSH_INTERVAL = 20            # har 20 sec DB me flush

_tracker_thread = None
_tracker_stop = threading.Event()
_tracker_state = {
    "running": False,
    "current_app": "",
    "current_title": "",
    "current_category": "idle",
    "idle_seconds": 0,
    "last_update": None,
    "samples": 0,
}


def _flush_activity(accum: dict, app_names: dict):
    if not accum:
        return
    if get_setting("consent_track_apps", "1") == "0":
        return  # user opted out — don't store
    conn = get_conn()
    try:
        now_iso = datetime.now().isoformat()
        for cat, secs in accum.items():
            conn.execute(
                "INSERT INTO activity_logs (ts, app_category, app_name, active_seconds, idle_seconds) "
                "VALUES (?, ?, ?, ?, ?)",
                (
                    now_iso,
                    cat,
                    app_names.get(cat, ""),
                    secs if cat != "idle" else 0,
                    secs if cat == "idle" else 0,
                ),
            )
        conn.commit()
    finally:
        conn.close()


def _tracker_loop():
    _tracker_state["running"] = True
    accum = {}
    app_names = {}
    buffer_start = time.time()

    while not _tracker_stop.is_set():
        try:
            idle_sec = get_idle_seconds()
            name, title = get_active_process()
            is_idle = idle_sec >= IDLE_THRESHOLD_SECONDS
            category = "idle" if is_idle else categorize_app(name, title)

            _tracker_state["current_app"] = name or ""
            _tracker_state["current_title"] = title or ""
            _tracker_state["current_category"] = category
            _tracker_state["idle_seconds"] = round(idle_sec, 1)
            _tracker_state["last_update"] = datetime.now().isoformat()
            _tracker_state["samples"] += 1

            accum[category] = accum.get(category, 0) + SAMPLE_INTERVAL
            if name:
                app_names[category] = name

            now = time.time()
            if now - buffer_start >= FLUSH_INTERVAL:
                _flush_activity(accum, app_names)
                accum = {}
                app_names = {}
                buffer_start = now
        except Exception as e:
            print(f"[tracker] error: {e}")

        _tracker_stop.wait(SAMPLE_INTERVAL)

    # final flush on stop
    _flush_activity(accum, app_names)
    _tracker_state["running"] = False


def start_tracker():
    global _tracker_thread
    if _tracker_thread and _tracker_thread.is_alive():
        return
    _tracker_stop.clear()
    _tracker_thread = threading.Thread(target=_tracker_loop, daemon=True)
    _tracker_thread.start()


def stop_tracker():
    _tracker_stop.set()


def get_tracker_state():
    return dict(_tracker_state)
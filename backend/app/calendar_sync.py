# backend/app/calendar_sync.py
import json
import ctypes
import subprocess
import sys
import os
import logging
import threading
import time
from datetime import date, datetime, time as dt_time, timedelta, timezone
from typing import Any, Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from .db import get_conn
from . import secret_store

log = logging.getLogger("nexora.calendar")
router = APIRouter(prefix="/api/calendar")

SCOPES = ["https://www.googleapis.com/auth/calendar.freebusy"]
KEY_CLIENT_ID = "google_client_id"
KEY_CLIENT_SECRET = "google_client_secret"
KEY_TOKEN = "google_calendar_token"

_cache_lock = threading.Lock()
_busy_cache: dict[str, Any] = {"day": None, "intervals": [], "fetched_at": 0.0}
_connect_lock = threading.Lock()
_connect_state: dict[str, Any] = {"running": False, "status": "idle", "error": None, "auth_url": None}


class CredentialsBody(BaseModel):
    client_id: str
    client_secret: str


def _get_setting(key: str, default: str = "") -> str:
    try:
        conn = get_conn()
        try:
            row = conn.execute(
                "SELECT value FROM settings WHERE key = ?", (key,)
            ).fetchone()
            if not row:
                return default
            val = row["value"] if hasattr(row, "keys") else row[0]
            return str(val)
        finally:
            conn.close()
    except Exception:
        return default


def _truthy(val: str, default: bool = True) -> bool:
    if val is None or val == "":
        return default
    return str(val).strip().lower() in ("1", "true", "yes", "on")


def get_client_credentials() -> tuple[Optional[str], Optional[str]]:
    cid = secret_store.get_secret(KEY_CLIENT_ID) or None
    csec = secret_store.get_secret(KEY_CLIENT_SECRET) or None
    return cid, csec


def _load_creds():
    raw = secret_store.get_secret(KEY_TOKEN)
    if not raw:
        return None
    try:
        from google.oauth2.credentials import Credentials
        return Credentials.from_authorized_user_info(json.loads(raw), SCOPES)
    except Exception as exc:
        log.warning("Calendar token load failed: %s", exc)
        return None


def _save_creds(creds) -> None:
    secret_store.set_secret(KEY_TOKEN, creds.to_json())


def _get_service():
    creds = _load_creds()
    if not creds:
        return None
    try:
        if creds.expired and creds.refresh_token:
            from google.auth.transport.requests import Request
            creds.refresh(Request())
            _save_creds(creds)
        from googleapiclient.discovery import build
        return build("calendar", "v3", credentials=creds, cache_discovery=False)
    except Exception as exc:
        log.warning("Calendar service init failed: %s", exc)
        return None


def _day_bounds_utc(d: date) -> tuple[str, str]:
    start_local = datetime.combine(d, dt_time.min).astimezone()
    end_local = datetime.combine(d + timedelta(days=1), dt_time.min).astimezone()
    start_utc = start_local.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")
    end_utc = end_local.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")
    return start_utc, end_utc


def fetch_busy_for_day(d: date, force: bool = False) -> list[dict]:
    day_iso = d.isoformat()
    now = time.time()

    with _cache_lock:
        if (
            not force
            and _busy_cache["day"] == day_iso
            and (now - _busy_cache["fetched_at"]) < 60
        ):
            return list(_busy_cache["intervals"])

    service = _get_service()
    if not service:
        return []

    start_utc, end_utc = _day_bounds_utc(d)
    try:
        resp = service.freebusy().query(
            body={
                "timeMin": start_utc,
                "timeMax": end_utc,
                "items": [{"id": "primary"}],
            }
        ).execute()
        calendars = resp.get("calendars", {})
        primary = calendars.get("primary", {})
        busy = primary.get("busy", []) or []
    except Exception as exc:
        log.warning("FreeBusy fetch failed: %s", exc)
        return []

    with _cache_lock:
        _busy_cache["day"] = day_iso
        _busy_cache["intervals"] = busy
        _busy_cache["fetched_at"] = now
    return busy


def is_in_meeting_now() -> bool:
    if not _truthy(_get_setting("pause_during_meetings", "true"), True):
        return False
    if not secret_store.get_secret(KEY_TOKEN):
        return False

    now_utc = datetime.now(timezone.utc)
    busy = fetch_busy_for_day(now_utc.astimezone().date())
    for slot in busy:
        try:
            s = slot["start"].replace("Z", "+00:00")
            e = slot["end"].replace("Z", "+00:00")
            st = datetime.fromisoformat(s)
            et = datetime.fromisoformat(e)
            if st <= now_utc < et:
                return True
        except Exception:
            continue
    return False


class _AuthMsgProxy:
    """Capture OAuth URL from run_local_server and open it in default browser."""
    def __init__(self, on_url):
        self._on_url = on_url
    def format(self, **kwargs):
        url = kwargs.get("url") or ""
        if url:
            try:
                with _connect_lock:
                    _connect_state["auth_url"] = url
            except Exception:
                pass
            if self._on_url:
                try:
                    self._on_url(url)
                except Exception as exc:
                    log.warning("OAuth browser open failed: %s", exc)
        return f"OPEN THIS URL IN BROWSER: {url}"


def _open_url_in_browser(url):
    if sys.platform == "win32":
        co_init = False
        try:
            hr = ctypes.windll.ole32.CoInitializeEx(None, 0x2)  # COINIT_APARTMENTTHREADED
            co_init = hr in (0, 1)
        except Exception as exc:
            log.warning("CoInitializeEx failed: %s", exc)

        try:
            res = ctypes.windll.shell32.ShellExecuteW(None, "open", url, None, None, 1)
            if res > 32:
                log.info("OAuth URL opened via ShellExecuteW")
                return
            log.warning("ShellExecuteW returned code %s", res)
        except Exception as exc:
            log.warning("ShellExecuteW failed: %s", exc)
        finally:
            if co_init:
                try:
                    ctypes.windll.ole32.CoUninitialize()
                except Exception:
                    pass

        try:
            subprocess.Popen(["cmd", "/c", "start", "", url], shell=False)
            log.info("OAuth URL opened via cmd start")
            return
        except Exception as exc:
            log.warning("cmd start failed: %s", exc)

    try:
        import webbrowser
        webbrowser.open(url)
        log.info("OAuth URL opened via webbrowser")
    except Exception as exc:
        log.warning("webbrowser.open failed: %s", exc)


_AUTH_MSG_PROXY = _AuthMsgProxy(_open_url_in_browser)


def _run_oauth_flow(client_id: str, client_secret: str) -> None:
    try:
        from google_auth_oauthlib.flow import InstalledAppFlow

        client_config = {
            "installed": {
                "client_id": client_id,
                "client_secret": client_secret,
                "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                "token_uri": "https://oauth2.googleapis.com/token",
                "redirect_uris": ["http://localhost"],
            }
        }
        flow = InstalledAppFlow.from_client_config(client_config, SCOPES)
        try:
            creds = flow.run_local_server(
                port=0,
                host='127.0.0.1',
                open_browser=False,
                timeout=120,
                authorization_prompt_message=_AUTH_MSG_PROXY,
                success_message="Authentication complete. You can close this tab.",
            )
        except TypeError:
            creds = flow.run_local_server(
                port=0,
                host='127.0.0.1',
                open_browser=False,
                authorization_prompt_message=_AUTH_MSG_PROXY,
                success_message="Authentication complete. You can close this tab.",
            )
        _save_creds(creds)
        with _cache_lock:
            _busy_cache["fetched_at"] = 0.0
        with _connect_lock:
            _connect_state["status"] = "connected"
            _connect_state["error"] = None
            _connect_state["auth_url"] = None
    except Exception as exc:
        log.warning("Calendar OAuth failed: %s", exc)
        with _connect_lock:
            _connect_state["status"] = "error"
            _connect_state["error"] = type(exc).__name__
            _connect_state["auth_url"] = None
    finally:
        with _connect_lock:
            _connect_state["running"] = False


@router.get("/status")
def calendar_status():
    cid, csec = get_client_credentials()
    token = secret_store.get_secret(KEY_TOKEN)
    with _connect_lock:
        connecting = _connect_state["running"]
        c_status = _connect_state["status"]
        c_err = _connect_state["error"]
        c_auth_url = _connect_state.get("auth_url")

    return {
        "ok": True,
        "configured": bool(cid and csec),
        "connected": bool(token),
        "connecting": connecting,
        "connect_status": c_status,
        "error": c_err,
        "auth_url": c_auth_url,
        "pause_during_meetings": _truthy(_get_setting("pause_during_meetings", "true"), True),
        "in_meeting": is_in_meeting_now() if token else False,
    }


@router.post("/credentials")
def save_calendar_credentials(body: CredentialsBody):
    cid = (body.client_id or "").strip()
    csec = (body.client_secret or "").strip()
    if not cid or not csec:
        raise HTTPException(status_code=400, detail="client_id aur client_secret zaroori hain")
    try:
        secret_store.set_secret(KEY_CLIENT_ID, cid)
        secret_store.set_secret(KEY_CLIENT_SECRET, csec)
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    return {"ok": True, "configured": True}


@router.post("/connect")
def calendar_connect():
    cid, csec = get_client_credentials()
    if not cid or not csec:
        raise HTTPException(
            status_code=400,
            detail="Pehle POST /api/calendar/credentials se Client ID aur Secret save karein.",
        )
    with _connect_lock:
        if _connect_state["running"]:
            return {"ok": True, "connecting": True, "message": "Browser me login complete karein."}
        _connect_state["running"] = True
        _connect_state["status"] = "waiting_browser"
        _connect_state["error"] = None
        _connect_state["auth_url"] = None

    t = threading.Thread(target=_run_oauth_flow, args=(cid, csec), daemon=True)
    t.start()

    # Auth URL capture hone tak max 3 sec wait karo
    for _ in range(30):
        time.sleep(0.1)
        with _connect_lock:
            if _connect_state.get("auth_url"):
                return {
                    "ok": True,
                    "connecting": True,
                    "auth_url": _connect_state["auth_url"],
                    "message": "Open auth_url in browser.",
                }
    return {
        "ok": True,
        "connecting": True,
        "message": "Terminal me print hua URL browser me kholein.",
    }


@router.post("/disconnect")
def calendar_disconnect():
    secret_store.delete_secret(KEY_TOKEN)
    with _cache_lock:
        _busy_cache["day"] = None
        _busy_cache["intervals"] = []
        _busy_cache["fetched_at"] = 0.0
    with _connect_lock:
        _connect_state["status"] = "idle"
        _connect_state["error"] = None
        _connect_state["auth_url"] = None
    return {"ok": True, "connected": False}


@router.get("/busy")
def calendar_busy(day: Optional[str] = None, force: bool = False):
    if not secret_store.get_secret(KEY_TOKEN):
        return {"ok": True, "connected": False, "busy": []}
    try:
        d = date.fromisoformat(day) if day else date.today()
    except ValueError:
        raise HTTPException(status_code=400, detail="day format YYYY-MM-DD hona chahiye")
    busy = fetch_busy_for_day(d, force=force)
    return {"ok": True, "connected": True, "day": d.isoformat(), "busy": busy}

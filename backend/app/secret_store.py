# backend/app/secret_store.py
import os
import logging

try:
    import keyring
    from keyring.errors import KeyringError
    _KEYRING_AVAILABLE = True
except Exception:
    _KEYRING_AVAILABLE = False

    class KeyringError(Exception):
        pass

SERVICE_NAME = "nexora"
ENV_MAP = {
    "openai_api_key": "OPENAI_API_KEY",
    "gemini_api_key": "GEMINI_API_KEY",
}


def get_secret(name: str):
    """Env var first, then OS keychain."""
    env_name = ENV_MAP.get(name)
    if env_name and os.getenv(env_name):
        return os.getenv(env_name).strip()

    if _KEYRING_AVAILABLE:
        try:
            value = keyring.get_password(SERVICE_NAME, name)
            return value.strip() if value else None
        except KeyringError:
            logging.warning("OS keychain read failed for %s", name)

    return None


def set_secret(name: str, value: str) -> None:
    if not _KEYRING_AVAILABLE:
        raise RuntimeError(
            "OS keychain available nahi hai. OPENAI_API_KEY / GEMINI_API_KEY "
            "environment variable set karein."
        )
    keyring.set_password(SERVICE_NAME, name, value.strip())


def delete_secret(name: str) -> None:
    if not _KEYRING_AVAILABLE:
        return
    try:
        keyring.delete_password(SERVICE_NAME, name)
    except KeyringError:
        pass
# backend/app/llm_config.py
import json
import os
from pathlib import Path

CONFIG_FILE = Path.home() / ".nexora" / "llm.json"
DEFAULT = {"provider": "rules", "model": ""}


def load() -> dict:
    cfg = DEFAULT.copy()
    if CONFIG_FILE.exists():
        try:
            cfg.update(json.loads(CONFIG_FILE.read_text(encoding="utf-8")))
        except Exception:
            pass

    if os.getenv("NEXORA_LLM_PROVIDER"):
        cfg["provider"] = os.getenv("NEXORA_LLM_PROVIDER").lower()
    if os.getenv("NEXORA_LLM_MODEL"):
        cfg["model"] = os.getenv("NEXORA_LLM_MODEL")

    return cfg


def save(provider: str, model: str = "") -> None:
    CONFIG_FILE.parent.mkdir(parents=True, exist_ok=True)
    tmp = CONFIG_FILE.with_suffix(".tmp")
    tmp.write_text(
        json.dumps({"provider": provider, "model": model or ""}, indent=2),
        encoding="utf-8",
    )
    tmp.replace(CONFIG_FILE)
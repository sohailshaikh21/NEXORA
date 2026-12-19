import os
import uvicorn

if __name__ == "__main__":
    # Dev me (Electron NEXORA_RELOAD=1 bhejta hai) auto-reload ON,
    # production me OFF (single process => clean stop, koi orphan worker nahi)
    reload_enabled = os.environ.get("NEXORA_RELOAD", "0") == "1"
    uvicorn.run(
        "app.main:app",
        host="127.0.0.1",
        port=8765,
        reload=reload_enabled,
    )
# backend/run.py
import os
import sys
import time
import socket
import signal
import subprocess
import uvicorn

HOST = "127.0.0.1"
PORT = 8765


def kill_port_holders(port: int):
    """Windows par port ko hold karne wale processes ko kill karo."""
    if sys.platform != "win32":
        return
    try:
        out = subprocess.check_output(
            f'netstat -ano | findstr :{port}',
            shell=True, text=True, stderr=subprocess.DEVNULL
        )
    except subprocess.CalledProcessError:
        return  # koi process nahi mila

    pids = set()
    for line in out.splitlines():
        parts = line.split()
        if len(parts) >= 5 and parts[3] == "LISTENING":
            pids.add(parts[4])

    for pid in pids:
        print(f"[NEXORA] Port {port} busy (PID {pid}), killing...")
        subprocess.run(["taskkill", "/PID", pid, "/T", "/F"],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)


def is_port_free(port: int) -> bool:
    """SO_EXCLUSIVEADDRUSE use karke accurately check karo."""
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    try:
        exclusive = getattr(socket, "SO_EXCLUSIVEADDRUSE", None)
        if sys.platform == "win32" and exclusive is not None:
            sock.setsockopt(socket.SOL_SOCKET, exclusive, 1)
        else:
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        sock.bind((HOST, port))
        return True
    except OSError:
        return False
    finally:
        sock.close()


def main():
    # 1. Agar port busy hai to purana process kill karo
    if not is_port_free(PORT):
        kill_port_holders(PORT)

    # 2. Phir bhi busy hai to clear error do
    if not is_port_free(PORT):
        print(f"[NEXORA] ERROR: Port {PORT} abhi bhi busy hai. "
              f"Manually check karein: netstat -ano | findstr :{PORT}")
        sys.exit(1)

    # 3. Graceful shutdown handlers (Ctrl+C par clean exit)
    def _shutdown(signum, frame):
        print("\n[NEXORA] Shutting down cleanly...")
        sys.exit(0)

    signal.signal(signal.SIGINT, _shutdown)
    signal.signal(signal.SIGTERM, _shutdown)
    if sys.platform == "win32":
        signal.signal(signal.SIGBREAK, _shutdown)

    # 4. Uvicorn start karo (reload=False zaroori hai Windows par)
    uvicorn.run(
        "app.main:app",
        host=HOST,
        port=PORT,
        reload=False,   # Windows par reload=True orphan process chhodta hai
        log_level="info",
    )


if __name__ == "__main__":
    main()
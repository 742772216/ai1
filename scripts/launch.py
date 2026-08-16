#!/usr/bin/env python3
"""Launch the video script agent canvas UI."""

import os
import subprocess
import sys
import webbrowser
from pathlib import Path

SKILL_DIR = Path(__file__).resolve().parent.parent
PORT = 5173
URL = f"http://localhost:{PORT}"


def main() -> int:
    os.chdir(SKILL_DIR)

    # Check dependencies
    node_modules = SKILL_DIR / "node_modules"
    if not node_modules.exists():
        print("Installing frontend dependencies...")
        result = subprocess.run(["npm", "install"], cwd=SKILL_DIR)
        if result.returncode != 0:
            print("Failed to install dependencies.", file=sys.stderr)
            return result.returncode

    # Start backend API server
    api_port = os.environ.get("VSA_API_PORT", "8000")
    api_cmd = [sys.executable, "-m", "uvicorn", "scripts.api_server:app", "--host", "127.0.0.1", "--port", api_port]
    print(f"Starting backend API server on port {api_port}")
    api_proc = subprocess.Popen(api_cmd, cwd=SKILL_DIR)

    print(f"Starting video script agent at {URL}")

    # Open browser after a short delay
    def open_browser():
        import threading
        import time

        def _open():
            time.sleep(2.0)
            webbrowser.open(URL)

        threading.Thread(target=_open, daemon=True).start()

    open_browser()

    try:
        subprocess.run(["npm", "run", "dev", "--", "--port", str(PORT)], cwd=SKILL_DIR)
    except KeyboardInterrupt:
        print("\nShutting down video script agent.")
    finally:
        api_proc.terminate()
        try:
            api_proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            api_proc.kill()

    return 0


if __name__ == "__main__":
    sys.exit(main())

"""RepCoach as a desktop app: one double-click, one window, nothing else to start or stop.

What it does:
  1. If RepCoach is already running, just opens its window.
  2. Otherwise starts the Flask server (which also serves the built frontend) on localhost:8765,
     with no console window (run with pythonw.exe).
  3. Opens the app in a Chrome app window (no tabs or address bar). Chrome is used because its
     speech recognition powers the voice coach.
  4. Quits by itself after the window closes: the page pings every 10 seconds and says "bye"
     when it closes; a watchdog thread ends the server when the pings stop.

Logs go to desktop.log next to this file.
"""
import os
import subprocess
import sys
import threading
import time
import urllib.request
import webbrowser
from pathlib import Path

HERE = Path(__file__).resolve().parent
PORT = 8765
URL = f"http://localhost:{PORT}"

STARTUP_GRACE = 120  # seconds to wait for the window's first ping
IDLE_LIMIT = 180     # no ping for this long -> quit (Chrome slows timers in minimized windows)
CLOSE_GRACE = 8      # after "bye", wait this long in case it was only a reload


def should_quit(now, started, last_ping, closed_at):
    """Pure decision so it can be unit tested."""
    if last_ping is None:
        return now - started > STARTUP_GRACE
    if closed_at and closed_at > last_ping and now - closed_at > CLOSE_GRACE:
        return True
    return now - last_ping > IDLE_LIMIT


def already_running():
    try:
        with urllib.request.urlopen(f"{URL}/api/health", timeout=1):
            return True
    except OSError:
        return False


def find_chrome():
    roots = [os.environ.get(k) for k in ("PROGRAMFILES", "PROGRAMFILES(X86)", "LOCALAPPDATA")]
    for root in filter(None, roots):
        exe = Path(root) / "Google" / "Chrome" / "Application" / "chrome.exe"
        if exe.exists():
            return str(exe)
    return None


def open_window():
    chrome = find_chrome()
    if chrome:
        subprocess.Popen([chrome, f"--app={URL}", "--window-size=460,940"])
    else:
        webbrowser.open(URL)  # no Chrome: open a normal tab (voice may not work outside Chrome)


def watchdog(heartbeat, started):
    while True:
        time.sleep(2)
        if should_quit(time.time(), started, heartbeat["last_ping"], heartbeat["closed_at"]):
            os._exit(0)


def main():
    os.chdir(HERE)  # keep repcoach.db and .env next to this file
    if already_running():
        open_window()
        return

    # pythonw has no console, so send output to a log file instead.
    log = open(HERE / "desktop.log", "a", buffering=1, encoding="utf-8")
    sys.stdout = sys.stderr = log

    from app import DIST, create_app

    if not (DIST / "index.html").exists():
        print("Frontend not built. Run install-windows.bat first.")
        webbrowser.open("https://github.com/Nameahs/RepCoach#run-locally-no-api-keys-needed")
        return

    app = create_app()
    app.config["DESKTOP"] = True
    threading.Thread(target=watchdog, args=(app.extensions["heartbeat"], time.time()), daemon=True).start()
    threading.Timer(1.0, open_window).start()
    app.run(host="127.0.0.1", port=PORT, debug=False, use_reloader=False)


if __name__ == "__main__":
    main()

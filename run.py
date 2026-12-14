#!/usr/bin/env python3
"""
PIXEL VAULT // Steam & Key Store Deal Hunter Launcher
Starts a lightweight local server and opens the Pixel-Art Deal Hunter in your browser.
(Note: You can also open index.html directly in any browser without running this script!)
"""

import http.server
import os
import socketserver
import threading
import webbrowser
from pathlib import Path

PORT = 8765
DIRECTORY = Path(__file__).resolve().parent


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIRECTORY), **kwargs)


class ReusableServer(socketserver.TCPServer):
    allow_reuse_address = True


def main():
    os.chdir(DIRECTORY)
    url = f"http://localhost:{PORT}/index.html"
    print("=" * 62)
    print("  PIXEL VAULT // STEAM & KEY STORE DEAL HUNTER (16-BIT)  ")
    print("=" * 62)
    print(f"  Serving at: {url}")
    print("  Press Ctrl+C to stop the server.")
    print("=" * 62)

    try:
        server = ReusableServer(("", PORT), Handler)
    except OSError as exc:
        print(f"\n[ERROR] Could not bind port {PORT}: {exc}")
        print("        Is another instance already running?")
        return 1

    with server as httpd:
        # Bind FIRST, then open the browser from a background thread so a slow
        # browser launch can never delay serving requests.
        threading.Thread(target=webbrowser.open, args=(url,), daemon=True).start()
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down Pixel Vault server. Safe travels, adventurer!")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

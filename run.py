#!/usr/bin/env python3
"""
PIXEL VAULT // Steam & Key Store Deal Hunter Launcher
Starts a lightweight local server and opens the Pixel-Art Deal Hunter in your browser.
(Note: You can also open index.html directly in any browser without running this script!)
"""

import http.server
import os
import socketserver
import webbrowser
from pathlib import Path

PORT = 8765
DIRECTORY = Path(__file__).resolve().parent


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIRECTORY), **kwargs)


def main():
    os.chdir(DIRECTORY)
    url = f"http://localhost:{PORT}/index.html"
    print("=" * 62)
    print("  PIXEL VAULT // STEAM & KEY STORE DEAL HUNTER (16-BIT)  ")
    print("=" * 62)
    print(f"  Serving at: {url}")
    print("  Press Ctrl+C to stop the server.")
    print("=" * 62)

    # Bind the socket FIRST so the port is live before anything else happens
    # (a slow webbrowser.open() must never block incoming connections).
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        webbrowser.open(url)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down Pixel Vault server. Safe travels, adventurer!")


if __name__ == "__main__":
    main()

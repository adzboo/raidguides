"""Small shared-storage server for the standalone Raidbrief page.

Run: python raidbrief_server.py
Editor login password: set RAIDBRIEF_ADMIN_KEY before starting the server.
"""
from __future__ import annotations

import base64
import json
import mimetypes
import os
import re
import secrets
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "raidbrief-data"
MEDIA_DIR = DATA_DIR / "media"
GUIDE_FILE = DATA_DIR / "guide.json"
MAX_REQUEST = 32 * 1024 * 1024
MAX_MEDIA = 24 * 1024 * 1024
DEFAULT_GUIDE = {"raids": []}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, fmt, *args):
        print(f"[raidbrief] {self.address_string()} - {fmt % args}")

    def json_response(self, payload, status=200):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def read_json(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return None
        if length <= 0 or length > MAX_REQUEST:
            return None
        try:
            return json.loads(self.rfile.read(length))
        except (json.JSONDecodeError, UnicodeDecodeError):
            return None

    def authorized(self):
        secret = os.environ.get("RAIDBRIEF_ADMIN_KEY", "")
        if not secret:
            return False
        supplied = self.headers.get("Authorization", "")
        return secrets.compare_digest(supplied, f"Bearer {secret}")

    def do_GET(self):
        if urlparse(self.path).path == "/api/guide":
            DATA_DIR.mkdir(parents=True, exist_ok=True)
            try:
                guide = json.loads(GUIDE_FILE.read_text(encoding="utf-8"))
                if not isinstance(guide, dict) or not (isinstance(guide.get("raids"), list) or isinstance(guide.get("bosses"), list)):
                    raise ValueError("Invalid guide")
            except (OSError, json.JSONDecodeError, ValueError):
                guide = DEFAULT_GUIDE
            self.json_response({"guide": guide, "protected": True, "loginConfigured": bool(os.environ.get("RAIDBRIEF_ADMIN_KEY")), "storage": "filesystem"})
            return
        super().do_GET()

    def do_POST(self):
        route = urlparse(self.path).path
        if route == "/api/auth":
            secret = os.environ.get("RAIDBRIEF_ADMIN_KEY", "")
            payload = self.read_json()
            supplied = payload.get("key", "") if isinstance(payload, dict) else ""
            if not secret:
                self.json_response({"error": "Editor login is not configured"}, 503)
                return
            ok = secrets.compare_digest(str(supplied), secret)
            self.json_response({"ok": ok}, 200 if ok else 401)
            return
        if route not in ("/api/guide", "/api/media"):
            self.json_response({"error": "Not found"}, 404)
            return
        if not self.authorized():
            self.json_response({"error": "Editor access required"}, 401)
            return
        payload = self.read_json()
        if not isinstance(payload, dict):
            self.json_response({"error": "Expected a JSON object"}, 400)
            return
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        if route == "/api/guide":
            guide = payload.get("guide")
            if not isinstance(guide, dict) or not (isinstance(guide.get("raids"), list) or isinstance(guide.get("bosses"), list)):
                self.json_response({"error": "Invalid guide structure"}, 400)
                return
            temp = GUIDE_FILE.with_suffix(".tmp")
            temp.write_text(json.dumps(guide, ensure_ascii=False, indent=2), encoding="utf-8")
            temp.replace(GUIDE_FILE)
            self.json_response({"ok": True})
            return
        media_url = payload.get("data")
        if not isinstance(media_url, str):
            self.json_response({"error": "Missing media data"}, 400)
            return
        match = re.fullmatch(r"data:(image/[a-zA-Z0-9.+-]+|video/(?:mp4|webm|ogg));base64,([A-Za-z0-9+/=\r\n]+)", media_url)
        if not match:
            self.json_response({"error": "Use an image or MP4, WebM, or Ogg video"}, 415)
            return
        mime, encoded = match.groups()
        try:
            raw = base64.b64decode(encoded, validate=True)
        except (ValueError, base64.binascii.Error):
            self.json_response({"error": "Invalid base64 media"}, 400)
            return
        if not raw or len(raw) > MAX_MEDIA:
            self.json_response({"error": "Media must be under 24 MB"}, 413)
            return
        suffix = mimetypes.guess_extension(mime) or ".bin"
        if suffix == ".jpe":
            suffix = ".jpg"
        MEDIA_DIR.mkdir(parents=True, exist_ok=True)
        filename = secrets.token_hex(16) + suffix
        (MEDIA_DIR / filename).write_bytes(raw)
        self.json_response({"url": f"/raidbrief-data/media/{filename}"})

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Allow", "GET, POST, OPTIONS")
        self.send_header("Content-Length", "0")
        self.end_headers()


if __name__ == "__main__":
    host = os.environ.get("RAIDBRIEF_HOST", "127.0.0.1")
    port = int(os.environ.get("RAIDBRIEF_PORT", "4173"))
    MEDIA_DIR.mkdir(parents=True, exist_ok=True)
    server = ThreadingHTTPServer((host, port), Handler)
    password = " (editor login is configured)" if os.environ.get("RAIDBRIEF_ADMIN_KEY") else " (editing is locked; set RAIDBRIEF_ADMIN_KEY to enable login)"
    print(f"Raidbrief is serving at http://{host}:{port}{password}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nRaidbrief server stopped.")
    finally:
        server.server_close()

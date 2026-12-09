"""Serve the casus-speeltuin locally and pass evaluations on to LemmaBase.

LemmaBase's HTTP API sends no CORS headers, so a page cannot call it directly
from the browser. This small server serves this folder and forwards
POST /lemma to the public API, so the page can compute live.

Usage (from this folder):  python live_proxy.py   then open http://localhost:8765/
"""

import http.server
import json
import pathlib
import urllib.error
import urllib.request

API = "https://lemmabase.com/api/@govtechnl/open-algoritme/gezag"
PORT = 8765
HERE = pathlib.Path(__file__).resolve().parent


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(HERE), **kwargs)

    def do_GET(self):
        # Also from a subfolder such as /v1/, which keeps an earlier version of the page.
        if self.path.endswith("/lemma/status"):
            return self._send(200, json.dumps({"ok": True}).encode())
        return super().do_GET()

    def do_POST(self):
        if "/lemma?" not in self.path:
            return self._send(404, b'{"error": "not found"}')
        query = self.path[self.path.index("/lemma?") + len("/lemma"):]
        body = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        req = urllib.request.Request(API + query, data=body,
                                     headers={"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                self._send(r.status, r.read())
        except urllib.error.HTTPError as e:
            self._send(e.code, e.read())
        except urllib.error.URLError as e:
            self._send(502, json.dumps({"error": str(e.reason)}).encode())

    def _send(self, status, data):
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


if __name__ == "__main__":
    print(f"Casus-speeltuin: http://localhost:{PORT}/")
    http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()

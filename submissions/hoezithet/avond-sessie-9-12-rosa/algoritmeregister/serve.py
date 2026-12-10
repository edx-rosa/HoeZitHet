"""Serve the register mock-up locally and pass /lemma/... on to the public Lemma API.

The Lemma API does not send CORS headers, so a page in the browser cannot call it
directly. This small server serves the page and forwards the call, so "probeer het
zelf" calculates live. Without it the page uses the precomputed outcomes.

Usage: python serve.py   then open http://localhost:8791/
"""
import http.server
import pathlib
import urllib.error
import urllib.request

PORT = 8791
LEMMA = "https://lemmabase.com/api/"
ROOT = pathlib.Path(__file__).parent


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_POST(self):
        if not self.path.startswith("/lemma/"):
            self.send_error(404)
            return
        body = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        url = LEMMA + self.path[len("/lemma/"):]
        req = urllib.request.Request(url, data=body, method="POST",
                                     headers={"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=15) as res:
                status, payload = res.status, res.read()
        except urllib.error.HTTPError as e:
            status, payload = e.code, e.read()
        except urllib.error.URLError:
            status, payload = 502, b'{"error":"Lemma API not reachable"}'
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)


if __name__ == "__main__":
    print(f"Mock-up on http://localhost:{PORT}/")
    http.server.ThreadingHTTPServer(("localhost", PORT), Handler).serve_forever()

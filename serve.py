"""Local dev server for Crew Week.

Same as `python3 -m http.server`, but tells the browser not to cache, so a
normal reload always picks up edited CSS and JS modules.

    python3 serve.py          # http://localhost:8000
    python3 serve.py 8080     # another port
"""
import http.server
import sys


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print(f"Serving Crew Week at http://localhost:{port}/ (no cache)")
    http.server.ThreadingHTTPServer(("", port), NoCacheHandler).serve_forever()

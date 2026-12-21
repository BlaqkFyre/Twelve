"""Local preview at http://localhost:8793 that never caches, so edits always show."""
import functools
import http.server
import pathlib


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".mjs": "text/javascript"}

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


root = pathlib.Path(__file__).resolve().parent.parent
http.server.ThreadingHTTPServer(("127.0.0.1", 8793), functools.partial(Handler, directory=root)).serve_forever()

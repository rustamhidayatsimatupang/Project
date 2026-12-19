"""Proxy uji: meneruskan semua permintaan ke server uji dan menyisipkan skrip uji ke halaman /admin. HANYA untuk pengujian."""
import http.server
import os
import urllib.request

UP = os.environ["UPSTREAM"]
SCRIPT = open("/uji.js", encoding="utf-8").read()
PREFIX = "<script>window.__UJI=" + '{"user":"Rustam","pass":"SandiUji-12345"}' + ";</script>"


class H(http.server.BaseHTTPRequestHandler):
    def _go(self):
        n = int(self.headers.get("Content-Length") or 0)
        body = self.rfile.read(n) if n else None
        h = {k: v for k, v in self.headers.items() if k.lower() not in ("host", "accept-encoding")}
        req = urllib.request.Request(UP + self.path, data=body, method=self.command, headers=h)
        try:
            r = urllib.request.urlopen(req)
        except urllib.error.HTTPError as e:
            r = e
        data = r.read()
        ct = r.headers.get("Content-Type", "")
        if self.path.split("?")[0] in ("/admin", "/admin/") and "text/html" in ct:
            data = data.replace(b"</body>", (PREFIX + "<script>" + SCRIPT + "</script></body>").encode("utf-8"), 1)
        self.send_response(r.status if hasattr(r, "status") else r.code)
        for k, v in r.headers.items():
            if k.lower() not in ("content-length", "transfer-encoding", "connection"):
                self.send_header(k, v)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    do_GET = do_POST = do_DELETE = do_PUT = _go

    def log_message(self, *a):
        pass


http.server.ThreadingHTTPServer(("0.0.0.0", 8340), H).serve_forever()

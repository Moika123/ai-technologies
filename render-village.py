"""Export the static village layer using the installed Chrome renderer."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import subprocess
import tempfile
import threading

root = Path(__file__).resolve().parent
chrome = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")

class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.split("?")[0] != "/world.js":
            return super().do_GET()
        data = (root / "world.js").read_text(encoding="utf-8")
        data = data.replace("  const scenery=new Image();", '  terrain();\n  base.toBlob(blob=>fetch("/__render",{method:"POST",body:blob}),"image/png");\n  const scenery=new Image();').encode()
        self.send_response(200)
        self.send_header("Content-Type", "text/javascript; charset=utf-8")
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        if self.path != "/__render":
            return self.send_error(404)
        data = self.rfile.read(int(self.headers["Content-Length"]))
        if not data.startswith(b"\x89PNG"):
            return self.send_error(400)
        from PIL import Image
        from io import BytesIO
        Image.open(BytesIO(data)).save(root / "assets/village-prerender.webp", lossless=True, method=6)
        self.send_response(200)
        self.end_headers()

if __name__ == "__main__":
    import os
    os.chdir(root)
    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
            subprocess.run([str(chrome), "--headless", "--disable-gpu", "--no-first-run",
                f"--user-data-dir={profile}", "--virtual-time-budget=4000", "--dump-dom",
                f"http://127.0.0.1:{server.server_port}/arcade.html"], stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL, timeout=40, check=True)
    finally:
        server.shutdown()
    print(root / "assets/village-prerender.webp")

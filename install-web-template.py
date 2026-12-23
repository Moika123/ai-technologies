"""Install only the official Godot 4.8 web release template (HTTP range ZIP)."""
import io, zipfile, os
from pathlib import Path
import truststore
truststore.inject_into_ssl()
import requests

URL = "https://github.com/godotengine/godot/releases/download/4.8-stable/Godot_v4.8-stable_export_templates.tpz"

class RemoteZip(io.RawIOBase):
    def __init__(self):
        r = requests.get(URL, headers={"Range": "bytes=0-0"}, stream=True, timeout=60)
        r.raise_for_status()
        if r.status_code != 206: raise RuntimeError("Server does not support ranges")
        self.size = int(r.headers["Content-Range"].split("/")[-1])
        r.close()
        self.pos = 0
    def seekable(self): return True
    def tell(self): return self.pos
    def seek(self, offset, whence=0):
        self.pos = offset if whence == 0 else self.pos + offset if whence == 1 else self.size + offset
        return self.pos
    def read(self, n=-1):
        n = min(self.size-self.pos, n if n >= 0 else self.size-self.pos)
        if n <= 0: return b""
        r = requests.get(URL, headers={"Range": f"bytes={self.pos}-{self.pos+n-1}"}, timeout=180)
        if r.status_code != 206: raise RuntimeError("Range request failed")
        self.pos += len(r.content)
        return r.content

with zipfile.ZipFile(RemoteZip()) as archive:
    names = [n for n in archive.namelist() if n.endswith("web_release.zip")]
    if len(names) != 1: raise RuntimeError("Web release template not found")
    dest = Path(os.environ["APPDATA"]) / "Godot/export_templates/4.8.stable"
    dest.mkdir(parents=True, exist_ok=True)
    (dest / "web_release.zip").write_bytes(archive.read(names[0]))
    print(dest / "web_release.zip")

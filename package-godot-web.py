"""Package a Godot web export for static hosts with per-file size limits."""
from pathlib import Path
import gzip

base = Path(__file__).resolve().parent
root = base / "village-web"
(root / "pixel-loader-worker.js").write_bytes((base / "pixel-loader-worker.js").read_bytes())
wasm = root / "index.wasm"
packed = root / "index.wasm.gz"
if wasm.exists():
    with wasm.open("rb") as source, gzip.open(packed, "wb", compresslevel=9) as out:
        while chunk := source.read(1024 * 1024):
            out.write(chunk)
    wasm.unlink()
page = root / "index.html"
text = page.read_text(encoding="utf-8")
text = text.replace('<html lang="en">', '<html lang="es">')
# Accept both a fresh Godot export and the previous packaged loader.
import re
text = re.sub(r'<div id="studio-loader"[^\n]*?</div>', '@@LOADER@@', text)
text = re.sub(r'<img id="status-splash"[^>]*>', '@@LOADER@@', text)
text = text.replace('@@LOADER@@', '<div id="studio-loader" role="status"><canvas id="pixel-loader" width="96" height="60" aria-hidden="true"></canvas><strong>AI technologies</strong><span id="loader-stage">Preparando el motor</span></div>')
text = re.sub(r'/\* studio-loader \*/.*?(?=</style>)', '', text, flags=re.S)
css = (base / "pixel-loader.css").read_text(encoding="utf-8-sig")
text = text.replace('</style>', '/* studio-loader */\n' + css + '\n</style>', 1)
text = re.sub(r'<script id="pixel-loader-script">.*?</script>', '', text, flags=re.S)
js = (base / "pixel-loader.js").read_text(encoding="utf-8-sig")
text = text.replace('<script src="index.js"></script>', '<script id="pixel-loader-script">' + js + '</script>\n\t\t<script src="index.js"></script>')
if '/* compressed-wasm */' not in text:
    shim = """/* compressed-wasm */
const nativeFetch = window.fetch.bind(window);
window.fetch = async function(input, options) {
  const url = typeof input === 'string' ? input : input.url;
  if (new URL(url, location.href).pathname.endsWith('/index.wasm')) {
    const response = await nativeFetch('index.wasm.gz', options);
    if (!response.ok) return response;
    const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream, {headers: {'Content-Type':'application/wasm'}});
  }
  return nativeFetch(input, options);
};
"""
    text = text.replace('const GODOT_CONFIG =', shim + 'const GODOT_CONFIG =')
text = text.replace("statusProgress.value = current;", "window.pixelLoad?.progress(current, total);\n\t\t\t\t\tstatusProgress.value = current;") if 'window.pixelLoad?.progress(current, total)' not in text else text
text = text.replace("setStatusMode('hidden');", "Promise.resolve(window.pixelLoad?.finish()).then(() => setStatusMode('hidden'));") if 'window.pixelLoad?.finish()' not in text else text


page.write_text(text, encoding="utf-8")


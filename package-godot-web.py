"""Package a Godot web export for static hosts with per-file size limits."""
from pathlib import Path
import gzip
root=Path(__file__).resolve().parent/"village-web"
wasm=root/"index.wasm"
packed=root/"index.wasm.gz"
if wasm.exists():
    with wasm.open("rb") as source, gzip.open(packed,"wb",compresslevel=9) as out:
        while chunk:=source.read(1024*1024): out.write(chunk)
    wasm.unlink()
page=root/"index.html"
text=page.read_text(encoding="utf-8")
marker="const GODOT_CONFIG ="
if "/* compressed-wasm */" not in text:
    shim="""/* compressed-wasm */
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
    text=text.replace(marker,shim+marker)
    page.write_text(text,encoding="utf-8")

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
text=text.replace('<html lang="en">','<html lang="es">')
text=text.replace('<img id="status-splash" class="show-image--true fullsize--true use-filter--true" src="index.png" alt="">',
    '<div id="studio-loader" role="status"><span class="loader-mark">AI</span><strong>Preparando la villa</strong><small>AI technologies</small></div>')
if "/* studio-loader */" not in text:
    css="""/* studio-loader */
#status { background: radial-gradient(ellipse at 50% 42%, #33243d, #17121e 55%, #100d18); }
#studio-loader { display:flex; flex-direction:column; align-items:center; gap:10px; color:#fff0dc;
 font:16px system-ui,sans-serif; }
#studio-loader .loader-mark { display:grid; place-items:center; width:66px; height:66px;
 border-radius:20px; background:linear-gradient(145deg,#a74b43,#d49a55 55%,#63855c);
 box-shadow:0 0 32px #dc9a5340; font-weight:800; font-size:25px; animation:studio-pulse 1.6s ease-in-out infinite alternate; }
#studio-loader small { color:#c8b5c8; }
#status-progress { width:min(220px,65%); height:5px; bottom:calc(50% - 105px); accent-color:#dfa76b; }
@keyframes studio-pulse { to { transform:scale(1.06); } }
@media(prefers-reduced-motion:reduce) { #studio-loader .loader-mark { animation:none; } }
"""
    text=text.replace("</style>",css+"</style>",1)
page.write_text(text,encoding="utf-8")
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

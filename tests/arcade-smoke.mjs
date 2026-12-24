import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const read = file => readFile(file, "utf8");
const [html, catalog] = await Promise.all(["arcade.html", "app.js"].map(read));
if (html.includes('id="godot-village"')) {
  assert.match(html, /village-web\/index.html/);
  assert.doesNotMatch(html, /village-host\.js|village-command/);
  const godot = await read("godot-village/village.gd");
  assert.doesNotMatch(godot, /button\("Preguntar a la villa"/);
  assert.doesNotMatch(godot, /button\("(Herramientas|Pausa)"/);
  assert.doesNotMatch(html, /arcade-classic/);
  assert.match(await read("godot-village\/village.gd"), /JavaScriptBridge/);
  console.log("Villa Godot verificada sin versión clásica.");
  process.exit(0);
}
assert.match(html, /class="world-canvas"/);
assert.match(html, /src="world\.js/);
assert.doesNotMatch(html, /src="arcade\.js|id="player"|id="game-grid"/);
assert.match(html, /Preguntar a la IA/);
assert.doesNotMatch(catalog, /Serpiente|Rompe bloques|Defensa espacial|Memoria|2048|Pong/);
assert.fail("La villa Godot debe estar disponible.");
console.log("Zona de juegos y catálogo sin minijuegos.");

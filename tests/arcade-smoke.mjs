import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const read = file => readFile(file, "utf8");
const [html, catalog, world] = await Promise.all(["arcade.html", "app.js", "world.js"].map(read));
if (html.includes('id="godot-village"')) {
  assert.match(html, /village-web\/index.html/);
  assert.match(html, /Preguntar a la villa/);
  assert.match(await read("arcade-classic.html"), /class="world-canvas"/);
  assert.match(await read("godot-village\/village.gd"), /JavaScriptBridge/);
  console.log("Villa Godot y respaldo clásico verificados.");
  process.exit(0);
}
assert.match(html, /class="world-canvas"/);
assert.match(html, /src="world\.js/);
assert.doesNotMatch(html, /src="arcade\.js|id="player"|id="game-grid"/);
assert.match(html, /Preguntar a la IA/);
assert.doesNotMatch(catalog, /Serpiente|Rompe bloques|Defensa espacial|Memoria|2048|Pong/);
assert.match(world, /canvas|getContext/);
console.log("Zona de juegos y catálogo sin minijuegos.");

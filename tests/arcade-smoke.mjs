import {readFile,access} from "node:fs/promises";
import assert from "node:assert/strict";
const html=await readFile("arcade.html","utf8");
const js=await readFile("arcade-classic.js","utf8");
assert.match(html,/arcade-classic\.js/);
assert.doesNotMatch(html,/godot|village-web|Preguntar|Herramientas|Pausa/i);
assert.doesNotMatch(js,/WebAssembly|VillageLife|villageCommand|fetch\(/);
for(const file of ["landscape.webp","tree.png","sun-pixel.png","moon-pixel.png"]) await access("assets/village/"+file);
console.log("Villa clasica sin Godot ni IA verificada.");

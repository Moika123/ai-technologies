const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const expected={"index.html":"home.css","apps.html":"catalog.css","asistente.html":"assistant-page.css","privacidad.html":"privacy-page.css","arcade.html":"pixel.css"};
for(const [page,style] of Object.entries(expected)){
 const html=fs.readFileSync(page,"utf8");
 if(page==="arcade.html" && html.includes('id="godot-village"')){
  assert(fs.existsSync("village-web/index.html"));
  assert.doesNotMatch(html, /village-host\.js/);
  continue;
 }
 const sheets=[...html.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"/g)].map(m=>m[1].split("?")[0]);
 assert(sheets.includes(style),page);
 assert.equal(new Set(sheets).size,sheets.length,page+" duplicate");
 assert(sheets.length<=2,page+" too many style sheets");
 for(const sheet of sheets)assert(fs.existsSync(path.join(".",sheet)),sheet);
}
console.log("Estructura de estilos verificada en las cinco páginas.");

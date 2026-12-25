const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const expected={"index.html":["styles.css","home.css","intro-prerender.css"],"apps.html":["styles.css","catalog.css"],"asistente.html":["styles.css","assistant-page.css","intro-prerender.css"],"privacidad.html":["styles.css","privacy-page.css"],"arcade.html":["styles.css"]};
for(const [page,required] of Object.entries(expected)){
 const html=fs.readFileSync(page,"utf8");
 const sheets=[...html.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"/g)].map(m=>m[1].split("?")[0]);
 assert.equal(new Set(sheets).size,sheets.length,page+" duplicate");
 for(const sheet of required)assert(sheets.includes(sheet),page+": "+sheet);
 for(const sheet of sheets)assert(fs.existsSync(path.join(".",sheet)),sheet);
}
console.log("Estilos y referencias de las páginas verificados.");

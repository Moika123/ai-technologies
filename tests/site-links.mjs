import {readFile,access} from "node:fs/promises";
import {resolve,dirname} from "node:path";
import assert from "node:assert/strict";
const pages=["index.html","apps.html","asistente.html","arcade.html","privacidad.html"];
for(const page of pages){
 const html=await readFile(page,"utf8");
 assert.equal((html.match(/<h1(?:\s|>)/gi)||[]).length,1,page+" debe tener un H1");
 for(const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)){
  const url=match[1];
  if(/^(?:#|\/|[a-z][a-z\d+.-]*:)/i.test(url))continue;
  const path=decodeURIComponent(url.split(/[?#]/)[0]);
  if(path)await access(resolve(dirname(page),path));
 }
}
console.log("Enlaces locales y encabezados verificados.");

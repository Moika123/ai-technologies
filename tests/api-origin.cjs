const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const source=fs.readFileSync("assistant.js","utf8");
const start=source.indexOf("// GitHub Pages serves static files");
const end=source.indexOf("\n",source.indexOf("const sharedAiEndpoint",start));
assert(start>=0&&end>start);
const setup=source.slice(start,end);
for(const [hostname,origin,expected] of [
 ["moika123.github.io","https://moika123.github.io","https://ai-technologies.pages.dev/api/chat"],
 ["ai-technologies.pages.dev","https://ai-technologies.pages.dev","https://ai-technologies.pages.dev/api/chat"],
 ["localhost","http://localhost:8000","http://localhost:8000/api/chat"],
 ["example.com","https://example.com","https://example.com/api/chat"]
]){
 const actual=vm.runInNewContext(setup+"\nsharedAiEndpoint",{location:{hostname,origin},URL});
 assert.equal(actual,expected);
}
assert.match(source,/const requestEndpoint = activeProvider === "shared" \? sharedAiEndpoint : config\.endpoint/);
console.log("Origen de API compartida y rutas de despliegue verificados.");

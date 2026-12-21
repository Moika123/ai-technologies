import { createServer } from "node:http";
import { readFile, mkdtemp } from "node:fs/promises";
import { resolve, extname, join } from "node:path";
import { tmpdir } from "node:os";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";

const root = process.cwd();
const mime = { ".html":"text/html", ".js":"text/javascript", ".css":"text/css", ".svg":"image/svg+xml" };
const server = createServer(async (req,res) => {
  try {
    const path = resolve(root, "." + new URL(req.url,"http://localhost").pathname);
    if (!path.startsWith(root + "\\") && !path.startsWith(root + "/")) throw Error();
    res.setHeader("Content-Type", mime[extname(path)] || "application/octet-stream");
    res.end(await readFile(path));
  } catch { res.writeHead(404).end(); }
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const base = "http://127.0.0.1:" + server.address().port;
const profile = await mkdtemp(join(tmpdir(),"arcade-chrome-"));
const chrome = spawn(process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  ["--headless=new","--disable-gpu","--remote-debugging-port=0","--user-data-dir="+profile,"about:blank"],{stdio:["ignore","ignore","pipe"]});
let socket;
try {
  const endpoint = await new Promise((resolve,reject)=>{
    let log="";const timer=setTimeout(()=>reject(Error("Chrome no inició: "+log.slice(-300))),15000);
    chrome.on("error",reject);chrome.stderr.on("data",d=>{log+=d;const m=log.match(/DevTools listening on (ws:\/\/[^\s]+)/);if(m){clearTimeout(timer);resolve(m[1]);}});
  });
  const port = new URL(endpoint).port;
  const targets = await (await fetch("http://127.0.0.1:"+port+"/json/list")).json();
  socket = new WebSocket(targets.find(t=>t.type==="page").webSocketDebuggerUrl);
  await new Promise((r,j)=>{socket.onopen=r;socket.onerror=j;});
  let id=0;const pending=new Map(),errors=[];
  socket.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}else if(m.method==="Runtime.exceptionThrown")errors.push(m.params.exceptionDetails.text);};
  const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});socket.send(JSON.stringify({id:n,method,params}));});
  const evaluate=async expression=>{const r=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
  const wait=()=>new Promise(r=>setTimeout(r,500));
  await send("Runtime.enable");await send("Page.enable");
  for(const width of [390,1024]){
    await send("Emulation.setDeviceMetricsOverride",{width,height:800,deviceScaleFactor:1,mobile:width<500});
    await send("Page.navigate",{url:base+"/arcade.html"});
    for(let n=0;n<30;n++){await wait();if(await evaluate("document.querySelectorAll('.game-card').length === 6"))break;}
    assert.equal(await evaluate("document.querySelectorAll('.game-card').length"),6);
    assert.equal(await evaluate("document.documentElement.scrollWidth <= innerWidth"),true);
    for(let i=0;i<6;i++){
      await evaluate("document.querySelectorAll('.game-card')["+i+"].click(); document.querySelector('#start').click()");
      await wait();
      assert.equal(await evaluate("document.querySelector('#overlay').hidden"),true);
      await evaluate("document.querySelector('#restart').click(); document.querySelector('#back').click()");
      assert.equal(await evaluate("document.querySelector('#lobby').hidden"),false);
    }
  }
  await send("Page.navigate",{url:base+"/apps.html"});await wait();
  assert.equal(await evaluate("document.querySelectorAll('.app-card').length"),2);
  await evaluate("document.querySelector('[data-app-open=arcade]').click()");
  assert.equal(await evaluate("document.querySelector('#app-dialog').open"),true);
  assert.equal(await evaluate("document.querySelector('#dialog-content a').getAttribute('href')"),"arcade.html");
  for(const page of ["index.html","asistente.html","privacidad.html"]){
    await send("Page.navigate",{url:base+"/"+page});
    let ready=false;
    for(let i=0;i<20&&!ready;i++){await wait();ready=await evaluate("location.pathname === '/"+page+"' && !!document.querySelector('h1')");}
    assert.equal(ready,true,page);
  }
  assert.deepEqual(errors,[]);
  console.log("Arcade: seis juegos, reinicio, navegación, catálogo y dos tamaños correctos.");
} finally { socket?.close();chrome.kill();server.close(); }

const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const script = fs.readFileSync("service-worker.js", "utf8");
function setup({ storageFails = false, putFails = false, networkFails = false } = {}) {
  const listeners = {}, entries = new Map(), removed = [];
  let fetchCount = 0, claimed = false;
  const cache = {
    match: async req => entries.get(req.url),
    put: async (req, response) => {
      if (putFails) throw Error("quota");
      entries.set(req.url, response);
    }
  };
  const response = { status: 200, type: "basic", headers: new Headers(), clone() { return this; } };
  const self = {
    location: { origin: "https://example.test" },
    addEventListener: (name, cb) => { listeners[name] = cb; },
    skipWaiting: async () => {},
    clients: { claim: async () => { claimed = true; } }
  };
  const caches = {
    open: async () => { if (storageFails) throw Error("storage"); return cache; },
    keys: async () => ["ai-technologies-static-old", "unrelated"],
    delete: async name => { removed.push(name); }
  };
  const fetch = async () => { fetchCount++; if (networkFails) throw Error("network"); return response; };
  vm.runInNewContext(script, { self, caches, fetch, URL });
  function request(path, extra = {}) {
    const req = { url: "https://example.test/" + path, method: "GET",
      headers: new Headers(), ...extra };
    let promise;
    listeners.fetch({ request: req, respondWith: p => { promise = p; } });
    return promise;
  }
  return { request, entries, removed, listeners, get fetchCount() { return fetchCount; },
    get claimed() { return claimed; }, response };
}
(async () => {
  const app = setup();
  await app.request("home.css?v=1");
  await app.request("home.css?v=1");
  assert.equal(app.fetchCount, 1);
  await app.request("home.css");
  await app.request("home.css");
  assert.equal(app.fetchCount, 3, "unversioned assets refresh");
  assert.equal(app.request("api/chat.js"), undefined);
  assert.equal(app.request("home.css", { headers: new Headers({ Range: "bytes=0-5" }) }), undefined);
  assert.equal(app.request("index.html", { mode: "navigate" }), undefined);
  for (const opts of [{storageFails:true}, {putFails:true}]) {
    const failed = setup(opts);
    assert.equal(await failed.request("home.css?v=1"), failed.response);
  }
  let activation;
  app.listeners.activate({ waitUntil: p => { activation = p; } });
  await activation;
  assert.deepEqual(app.removed, ["ai-technologies-static-old"]);
  assert(app.claimed);
  console.log("Caché, aislamiento y tolerancia a fallos verificados.");
})().catch(error => { console.error(error); process.exitCode = 1; });

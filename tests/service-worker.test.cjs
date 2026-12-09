const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const vm = require("node:vm");

function worker() {
  const handlers = {};
  const saved = [];
  const removed = [];
  const state = { ok: true, offline: false };
  const context = vm.createContext({
    URL,
    self: {
      location: { origin: "https://campus.example" },
      addEventListener: (name, handler) => { handlers[name] = handler; },
      skipWaiting() {},
      clients: { claim() {} },
    },
    caches: {
      keys: async () => ["today-board-old", "today-board-v21", "another-app"],
      delete: async (key) => { removed.push(key); },
      open: async () => ({
        addAll: async (files) => { saved.push(...files); },
        put: async (request) => { saved.push(request.url); },
      }),
      match: async () => "offline shell",
    },
    fetch: async () => {
      if (state.offline) throw Error("offline");
      return { ok: state.ok, clone: () => ({}) };
    },
  });
  const path = resolve(__dirname, "../sw.js");
  vm.runInContext(readFileSync(path, "utf8"), context, { filename: path });
  async function emit(name, request) {
    const pending = [];
    let response;
    handlers[name]({
      request,
      waitUntil: (promise) => pending.push(promise),
      respondWith: (promise) => { response = promise; },
    });
    const value = await response;
    await Promise.all(pending);
    return value;
  }
  return { state, saved, removed, emit };
}

test("install caches shell and activation only deletes this app's old caches", async () => {
  const app = worker();
  await app.emit("install");
  assert.ok(app.saved.includes("./index.html"));
  await app.emit("activate");
  assert.deepEqual(app.removed, ["today-board-old"]);
});

test("live feed requests bypass worker and network errors fall back to shell", async () => {
  const app = worker();
  assert.equal(await app.emit("fetch", { method: "GET", cache: "no-store" }), undefined);
  assert.equal(await app.emit("fetch", { method: "POST" }), undefined);
  app.state.offline = true;
  assert.equal(await app.emit("fetch", { method: "GET", url: "https://campus.example/index.html" }), "offline shell");
});

test("only successful same-origin responses are cached", async () => {
  const app = worker();
  await app.emit("fetch", { method: "GET", url: "https://campus.example/app.js" });
  app.state.ok = false;
  await app.emit("fetch", { method: "GET", url: "https://campus.example/missing.js" });
  app.state.ok = true;
  await app.emit("fetch", { method: "GET", url: "https://campus.example.attacker.org/app.js" });
  assert.deepEqual(app.saved, ["https://campus.example/app.js"]);
});

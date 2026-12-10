const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const vm = require("node:vm");

function worker() {
  const handlers = {};
  const saved = [];
  const removed = [];
  const notices = [];
  const opened = [];
  const focused = [];
  const state = { ok: true, offline: false };
  const context = vm.createContext({
    URL,
    self: {
      registration: { showNotification: async (title, options) => notices.push({title, options}) },
      location: { origin: "https://campus.example" },
      addEventListener: (name, handler) => { handlers[name] = handler; },
      skipWaiting() {},
      clients: { claim() {}, matchAll: async () => state.clients || [], openWindow: async url => opened.push(url) },
    },
    caches: {
      keys: async () => ["today-board-old", "today-board-v22", "another-app"],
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
  async function emit(name, request, extra = {}) {
    const pending = [];
    let response;
    handlers[name]({
      request,
      ...extra,
      waitUntil: (promise) => pending.push(promise),
      respondWith: (promise) => { response = promise; },
    });
    const value = await response;
    await Promise.all(pending);
    return value;
  }
  return { state, saved, removed, emit, notices, opened, focused };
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


test("push displays a notification and malformed payload still displays a fallback", async () => {
  const app = worker();
  await app.emit("push", null, { data: { json: () => ({title:"Art club",body:"Meet today",url:"https://attacker.example"}) } });
  assert.equal(app.notices[0].title, "Art club");
  assert.equal(app.notices[0].options.data.url, "/");
  await app.emit("push", null, { data: { json: () => {throw Error();} } });
  await app.emit("push", null);
  assert.equal(app.notices[1].title, "Campus Today");
});
test("notification clicks focus an existing app or open the trusted app URL", async () => {
  const app = worker(); let closed=0, focused=0;
  const notification = { close: () => {closed++;} };
  await app.emit("notificationclick", null, {notification});
  assert.deepEqual(app.opened,["https://campus.example/"]);
  app.state.clients=[{url:"https://campus.example/",focus:async()=>{focused++;}}];
  await app.emit("notificationclick", null, {notification});
  assert.equal(focused,1); assert.equal(closed,2);
});
test("function responses never enter the offline cache", async () => {
  const app=worker();
  assert.equal(await app.emit("fetch",{method:"GET",url:"https://campus.example/.netlify/functions/push-config"}),undefined);
  assert.equal(app.saved.length,0);
});

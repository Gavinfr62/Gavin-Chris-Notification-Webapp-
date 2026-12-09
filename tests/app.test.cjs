const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const vm = require("node:vm");
const { JSDOM } = require("jsdom");

const root = resolve(__dirname, "..");
const html = readFileSync(resolve(root, "index.html"), "utf8");
const source = readFileSync(resolve(root, "app.js"), "utf8");
const feedUrl = "https://example.org/feed.csv";
const weather = {
  current: { time: "2026-12-08T13:15", temperature_2m: 48, weather_code: 2, wind_speed_10m: 6 },
  daily: {
    temperature_2m_max: [52], temperature_2m_min: [35],
    precipitation_probability_max: [20], sunset: ["2026-12-08T17:00"],
  },
  hourly: {
    time: Array.from({ length: 24 }, (_, hour) => "2026-12-08T" + String(hour).padStart(2, "0") + ":00"),
    temperature_2m: Array.from({ length: 24 }, (_, hour) => 30 + hour),
    precipitation_probability: Array(24).fill(10),
  },
};
const csv = "status,board,title,body,tags,priority\napproved,daily,Art meeting,Bring supplies,visual-arts,\napproved,daily,Campus update,Welcome,general,urgent\napproved,daily,Game,Athletics,athletics,";
const emptyCsv = "status,board,title,body,tags,priority\n";

async function settle(window) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (!window.document.querySelector("#refreshButton").disabled) return;
    await new Promise((done) => setImmediate(done));
  }
  throw new Error("Refresh did not finish");
}

async function launch(t, options = {}) {
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only" });
  const { window } = dom;
  window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  window.HTMLDialogElement.prototype.close = function () { this.open = false; };
  t.after(() => window.close());
  const state = {
    feed: options.feed ?? csv, weather, offline: false, calls: [],
    status: 200, delay: null,
  };
  for (const [key, value] of Object.entries(options.saved || {})) {
    window.localStorage.setItem(key, value);
  }
  if (options.storageFails) {
    Object.defineProperty(window, "localStorage", {
      value: { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("full"); } },
    });
  }
  window.CAMPUS_CONFIG = { announcementsFeedUrl: options.url ?? feedUrl };
  window.fetch = async (url, request) => {
    state.calls.push({ url, request });
    if (state.delay) await state.delay;
    if (state.offline) throw new Error("Offline");
    return {
      ok: state.status === 200,
      text: async () => url.includes("open-meteo") ? JSON.stringify(state.weather) : state.feed,
    };
  };
  const context = dom.getInternalVMContext();
  vm.runInContext(source, context, { filename: resolve(root, "app.js") });
  await settle(window);
  return {
    window, state,
    element: (selector) => window.document.querySelector(selector),
    evaluate: (code) => vm.runInContext(code, context),
    refresh: async () => {
      window.document.querySelector("#refreshButton").click();
      await settle(window);
    },
  };
}

test("startup loads the approved feed and rejects draft and blank-title rows", async (t) => {
  const app = await launch(t, { feed: csv + "\napproved,daily,   ,Hidden,general,\ndraft,daily,Draft,Hidden,general," });
  assert.equal(app.element("#boardCount").textContent, "3");
  assert.match(app.element("#boardList").textContent, /Art meeting/);
  assert.doesNotMatch(app.element("#boardList").textContent, /Draft|Hidden/);
  assert.equal(app.element("#feedStatus").textContent, "Live updates");
});

test("CSV parsing handles quoted commas, escaped quotes, CRLF and multiline bodies", async (t) => {
  const app = await launch(t, {
    feed: 'status,board,title,body\r\napproved,daily,"Art, music","Bring ""paint""\nand paper"\r\n',
  });
  app.element("[data-event-index]").click();
  assert.equal(app.element("#eventTitle").textContent, "Art, music");
  assert.equal(app.element("#eventDescription").textContent, 'Bring "paint"\nand paper');
});

test("preferences save, reload, include General, and allow browsing all posts", async (t) => {
  const app = await launch(t);
  // jsdom models the DOM but has no native dialog implementation.
  app.element("#preferencesDialog").showModal = function () { this.open = true; };
  app.element("#preferencesDialog").close = function () { this.open = false; };
  app.element("#preferencesButton").click();
  assert.equal(app.element('input[value="general"]').disabled, true);
  app.element('input[value="visual-arts"]').checked = true;
  app.element("#preferencesForm").dispatchEvent(new app.window.Event("submit", { bubbles: true, cancelable: true }));
  assert.equal(app.element("#boardCount").textContent, "2");
  assert.match(app.element("#boardList").textContent, /Campus update/);
  assert.doesNotMatch(app.element("#boardList").textContent, /Game/);
  const saved = app.window.localStorage.getItem("campus-today-preferences-v1");
  const reopened = await launch(t, { saved: { "campus-today-preferences-v1": saved } });
  assert.equal(reopened.element("#boardCount").textContent, "2");
  reopened.element("#personalizedBoard").click();
  assert.equal(reopened.element("#boardCount").textContent, "3");
});

test("multiple tags match once, legacy categories work, and General-only preferences work", async (t) => {
  const app = await launch(t, {
    feed: "status,title,category,tags\napproved,Combined,,visual-arts;clubs\napproved,Legacy,visual arts,\napproved,General,general,",
    saved: { "campus-today-preferences-v1": '["visual-arts","clubs"]' },
  });
  assert.equal(app.element("#boardCount").textContent, "3");
  assert.equal(app.evaluate('getItemTags({tag:"Services"})[0]'), "student-services");
  app.evaluate('selectedTags=[]; renderBoard()');
  assert.equal(app.element("#boardCount").textContent, "1");
});

test("automatic dates place records in Today, Week and Past, excluding invalid board names", async (t) => {
  const app = await launch(t);
  const result = app.evaluate(`(() => {
    const day = (offset) => { const date = startOfToday(); date.setDate(date.getDate() + offset); return date.toISOString(); };
    return boardFromRows([
      ["status","title","board","date"],
      ["approved","Today","auto",day(0)],
      ["approved","Tomorrow","auto",day(1)],
      ["approved","Yesterday","auto",day(-1)],
      ["approved","Invalid","unknown",day(0)],
    ]);
  })()`);
  assert.equal(result.daily[0].title, "Today");
  assert.equal(result.weekly[0].title, "Tomorrow");
  assert.equal(result.archive[0].title, "Yesterday");
  app.element('[data-board="weekly"]').click();
  assert.equal(app.element('[data-board="weekly"]').getAttribute("aria-selected"), "true");
});

test("urgent notices respect interests, persist across tabs, expire and deduplicate", async (t) => {
  const app = await launch(t, {
    feed: csv + "\napproved,weekly,Campus update,Welcome,general,urgent\napproved,weekly,Sport alert,Changed,athletics,urgent",
    saved: { "campus-today-preferences-v1": '["visual-arts"]' },
  });
  app.element('[data-board="archive"]').click();
  assert.equal(app.element("#urgentBanner").hidden, false);
  assert.equal(app.element("#urgentBannerText").children.length, 1);
  assert.doesNotMatch(app.element("#urgentBannerText").textContent, /Sport alert/);
  app.evaluate('campusBoard.daily[0].priority="urgent"; campusBoard.daily[0].expiresAt="2000-01-01T00:00:00Z"; renderUrgentBanner()');
  assert.doesNotMatch(app.element("#urgentBannerText").textContent, /Art meeting/);
  app.element("#eventDialog").showModal = function () { this.open = true; };
  app.element("[data-urgent-index]").click();
  assert.equal(app.element("#eventTitle").textContent, "Campus update");
});

test("detail windows preserve full text, metadata and safe links", async (t) => {
  const app = await launch(t, {
    feed: "status,title,body,details,date,time,location,submitted_by,url\napproved,Meeting,Short,Long description,2026-12-09,3 PM,Studio,Art Club,https://example.org/register",
  });
  app.element("#eventDialog").showModal = function () { this.open = true; };
  app.element("[data-event-index]")?.click();
  // The dated record may be in another tab depending on the actual test date.
  app.evaluate('openEvent([...campusBoard.daily,...campusBoard.weekly,...campusBoard.archive][0])');
  assert.equal(app.element("#eventDescription").textContent, "Long description");
  assert.match(app.element("#eventMetadata").textContent, /Studio.*Art Club/);
  assert.equal(app.element("#eventLink").href, "https://example.org/register");
  app.evaluate('openEvent({title:"Unsafe",url:"javascript:alert(1)",body:"<img src=x onerror=alert(1)>"})');
  assert.equal(app.element("#eventLink").hidden, true);
  assert.equal(app.element("#eventDescription").querySelector("img"), null);
});

test("announcement HTML is escaped on cards and in urgent notices", async (t) => {
  const app = await launch(t, { feed: "status,title,body,priority\napproved,<img src=x>,<script>alert(1)</script>,urgent" });
  assert.equal(app.element("#boardList").querySelector("img,script"), null);
  assert.equal(app.element("#urgentBannerText").querySelector("img"), null);
  assert.match(app.element("#boardList").textContent, /<img src=x>/);
});

test("failed refresh retains last good data and timestamps; successful empty feed clears it", async (t) => {
  const app = await launch(t);
  const checked = app.evaluate("lastBoardCheck");
  app.state.offline = true;
  await app.refresh();
  assert.equal(app.element("#boardCount").textContent, "3");
  assert.equal(app.evaluate("lastBoardCheck"), checked);
  assert.equal(app.element("#feedStatus").textContent, "Saved posts");
  assert.equal(app.element("#weatherSource").textContent, "Previous weather");
  app.state.offline = false;
  app.state.feed = emptyCsv;
  await app.refresh();
  assert.equal(app.element("#boardCount").textContent, "0");
  assert.equal(app.element("#urgentBanner").hidden, true);
  assert.match(app.element("#boardList").textContent, /No announcements/);
});

test("saved feeds reload only for the matching feed and remove old blank cards", async (t) => {
  const saved = JSON.stringify({
    feedUrl, checkedAt: "2026-12-01T10:00:00Z",
    board: { daily: [{ title: "Saved" }, { title: " " }], weekly: [], archive: [] },
  });
  const app = await launch(t, { feed: "invalid", saved: { "campus-today-board-v1": saved } });
  assert.equal(app.element("#boardCount").textContent, "1");
  assert.match(app.element("#boardList").textContent, /Saved/);
  const other = await launch(t, { url: "https://other.org/feed.csv", feed: "invalid", saved: { "campus-today-board-v1": saved } });
  assert.equal(other.element("#boardCount").textContent, "0");
});

test("JSON feeds ignore empty titles and malformed feeds preserve previous data", async (t) => {
  const app = await launch(t, {
    url: "https://example.org/feed.json",
    feed: JSON.stringify({ daily: [{ title: "JSON post" }, { title: "" }], weekly: [], archive: [] }),
  });
  assert.equal(app.element("#boardCount").textContent, "1");
  app.state.feed = '{"daily":null}';
  await app.refresh();
  assert.equal(app.element("#boardCount").textContent, "1");
  assert.equal(app.element("#feedStatus").textContent, "Saved posts");
});

test("storage errors do not prevent live display or selecting interests", async (t) => {
  const app = await launch(t, { storageFails: true });
  assert.equal(app.element("#boardCount").textContent, "3");
  app.element("#preferencesDialog").showModal = () => {};
  app.element("#preferencesDialog").close = () => {};
  app.element("#preferencesButton").click();
  app.element("#preferencesForm").dispatchEvent(new app.window.Event("submit", { cancelable: true }));
  assert.match(app.element("#preferencesStatus").textContent, /could not save/);
});

test("refresh makes both requests and ignores overlapping attempts", async (t) => {
  const app = await launch(t);
  let release;
  app.state.delay = new Promise((done) => { release = done; });
  app.state.calls = [];
  const first = app.evaluate("refreshAll()");
  await app.evaluate("refreshAll()");
  assert.equal(app.state.calls.length, 2);
  assert.equal(app.element("#refreshButton").disabled, true);
  assert.ok(app.state.calls.every(({ request }) => request.cache === "no-store"));
  release();
  await first;
  assert.equal(app.element("#refreshButton").disabled, false);
});

test("forecast starts at the current hour with matching values", async (t) => {
  const app = await launch(t);
  const cards = app.element("#forecastStrip").children;
  assert.equal(cards.length, 8);
  assert.match(cards[0].textContent, /Now\s+43°/);
  assert.match(cards[1].textContent, /44°/);
  app.evaluate('renderWeather({...currentWeather, current:{...currentWeather.current,time:"2026-12-10T12:00"}})');
  assert.equal(app.element("#forecastStrip").children.length, 0);
});

test("HTTP failures and missing feed are clearly labeled", async (t) => {
  const app = await launch(t, { url: "" });
  assert.equal(app.element("#feedStatus").textContent, "Sample posts");
  assert.match(app.element("#refreshStatus").textContent, /not configured/);
  app.state.status = 500;
  await app.refresh();
  assert.match(app.element("#weatherChecked").textContent, /unavailable/);
});

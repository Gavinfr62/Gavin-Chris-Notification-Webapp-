// Change this name when app files change so phones get the newest version.
const CACHE_NAME = "today-board-v22";

// These are the files saved for faster loading and basic phone support.
const FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./config.js",
  "./announcements.js",
  "./app.js",
  "./push.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  // Save the main app files when the service worker is installed.
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  // Remove older caches so the phone does not keep stale files.
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("today-board-") && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || event.request.cache === "no-store" || new URL(event.request.url).pathname.startsWith("/.netlify/functions/")) return;

  event.respondWith(
    // Try the network first, then fall back to saved files if needed.
    fetch(event.request)
      .then((response) => {
        if (response.ok && new URL(event.request.url).origin === self.location.origin) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)));
        }
        return response;
      })
      .catch(() => caches.match(event.request)),
  );
});

// Web Push wakes this worker even while the app is closed.
self.addEventListener("push", event => {
  let payload = {};
  try { payload = event.data?.json() || {}; } catch { /* Still display a visible fallback. */ }
  event.waitUntil(self.registration.showNotification(String(payload.title || "Campus Today").slice(0,120), {
    body: String(payload.body || "Open Campus Today for an update.").slice(0,240),
    icon: "/icons/icon-192.png", badge: "/icons/icon-192.png",
    tag: String(payload.tag || "campus-update").slice(0,100),
    data: { url: "/" },
  }));
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  event.waitUntil((async () => {
    const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const existing = clients.find(client => new URL(client.url).origin === self.location.origin);
    if (existing) { await existing.focus(); return; }
    await self.clients.openWindow(new URL("/", self.location.origin).href);
  })());
});

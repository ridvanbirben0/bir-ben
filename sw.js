// Bir Ben service worker: önce ağ, çevrimdışıyken önbellek.
const CACHE = "birben-v48";
const SHELL = [
  "./",
  "./index.html",
  "./css/style.css",
  "./js/app.js",
  "./js/fitness.js",
  "./js/cloud.js",
  "./js/theme.js",
  "./js/avatar.js",
  "./js/persona.js",
  "./js/school.js",
  "./js/freedom.js",
  "./js/health.js",
  "./js/projects.js",
  "./js/wallet.js",
  "./js/garage.js",
  "./js/room.js",
  "./js/goals.js",
  "./js/planner.js",
  "./js/barriers.js",
  "./js/nlp.js",
  "./js/prayer.js",
  "./js/exam.js",
  "./js/merge.js",
  "./js/vault.js",
  "./js/sport.js",
  "./fonts/pixelify-sans-latin-500-normal.woff2",
  "./fonts/pixelify-sans-latin-700-normal.woff2",
  "./fonts/pixelify-sans-latin-ext-700-normal.woff2",
  "./fonts/ibm-plex-sans-latin-400-normal.woff2",
  "./fonts/ibm-plex-sans-latin-600-normal.woff2",
  "./js/vendor/supabase.js",
  "./manifest.webmanifest",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data?.text() }; }
  e.waitUntil(
    self.registration.showNotification(d.title || "Bir Ben", {
      body: d.body || "",
      icon: "icons/icon-192.png",
      badge: "icons/icon-192.png",
      tag: d.tag || undefined,
      data: { url: d.url || "./" },
    })
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      const url = e.notification.data?.url || "./";
      for (const c of list) if ("focus" in c) { c.postMessage({ go: url }); return c.focus(); }
      return self.clients.openWindow(url);
    })
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: "no-cache" })
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match("./index.html")))
  );
});

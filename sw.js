"use strict";
/* DayBloom offline shell: cache static assets only, never /api (planner data
   syncs through the backend + localStorage). Network-first for HTML/JS/CSS so
   deploys land immediately; cache-first for images/video. */
const CACHE = "daybloom-shell-v1";
const CORE = ["./", "index.html", "app.js", "style.css",
  "public/realistic/banner-morning.webp", "public/realistic/banner-evening.webp",
  "public/realistic/banner-night.webp", "public/realistic/orchard.webp"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()).catch(() => {}));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/") || url.pathname.endsWith(".mp4")) return;
  const isMedia = /\.(webp|png|jpg|jpeg|svg)$/.test(url.pathname);
  if (isMedia) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return r;
    })));
    return;
  }
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
    return r;
  }).catch(() => caches.match(e.request).then(hit => hit || caches.match("index.html"))));
});

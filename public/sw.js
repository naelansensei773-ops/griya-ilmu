const CACHE_NAME = "griya-ilmu-v1";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(clients.claim());
});

self.addEventListener("fetch", (event) => {
  // Biarkan browser mengambil dari jaringan secara normal
  // (Ini service worker minimal agar browser mengizinkan fitur "Install App")
  event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
});
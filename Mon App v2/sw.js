const CACHE_NAME = "momoquiz-v1";

const ASSETS = [
  "index.html",
  "styles.css",
  "script.js",
  "manifest.json",
  "icons/icon-72.png",
  "icons/icon-96.png",
  "icons/icon-128.png",
  "icons/icon-144.png",
  "icons/icon-152.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "categories/maths.json",
  "categories/geographie.json",
  "categories/culture.json",
  "categories/general.json",
  "categories/cyber.json",
  "categories/football.json"
];

// INSTALLATION
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ASSETS);
    })
  );
});

// ACTIVATION
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) return caches.delete(key);
        })
      );
    })
  );
});

// FETCH (MODE OFFLINE)
self.addEventListener("fetch", event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      return (
        response ||
        fetch(event.request).catch(() => caches.match("index.html"))
      );
    })
  );
});

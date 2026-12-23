const CACHE_NAME = "libas-mobile-v42";
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./categories.js",
  "./parchi.js",
  "./name_suggest.js",
  "./sync.js",
  "./app.js",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./assets/collar_watermark.png",
  "./assets/banner_6.jpeg",
  "./assets/cat_suit.png",
  "./assets/cat_vascat.png",
  "./assets/cat_coat.png",
  "./assets/cat_shirt.png",
  "./assets/cat_pant.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Never cache Supabase/API live sync calls
  if (url.hostname.includes("supabase.co") || url.pathname.startsWith("/api/")) {
    return;
  }
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((resp) => {
        if (resp && resp.status === 200 && url.origin === self.location.origin) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return resp;
      }).catch(() => caches.match("./index.html"));
    })
  );
});

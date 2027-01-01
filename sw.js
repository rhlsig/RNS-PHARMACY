const RNS_CACHE_NAME = "rns-pharmacy-pwa-v9-logo";
const STATIC_ASSETS = ["./", "./index.html", "./manifest.json", "./logo.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(RNS_CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== RNS_CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = req.url || "";
  if (/appwrite\.io|api\.groq\.com|qrserver\.com/i.test(url)) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const clone = res.clone();
          caches.open(RNS_CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});

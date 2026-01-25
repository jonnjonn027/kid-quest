const CACHE_NAME = "quest-board-v26";
const ASSETS = [
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.json",
  "./assets/Emitter.png",
  "./assets/hilt.png",
  "./assets/Pommel.png",
  "./assets/Kyber.png",
  "./assets/saber.png",
  "./assets/wand.png",
  "./assets/hat.jpg",
  "./assets/mcg.png",
  "./assets/wizard.png",
  "./assets/castle.png",
  "./assets/DiscoMilliesabers.mp4",
  "./assets/Kid Wizard.mp4",
  "./assets/Magic Castle.mp4",
  "./assets/Wizard background.mp4",
  "./assets/starwars bg2.mp4",
  "./assets/finale-assembly.mp4",
  "./assets/hyperspace-loop.mp4",
  "./assets/blade.svg",
  "./assets/hyperspace-poster.svg",
  "./assets/Short.mp3",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

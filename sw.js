/* Tempo service worker. BUMP THE CACHE NAME ON EVERY DEPLOY (e.g. tempo-v1 -> tempo-v2). */
const CACHE = "tempo-v11";
const SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./store.js",
  "./site.js",
  "./manifest.json",
  "./favicon-32.png",
  "./favicon.ico",
  "./apps.html",
  "./baseline-test.html",
  "./drills.html",
  "./evidence.html",
  "./map.html",
  "./plan.html",
  "./progress.html",
  "./progress.js",
  "./repos.html",
  "./research-speed-reading.html",
  "./review-capiomind-pace.html",
  "./social.html",
  "./sources.html",
  "./test.js",
  "./videos.html",
  "./visuals.html",
  "./visuals.js"
];
const WARM = [
  "./apple-touch-icon.png",
  "./assets/expansion-map.mmd",
  "./assets/expansion-map.png",
  "./assets/expansion-map.webp",
  "./assets/expansion-map.avif",
  "./assets/photos/alsager-library.jpg",
  "./assets/photos/alsager-library.webp",
  "./assets/photos/alsager-library.avif",
  "./assets/photos/crocodile-menu.jpg",
  "./assets/photos/crocodile-menu.webp",
  "./assets/photos/crocodile-menu.avif",
  "./assets/photos/garden-cafe.jpg",
  "./assets/photos/garden-cafe.webp",
  "./assets/photos/garden-cafe.avif",
  "./assets/photos/mile-end.jpg",
  "./assets/photos/mile-end.webp",
  "./assets/photos/mile-end.avif",
  "./assets/photos/penzance-library.jpg",
  "./assets/photos/penzance-library.webp",
  "./assets/photos/penzance-library.avif",
  "./assets/photos/ventnor-bus.jpg",
  "./assets/photos/ventnor-bus.webp",
  "./assets/photos/ventnor-bus.avif",
  "./content/README.md",
  "./content/apps-and-tools.md",
  "./content/drills.md",
  "./content/drills/baseline-test.md",
  "./content/evidence.md",
  "./content/expansion-map.md",
  "./content/plan.md",
  "./content/progress/log.md",
  "./content/repos.md",
  "./content/research/speed-reading-evidence.md",
  "./content/reviews/capiomind-pace.md",
  "./content/social.md",
  "./content/videos-and-creators.md",
  "./favicon-48.png",
  "./icon-192-maskable.png",
  "./icon-192.png",
  "./icon-512-maskable.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith("tempo-") && k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
  // Warm the rest after the shell is ready, so the first visit is not competing with photos.
  setTimeout(() => {
    caches.open(CACHE).then((cache) => cache.addAll(WARM).catch(function () {}));
  }, 4000);
});

function isPage(req) {
  return req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html");
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  const fromCache = () =>
    caches.match(req, { ignoreSearch: true }).then((c) => c || (req.mode === "navigate" ? caches.match("./index.html") : undefined));

  if (isPage(req)) {
    event.respondWith(
      caches.open(CACHE).then((cache) =>
        cache.match(req, { ignoreSearch: true }).then((cached) => {
          const network = fetch(req).then((res) => {
            if (res && res.ok) cache.put(req, res.clone());
            return res;
          }).catch(() => cached || fromCache());
          return cached || network;
        })
      )
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const network = fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      });
      return cached || network.catch(() => fromCache());
    })
  );
});

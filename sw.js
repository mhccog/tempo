/* Tempo service worker. BUMP THE CACHE NAME ON EVERY DEPLOY (e.g. tempo-v1 -> tempo-v2). */
const CACHE = "tempo-v10";
const ASSETS = [
  "./",
  "./app.js",
  "./apple-touch-icon.png",
  "./apps.html",
  "./assets/expansion-map.mmd",
  "./assets/expansion-map.png",
  "./assets/photos/alsager-library.jpg",
  "./assets/photos/crocodile-menu.jpg",
  "./assets/photos/garden-cafe.jpg",
  "./assets/photos/mile-end.jpg",
  "./assets/photos/penzance-library.jpg",
  "./assets/photos/ventnor-bus.jpg",
  "./baseline-test.html",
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
  "./drills.html",
  "./evidence.html",
  "./favicon-32.png",
  "./favicon-48.png",
  "./favicon.ico",
  "./icon-192-maskable.png",
  "./icon-192.png",
  "./icon-512-maskable.png",
  "./icon-512.png",
  "./index.html",
  "./manifest.json",
  "./map.html",
  "./plan.html",
  "./progress.html",
  "./progress.js",
  "./site.js",
  "./repos.html",
  "./research-speed-reading.html",
  "./review-capiomind-pace.html",
  "./social.html",
  "./sources.html",
  "./store.js",
  "./styles.css",
  "./test.js",
  "./videos.html",
  "./visuals.html",
  "./visuals.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith("tempo-") && k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // Network first, so a new deploy shows up straight away; fall back to the saved copy
  // after 3 seconds on a weak signal, or straight away when offline.
  const fromCache = () =>
    caches.match(req, { ignoreSearch: true }).then((c) => c || (req.mode === "navigate" ? caches.match("./index.html") : undefined));
  const network = fetch(req).then((res) => {
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then((cache) => cache.put(req, copy));
    }
    return res;
  });
  const timeout = new Promise((resolve) =>
    setTimeout(() => fromCache().then((c) => c && resolve(c)), 3000)
  );
  event.respondWith(Promise.race([network, timeout]).catch(() => fromCache()));
});

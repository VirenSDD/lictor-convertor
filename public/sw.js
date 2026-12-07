// Offline support: serve the app from cache, refresh it in the background.
const CACHE = "lictor-v2";
const LANGUAGE_PAGES = ["/en", "/es"];
const LAST_LANGUAGE_PAGE = "/__last-language-page";
const CORE = [
  ...LANGUAGE_PAGES,
  "/lictor-256.webp",
  "/manifest.webmanifest",
  "/icon-192.png",
  "/icon-512.png",
  "/icon-maskable-512.png",
  "/apple-touch-icon.png",
  "/favicon.ico",
];

async function precache() {
  const cache = await caches.open(CACHE);
  await cache.addAll(CORE);
  // Also cache the JS/CSS the pages reference
  const pages = await Promise.all(LANGUAGE_PAGES.map(async (page) => (await cache.match(page)).text()));
  const assets = pages.flatMap((html) =>
    [...html.matchAll(/\/_next\/static\/[^"'\s)\\]+[^"'\s)\\/]/g)].map((m) => m[0]),
  );
  await Promise.all([...new Set(assets)].map((u) => cache.add(u).catch(() => {})));
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// The page sends the URLs it loaded (fonts, etc.) so they are cached too
self.addEventListener("message", (event) => {
  if (event.data?.type !== "cache-urls") return;
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all(
        event.data.urls.map((u) =>
          cache.match(u).then((hit) => hit || cache.add(u).catch(() => {})),
        ),
      ),
    ),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;

  // Page: cached copy instantly, update in the background
  if (req.mode === "navigate") {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        if (!LANGUAGE_PAGES.includes(url.pathname)) {
          try {
            return await fetch(req);
          } catch {
            const last = await cache.match(LAST_LANGUAGE_PAGE);
            return Response.redirect(last ? await last.text() : LANGUAGE_PAGES[0]);
          }
        }
        cache.put(LAST_LANGUAGE_PAGE, new Response(url.pathname));
        const cached = await cache.match(url.pathname);
        const fresh = fetch(req)
          .then((res) => {
            if (res.ok) cache.put(url.pathname, res.clone());
            return res;
          })
          .catch(() => cached);
        if (cached) {
          event.waitUntil(fresh);
          return cached;
        }
        return fresh;
      }),
    );
    return;
  }

  // Everything else: cache first (Next assets are content-hashed)
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(req);
      if (cached) return cached;
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    }),
  );
});

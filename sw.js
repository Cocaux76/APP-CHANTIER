/* Suivi chantier Rue des Capucins — version 501e29f9fce7 */
const CACHE = "capucins-501e29f9fce7";
const FICHIERS = ["./","./index.html","./manifest.webmanifest","./icone-180.png","./icone-192.png","./icone-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((cles) => Promise.all(cles.filter((c) => c !== CACHE).map((c) => caches.delete(c))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  const cle = req.mode === "navigate" ? "./index.html" : req;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const enCache = await cache.match(cle, { ignoreSearch: true });
      const reseau = fetch(req)
        .then((rep) => {
          if (rep.ok) cache.put(cle, rep.clone());
          return rep;
        })
        .catch(() => undefined);
      if (enCache) {
        e.waitUntil(reseau);
        return enCache;
      }
      return (await reseau) || new Response("Hors connexion", { status: 503 });
    }),
  );
});

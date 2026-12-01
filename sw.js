// 오프라인 캐시 — 선교지에서 인터넷이 약해도 열리도록 전부 미리 저장합니다.
const V = "ilocos52-v10";
const CORE = ["./", "index.html", "style.css", "data.js", "app.js", "manifest.json", "icons/icon-192.png", "icons/icon-512.png"];
const IMGS = ["map","nagsurot1","nagsurot2","farola1","farola2","farola3","malengleng1","malengleng2","s07a","s07b","s07c","s09a","s09b","s11a","s11b","s12b","s13a","s13b","s13c","s08a","s08b","pg10","pg12","pg14","pg15","pg18","pg19","pg20b","pg22","pg23","pg24","pg28","pg29","pg30","sc_haneul","sc_majimak","sc_juin","sc_gang","sc_nal","sc_cheot1","sc_cheot2","sc_sigan","sc_eunhye","sc_judasi","sc_onsesang","sc_hamkke","sc_majung","sc_abeoji","sc_gog","sc_giv","sc_stillk","sc_songchuk","sc_salamat","sc_mahal"].map(n => `img/${n}.jpg`);

self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll([...CORE, ...IMGS])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => {
      const copy = r.clone(); caches.open(V).then(c => c.put(e.request, copy)); return r;
    }).catch(() => caches.match("index.html")))
  );
});

// 오프라인 캐시 — 선교지에서 인터넷이 약해도 열리도록 전부 미리 저장합니다.
const V = "ilocos52-v14";
const CORE = ["./", "index.html", "style.css", "data.js", "app.js", "manifest.json", "icons/icon-192.png", "icons/icon-512.png"];
const IMGS = ["map","nagsurot1","nagsurot2","farola1","farola2","farola3","malengleng1","malengleng2","s07a","s07b","s07c","s09a","s09b","s11a","s11b","s12b","s13a","s13b","s13c","s08a","s08b","pg10","pg12","pg14","pg15","pg18","pg19","pg20b","pg22","pg23","pg24","pg28","pg29","pg30","lyr_haneul","lyr_majimak","lyr_juin","lyr_gang","lyr_nal","lyr_cheot1","lyr_cheot2","lyr_sigan","lyr_eunhye","lyr_judasi","lyr_onsesang","lyr_hamkke","lyr_majung","lyr_abeoji","lyr_gog","lyr_giv","lyr_stillk","lyr_songchuk","lyr_salamat","lyr_mahal"].map(n => `img/${n}.jpg`);

self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => Promise.all([...CORE, ...IMGS].map(u => fetch(u, { cache: "reload" }).then(r => { if (!r.ok) throw 0; return c.put(u, r); })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const isCode = u => //(index.html|style.css|data.js|app.js|manifest.json)?$/.test(new URL(u).pathname);
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  if (isCode(e.request.url)) {   // 코드는 온라인이면 항상 최신본, 오프라인이면 저장본
    e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => {
      const copy = r.clone(); caches.open(V).then(c => c.put(e.request, copy)); return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(h => h || caches.match("index.html"))));
    return;
  }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => {
      const copy = r.clone(); caches.open(V).then(c => c.put(e.request, copy)); return r;
    }).catch(() => caches.match("index.html")))
  );
});

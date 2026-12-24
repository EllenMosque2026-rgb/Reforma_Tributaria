/* Uso sem internet. Busca sempre a versão nova e usa a cópia salva se a rede falhar. */
const COPIA = "cnpj-tecnico-v1";
const ARQUIVOS = ["./", "index.html", "style.css", "dados.js", "regras.js", "app.js", "manifest.webmanifest", "dm-sans.woff2", "playfair.woff2", "icon-192.png", "icon-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(COPIA).then((c) => c.addAll(ARQUIVOS))); self.skipWaiting(); });
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("cnpj-tecnico-") && k !== COPIA).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(COPIA).then((x) => x.put(e.request, c))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

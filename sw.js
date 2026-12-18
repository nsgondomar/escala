/* Escala NS · Gondomar — guarda a página de entrada no telemóvel para abrir mesmo sem internet.
   A escala em si vem sempre do Google quando há ligação; sem ligação, a página mostra a escala guardada. */
const CACHE = 'escala-ns-v1';
const FICHEIROS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHEIROS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;          // o Google (escala) passa sempre direto
  if (r.mode === 'navigate') {                                                   // a página: primeiro a internet, senão a guardada
    e.respondWith(fetch(r).then(x => { const c = x.clone(); caches.open(CACHE).then(k => k.put('./index.html', c)); return x; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r, {ignoreSearch: true}).then(x => x || fetch(r)));
});

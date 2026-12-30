// Guarda los archivos de la app para que abra rápido y funcione sin conexión.
// Primero intenta la red, así siempre ves la última versión publicada.
const CACHE = 'pys-v37';
const ARCHIVOS = ['./', './index.html', './styles.css', './app.js', './config.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './mascota.jpg', './mascota-saluda.jpg', './mascota-pin.jpg', './pochoclo.png', './mascota-guino.jpg', './mascota-triste.jpg', './mascota-pochoclos.jpg', './mascota-festeja.jpg', './mascota-piensa.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(r => { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});

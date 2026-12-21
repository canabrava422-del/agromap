/* Agromap — service worker
 * - App shell: stale-while-revalidate (abre al instante, incluso sin red)
 * - Teselas del mapa: cache-first, se guardan al verlas (y con "Descargar zona")
 * Para publicar una versión nueva basta subir cambios; si cambias los archivos
 * del shell, sube también VERSION para limpiar la caché anterior.
 */
const VERSION = 'v1.20.0';
const SHELL_CACHE = 'mp-shell-' + VERSION;
const TILE_CACHE = 'mp-tiles-v1';
const MAX_TILES = 4000;
const TILE_HOSTS = ['server.arcgisonline.com', 'tile.openstreetmap.org'];
const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './vendor/leaflet.js',
  './vendor/leaflet-rotate.js',
  './vendor/leaflet.css',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(SHELL_CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith('mp-shell-') && k !== SHELL_CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

let putCount = 0;
async function trimTiles() {
  const cache = await caches.open(TILE_CACHE);
  const keys = await cache.keys();
  const extra = keys.length - MAX_TILES;
  for (let i = 0; i < extra; i++) await cache.delete(keys[i]);
}

async function tileHandler(req) {
  const cache = await caches.open(TILE_CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res && res.ok && res.type !== 'opaque') {
      cache.put(req, res.clone());
      if (++putCount % 50 === 0) trimTiles();
    }
    return res;
  } catch (err) {
    return Response.error();
  }
}

async function shellHandler(req) {
  const cache = await caches.open(SHELL_CACHE);
  const hit = await cache.match(req, { ignoreSearch: true });
  const network = fetch(req)
    .then((res) => {
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    })
    .catch(() => null);
  if (hit) {
    network.catch(() => {});
    return hit;
  }
  const res = await network;
  if (res) return res;
  if (req.mode === 'navigate') {
    const fallback = await cache.match('./index.html');
    if (fallback) return fallback;
  }
  return Response.error();
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (TILE_HOSTS.includes(url.hostname)) {
    e.respondWith(tileHandler(req));
    return;
  }
  if (url.origin === self.location.origin) {
    e.respondWith(shellHandler(req));
  }
});

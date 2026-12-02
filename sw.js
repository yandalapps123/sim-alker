// ============================================================================
// SERVICE WORKER SIM-ALKER PWA
// - App shell: network-first (selalu ambil versi terbaru, fallback cache saat offline)
// - Library CDN (Tailwind, FontAwesome, Chart.js, dll): stale-while-revalidate
// - Panggilan API (Apps Script & Supabase): TIDAK di-cache (selalu ke jaringan)
// Naikkan CACHE_VERSION setiap kali Anda mengubah file di repo.
// ============================================================================
var CACHE_VERSION = 'v1.5.1';
var SHELL_CACHE = 'sim-alker-shell-' + CACHE_VERSION;
var CDN_CACHE = 'sim-alker-cdn-' + CACHE_VERSION;

var SHELL_FILES = [
  './',
  './index.html',
  './config.js',
  './gas-bridge.js',
  './pwa.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/logo.png'
];

var CDN_HOSTS = [
  'cdn.tailwindcss.com',
  'cdn.jsdelivr.net',
  'cdnjs.cloudflare.com',
  'code.jquery.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'lh3.googleusercontent.com'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(function (cache) { return cache.addAll(SHELL_FILES); })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k !== SHELL_CACHE && k !== CDN_CACHE;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return; // POST ke GAS tidak disentuh

  var url = new URL(req.url);

  // Jangan cache API backend
  if (url.hostname.indexOf('script.google.com') !== -1 ||
      url.hostname.indexOf('script.googleusercontent.com') !== -1 ||
      url.hostname.indexOf('supabase.co') !== -1) {
    return;
  }

  // App shell (same-origin): network-first
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(SHELL_CACHE).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          return hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined);
        });
      })
    );
    return;
  }

  // CDN: stale-while-revalidate
  if (CDN_HOSTS.indexOf(url.hostname) !== -1) {
    event.respondWith(
      caches.open(CDN_CACHE).then(function (cache) {
        return cache.match(req).then(function (hit) {
          var network = fetch(req).then(function (res) {
            if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
            return res;
          }).catch(function () { return hit; });
          return hit || network;
        });
      })
    );
  }
});

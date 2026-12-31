/* Fang & Glam — Offline-First Service Worker for PWA & Google Play TWA */

const CACHE_NAME = 'fang-and-glam-v1';
const PRECACHE_URLS = [
  './',
  './index.html',
  './styles.css',
  './privacy.html',
  './manifest.json',
  './js/app.js',
  './js/data.js',
  './js/renderer.js',
  './js/audio.js',
  './assets/bg-hallway.jpg',
  './assets/bg-prom.jpg',
  './assets/bg-vanity.jpg',
  './assets/bg-runway.jpg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon-512-maskable.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});

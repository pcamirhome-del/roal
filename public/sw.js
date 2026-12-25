/*
 * Strict Cache-First Offline Service Worker for "حرف ورقم".
 * Pre-caches the entire app shell and hashed Vite assets on install so repeat
 * visits read 100% from local device cache with near-zero Vercel bandwidth.
 */

const CACHE_VERSION = 'harf-wa-raqm-v1';

const APP_SHELL_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
  '/apple-touch-icon.png',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
];

/**
 * Discovers hashed /assets/*.js and /assets/*.css URLs referenced inside
 * index.html so they are pre-cached immediately during SW install.
 */
function extractHtmlAssets(htmlText) {
  const urls = new Set();
  const attrRegex = /(?:src|href)=["'](\/assets\/[^"']+)["']/g;
  let match;
  while ((match = attrRegex.exec(htmlText)) !== null) {
    urls.add(match[1]);
  }
  return Array.from(urls);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_VERSION);
      await cache.addAll(APP_SHELL_ASSETS);

      try {
        const res = await fetch('/index.html', {cache: 'no-cache'});
        if (res.ok) {
          const htmlText = await res.clone().text();
          await cache.put('/index.html', res);
          const bundleAssets = extractHtmlAssets(htmlText);
          if (bundleAssets.length > 0) {
            await cache.addAll(bundleAssets);
          }
        }
      } catch {
        // Offline install fallback: core shell entries are already cached
      }

      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== CACHE_VERSION)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const {request} = event;

  // Ignore non-GET requests and cross-origin requests
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_VERSION);

      // Strict Cache-First: serve directly from device cache without hitting server
      const cached = await cache.match(request, {ignoreSearch: false});
      if (cached) {
        return cached;
      }

      // Navigation fallback to cached app shell
      if (request.mode === 'navigate') {
        const shell = await cache.match('/index.html');
        if (shell) {
          return shell;
        }
      }

      // Only fetch on true cache miss, then store permanently in cache
      try {
        const networkResponse = await fetch(request);
        if (networkResponse && networkResponse.status === 200) {
          await cache.put(request, networkResponse.clone());
        }
        return networkResponse;
      } catch {
        if (request.mode === 'navigate') {
          const fallback = await cache.match('/index.html');
          if (fallback) return fallback;
        }
        return new Response('Offline', {
          status: 503,
          statusText: 'Service Unavailable',
        });
      }
    })(),
  );
});

/* 青果巷摆摊 v1.0.1 在线试玩：把豆包 CDN 上的 Web zip 缓存在本机浏览器，再以同源静态文件方式提供给 Godot。 */
const VERSION = 'v1.0.1-20270101-1940';
const CACHE = 'qingguo-web-' + VERSION;
const BASE = '/play/';
const FILES = [
  'index.html',
  'index.js',
  'index.wasm',
  'index.pck',
  'index.png',
  'index.icon.png',
  'index.apple-touch-icon.png',
  'index.audio.worklet.js',
  'index.audio.position.worklet.js',
];

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key.startsWith('qingguo-web-') && key !== CACHE)
        .map((key) => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(BASE)) return;

  const rest = url.pathname.slice(BASE.length);
  const name = rest === '' ? 'index.html' : rest;
  if (!FILES.includes(name)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(new URL('/__game/' + name, self.location.origin).href);
    if (cached) return cached;
    if (name === 'index.html' || name === 'index.js' || name === 'index.wasm') {
      return new Response('', { status: 302, headers: { Location: '/' } });
    }
    return new Response('', { status: 404 });
  })());
});


/* かなクエスト Service Worker — 離線快取 */
const CACHE = 'kanaquest-v14';
const ASSETS = [
  './',
  './index.html',
  './data.js',
  './kana2.js',
  './content.js',
  './vocab2.js',
  './grammar2.js',
  './talk2.js',
  './read2.js',
  './exam2.js',
  './exam3.js',
  './safe.js',
  './art.js',
  './tabs.js',
  './app.js',
  './games.js',
  './classic/index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-180.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 網路優先：有網路就抓最新版並更新快取；沒網路（離線）才用快取，避免更新後還看到舊版
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request).then(c => c || caches.match('./index.html')))
  );
});

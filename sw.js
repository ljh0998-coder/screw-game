// 인터넷이 없어도 열리게 저장해 둔다. 인터넷이 되면 늘 새 버전을 먼저 받는다
const CACHE = 'screw-game-fdcaf6b9ad', ALL = new URL('all/', location.href).pathname;
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-mask.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
// 같은 주소(아이디.github.io)의 다른 사이트 것은 건드리지 않는다
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('screw-game-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith(ALL)) return; // all/ 은 따로 설치하는 다른 버전
  const page = e.request.mode === 'navigate', key = page ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), old = await c.match(key);
    if (old && !page) return old;
    const net = fetch(page ? './' : e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) e.waitUntil(c.put(key, r.clone())); return r; });
    if (!old) return net;
    // 느리거나 끊긴 곳에서는 3초만 기다리고 저장해 둔 것으로 연다
    return Promise.race([net.then((r) => (r.ok ? r : old), () => old), new Promise((r) => setTimeout(() => r(old), 3000))]);
  })());
});

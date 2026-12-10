// 앱 껍데기 캐시: 화면·그림은 네트워크 우선(새 버전·새 그림 바로 반영), 안 되면 캐시로 오프라인 코딩
// 다른 게임과 같은 주소(origin)라 캐시 저장소를 함께 쓴다. 지울 때는 자기 이름(solsol-coding-)으로 시작하는 것만 지운다
const CACHE = 'solsol-coding-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './logo-96.png', './icon-512.png', './levels.js?v=1', './art/acorn.webp?v=1', './art/bush.webp?v=1', './art/flower.webp?v=1', './art/house.webp?v=1', './art/log.webp?v=1', './art/mushroom.webp?v=1', './art/rock.webp?v=1', './art/sq-dizzy.webp?v=1', './art/sq-down.webp?v=1', './art/sq-happy.webp?v=1', './art/sq-left.webp?v=1', './art/sq-right.webp?v=1', './art/sq-up.webp?v=1', './art/star.webp?v=1'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('solsol-coding-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    // GitHub Pages 는 10분 캐시를 주므로 브라우저 캐시를 건너뛰고 서버에 확인한다(바뀐 게 없으면 304)
    fetch(new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }))
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html')))
  );
});

// 앱 껍데기 캐시: 화면·그림은 네트워크 우선(새 버전·새 그림 바로 반영), 안 되면 캐시로 오프라인 학습
// 다른 게임과 같은 주소(origin)라 캐시 저장소를 함께 쓴다. 지울 때는 자기 이름(solsol-eng-)으로 시작하는 것만 지운다
const CACHE = 'solsol-eng-v5';
const SHELL = ['./', './index.html', './manifest.webmanifest', './logo-96.png', './icon-512.png', './lessons.js?v=1', './voice-map.js?v=1', './voice.aac?v=1', '../common/lang.js?v=4', './art/happy.webp?v=2', './art/oops.webp?v=2'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('solsol-eng-') && k !== CACHE).map((k) => caches.delete(k))))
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

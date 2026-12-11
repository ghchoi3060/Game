// 앱 껍데기 캐시: 화면은 네트워크 우선(새 버전 바로 반영), 안 되면 캐시로 오프라인 봇 대국
// 체스와 같은 주소(origin)라 캐시 저장소를 함께 쓴다. 지울 때는 자기 이름(solsol-janggi-)으로 시작하는 것만 지운다
const CACHE = 'solsol-janggi-v17';
const SHELL = ['./', './index.html', './engine.js?v=1', './manifest.webmanifest', './logo-96.png', './icon-512.png', './pieces/cho-1.webp?v=3', './pieces/cho-2.webp?v=3', './pieces/cho-3.webp?v=3', './pieces/cho-4.webp?v=3', './pieces/cho-5.webp?v=3', './pieces/cho-6.webp?v=3', './pieces/cho-7.webp?v=3', './pieces/han-1.webp?v=3', './pieces/han-2.webp?v=3', './pieces/han-3.webp?v=3', './pieces/han-4.webp?v=3', './pieces/han-5.webp?v=3', './pieces/han-6.webp?v=3', './pieces/han-7.webp?v=3'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('solsol-janggi-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 빨리 열기(2026-12-12 사용자: 처음 로딩이 오래 걸림). 예전에는 파일마다 서버 확인을 기다려(네트워크 우선) 폰에서 화면이 늦게 떴다.
// ① 주소에 ?v= 가 있는 파일: 버전이 바뀌면 주소가 바뀌므로 캐시에 있으면 바로 쓴다
// ② 화면(HTML): 서버 확인은 1.5초까지만 기다리고, 늦으면 캐시를 먼저 보여 준다(새 것은 뒤에서 받아 다음에 열 때 반영)
// ③ 버전 없는 .json(그림 목록 등)은 서버 먼저, 그 밖(버전 없는 그림 등): 캐시가 있으면 바로 쓰고 뒤에서 새로 받아 둔다
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const put = (res) => { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; };
  const net = () => fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' })).then(put);
  if (url.searchParams.has('v')) { e.respondWith(caches.match(req).then((r) => r || net())); return; }
  if (req.mode === 'navigate') {
    const fresh = net();
    e.waitUntil(fresh.catch(() => {}));
    e.respondWith(new Promise((ok) => {
      let done = false; const give = (r) => { if (!done && r) { done = true; ok(r); } };
      const t = setTimeout(() => caches.match(req).then(give), 1500);
      fresh.then((r) => { clearTimeout(t); give(r); })
        .catch(() => caches.match(req).then((r) => { clearTimeout(t); if (r) give(r); else caches.match('./index.html').then((x) => { if (x) give(x); else { done = true; ok(Response.error()); } }); }));
    }));
    return;
  }
  if (url.pathname.endsWith('.json')) { e.respondWith(net().catch(() => caches.match(req))); return; }   // 버전 없는 데이터(색칠 그림 목록 등)는 서버 먼저
  e.respondWith(caches.match(req).then((r) => { const f = net().catch(() => r); if (r) { e.waitUntil(f); return r; } return f; }));
});

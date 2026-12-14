// 게임 모음(솔솔게임) 앱 껍데기 캐시. 홈 화면 앱으로 설치되게 하고, 게임 모음 페이지 파일만 맡는다.
// 범위가 저장소 전체(./)라 게임 페이지 요청도 여기로 올 수 있는데, 게임 폴더는 각자 sw 가 있으니 여기서는 손대지 않는다(respondWith 안 함).
const CACHE = 'solsol-hub-v5';
const SHELL = ['./', './index.html', './jw.html', './games.js?v=3', './manifest.webmanifest', './manifest-jw.webmanifest', './icon-512.png', './logo-96.png'];
const MINE = new Set(SHELL.map((p) => new URL(p, self.location).href));
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('solsol-hub-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// 빨리 열기(2026-12-12 사용자: 처음 로딩이 오래 걸림). 예전에는 파일마다 서버 확인을 기다려(네트워크 우선) 폰에서 화면이 늦게 떴다.
// ① 주소에 ?v= 가 있는 파일: 버전이 바뀌면 주소가 바뀌므로 캐시에 있으면 바로 쓴다
// ② 화면(HTML): 서버 확인은 1.5초까지만 기다리고, 늦으면 캐시를 먼저 보여 준다(새 것은 뒤에서 받아 다음에 열 때 반영)
// ③ 버전 없는 .json(그림 목록 등)은 서버 먼저, 그 밖(버전 없는 그림 등): 캐시가 있으면 바로 쓰고 뒤에서 새로 받아 둔다
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || !MINE.has(url.href)) return;
  // 빈 응답(2026-12-14 GitHub Pages가 첫 화면을 0바이트로 내보낸 일)은 저장하지도, 화면으로 쓰지도 않는다
  const empty = (res) => !res || !res.ok || res.headers.get('content-length') === '0';
  const put = (res) => { if (!empty(res)) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; };
  const net = () => fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' })).then(put);
  if (url.searchParams.has('v')) { e.respondWith(caches.match(req).then((r) => r || net())); return; }
  if (req.mode === 'navigate') {
    const fresh = net();
    e.waitUntil(fresh.catch(() => {}));
    e.respondWith(new Promise((ok) => {
      let done = false; const give = (r) => { if (!done && r) { done = true; ok(r); } };
      const t = setTimeout(() => caches.match(req).then((c) => { if (!empty(c)) give(c); }), 1500);
      fresh.then((r) => { if (empty(r)) return caches.match(req).then((c) => { clearTimeout(t); give(c && !empty(c) ? c : r); }); clearTimeout(t); give(r); })
        .catch(() => caches.match(req).then((r) => { clearTimeout(t); if (r) give(r); else caches.match('./index.html').then((x) => { if (x) give(x); else { done = true; ok(Response.error()); } }); }));
    }));
    return;
  }
  if (url.pathname.endsWith('.json')) { e.respondWith(net().catch(() => caches.match(req))); return; }   // 버전 없는 데이터(색칠 그림 목록 등)는 서버 먼저
  e.respondWith(caches.match(req).then((r) => { const f = net().catch(() => r); if (r) { e.waitUntil(f); return r; } return f; }));
});

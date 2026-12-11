// 게임 모음(솔솔게임) 앱 껍데기 캐시. 홈 화면 앱으로 설치되게 하고, 게임 모음 페이지 파일만 맡는다.
// 범위가 저장소 전체(./)라 게임 페이지 요청도 여기로 올 수 있는데, 게임 폴더는 각자 sw 가 있으니 여기서는 손대지 않는다(respondWith 안 함).
const CACHE = 'solsol-hub-v2';
const SHELL = ['./', './index.html', './jw.html', './games.js?v=2', './manifest.webmanifest', './manifest-jw.webmanifest', './icon-512.png', './logo-96.png'];
const MINE = new Set(SHELL.map((p) => new URL(p, self.location).href));
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('solsol-hub-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !MINE.has(e.request.url)) return;
  e.respondWith(fetch(new Request(e.request.url, { cache: 'no-cache' })).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return res; })
    .catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html'))));
});

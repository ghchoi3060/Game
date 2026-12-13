// 숨은그림 배경음악 확인: 새 판마다 다음 곡(bgm-hide1~3 + game·toon·movie 6곡), 6곡 돌면 처음으로, 한 판이 3분 넘으면 다음 곡. 곡 파일이 다 받아지는지.
// 실행: node tools/test/test-hidden-sound.mjs
import { serve, launch, sleep, until } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const { server, base } = await serve(root);
const b = await launch(); let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
const p = await b.page(base + '/' + encodeURIComponent('숨은그림') + '/?test=1'); await sleep(800);
await p.ev(`localStorage.clear();localStorage.setItem('hidden.seenManual','true');location.reload();1`); await sleep(1500);
await p.ev(`document.getElementById('manualBg').hidden=true;document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));SolsolSound.unlock&&SolsolSound.unlock();1`);
const seen = [];
for (let k = 0; k < 7; k++) {
  const last = seen[seen.length - 1] || '';
  await p.ev(`__H.newGame('easy');1`);
  const m = await until(() => p.ev(`(function(){var s=SolsolSound._state();return s.music&&s.music!=='${last}'?s.music:'';})()`), 8000, 200);
  seen.push(m); await sleep(300);
}
ok(seen.every(Boolean), '새 판마다 음악: ' + seen.join(' → '));
ok(new Set(seen.slice(0, 6)).size === 6 && seen[6] === seen[0], '6곡을 차례로 돌고 처음으로');
ok(['bgm-hide1', 'bgm-hide2', 'bgm-hide3'].every((t) => seen.includes(t)), '새 곡 3개 포함');
const before = seen[6];
await p.ev(`__H.ageTrack(181000);1`);
const after = await until(() => p.ev(`(function(){var s=SolsolSound._state();return s.music&&s.music!=='${before}'?s.music:'';})()`), 9000, 300);
ok(!!after, '3분 지나면 다음 곡: ' + before + ' → ' + after);
const sizes = await p.ev(`Promise.all(['hide1','hide2','hide3'].map(function(n){return fetch('../common/sounds/bgm-'+n+'.aac').then(function(r){return r.ok?r.arrayBuffer():new ArrayBuffer(0);}).then(function(a){return a.byteLength;});}))`);
ok(sizes.every((s) => s > 100000), '곡 파일 받기: ' + sizes.map((s) => (s / 1024 | 0) + 'KB').join(', '));
const lens = await p.ev(`['bgm-hide1','bgm-hide2','bgm-hide3'].map(function(k){return (SOLSOL_MUSIC_MAP[k]||0).toFixed(2);})`);
ok(lens.every((l) => +l > 15), '반복 구간 길이(초): ' + lens.join(', '));
await b.close(); server.close(); process.exit(fail ? 1 : 0);

// 색칠 소리 확인: 그림을 열 때마다 배경음악이 다음 곡으로(bgm-color1~4 → bgm-toon), 감탄 음성은 색칠 전용 여자 목소리 묶음(voice.aac)으로 재생.
// 실행: node tools/test/test-color-sound.mjs
import { serve, launch, sleep, until } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const { server, base } = await serve(root);
const b = await launch(); let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
const p = await b.page(base + '/' + encodeURIComponent('색칠') + '/?test=1');
await sleep(600);
await p.ev(`localStorage.clear();localStorage.setItem('color.seenManual','true');localStorage.setItem('color.last',JSON.stringify({lv:'easy',th:'all'}));location.reload();1`);
await sleep(1500);
await until(() => p.ev(`document.querySelectorAll('.pcard').length`), 5000, 200);
// 첫 터치(소리 잠금 풀기)
await p.ev(`document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));SolsolSound.unlock&&SolsolSound.unlock();1`);
const seen = [];
for (let k = 0; k < 6; k++) {
  const ids = await p.ev(`[].map.call(document.querySelectorAll('.pcard'),function(c){return c.dataset.id;})`);
  await p.ev(`document.querySelector('.pcard[data-id="${ids[k % ids.length]}"]').click();1`);
  const last = seen[seen.length - 1] || '';
  const m = await until(() => p.ev(`(function(){var s=SolsolSound._state();return s.music&&s.music!=='${last}'?s.music:'';})()`), 8000, 200);
  seen.push(m);
  await p.ev(`document.getElementById('backBtn').click();1`);
  await sleep(500);
}
ok(seen.every(Boolean), '그림 열 때 음악 재생: ' + seen.join(' → '));
ok(new Set(seen).size === 5 && seen[5] === seen[0], '열 때마다 다음 곡, 5곡 돌고 처음으로');
ok(seen.slice(0, 5).some((s) => s === 'bgm-toon') && seen.filter((s) => /^bgm-color[1-4]$/.test(s)).length >= 4, '색칠 곡 4개 + 휘파람 곡');
const vm = await p.ev(`window.COLOR_VOICE_MAP?Object.keys(COLOR_VOICE_MAP).filter(function(k){return k.charAt(0)!=='_';}).length:0`);
ok(vm === 11, '색칠 음성 지도 ' + vm + '개');
const loaded = await until(() => p.ev(`__C.cv().buf?__C.cv().buf.duration:0`), 8000, 200);
ok(loaded > 15, '색칠 음성 묶음 받음 ' + (+loaded).toFixed(1) + '초');
const said = await p.ev(`__C.cvSay(['Wow!','Perfect!'])&&__C.cv().src.length`);
ok(said === 2, '감탄 음성 2개를 색칠 묶음으로 재생 예약');
const miss = await p.ev(`__C.PRAISE.concat(['Wow!','Perfect!','Fantastic!']).filter(function(w){return !COLOR_VOICE_MAP[w];})`);
ok(miss.length === 0, '칭찬 문구가 모두 음성 묶음에 있음' + (miss.length ? ' (없음: ' + miss.join(',') + ')' : ''));
await b.close(); server.close();
console.log(fail ? fail + '개 실패' : '모두 통과'); process.exit(fail ? 1 : 0);

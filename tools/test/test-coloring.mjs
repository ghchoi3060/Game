// 색칠 확인: 그림 고르기 → 그림 열기(칸 지도 읽기가 정확한지) → 틀린 색은 안 칠해짐 → 모든 칸을 화면 누르기로 칠함 → 완성 창 → 갤러리.
// 실행: node tools/test/test-coloring.mjs [그림 id] (headless Chrome). 그림 id 를 안 주면 목록의 첫 그림
import { serve, launch, sleep, until } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { readFileSync } from 'node:fs';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const index = JSON.parse(readFileSync(join(root, '색칠', 'pics', 'index.json'), 'utf8'));
const id = process.argv[2] || index.pics[0].id, meta = index.pics.find((p) => p.id === id);
const { server, base } = await serve(root);
const b = await launch(); let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
const p = await b.page(base + '/' + encodeURIComponent('색칠') + '/?test=1');
await sleep(600);
await p.ev(`localStorage.clear();localStorage.setItem('color.seenManual','true');localStorage.setItem('color.last',JSON.stringify({lv:'${meta.lv}',th:'all'}));location.reload();1`);
await sleep(1500);
const cards = await until(() => p.ev(`document.querySelectorAll('.pcard').length`), 5000, 200);
ok(cards > 0, '그림 카드 ' + cards + '장');
await p.shot(join(here, 'color-pick.png'));
await p.ev(`document.querySelector('.pcard[data-id="${id}"]').click();1`);
const ready = await until(() => p.ev(`__C.P.D&&__C.P.D.id==='${id}'&&document.getElementById('loading').hidden?__C.P.D.paint.length:0`), 15000, 200);
ok(ready === meta.n, '그림 열림, 칠할 칸 ' + ready + '/' + meta.n);
// 칸 지도: 글자 자리 점이 그 칸 번호인지
const bad = await p.ev(`(function(){var D=__C.P.D,b=0;D.r.forEach(function(e,k){if(D.ids[e[2]*D.w+e[1]]!==k+1)b++;});return b;})()`);
ok(bad === 0, '칸 지도 읽기 정확(글자 자리 어긋남 ' + bad + ')');
const sw = await p.ev(`document.querySelectorAll('.sw').length`);
ok(sw > 1, '팔레트 ' + sw + '색');
// 화면 좌표로 누르기
const tap = (expr) => p.ev(`(function(){var P=__C.P,e=${expr};if(!e)return 0;var st=document.getElementById('stage'),r=st.getBoundingClientRect(),x=r.left+P.tx+e[1]*P.z,y=r.top+P.ty+e[2]*P.z;
  ['pointerdown','pointerup'].forEach(function(t){st.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerId:1,isPrimary:true}));});return 1;})()`);
// 틀린 색 칸 누르기 → 안 칠해짐
const wrongR = await p.ev(`(function(){var P=__C.P,D=P.D;for(var i=0;i<D.paint.length;i++){var r=D.paint[i];if(D.r[r-1][0]!==P.sel)return r;}return 0;})()`);
if (wrongR) { await tap(`__C.P.D.r[${wrongR - 1}]`); ok(!(await p.ev(`__C.has(${wrongR})`)), '다른 번호 칸은 안 칠해짐'); }
// 떼기를 못 받은 손가락이 남아도(pointerup 없음) 다음 한 손가락 누르기는 칠해야 한다(2026-12-11 사용자: 확대만 되고 칠이 안 됨)
{ await p.ev(`(function(){var st=document.getElementById('stage'),r=st.getBoundingClientRect();st.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:r.left+20,clientY:r.top+20,pointerId:7,isPrimary:true}));return 1;})()`);
  const rS = await p.ev(`(function(){var P=__C.P,D=P.D;for(var i=D.paint.length-1;i>=0;i--){var r=D.paint[i];if(D.r[r-1][0]===P.sel)return r;}return 0;})()`);
  await p.ev(`(function(){var P=__C.P,e=P.D.r[${rS - 1}],st=document.getElementById('stage'),r=st.getBoundingClientRect(),x=r.left+P.tx+e[1]*P.z,y=r.top+P.ty+e[2]*P.z;
    ['pointerdown','pointerup'].forEach(function(t){st.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerId:8,isPrimary:true}));});return 1;})()`);
  ok(await p.ev(`__C.has(${rS})`), '떼기 놓친 손가락이 있어도 한 손가락 누르기로 칠해짐'); }
// 한 칸 칠하고 3초 → 시간이 쌓이고, 갤러리 '칠하는 중' 액자에 나오고, 누르면 다시 열림
{ const r0 = await p.ev(`(function(){var P=__C.P,D=P.D;for(var i=0;i<D.paint.length;i++){var r=D.paint[i];if(D.r[r-1][0]===P.sel)return r;}return 0;})()`);
  await tap(`__C.P.D.r[${r0 - 1}]`); await sleep(3300);
  const tm = await p.ev(`__C.time()['${id}']||0`); ok(tm >= 2, '칠한 시간 세기 ' + tm + '초');
  await p.ev(`document.getElementById('backBtn').click();document.getElementById('tab-gallery').click();1`); await sleep(500);
  const w = await p.ev(`[document.querySelectorAll('.gal.wip button').length, (document.querySelector('.gal.wip .plate')||{}).textContent]`);
  ok(w[0] === 1 && /초/.test(w[1]), '갤러리 칠하는 중 액자 ' + JSON.stringify(w));
  await p.shot(join(here, 'color-gallery-wip.png'));
  await p.ev(`document.querySelector('.gal.wip button').click();1`);
  ok(await until(() => p.ev(`__C.P.D&&document.getElementById('loading').hidden&&__C.has(${r0})`), 8000, 200), '액자 누르면 이어 칠하기'); }
// 색마다: 팔레트 누르고 → 그 색 칸을 전부 누르기(번호가 작게 보이면 확대 없이도 칸 안 점을 누르면 칠해진다)
const colors = await p.ev(`[].map.call(document.querySelectorAll('.sw'),function(b){return +b.dataset.c;})`);
let half = false;
for (const c of colors) {
  await p.ev(`document.querySelector('.sw[data-c="${c}"]').click();1`);
  const regs = await p.ev(`__C.P.D.paint.filter(function(r){return __C.P.D.r[r-1][0]===${c}&&!__C.has(r);})`);
  for (const r of regs) { await tap(`__C.P.D.r[${r - 1}]`); }
  await sleep(450);
  if (!half) { half = true; await p.shot(join(here, 'color-paint.png')); }
}
const left = await p.ev(`__C.P.D?__C.P.D.paint.filter(function(r){return !__C.has(r);}).length:-1`);
ok(left === 0, '화면 누르기로 모두 칠함(남은 칸 ' + left + ')');
const res = await until(() => p.ev(`!document.getElementById('result').hidden`), 4000, 200);
ok(res, '완성 창');
ok(await p.ev(`!!__C.done()['${id}']`), '완성 기록 저장');
await p.shot(join(here, 'color-done.png'));
await p.ev(`document.querySelector('#resBtns [data-a="gallery"]').click();1`);
await sleep(500);
ok(await p.ev(`document.querySelectorAll('.gal:not(.wip) img').length`) === 1, '갤러리에 1장');
ok(/⏱/.test(await p.ev(`document.querySelector('.gal:not(.wip) .plate').textContent`)), '완성 액자에 칠한 시간');
await p.shot(join(here, 'color-gallery.png'));
// 저장 복원: 다시 열면 갤러리 유지
await p.ev(`location.reload();1`); await sleep(1500);
await p.ev(`document.getElementById('tab-gallery').click();1`); await sleep(400);
ok(await p.ev(`document.querySelectorAll('.gal:not(.wip) img').length`) === 1, '새로고침 뒤에도 갤러리 유지');
const errs = p.logs.filter((l) => /^(EXC|error)/.test(l) && !/supabase|Failed to load resource|net::/i.test(l));
ok(!errs.length, '콘솔 오류 없음' + (errs.length ? ': ' + errs.join(' | ') : ''));
b.close(); server.close();
console.log(fail ? `${fail}개 실패` : '모두 통과'); process.exit(fail ? 1 : 0);

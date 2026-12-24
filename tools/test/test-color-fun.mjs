// 색칠: 익살 칭찬 문구, 아주 작은 칸 말풍선, 완성 창 닫기, 카드의 완성본 미리보기(🖼️) (2026-12-24 사용자)
// 실행: node tools/test/test-color-fun.mjs [그림 id]
import { serve, launch, sleep, until } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { readFileSync } from 'node:fs';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const index = JSON.parse(readFileSync(join(root, '색칠', 'pics', 'index.json'), 'utf8'));
const id = process.argv[2] || index.pics.find((p) => p.lv === 'normal').id, meta = index.pics.find((p) => p.id === id);
const { server, base } = await serve(root);
const b = await launch(); let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
const p = await b.page(base + '/' + encodeURIComponent('색칠') + '/?test=1');
await sleep(600);
await p.ev(`localStorage.clear();localStorage.setItem('color.seenManual','true');localStorage.setItem('color.last',JSON.stringify({lv:'${meta.lv}',th:'all'}));location.reload();1`);
await sleep(1500);
await until(() => p.ev(`document.querySelectorAll('.pcard').length`), 5000, 200);

// 1) 미리보기 버튼
const nCard = await p.ev(`document.querySelectorAll('#grid .pcard').length`), nPeek = await p.ev(`document.querySelectorAll('#grid .peek').length`);
ok(await p.ev(`[...document.querySelectorAll('#grid .peek')].every(b=>b.textContent==='🖼️')`), '버튼 모양 🖼️');
ok(nCard > 0 && nPeek === nCard, '안 칠한 카드마다 🖼️ 버튼 ' + nPeek + '/' + nCard);
await p.ev(`document.querySelector('.peek[data-peek="${id}"]').click();1`);
await sleep(200);
ok(await p.ev(`!document.getElementById('peekBg').hidden`), '🖼️ 누르면 미리보기 창');
ok(await p.ev(`document.getElementById('view-pick').hidden===false&&!(window.__C.P.open)`), '🖼️ 눌러도 색칠판은 안 열림');
await until(() => p.ev(`document.getElementById('peekImg').complete&&document.getElementById('peekImg').naturalWidth`), 5000, 100);
ok(await p.ev(`/\\.webp$/.test(document.getElementById('peekImg').src)&&!/-l\\.webp$/.test(document.getElementById('peekImg').src)&&document.getElementById('peekImg').naturalWidth>0`), '미리보기 = 완성 그림 ' + await p.ev(`document.getElementById('peekImg').src.split('/').pop()`));
for (const scheme of ['light', 'dark']) { await p.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] }); await sleep(150); await p.shot(join(here, 'color-peek-' + scheme + '.png')); }
await p.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
await p.ev(`document.getElementById('peekClose').click();1`);
ok(await p.ev(`document.getElementById('peekBg').hidden`), '닫기로 미리보기 창 닫힘');
await p.ev(`document.querySelector('.peek[data-peek="${id}"]').click();1`); await sleep(100);
await p.ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));1`);
ok(await p.ev(`document.getElementById('peekBg').hidden`), 'Esc 로도 닫힘');
await p.ev(`document.querySelector('.peek[data-peek="${id}"]').click();1`); await sleep(100);
await p.ev(`document.getElementById('peekGo').click();1`);
await until(() => p.ev(`__C.P.D&&__C.P.D.id==='${id}'&&document.getElementById('loading').hidden?1:0`), 15000, 200);
ok(await p.ev(`document.getElementById('peekBg').hidden&&__C.P.open`), '"칠하러 가기"로 그 그림이 열림');

// 2) 아주 작은 칸 말풍선
const tinyInfo = await p.ev(`(function(){var D=__C.P.D,t=D.paint.filter(function(r){return __C.isTiny(D,r);});return {n:t.length,all:D.paint.length,a:D.tinyA};})()`);
console.log('     작은 칸 ' + tinyInfo.n + '/' + tinyInfo.all + ' (넓이 ' + tinyInfo.a + '점 이하)');
ok(tinyInfo.n > 0 && tinyInfo.n <= Math.ceil(tinyInfo.all * 0.07), '작은 칸은 일부만');
const pickR = (tiny) => p.ev(`(function(){var P=__C.P,D=P.D;for(var i=0;i<D.paint.length;i++){var r=D.paint[i],c=D.r[r-1][0];if(!__C.has(r)&&__C.isTiny(D,r)===${tiny}&&P.left[c]>1)return r;}return 0;})()`);
const big = await pickR(false); await p.ev(`__C.fill(${big},150,150);1`); await sleep(100);
ok(!(await p.ev(`document.querySelector('.tiny')`)), '보통 칸은 말풍선 없음');
const tr = await pickR(true);
if (tr) {
  await p.ev(`__C.fill(${tr},180,200);1`); await sleep(500);
  const t = await p.ev(`(function(){var n=document.querySelector('.tiny');return n?n.textContent:''})()`);
  ok(!!t && (await p.ev(`__C.TINY.some(function(x){return x[0]+x[1]===${JSON.stringify(t)};})`)), '작은 칸 칠하면 말풍선: ' + t);
  ok(await p.ev(`!document.querySelector('.yay')`), '말풍선은 큰 칭찬 글자와 다른 것');
  await p.shot(join(here, 'color-tiny.png'));
  await sleep(1600);
  ok(await p.ev(`!document.querySelector('.tiny')`), '말풍선은 잠깐 뒤 사라짐');
} else ok(false, '다른 칸이 남은 작은 칸 찾기');

// 2-1) 한국어 익살 음성(voice-ko.aac): 불러와지고, 녹음한 두 문구는 재생되고 나머지는 false
await p.ev(`document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));SolsolSound.unlock&&SolsolSound.unlock();1`);
await p.ev(`__C.koGet();1`);
const koDur = await until(() => p.ev(`__C.koGet()&&window.__koD===undefined?(__C.koGet().then(function(b){window.__koD=b?b.duration:0;}),0):window.__koD||0`), 8000, 200);
ok(koDur > 1.5, '한국어 음성 묶음 불러옴 ' + (koDur || 0).toFixed(2) + '초');
ok(await p.ev(`__C.koSay('이게 보인다고?!')&&__C.koSay('대박인데?')`), '녹음한 두 문구 재생');
ok(!(await p.ev(`__C.koSay('탐정 출동!')`)), '녹음 없는 문구는 재생 안 함(영어 Wow 로)');
ok(await p.ev(`__C.TINY.filter(function(t){return __C.KO()[t[1]];}).length`) === 2, '말풍선 문구 중 2개에 음성');

// 3) 한 색 다 칠하면 익살 문구
const c0 = await p.ev(`(function(){var P=__C.P;for(var c=0;c<P.left.length;c++)if(P.left[c]>0)return c;})()`);
await p.ev(`(function(){var P=__C.P,D=P.D;D.paint.forEach(function(r){if(D.r[r-1][0]===${c0}&&!__C.has(r))__C.fill(r,150,150);});})();1`);
await sleep(300);
const yt = (await p.ev(`(function(){var n=document.querySelector('.yay');return n?n.textContent:''})()`)).replace(/\u00a0/g, ' ');
ok(await p.ev(`__C.FUN.some(function(w){return ${JSON.stringify(yt)}.indexOf(w)===0;})`) && yt.includes('번 색 끝'), '한 색 다 칠하면 익살 문구: ' + yt);
await p.shot(join(here, 'color-fun-yay.png'));

// 4) 완성 창 닫기
await p.ev(`(function(){var D=__C.P.D;D.paint.forEach(function(r){if(!__C.has(r))__C.fill(r);});})();1`);
await until(() => p.ev(`!document.getElementById('result').hidden`), 5000, 100);
const title = await p.ev(`document.getElementById('resTitle').textContent`);
ok(title.includes('완성'), '완성 제목: ' + title);
ok(await p.ev(`!!document.querySelector('#resBtns [data-a="close"]')`), '완성 창에 닫기 버튼');
await p.shot(join(here, 'color-fun-done.png'));
await p.ev(`document.querySelector('#resBtns [data-a="close"]').click();1`);
ok(await p.ev(`document.getElementById('result').hidden&&__C.P.open`), '닫기 → 창이 닫히고 다 칠한 그림이 보임');

// 5) 다 칠한 그림 카드에는 🖼️ 없음
await p.ev(`__C.showTab('pick');1`); await sleep(400);
ok(await p.ev(`!document.querySelector('.peek[data-peek="${id}"]')&&!!document.querySelector('.pcard[data-id="${id}"]')`), '다 칠한 그림 카드에는 🖼️ 없음');
const errs = await p.ev(`(window.__errs||[]).length`).catch(() => 0);
await p.close(); await b.close?.(); server.close();
console.log(fail ? 'FAIL ' + fail : 'ALL OK'); process.exit(fail ? 1 : 0);

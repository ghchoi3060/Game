// 색칠: 그림의 번호 칸을 길게 누르면 그 번호 색이 골라지고(뗄 때 칠하지 않음), 짧게 누르기는 그대로.
// 밝은 화면에서 '내 사진' 안내 굵은 글씨가 흰색이 아니라 파란색인지(2026-12-24 사용자).
// 실행: node tools/test/test-color-longpress.mjs [그림 id]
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

// 1) 글자 색: 밝은 화면 / 어두운 화면
for (const scheme of ['light', 'dark']) {
  await p.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
  await sleep(200);
  const c = await p.ev(`(function(){var n=document.getElementById('pickNote');n.innerHTML='<b class="bluenote">시험</b>';return getComputedStyle(n.firstChild).color;})()`);
  ok(scheme === 'light' ? c === 'rgb(31, 111, 208)' : c === 'rgb(106, 180, 255)', scheme + ' 화면 안내 글씨 색 ' + c);
}
await p.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
// 실제 '내 사진' 테마 화면의 안내문도 bluenote 를 쓰는지
const src = readFileSync(join(root, '색칠', 'index.html'), 'utf8');
ok(!/color:#fff">사진 그림은/.test(src) && /class="bluenote">사진 그림은/.test(src), '내 사진 안내문이 bluenote 사용');

// 2) 길게 누르기
await until(() => p.ev(`document.querySelectorAll('.pcard').length`), 5000, 200);
await p.ev(`document.querySelector('.pcard[data-id="${id}"]').click();1`);
await until(() => p.ev(`__C.P.D&&__C.P.D.id==='${id}'&&document.getElementById('loading').hidden?1:0`), 15000, 200);
const press = (r, ms, move = 0) => p.ev(`new Promise(function(res){var P=__C.P,e=P.D.r[${r - 1}],st=document.getElementById('stage'),b=st.getBoundingClientRect(),x=b.left+P.tx+e[1]*P.z,y=b.top+P.ty+e[2]*P.z;
  st.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:x,clientY:y,pointerId:3,isPrimary:true}));
  if(${move})st.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX:x+${move},clientY:y,pointerId:3,isPrimary:true}));
  setTimeout(function(){st.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:x+${move},clientY:y,pointerId:3,isPrimary:true}));res(1);},${ms});})`);
// 고른 색이 아닌 빈 칸
const other = () => p.ev(`(function(){var P=__C.P,D=P.D;for(var i=0;i<D.paint.length;i++){var r=D.paint[i],e=D.r[r-1];if(!e[4]&&e[0]!==P.sel&&!__C.has(r))return r;}return 0;})()`);
let r1 = await other(); const c1 = await p.ev(`__C.P.D.r[${r1 - 1}][0]`);
await press(r1, 120); await sleep(100);
ok(await p.ev(`__C.P.sel`) !== c1 && !(await p.ev(`__C.has(${r1})`)), '짧게 누르기: 다른 번호는 색이 안 바뀌고 안 칠해짐');
await press(r1, 650); await sleep(100);
ok(await p.ev(`__C.P.sel`) === c1, '길게 누르기: 그 번호(' + (c1 + 1) + ') 색이 골라짐');
ok(!(await p.ev(`__C.has(${r1})`)), '길게 누르기: 뗄 때 칠하지 않음');
ok(await p.ev(`document.querySelector('.sw[data-c="${c1}"]').getAttribute('aria-pressed')`) === 'true', '팔레트도 그 색이 눌림');
await press(r1, 120); await sleep(100);
ok(await p.ev(`__C.has(${r1})`), '그다음 짧게 누르기로 칠해짐');
// 길게 누르는 동안 끌면(이동) 색이 안 바뀜
const r2 = await other(); const c2 = await p.ev(`__C.P.D.r[${r2 - 1}][0]`);
await press(r2, 650, 30); await sleep(100);
ok(await p.ev(`__C.P.sel`) !== c2, '누른 채 끌면(이동) 색이 안 바뀜');
// 이미 고른 색 칸을 길게 누르면 뗄 때 칠해짐
const r3 = await p.ev(`(function(){var P=__C.P,D=P.D;for(var i=0;i<D.paint.length;i++){var r=D.paint[i],e=D.r[r-1];if(!e[4]&&e[0]===P.sel&&!__C.has(r))return r;}return 0;})()`);
if (r3) { await press(r3, 650); await sleep(100); ok(await p.ev(`__C.has(${r3})`), '고른 색 칸은 길게 눌러도 칠해짐'); }
await p.shot(join(here, 'color-longpress.png'));
await p.close(); await b.close?.(); server.close();
console.log(fail ? 'FAIL ' + fail : 'ALL OK'); process.exit(fail ? 1 : 0);

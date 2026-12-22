// 색칠: 앱이 두 개 열려 있을 때 완성 기록이 지워지지 않는지(2026-12-21 하늘성·큰애 사진 완성이 사라짐).
// 화면 A 가 그림을 칠하는 동안, 다른 화면이 하늘성을 완성해 저장했는데 A 는 그 알림을 놓쳤다(잠든 화면) → A 가 자기 그림을 완성해 저장해도 하늘성 완성이 남아야 한다.
// 실행: node tools/test/test-color-two-tabs.mjs
import { serve, launch, sleep, until } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { readFileSync } from 'node:fs';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const index = JSON.parse(readFileSync(join(root, '색칠', 'pics', 'index.json'), 'utf8'));
const meta = index.pics.filter((p) => p.lv === 'easy').sort((a, b) => a.n - b.n)[0], id = meta.id, SKY = 'fairy-normal-14';
const { server, base } = await serve(root);
const b = await launch(); let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
const p = await b.page(base + '/' + encodeURIComponent('색칠') + '/?test=1');
await sleep(600);
await p.ev(`localStorage.clear();localStorage.setItem('color.seenManual','true');localStorage.setItem('color.last',JSON.stringify({lv:'easy',th:'all'}));location.reload();1`);
await until(() => p.ev(`document.querySelectorAll('.pcard').length`), 5000, 200);
await p.ev(`document.querySelector('.pcard[data-id="${id}"]').click();1`);
ok(await until(() => p.ev(`__C.P.D&&__C.P.D.id==='${id}'&&document.getElementById('loading').hidden?1:0`), 15000, 200), '그림 열림 ' + id + ' (' + meta.n + '칸)');
// 다른 화면이 하늘성 완성을 저장(이 화면은 storage 알림을 못 받은 것처럼: 같은 화면에서 직접 써서 알림이 안 옴)
await p.ev(`(function(){var d=JSON.parse(localStorage.getItem('color.done')||'{}');d['${SKY}']='2026-12-21';localStorage.setItem('color.done',JSON.stringify(d));return 1;})()`);
ok(!(await p.ev(`!!__C.done()['${SKY}']`)), '이 화면 메모리에는 하늘성 완성이 없음(예전 화면 상황)');
const tap = (expr) => p.ev(`(function(){var P=__C.P,e=${expr};if(!e)return 0;var st=document.getElementById('stage'),r=st.getBoundingClientRect(),x=r.left+P.tx+e[1]*P.z,y=r.top+P.ty+e[2]*P.z;
  ['pointerdown','pointerup'].forEach(function(t){st.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerId:1,isPrimary:true}));});return 1;})()`);
const colors = await p.ev(`[].map.call(document.querySelectorAll('.sw'),function(b){return +b.dataset.c;})`);
for (const c of colors) {
  await p.ev(`document.querySelector('.sw[data-c="${c}"]').click();1`);
  const regs = await p.ev(`__C.P.D.paint.filter(function(r){return __C.P.D.r[r-1][0]===${c}&&!__C.has(r);})`);
  for (const r of regs) await tap(`__C.P.D.r[${r - 1}]`);
  await sleep(300);
}
ok(await until(() => p.ev(`!document.getElementById('result').hidden`), 4000, 200), '이 화면 그림 완성');
const saved = await p.ev(`JSON.parse(localStorage.getItem('color.done')||'{}')`);
ok(saved[id] && saved[SKY], '저장된 완성 기록에 둘 다 있음 ' + JSON.stringify(saved));
ok(await p.ev(`!!JSON.parse(localStorage.getItem('color.dt')||'{}')['${id}']`), '완성 시각(color.dt) 저장');
// 화면에 돌아오면 메모리도 다시 읽음
await p.ev(`(function(){var d=JSON.parse(localStorage.getItem('color.done')||'{}');d['animal-easy-16']='2026-12-21';localStorage.setItem('color.done',JSON.stringify(d));document.dispatchEvent(new Event('visibilitychange'));return 1;})()`);
ok(await p.ev(`!!__C.done()['animal-easy-16']`), '화면에 돌아오면 다른 화면의 완성 기록을 메모리로 읽음');
// '처음부터 다시'도 다른 그림 완성을 지우지 않음
await p.ev(`(function(){var d=JSON.parse(localStorage.getItem('color.done')||'{}');d['sea-easy-11']='2026-12-21';localStorage.setItem('color.done',JSON.stringify(d));return 1;})()`);
const again = await p.ev(`(function(){var b=[].find.call(document.querySelectorAll('#result button'),function(x){return x.dataset.a==='again';});if(b){b.click();return 1;}return 0;})()`);
if (again) { await sleep(500); const s2 = await p.ev(`JSON.parse(localStorage.getItem('color.done')||'{}')`); ok(!s2[id] && s2['sea-easy-11'] && s2[SKY], '처음부터 다시: 이 그림만 지우고 다른 완성은 남음'); }
else console.log('(완성 창에 처음부터 다시 버튼이 없어 건너뜀)');
// 예전 화면이 저장해도 다른 화면에서 더 칠한 칸은 남는다(2026-12-22 용 그림 칠한 기록이 사라짐)
const id2 = index.pics.filter((q) => q.lv === 'easy' && q.id !== id).sort((a, b) => a.n - b.n)[0].id;
await p.ev(`document.getElementById('result').hidden=true;__C.open('${id2}');1`);
ok(await until(() => p.ev(`__C.P.D&&__C.P.D.id==='${id2}'&&document.getElementById('loading').hidden?1:0`), 15000, 200), '두 번째 그림 열림 ' + id2);
const c0 = await p.ev(`+document.querySelector('.sw').dataset.c`);
await p.ev(`document.querySelector('.sw[data-c="${c0}"]').click();1`);
const rA = await p.ev(`__C.P.D.paint.filter(function(r){return __C.P.D.r[r-1][0]===${c0};})`);
await tap(`__C.P.D.r[${rA[0] - 1}]`); await sleep(1000);
// 다른 화면이 같은 그림의 다른 칸(${rA[1]})을 칠해 저장
await p.ev(`(function(){var pr=JSON.parse(localStorage.getItem('color.prog')||'{}'),r=${rA[1] || rA[0]},t=atob(pr['${id2}']||''),a=[];for(var i=0;i<=(r>>3);i++)a[i]=t.charCodeAt(i)||0;a[r>>3]|=1<<(r&7);pr['${id2}']=btoa(String.fromCharCode.apply(null,a));localStorage.setItem('color.prog',JSON.stringify(pr));return 1;})()`);
await p.ev(`__C.saveNow();1`);
const both = await p.ev(`(function(){var t=atob(JSON.parse(localStorage.getItem('color.prog'))['${id2}']),h=function(r){return (t.charCodeAt(r>>3)>>(r&7))&1;};return h(${rA[0]})+h(${rA[1] || rA[0]});})()`);
ok(both === 2, '이 화면 칸과 다른 화면 칸 둘 다 저장됨');
await b.close(); server.close();
console.log(fail ? fail + '개 실패' : '모두 통과'); process.exit(fail ? 1 : 0);

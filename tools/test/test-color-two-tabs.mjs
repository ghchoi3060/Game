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
// 다른 화면이 하늘성 완성을 저장(그림마다 기록이 따로라, 이 화면이 몰라도 덮어쓰지 않는다)
await p.ev(`localStorage.setItem('color.p.${SKY}',JSON.stringify({b:'',d:'2026-12-21',t:60,at:Date.now()}));1`);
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
ok(await p.ev(`(__C.rec('${id}')||{}).d&&(__C.rec('${SKY}')||{}).d`), '저장된 기록에 두 그림 완성 다 있음');
// 화면에 돌아오면 다른 화면 기록을 메모리로 읽음
await p.ev(`localStorage.setItem('color.p.animal-easy-16',JSON.stringify({b:'',d:'2026-12-21',t:5,at:Date.now()}));document.dispatchEvent(new Event('visibilitychange'));1`);
ok(await p.ev(`!!__C.done()['animal-easy-16']`), '화면에 돌아오면 다른 화면의 완성 기록을 메모리로 읽음');
// '처음부터 다시'는 그 그림 기록만 바꿈
const again = await p.ev(`(function(){var b=[].find.call(document.querySelectorAll('#result button'),function(x){return x.dataset.a==='again';});if(b){b.click();return 1;}return 0;})()`);
if (again) { await sleep(500); ok(!(await p.ev(`(__C.rec('${id}')||{}).d`)) && await p.ev(`(__C.rec('${SKY}')||{}).d`), '처음부터 다시: 이 그림만 비우고 다른 완성은 남음'); }
else console.log('(완성 창에 처음부터 다시 버튼이 없어 건너뜀)');
// 손대지 않은 예전 화면은 저장하지 않는다(다른 화면에서 더 칠한 기록을 덮지 않음)
const id2 = index.pics.filter((q) => q.lv === 'easy' && q.id !== id).sort((a, b) => a.n - b.n)[0].id;
await p.ev(`document.getElementById('result').hidden=true;__C.open('${id2}');1`);
ok(await until(() => p.ev(`__C.P.D&&__C.P.D.id==='${id2}'&&document.getElementById('loading').hidden?1:0`), 15000, 200), '두 번째 그림 열림 ' + id2);
await p.ev(`localStorage.setItem('color.p.${id2}',JSON.stringify({b:btoa('\\x06'),d:'',t:9,at:Date.now()}));1`);
await p.ev(`__C.saveNow();document.getElementById('backBtn').click();1`); await sleep(300);
ok(await p.ev(`(__C.rec('${id2}')||{}).b`) === await p.ev(`btoa('\\x06')`), '손대지 않은 화면은 다른 화면 기록을 덮지 않음');
// 칠한 화면은 나갈 때 저장(나중에 저장한 쪽)
await p.ev(`__C.open('${id2}');1`);
await until(() => p.ev(`__C.P.D&&__C.P.D.id==='${id2}'&&document.getElementById('loading').hidden?1:0`), 15000, 200);
const c0 = await p.ev(`__C.P.sel`);
const rr = await p.ev(`__C.P.D.paint.filter(function(r){return __C.P.D.r[r-1][0]===${c0}&&!__C.has(r);})[0]`);
await tap(`__C.P.D.r[${rr - 1}]`); await sleep(300);
ok(!(await p.ev(`(function(){var t=atob((__C.rec('${id2}')||{}).b||'');return (t.charCodeAt(${rr}>>3)>>(${rr}&7))&1;})()`)), '칠하는 중에는 아직 저장 안 함');
await p.ev(`document.getElementById('backBtn').click();1`); await sleep(300);
ok(await p.ev(`(function(){var t=atob((__C.rec('${id2}')||{}).b||'');return (t.charCodeAt(${rr}>>3)>>(${rr}&7))&1;})()`) === 1, '뒤로 나갈 때 저장됨(이 화면 칸 포함)');
// 아이폰: 돌아올 때 저장소가 잠깐 빈 것처럼 읽혀도 화면 기록을 버리지 않는다(2026-12-22)
const doneN = await p.ev(`Object.keys(__C.done()).length`);
await p.ev(`(function(){var g=Storage.prototype.getItem,k=Storage.prototype.key,L=Object.getOwnPropertyDescriptor(Storage.prototype,'length');
  Storage.prototype.getItem=function(x){return /^color\\.p\\./.test(x)?null:g.call(this,x);};Storage.prototype.key=function(){return null;};Object.defineProperty(Storage.prototype,'length',{get:function(){return 0;},configurable:true});
  document.dispatchEvent(new Event('visibilitychange'));
  Storage.prototype.getItem=g;Storage.prototype.key=k;Object.defineProperty(Storage.prototype,'length',L);return 1;})()`);
ok(await p.ev(`Object.keys(__C.done()).length`) === doneN && doneN > 0, '저장소가 잠깐 비어 보여도 완성 기록 그대로 ' + doneN);
ok(/안 읽힌 기록/.test(await p.ev(`localStorage.getItem('colorlog')`)), '그런 일이 저장 상태 기록에 남음');
await b.close(); server.close();
console.log(fail ? fail + '개 실패' : '모두 통과'); process.exit(fail ? 1 : 0);

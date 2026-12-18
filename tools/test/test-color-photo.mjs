// 색칠 '내 사진' 확인: 사진 파일 → 폰 안에서 변환 → 카드 → 열기(글자 자리 = 제 칸) → 전부 칠하면 완성 → 새로고침 뒤에도 남음 → 지우기.
// 실행: node tools/test/test-color-photo.mjs [사진 경로] [난이도…]  (사진을 안 주면 tools/coloring/src 의 그림을 흐리게 해서 씀)
import { serve, launch, sleep, until } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve, extname } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const photo = process.argv[2] ? resolve(process.argv[2]) : join(root, 'tools', 'coloring', 'src', 'animal-adv-11.png');
const lvs = process.argv.slice(3).length ? process.argv.slice(3) : ['easy', 'normal', 'adv', 'hard'];
const b64 = readFileSync(photo).toString('base64'), mime = /\.jpe?g$/i.test(photo) ? 'image/jpeg' : 'image/png';
const { server, base } = await serve(root);
const b = await launch(); let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
const p = await b.page(base + '/색칠/index.html?test=1', { width: 412, height: 860, mobile: true });
await sleep(1500);
await p.ev(`localStorage.clear();localStorage.setItem('color.seenManual','true');localStorage.setItem('color.seenRenew','true');localStorage.setItem('color.last',JSON.stringify({lv:'easy',th:'my'}));location.reload();1`);
await sleep(1500);
ok(await p.ev(`!!document.querySelector('.pcard.add')`), '내 사진 칸에 "사진으로 만들기" 카드');
await p.ev(`window.__file=new File([Uint8Array.from(atob('${b64}'),c=>c.charCodeAt(0))],'photo${extname(photo)}',{type:'${mime}'});1`);
for (const lv of lvs) {
  const t0 = Date.now();
  const r = await p.ev(`__MY.convert(__file,'${lv}').then(function(q){return q?[q.id,q.n,q.c,q.J.w,q.J.h]:null;})`, true);
  ok(r, lv + ' 변환 ' + JSON.stringify(r) + ' ' + ((Date.now() - t0) / 1000).toFixed(1) + '초');
  if (!r) continue;
  const id = r[0];
  await p.ev(`document.querySelector('.pcard[data-id="${id}"]').click();1`);
  const ready = await until(() => p.ev(`__C.P.D&&__C.P.D.id==='${id}'&&document.getElementById('loading').hidden?__C.P.D.paint.length:0`), 15000, 200);
  ok(ready === r[1], lv + ' 열림 ' + ready + '칸');
  const bad = await p.ev(`(function(){var D=__C.P.D,b=0;D.r.forEach(function(e,k){if(D.ids[e[2]*D.w+e[1]]!==k+1)b++;});return b;})()`);
  ok(bad === 0, lv + ' 글자 자리 = 제 칸(어긋남 ' + bad + ')');
  const empty = await p.ev(`(function(){var D=__C.P.D,c=new Int32Array(D.n+1);for(var i=0;i<D.ids.length;i++)c[D.ids[i]]++;var e=0;for(var k=1;k<=D.n;k++)if(!c[k])e++;return e;})()`);
  ok(empty === 0, lv + ' 빈 칸 없음(' + empty + ')');
  const thin = await p.ev(`(function(){var D=__C.P.D,m=1e9,c=0,f=0;D.r.forEach(function(e){if(e[4]){f++;return;}if(e[3]<m)m=e[3];if(e[3]<3.4)c++;});return [m,c,f];})()`);
  ok(thin[1] === 0, lv + ' 칠할 칸 가장 작은 글자 반지름 ' + thin[0] + '점, 3.4점 미만 ' + thin[1] + '칸, 미리 칠한 칸 ' + thin[2]);
  await p.shot(join(here, 'color-photo-' + lv + '-blank.png'));
  const tap = (expr) => p.ev(`(function(){var P=__C.P,e=${expr};if(!e)return 0;var st=document.getElementById('stage'),r=st.getBoundingClientRect(),x=r.left+P.tx+e[1]*P.z,y=r.top+P.ty+e[2]*P.z;
    ['pointerdown','pointerup'].forEach(function(t){st.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerId:1,isPrimary:true}));});return 1;})()`);
  const colors = await p.ev(`[].map.call(document.querySelectorAll('.sw'),function(b){return +b.dataset.c;})`);
  for (const c of colors) {
    await p.ev(`document.querySelector('.sw[data-c="${c}"]').click();1`);
    const regs = await p.ev(`__C.P.D.paint.filter(function(r){return __C.P.D.r[r-1][0]===${c}&&!__C.has(r);})`);
    for (const rr of regs) await tap(`__C.P.D.r[${rr - 1}]`);
    await sleep(300);
  }
  const fin = await until(() => p.ev(`!document.getElementById('result').hidden`), 8000, 200);
  const left = await p.ev(`__C.P.D?__C.P.D.paint.filter(function(r){return !__C.has(r);}).length:-1`);
  ok(fin, lv + ' 전부 칠하면 완성 창(남은 칸 ' + left + ')');
  await p.shot(join(here, 'color-photo-' + lv + '-done.png'));
  await p.ev(`document.getElementById('result').hidden=true;document.getElementById('tab-pick').click();1`); await sleep(400);
}
// 새로고침 뒤에도 그 폰에 남아 있음, 서버로 올라가는 localStorage 에는 그림 데이터가 없음
await p.ev(`location.reload();1`); await sleep(2000);
const n = await p.ev(`document.querySelectorAll('.pcard[data-id^="my-"]').length`);
ok(n >= 1, '새로고침 뒤에도 내 사진 그림 ' + n + '장(이 난이도)');
const ls = await p.ev(`(function(){var t=0;for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^color\\./.test(k))t+=(localStorage.getItem(k)||'').length;}return t;})()`);
ok(ls < 20000, '서버로 올라가는 color.* 크기 ' + ls + '자(그림 데이터 없음)');
await p.shot(join(here, 'color-photo-pick.png'));
console.log(fail ? fail + '개 실패' : '모두 통과');
await b.close(); server.close(); process.exit(fail ? 1 : 0);

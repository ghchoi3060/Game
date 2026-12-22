// 색칠 '내 사진' 확인(서버 없이): 가짜 서버(요청 목록·파일)를 끼워 → 기다리는 카드 → 다 된 그림 받기 → 열기·전부 칠해 완성 → 새로고침 뒤에도 남음.
// 먼저 결과 파일이 있어야 한다: tools/coloring/photo-work/test/out (node tools/coloring/photo-jobs.mjs build test)
// 실행: node tools/test/test-color-photo.mjs
import { serve, launch, sleep, until } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const { server, base } = await serve(root);
const b = await launch(); let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
const p = await b.page(base + '/색칠/index.html?test=1', { width: 412, height: 860 });
await sleep(1500);
await p.ev(`localStorage.clear();localStorage.setItem('color.seenManual','true');localStorage.setItem('color.seenRenew','true');localStorage.setItem('color.last',JSON.stringify({lv:'normal',th:'my'}));location.reload();1`);
await sleep(1500);
ok(await p.ev(`!!document.querySelector('.pcard.add:not([data-wait])')`), '"사진 보내기" 카드');
// 가짜 서버: 기다리는 요청 1, 다 된 요청 1(파일은 photo-work/test/out)
const fake = `(function(){var J=[{id:'w1',lv:'normal',status:'wait',created_at:'2026-12-18T01:00:00Z'},{id:'d1',lv:'normal',status:'done',created_at:'2026-12-18T02:00:00Z',done_at:'2026-12-18T02:10:00Z'}];
  var q={select:function(){return q;},order:function(){return Promise.resolve({data:J,error:null});},maybeSingle:function(){return Promise.resolve({data:{locked_until:window.__lock||null},error:null});}};
  return {from:function(){return q;},storage:{from:function(){return {download:function(path){var f=path.split('/')[1];
    return fetch('/tools/coloring/photo-work/${process.env.PHOTO_DIR || 'test'}/out/'+f).then(function(r){if(!r.ok)return {data:null,error:{message:'404'}};return r.blob().then(function(b){return {data:b,error:null};});});}};}}};})()`;
await p.ev(`window.SolsolCloud={enabled:true,ready:Promise.resolve({id:'u'}),client:function(){return window.__fake;},mount:function(){},state:function(){return 'on';},onState:function(){}};window.__fake=${fake};__MY.sync().then(function(){return 1;})`);
await sleep(500);
const st = await p.ev(`[document.querySelectorAll('.pcard[data-wait]').length,document.querySelectorAll('.pcard[data-id^="my-"]').length,__MY.my().length]`);
ok(st[0] === 1, '기다리는 카드 ' + st[0]);
ok(/5분 뒤/.test(await p.ev(`document.querySelector('.pcard[data-wait]').textContent`)), '한도 안 걸림 → 5분 뒤에 다시 확인');
await p.ev(`window.__lock=new Date(Date.now()+36e5).toISOString();__MY.sync().then(function(){return new Promise(function(r){setTimeout(r,300);});})`);
ok(/내일 완성/.test(await p.ev(`document.querySelector('.pcard[data-wait]').textContent`)), '한도 걸림 → 내일 완성돼요');
ok(st[1] === 1 && st[2] === 1, '다 된 그림 받아서 카드 ' + st[1]);
ok(/기계 한 대에 최대 30장/.test(await p.ev(`(document.querySelector('#pickNote b')||{}).textContent`)), '아래 굵은 글씨 30장 안내');
ok(/2\/30장/.test(await p.ev(`document.querySelector('.pcard.add:not([data-wait])').textContent`)), '보낸 수 2/30장 보임');
// 30장이면 사진 고르기 대신 알림
const keep = await p.ev(`JSON.stringify(__MY.jobs())`);
await p.ev(`var a=__MY.jobs().slice();for(var i=0;i<28;i++)a.push({id:'x'+i,lv:'hard',status:'done',created_at:'2026-12-18T03:00:00Z'});__MY.setJobs(a);1`);
ok(/다 찼어요/.test(await p.ev(`document.querySelector('.pcard.add:not([data-wait])').textContent`)), '30장 → 다 찼어요 카드');
await p.ev(`window.__picked=0;document.getElementById('photoIn').click=function(){window.__picked=1;};document.querySelector('.pcard.add:not([data-wait])').click();1`);
ok(!(await p.ev(`window.__picked`)) && /30장까지/.test(await p.ev(`document.getElementById('toast').textContent`)), '30장 → 사진 고르기 안 열고 알림');
await p.ev(`__MY.setJobs(${keep});delete document.getElementById('photoIn').click;1`);
await p.shot(join(here, 'color-photo-pick.png'));
const id = await p.ev(`document.querySelector('.pcard[data-id^="my-"]').dataset.id`);
const n = await p.ev(`__MY.my()[0].n`);
await p.ev(`document.querySelector('.pcard[data-id="${id}"]').click();1`);
const ready = await until(() => p.ev(`__C.P.D&&__C.P.D.id==='${id}'&&document.getElementById('loading').hidden?__C.P.D.paint.length:0`), 15000, 200);
ok(ready === n, '열림 ' + ready + '칸, 선 겹 ' + (await p.ev(`!!__C.P.D.line`)));
const bad = await p.ev(`(function(){var D=__C.P.D,b=0;D.r.forEach(function(e,k){if(D.ids[e[2]*D.w+e[1]]!==k+1)b++;});return b;})()`);
ok(bad === 0, '글자 자리 = 제 칸(어긋남 ' + bad + ')');
await p.shot(join(here, 'color-photo-blank.png'));
const tap = (expr) => p.ev(`(function(){var P=__C.P,e=${expr};if(!e)return 0;var st=document.getElementById('stage'),r=st.getBoundingClientRect(),x=r.left+P.tx+e[1]*P.z,y=r.top+P.ty+e[2]*P.z;
  ['pointerdown','pointerup'].forEach(function(t){st.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerId:1,isPrimary:true}));});return 1;})()`);
let ci = 0; const cols = await p.ev(`[].map.call(document.querySelectorAll('.sw'),function(b){return +b.dataset.c;})`);
for (const c of cols) {
  if (ci++ === Math.floor(cols.length / 2)) await p.shot(join(here, 'color-photo-half.png'));
  await p.ev(`document.querySelector('.sw[data-c="${c}"]').click();1`);
  for (const rr of await p.ev(`__C.P.D.paint.filter(function(r){return __C.P.D.r[r-1][0]===${c}&&!__C.has(r);})`)) await tap(`__C.P.D.r[${rr - 1}]`);
  await sleep(250);
}
ok(await until(() => p.ev(`!document.getElementById('result').hidden`), 8000, 200), '전부 칠하면 완성 창');
// 칠한 칸에는 칸 색이 아니라 일러스트(art.webp)가 그대로(2026-12-21)
ok(await p.ev(`(function(){var P=__C.P,D=P.D;if(!D.photo)return false;var a=P.img.data,b=D.photo,s=0,m=0;for(var i=0;i<D.w*D.h;i+=97){if(!D.own[i])continue;s++;var o=i*4;if(a[o]===b[o]&&a[o+1]===b[o+1]&&a[o+2]===b[o+2])m++;}return m===s&&s>100;})()`), '칠한 칸에 일러스트가 그대로 보임');
await p.shot(join(here, 'color-photo-done.png'));
await p.ev(`document.getElementById('result').hidden=true;document.getElementById('tab-gallery').click();1`); await sleep(500);
ok(await p.ev(`!!document.querySelector('.gal button[data-id="${id}"]')`), '갤러리에 나옴');
// 새로고침(서버 없음) 뒤에도 이 폰에 남음, 서버로 올라가는 color.* 에 그림 데이터 없음
await p.ev(`location.reload();1`); await sleep(2000);
ok(await p.ev(`document.querySelectorAll('.pcard[data-id^="my-"]').length`) === 1, '새로고침 뒤에도 남음(인터넷 없이)');
ok(await p.ev(`!!__C.done()['${id}']`), '새로고침 뒤 완성 기록 남음');
await p.ev(`window.__fake=${fake};1`);
await p.ev(`__MY.fetchJob(window.__fake,{id:'d1',lv:'normal',status:'done',created_at:'2026-12-18T02:00:00Z',done_at:'2026-12-18T02:10:00Z'}).then(function(){return 1;})`);
ok(await p.ev(`!!__C.done()['${id}']&&!!JSON.parse(localStorage.getItem('color.done'))['${id}']`), '같은 판을 다시 받아도 완성 기록 남음(2026-12-22)');
await p.ev(`__MY.fetchJob(window.__fake,{id:'d1',lv:'normal',status:'done',created_at:'2026-12-18T02:00:00Z',done_at:'2026-12-22T00:00:00Z'}).then(function(){return 1;})`);
ok(await p.ev(`!!JSON.parse(localStorage.getItem('color.done'))['${id}']`), "'바꾸기' 표시 없이 done_at 만 바뀌어도 완성 기록 남음");
ok(await p.ev(`__MY.my().length`) === 1, '사진 그림 하나만(중복 없음)');
const ls = await p.ev(`(function(){var t=0;for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^color\\./.test(k))t+=(localStorage.getItem(k)||'').length;}return t;})()`);
ok(ls < 20000, '서버로 가는 color.* ' + ls + '자');
const errs = p.logs.filter((l) => /^(error|EXC)/.test(l) && !/supabase|cloud|photo/.test(l));
ok(!errs.length, '콘솔 오류 없음 ' + errs.slice(0, 3).join(' | '));
console.log(fail ? fail + '개 실패' : '모두 통과');
await b.close(); server.close(); process.exit(fail ? 1 : 0);

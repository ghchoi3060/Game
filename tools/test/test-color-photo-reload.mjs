// 색칠 사진 그림: 새로고침(사파리 뒤로 가기)해도 다시 칠한 칸·완성이 지켜지는지(2026-12-22 가족 사진이 두 번 날아감). 가짜 supabase 로 앱 시작부터 돌린다.
// 먼저 node tools/coloring/photo-jobs.mjs build test 결과(photo-work/test/out)가 있어야 한다. 실행: node tools/test/test-color-photo-reload.mjs
import { serve, launch, sleep, until } from './cdp.mjs';
import { fileURLToPath } from 'node:url'; import { dirname, join } from 'node:path'; const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..'); let fail = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; }; const J_ = (s) => JSON.parse(s);
const { server, base } = await serve(root);
const b = await launch();
const p = await b.page(base + '/' + encodeURIComponent('색칠') + '/?test=1', { width: 412, height: 860 });
// 가짜 supabase(서버 상태는 localStorage __srv 에 — 새로고침에도 유지)
const fake = `(function(){
 function S(){return JSON.parse(localStorage.getItem('__srv')||'{"saves":{},"uid":"u1"}');} function W(s){localStorage.setItem('__srv',JSON.stringify(s));}
 var JOBS=[{id:'fam',lv:'hard',status:'done',created_at:'2026-12-21T13:48:11.409Z',done_at:localStorage.getItem('__dat')||'2026-12-22T00:01:46.816Z',note:null}];
 function q(tbl){var o={select:function(){return o;},eq:function(){return o;},order:function(){return Promise.resolve({data:tbl==='color_photo_jobs'?JOBS:[],error:null});},
   maybeSingle:function(){var s=S();if(tbl==='saves')return Promise.resolve({data:s.saves[s.uid]||null,error:null});return Promise.resolve({data:null,error:null});},
   upsert:function(row){var s=S();s.saves[row.user_id]={data:row.data,updated_at:row.updated_at};W(s);return Promise.resolve({error:null});},
   insert:function(){return Promise.resolve({error:null});}};return o;}
 var client={auth:{getSession:function(){return Promise.resolve({data:{session:{user:{id:S().uid}}}});},signInAnonymously:function(){return Promise.resolve({data:{user:{id:S().uid}}});}},
  from:q,rpc:function(){return Promise.resolve({data:null,error:null});},
  storage:{from:function(){return {download:function(path){var f=path.split('/')[1];return fetch('/tools/coloring/photo-work/test/out/'+f).then(function(r){if(!r.ok)return {data:null,error:{message:'404'}};
    if(f==='pic.json')return r.json().then(function(J){J.replace=true;J.done='2026-12-22';return {data:new Blob([JSON.stringify(J)]),error:null};});
    return r.blob().then(function(b){return {data:b,error:null};});});}};}}};
 window.supabase={createClient:function(){return client;}};
})();`;
await p.send('Page.addScriptToEvaluateOnNewDocument', { source: fake });
await p.ev(`localStorage.clear();localStorage.setItem('color.seenManual','true');localStorage.setItem('color.seenRenew','true');localStorage.setItem('color.last',JSON.stringify({lv:'hard',th:'my'}));indexedDB.deleteDatabase('solsol-color-my');location.reload();1`);
await sleep(4000);
const id = await p.ev(`(document.querySelector('.pcard[data-id^="my-"]')||{dataset:{}}).dataset.id`);
const st = () => p.ev(`(function(){var r=JSON.parse(localStorage.getItem('color.p.${id}')||'null')||{},t=atob(r.b||''),c=0;for(var i=0;i<t.length;i++){var v=t.charCodeAt(i);while(v){c+=v&1;v>>=1;}}return JSON.stringify({done:r.d||'',prog:c,at:r.at,card:(document.querySelector('.pcard[data-id="${id}"]')||{}).textContent});})()`);
let x=J_(await st());ok(x.done==='2026-12-22'&&x.at===1,'처음 받으면 완성 표시 그림은 완성(가장 오래된 기록 at:1)');
// '처음부터 다시' 와 같은 처리 후 칠하기
await p.ev(`document.querySelector('.pcard[data-id="${id}"]').click();1`);await until(() => p.ev(`!document.getElementById('result').hidden?1:0`), 15000, 200);
await p.ev(`[].find.call(document.querySelectorAll('#resBtns button'),function(b){return b.dataset.a==='again';}).click();1`);await sleep(1500);await p.ev(`document.getElementById('backBtn').click();location.reload();1`);
await sleep(4000);
x=J_(await st());ok(!x.done,'처음부터 다시 + 새로고침: 다시 완성으로 돌아가지 않음');
await p.ev(`__C.open('${id}');1`);
await until(() => p.ev(`__C.P.D&&__C.P.D.id==='${id}'&&document.getElementById('loading').hidden?1:0`), 20000, 200);
const tap = (expr) => p.ev(`(function(){var P=__C.P,e=${expr};if(!e)return 0;var st=document.getElementById('stage'),r=st.getBoundingClientRect(),x=r.left+P.tx+e[1]*P.z,y=r.top+P.ty+e[2]*P.z;
  ['pointerdown','pointerup'].forEach(function(t){st.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerId:1,isPrimary:true}));});return 1;})()`);
const c0 = await p.ev(`+document.querySelector('.sw').dataset.c`);
await p.ev(`document.querySelector('.sw[data-c="${c0}"]').click();1`);
for (const r of await p.ev(`__C.P.D.paint.filter(function(r){return __C.P.D.r[r-1][0]===${c0}&&!__C.has(r);}).slice(0,5)`)) await tap(`__C.P.D.r[${r-1}]`);
await sleep(1500);
const p3=await p.ev(`__C.P.D.paint.filter(function(r){return __C.has(r);}).length`);x=J_(await st());ok(p3===5&&x.prog===0,'칠하는 동안은 바로 저장하지 않음(나갈 때·30초마다 저장) 화면 '+p3+' 저장 '+x.prog);
await p.ev(`location.reload();1`); await sleep(5000);
x=J_(await st());ok(x.prog===p3&&!x.done,'사파리 뒤로 가기(새로고침, ← 안 누름) 뒤에도 칠한 칸 남음 '+x.card);
await p.ev("localStorage.setItem('__dat','2026-12-22T02:00:00Z');location.reload();1");await sleep(5000);x=J_(await st());ok(!x.done&&x.prog===p3,'서버 done_at·바꾸기 표시가 바뀌어도 받은 그림은 그대로, 칠한 칸 남음');await p.ev('__C.open(\''+id+'\');1');await sleep(3000);for (const r of await p.ev('__C.P.D.paint.filter(function(r){return !__C.has(r)&&__C.P.D.r[r-1][0]===__C.P.sel;}).slice(0,4)')) await tap('__C.P.D.r['+(r-1)+']');await sleep(1500);await p.ev('location.reload();1');await sleep(5000);x=J_(await st());ok(!x.done&&x.prog>p3,'더 칠하고 새로고침해도 남음 '+x.prog);

await b.close(); server.close();
console.log(fail ? fail + '개 실패' : '모두 통과'); process.exit(fail ? 1 : 0);

// 솔솔학습(영문법) 확인: 코스 길 → 레슨(설명 카드 → 문제 4종을 화면 누르기로 전부 맞힘) → 결과·저장 → 틀리면 하트·다시 나옴 → 퀴즈(일부 틀림) 점수·통과 → 오류 없음.
// 실행: node tools/test/test-gram.mjs (headless Chrome). 화면 사진 tools/test/gram-*.png
import { serve, launch, sleep, until } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const { server, base } = await serve(root);
const b = await launch(); let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
const p = await b.page(base + '/' + encodeURIComponent('영문법') + '/?test=1');
await sleep(800);
await p.ev(`localStorage.clear();location.reload();1`); await sleep(1500);
ok(await p.ev(`!document.getElementById('modal').hidden`), '처음 열면 사용 방법');
await p.ev(`document.querySelector('#modalBox [data-close]').click();1`);
const nodes = await p.ev(`[document.querySelectorAll('.node').length,document.querySelectorAll('.node.lock').length,document.querySelectorAll('.unit').length]`);
ok(nodes[0] === 46 && nodes[2] === 9, '레슨·퀴즈 동그라미 ' + JSON.stringify(nodes));
ok(await p.ev(`['i1','t1','a1','d1','m1','n1','v1','r1','p1'].every(function(id){return !document.querySelector('.node[data-id="'+id+'"]').classList.contains('lock');})&&['m2','a2','d2','n2','v2'].every(function(id){return document.querySelector('.node[data-id="'+id+'"]').classList.contains('lock');})&&[].map.call(document.querySelectorAll('.unit b'),function(b){return b.textContent;}).join()==='to부정사,시제,형용사,부사,조동사,과거분사,수동태,관계대명사,총정리'`), '사용자가 정한 순서(to부정사·시제·형용사·부사·조동사·과거분사·수동태·관계대명사·총정리), 단원 첫 레슨과 조동사 2 첫 레슨은 열림, 다음 레슨은 잠김');
await p.shot(join(here, 'gram-home.png'));

// 지금 문제를 맞히거나(right) 틀리는 누르기
const SOLVE = `(async function(right){var L=__G.L,q=L.qs[L.k],B=document.getElementById('qBody'),sleep=function(t){return new Promise(function(r){setTimeout(r,t);});};
  if(q.t==='c'||q.t==='k'){var i=right?q.opts.indexOf(q.ans):q.opts.findIndex(function(o){return o!==q.ans;});B.querySelector('.opt[data-i="'+i+'"]').click();}
  else if(q.t==='f'){var w=right?q.src.w:(q.src.w===0?1:0);B.querySelector('.tile[data-i="'+w+'"]').click();}
  else{var want=q.tgt.slice();if(!right)want.reverse();var used=[];want.forEach(function(t){var x=[].filter.call(document.querySelectorAll('#bank .tile'),function(e,i){return q.bank[+e.dataset.i]===t&&used.indexOf(e)<0;})[0];used.push(x);x.click();});}
  await sleep(30);document.getElementById('cta').click();await sleep(40);var res=document.getElementById('foot').className;document.getElementById('cta').click();return {t:q.t,res:res};})`;

// 레슨 m1: 카드 → 문제 전부 맞힘
await p.ev(`document.querySelector('.node[data-id="m1"]').click();1`); await sleep(300);
ok(await p.ev(`!!document.querySelector('#lesson .card h4')`), '레슨은 설명 카드부터');
await p.shot(join(here, 'gram-card.png'));
for (let i = 0; i < 5 && await p.ev(`__G.L&&__G.L.card>=0`); i++) { await p.ev(`document.getElementById('cta').click();1`); await sleep(100); }
const types = {};
for (let i = 0; i < 20; i++) {
  if (await p.ev(`!!document.querySelector('#lesson .res')`)) break;
  if (i === 1) await p.shot(join(here, 'gram-q.png'));
  const r = await p.ev(SOLVE + '(true)'); types[r.t] = (types[r.t] || 0) + 1; await sleep(60);
}
ok(Object.keys(types).length === 4, '문제 4종 모두 나옴 ' + JSON.stringify(types));
ok(await p.ev(`/완벽|완료/.test(document.querySelector('#lesson .res h2').textContent)`), 'm1 끝 → 결과');
await p.ev(`document.getElementById('hm').click();1`); await sleep(200);
ok(await p.ev(`JSON.parse(localStorage.getItem('gram.done')).m1===1&&!document.querySelector('.node[data-id="m2"]').classList.contains('lock')`), '저장, 다음 레슨 열림');

// 틀리면 하트 -1, 문제가 끝에 다시
await p.ev(`__G.start(__G.BYID.m2);1`); await sleep(100);
for (let i = 0; i < 5 && await p.ev(`__G.L.card>=0`); i++) { await p.ev(`document.getElementById('cta').click();1`); await sleep(80); }
const n0 = await p.ev(`__G.L.qs.length`);
const w = await p.ev(SOLVE + '(false)');
ok(/bad/.test(w.res) && await p.ev(`__G.L.hearts===2&&__G.L.qs.length===${n0 + 1}`), '틀리면 하트 2, 문제가 끝에 다시');
await p.ev(`document.getElementById('lqX').click();document.getElementById('qY').click();1`); await sleep(150);

// 문장 만들기: 낱말을 틀린 순서로 고른 뒤, 끌어서 자리 바꾸기 → 정답
await p.ev(`__G.start(__G.BYID.m1);__G.L.card=-1;__G.L.qs[0]=__G.prep({s:'I can swim well.',ko:'나는 수영을 잘해.',x:['cans']});__G.showQ();1`); await sleep(150);
await p.ev(`(function(){var q=__G.L.qs[0];['can','I','swim','well.'].forEach(function(w){[].filter.call(document.querySelectorAll('#bank .tile'),function(e){return q.bank[+e.dataset.i]===w&&!e.classList.contains('used');})[0].click();});})();1`);
const before = await p.ev(`[].map.call(document.querySelectorAll('#ans .tile'),function(t){return t.textContent;}).join(' ')`);
// 둘째 낱말(I)을 첫째(can) 왼쪽으로 끌기
await p.ev(`(function(){var ts=document.querySelectorAll('#ans .tile'),a=ts[1],b=ts[0].getBoundingClientRect(),r=a.getBoundingClientRect(),sx=r.left+r.width/2,sy=r.top+r.height/2,ex=b.left+3,ey=b.top+b.height/2;
  var ev=function(t,x,y){a.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerId:5,isPrimary:true}));};
  ev('pointerdown',sx,sy);for(var i=1;i<=6;i++)ev('pointermove',sx+(ex-sx)*i/6,sy+(ey-sy)*i/6);ev('pointerup',ex,ey);})();1`); await sleep(100);
const after = await p.ev(`[].map.call(document.querySelectorAll('#ans .tile'),function(t){return t.textContent;}).join(' ')`);
ok(before === 'can I swim well.' && after === 'I can swim well.', '끌어서 순서 바꾸기 ' + before + ' → ' + after);
// 누르기(끌지 않음)는 빼기
await p.ev(`(function(){var a=document.querySelectorAll('#ans .tile')[3],r=a.getBoundingClientRect();['pointerdown','pointerup'].forEach(function(t){a.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:r.left+5,clientY:r.top+5,pointerId:6,isPrimary:true}));});})();1`); await sleep(80);
ok(await p.ev(`document.querySelectorAll('#ans .tile').length===3`), '낱말 누르면 빠짐');
await p.ev(`(function(){var q=__G.L.qs[0];[].filter.call(document.querySelectorAll('#bank .tile'),function(e){return q.bank[+e.dataset.i]==='well.';})[0].click();document.getElementById('cta').click();})();1`); await sleep(80);
ok(/ ok/.test(await p.ev(`document.getElementById('foot').className`)), '바꾼 순서로 정답');
await p.shot(join(here, 'gram-drag.png'));
await p.ev(`document.getElementById('lqX').click();document.getElementById('qY').click();1`); await sleep(150);

// 퀴즈: 10문제, 3개 틀림 → 70% 통과
await p.ev(`__G.start(__G.BYID.mq1);1`); await sleep(150);
ok(await p.ev(`__G.L.qs.length===10&&!document.querySelector('#lesson .hearts')`), '퀴즈 10문제, 하트 없음');
for (let i = 0; i < 10; i++) await p.ev(SOLVE + `(${i >= 3})`);
await sleep(200);
const qr = await p.ev(`[document.querySelector('#lesson .res h2').textContent,document.querySelector('#lesson .score').textContent,document.querySelectorAll('#lesson .review div').length,localStorage.getItem('gram.best')]`);
ok(qr[0] === '퀴즈 통과!' && qr[1] === '7 / 10' && qr[2] === 3, '퀴즈 7/10 통과, 틀린 3문제 설명 ' + JSON.stringify(qr));
await p.shot(join(here, 'gram-quiz.png'));
await p.ev(`document.getElementById('hm').click();1`); await sleep(200);
ok(await p.ev(`document.querySelector('.node[data-id="mq1"]').classList.contains('done')`), '퀴즈 통과 → 별');

const errs = p.logs.filter((l) => /^(EXC|error)/.test(l) && !/supabase|Failed to load resource|net::/i.test(l));
ok(!errs.length, '콘솔 오류 없음' + (errs.length ? ': ' + errs.join(' | ') : ''));
b.close(); server.close();
console.log(fail ? `${fail}개 실패` : '모두 통과'); process.exit(fail ? 1 : 0);

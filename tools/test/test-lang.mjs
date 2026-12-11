// 솔솔학습(영어·일본어) 확인: 코스 길 → 레슨을 화면 누르기로 모두 맞혀 끝내기(낱말·문장·복습) → 틀리면 하트 줄고 다시 나옴 → 하트 0 → 저장·XP.
// 실행: node tools/test/test-lang.mjs (headless Chrome). 화면 사진 tools/test/lang-*.png
import { serve, launch, sleep, until } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const { server, base } = await serve(root);
const b = await launch(); let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };

// 재미나이 TTS 가 끝내 소리를 안 준 문구(폰 음성으로 읽힘). 천천히(~) 음성은 없으면 보통 음성을 느리게 틀어서 검사하지 않는다
const KNOWN_MISSING = ['to'];
// 지금 문제를 맞히는(또는 틀리는) 누르기
const SOLVE = `(async function(right){var A=window.__LANG,L=A.L,q=L.qs[L.k],B=document.getElementById('qBody'),sleep=function(t){return new Promise(function(r){setTimeout(r,t);});};
  var cta=function(){document.getElementById('cta').click();};
  if(q.opts){var want=right?q.w:q.opts.filter(function(o){return o!==q.w;})[0];var i=q.opts.indexOf(want);B.querySelector('.opt[data-i="'+i+'"]').click();await sleep(30);cta();}
  else if(q.type==='match'){for(var k=0;k<q.pairs.length;k++){var key=q.pairs[k][0];var f=function(s){return [].filter.call(B.querySelectorAll('.opt[data-side="'+s+'"]'),function(x){return x.dataset.k===key;})[0];};f('L').click();f('R').click();await sleep(20);}}
  else{var want=q.tgt.slice();if(!right)want.reverse();var used=[];for(var j=0;j<want.length;j++){var t=[].filter.call(document.querySelectorAll('#bank .tile'),function(x){return x.textContent===want[j]&&used.indexOf(x)<0;})[0];used.push(t);t.click();}await sleep(30);cta();}
  await sleep(60);var foot=document.getElementById('foot');return {type:q.type,res:foot.className};})`;

for (const [dir, key, sLesson] of [['영어', 'eng', 2], ['일본어', 'jpn', 6]]) {
  const p = await b.page(base + '/' + encodeURIComponent(dir) + '/?test=1');
  await sleep(600);
  await p.ev(`localStorage.clear();localStorage.setItem('${key}.seenManual','true');location.reload();1`);
  await sleep(1200);
  const nodes = await until(() => p.ev(`document.querySelectorAll('.node').length`), 5000, 200);
  ok(nodes === 24, `${dir}: 레슨 동그라미 ${nodes}개`);
  ok(await p.ev(`document.querySelectorAll('.node.cur').length===1&&document.querySelectorAll('.node.lock').length===23`), `${dir}: 첫 레슨만 열림`);
  await p.shot(join(here, `lang-${key}-home.png`));
  // 잠긴 레슨은 안 열림
  await p.ev(`document.querySelector('.node[data-i="3"]').click();1`); await sleep(200);
  ok(await p.ev(`document.getElementById('lesson').hidden && !document.getElementById('modal').hidden`), `${dir}: 잠긴 레슨 누르면 안내만`);
  await p.ev(`document.getElementById('modal').hidden=true;1`);

  // 레슨 몇 개를 차례로 끝낸다(문장 레슨까지)
  for (let li = 0; li <= sLesson; li++) {
    await p.ev(`document.querySelector('.node[data-i="${li}"]').click();1`); await sleep(300);
    const types = {}; let guard = 0, wrongDone = false;
    while (guard++ < 40) {
      const st = await p.ev(`(function(){var L=window.__LANG.L;return L?(L.locked?'locked':'q'):'none';})()`);
      if (st !== 'q') break;
      const isRes = await p.ev(`!!document.querySelector('#lesson .res')`); if (isRes) break;
      const right = !(li === 0 && !wrongDone);
      const r = await p.ev(SOLVE + `(${right})`);
      types[r.type] = (types[r.type] || 0) + 1;
      if (!right && r.type !== 'match') { wrongDone = true; ok(/bad/.test(r.res), `${dir}: 틀린 답 → 빨간 알림`); ok(await p.ev(`window.__LANG.L.hearts===2`), `${dir}: 하트 3 → 2`); if (li === 0) await p.shot(join(here, `lang-${key}-wrong.png`)); }
      else if (r.type !== 'match') { if (!/ok/.test(r.res)) ok(false, `${dir}: 맞힌 답이 정답 처리 안 됨 ${JSON.stringify(r)}`); }
      if (li === sLesson && r.type === 'build' && !types._shot) { types._shot = 1; }
      await p.ev(`document.getElementById('cta').click();1`); await sleep(60);
      if (li === sLesson && !types._qshot) { types._qshot = 1; }
    }
    const fin = await p.ev(`!!document.querySelector('#lesson .res h2')&&document.querySelector('#lesson .res h2').textContent`);
    ok(/완료|완벽/.test(fin || ''), `${dir}: 레슨 ${li} 끝 (${fin}) 문제 ${JSON.stringify(types)}`);
    if (li === 0) await p.shot(join(here, `lang-${key}-done.png`));
    await p.ev(`document.getElementById('hm').click();1`); await sleep(200);
  }
  // 문장 레슨 화면 사진: 다시 열어서 첫 build 문제까지
  await p.ev(`window.__LANG.start(${sLesson});1`); await sleep(200);
  for (let g = 0; g < 12; g++) { const t = await p.ev(`window.__LANG.L.qs[window.__LANG.L.k].type`); if (t === 'build') break; await p.ev(SOLVE + '(true)'); await p.ev(`document.getElementById('cta').click();1`); await sleep(50); }
  await p.ev(`(function(){var q=window.__LANG.L.qs[window.__LANG.L.k];[].forEach.call(document.querySelectorAll('#bank .tile'),function(t){if(q.tgt.slice(0,2).indexOf(t.textContent)>=0&&!t.classList.contains('used'))t.click();});})();1`);
  await p.shot(join(here, `lang-${key}-build.png`));
  // 하트 0 → 다시 하기 화면
  await p.ev(`window.__LANG.start(0);1`); await sleep(200);
  for (let g = 0; g < 6; g++) { const t = await p.ev(`window.__LANG.L.qs[window.__LANG.L.k].type`); if (await p.ev(`!!document.querySelector('#lesson .res')`)) break; await p.ev(SOLVE + `(${'false'})`); if (t === 'match') { } await p.ev(`document.getElementById('cta').click();1`); await sleep(60); }
  ok(await p.ev(`/하트를 다 썼어요/.test(document.getElementById('lesson').textContent)`), `${dir}: 하트 0 → 다시 하기 화면`);
  await p.ev(`document.getElementById('hm').click();1`); await sleep(200);
  const xp = await p.ev(`+document.getElementById('stXP').textContent`), streak = await p.ev(`+document.getElementById('stStreak').textContent`);
  ok(xp >= 10 * (sLesson + 1), `${dir}: XP ${xp}, 연속 ${streak}일`);
  ok(streak === 1, `${dir}: 연속 학습일 1`);
  ok(await p.ev(`document.querySelectorAll('.node.done').length===${sLesson + 1}`), `${dir}: 끝낸 레슨 별 ${sLesson + 1}개`);
  await p.ev(`location.reload();1`); await sleep(1200);
  ok(await p.ev(`document.querySelectorAll('.node.done').length===${sLesson + 1}`), `${dir}: 새로고침 뒤에도 유지`);
  await p.shot(join(here, `lang-${key}-home2.png`));
  // 읽어 주기 음성 묶음: 모든 낱말·문장·조각(+낱말 천천히)이 있고, 스피커를 누르면 묶음에서 튼다(폰 음성 아님)
  const miss = await p.ev(`(function(){var A=window.__LANG,C=A.cfg,V=A.VM||{},m=[];C.units.forEach(function(u){u.words.forEach(function(w){if(!V[w[0]])m.push(w[0]);});(u.sents||[]).forEach(function(s){var ps=A.parts(s[0]);if(!V[A.joinT(ps)])m.push(A.joinT(ps));ps.forEach(function(x){if(!V[x]&&m.indexOf(x)<0)m.push(x);});});});return m;})()`).then((m) => m.filter((x) => !KNOWN_MISSING.includes(x)));
  ok(miss.length === 0, `${dir}: 음성 묶음에 문구 모두 있음` + (miss.length ? ' 빠짐 ' + miss.length + ': ' + miss.slice(0, 8).join(', ') : ''));
  await p.ev(`document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));window.__LANG.start(0);1`); await sleep(1500);
  await p.ev(`(function(){var b=document.getElementById('sp');if(b)b.click();})();1`); await sleep(800);
  ok(await p.ev(`!!window.__LANG.vbuf && !!window.__LANG.vsrc`), `${dir}: 스피커 → 음성 묶음 재생`);
  await p.ev(`document.getElementById('lqX').click();document.getElementById('qY').click();1`); await sleep(200);
  const errs = p.logs.filter((l) => /^(EXC|error)/.test(l) && !/supabase|Failed to load resource|net::/i.test(l));
  ok(!errs.length, `${dir}: 콘솔 오류 없음` + (errs.length ? ': ' + errs.join(' | ') : ''));
  await p.close();
}
b.close(); server.close();
console.log(fail ? `${fail}개 실패` : '모두 통과'); process.exit(fail ? 1 : 0);

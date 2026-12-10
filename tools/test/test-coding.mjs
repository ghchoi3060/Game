// 솔솔학습(코딩) 시험: 단계마다 풀이기의 가장 짧은 코드를 넣고 실행 → 성공·별 3개, 블록 상자 누르기로 1-1 풀기,
// 부딪힘 실패, 반복 블록 넣기·횟수 바꾸기, 화면 사진(tools/test/coding-*.png). 실행: node tools/test/test-coding.mjs
import { serve, launch, sleep, until } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const OUT = fileURLToPath(new URL('.', import.meta.url));
const { server, base } = await serve(ROOT);
const b = await launch();
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
try {
  const U = base + '/' + encodeURIComponent('코딩') + '/?test=1';
  const P = await b.page(U, { width: 390, height: 844 });
  await P.ev(`localStorage.setItem('coding.seenManual','true');localStorage.setItem('coding.music','false');localStorage.setItem('coding.voice','false');1`); await P.nav(U);
  await sleep(600);
  await P.shot(OUT + 'coding-pick.png');
  ok(await P.ev(`document.querySelectorAll('.lv').length`) === 24, 'level buttons 24');
  ok(await P.ev(`document.querySelectorAll('.lv.locked').length`) === 23, 'only first unlocked');
  // 1-1: 블록 상자 누르기
  await P.ev(`document.querySelector('.lv[data-id="1-1"]').click();1`); await sleep(400);
  ok(!(await P.ev(`document.getElementById('intro').hidden`)), 'new block intro shown');
  await P.ev(`document.getElementById('introOk').click();1`);
  await P.ev(`__K.fast();for(let i=0;i<4;i++)document.querySelector('#pal .blk[data-t=move]').click();1`);
  ok(await P.ev(`document.querySelectorAll('#code .list .blk').length`) === 4, '4 blocks via palette');
  await P.shot(OUT + 'coding-play.png');
  await P.ev(`document.getElementById('runBtn').click();1`);
  ok(await until(() => P.ev(`__K.state().done`), 8000), '1-1 solved by tapping');
  await sleep(1600); await P.shot(OUT + 'coding-win.png');
  ok(await P.ev(`__K.state().stars['1-1']`) === 3, '1-1 three stars');
  await P.ev(`document.getElementById('resList').click();1`);
  ok(await P.ev(`!document.querySelector('.lv[data-id="1-2"]').classList.contains('locked')`), '1-2 unlocked');
  // 부딪힘 실패: 1-3 에서 앞으로 3번(덤불)
  await P.ev(`__K.open('1-3');document.getElementById('intro').hidden=true;__K.setProg([{t:'move'},{t:'move'},{t:'move'}]);__K.run();1`);
  ok(await until(() => P.ev(`__K.state().failed`), 6000), 'bump fails');
  ok(/덤불/.test(await P.ev(`__K.state().msg`)), 'bump message: ' + await P.ev(`__K.state().msg`));
  ok(await P.ev(`!!document.querySelector('#code .blk.err')`), 'failing block marked');
  await P.shot(OUT + 'coding-fail.png');
  // 반복 블록: 2-1 에서 반복 → 안에 앞으로 → 횟수 8
  await P.ev(`__K.open('2-1');document.getElementById('intro').hidden=true;__K.setProg([]);
    document.querySelector('#pal .blk[data-t=rep]').click();document.querySelector('#pal .blk[data-t=move]').click();
    for(let i=0;i<6;i++)document.querySelector('[data-inc]').click();1`);
  ok(await P.ev(`document.querySelector('.repbox .cnt b').textContent`) === '8', 'repeat count 8');
  ok(await P.ev(`document.querySelectorAll('.repbox .body .blk').length`) === 1, 'move inside repeat');
  await P.shot(OUT + 'coding-repeat.png');
  await P.ev(`__K.run();1`);
  ok(await until(() => P.ev(`__K.state().done`), 8000), '2-1 solved with repeat');
  await P.ev(`document.getElementById('result').hidden=true;1`);
  // 모든 단계: 풀이기 코드로
  const ids = await P.ev(`__K.K.LEVELS.map(l=>l.id)`);
  for (const id of ids) {
    await P.ev(`__K.open('${id}');document.getElementById('intro').hidden=true;document.getElementById('result').hidden=true;__K.setProg(__K.solve('${id}').prog);__K.run();1`);
    const done = await until(() => P.ev(`__K.state().done||__K.state().failed`), 30000, 100);
    const st = await P.ev(`__K.state()`);
    ok(st.done && st.stars[id] === 3, `${id} solved (${await P.ev(`__K.solve('${id}').best`)} blocks)` + (st.failed ? ' FAILED ' + st.msg : ''));
  }
  await P.ev(`document.getElementById('result').hidden=true;document.getElementById('backBtn').click();1`);
  await sleep(300); await P.shot(OUT + 'coding-pick-all.png');
  const errs = P.logs.filter((l) => /EXC|error/i.test(l)); ok(!errs.length, 'no errors ' + errs.slice(0, 3).join(' | '));
} catch (e) { console.log('ERROR', e.stack); process.exitCode = 1; }
finally { b.close(); server.close(); setTimeout(() => process.exit(), 100); }

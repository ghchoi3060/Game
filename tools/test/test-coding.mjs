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
  // 블록 끌기: 마우스로 순서 바꾸기, 손가락 꾹 누르기, 블록 상자에서 끌어 넣기, 휴지통에 놓기
  // 블록 순번은 nth-of-type 으로 고르면 노란 줄(div)까지 세므로 'B<n>' 으로 n번째 맨 위 블록
  const rect = (sel) => P.ev(`(()=>{const q=${JSON.stringify(sel)},el=/^B[0-9]+$/.test(q)?document.querySelectorAll('#code .list>.blk')[+q.slice(1)-1]:q==='Blast'?[...document.querySelectorAll('#code .list>.blk')].pop():document.querySelector(q);const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,top:r.top,bottom:r.bottom,left:r.left}})()`);
  const order = () => P.ev(`(function f(l){return l.map(x=>x.t==='rep'?'rep['+f(x.body).join(',')+']':x.t)})(JSON.parse(localStorage.getItem('coding.code'))['3-6'])`);
  const mouse = async (a, bxy) => { await P.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: a.x, y: a.y, button: 'left', clickCount: 1 });
    for (let i = 1; i <= 12; i++) { await P.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: a.x + (bxy.x - a.x) * i / 12, y: a.y + (bxy.y - a.y) * i / 12, button: 'left', buttons: 1 }); await sleep(25); }
    await sleep(80); await P.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: bxy.x, y: bxy.y, button: 'left', clickCount: 1 }); await sleep(250); };
  const touch = async (a, bxy, hold) => { await P.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: a.x, y: a.y }] }); await sleep(hold);
    for (let i = 1; i <= 12; i++) { await P.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: a.x + (bxy.x - a.x) * i / 12, y: a.y + (bxy.y - a.y) * i / 12 }] }); await sleep(25); }
    await sleep(80); await P.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(250); };
  // 끌기 시험은 내 코드 칸이 넉넉하게 긴 화면에서(작은 화면에서는 끄는 중 칸 끝에서 저절로 스크롤)
  await P.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 1200, deviceScaleFactor: 1, mobile: true }); await sleep(200);
  await P.ev(`__K.open('3-6');document.getElementById('intro').hidden=true;__K.setProg([{t:'move'},{t:'left'},{t:'right'}]);1`); await sleep(300);
  let b3 = await rect('B3'), b1 = await rect('B1');
  await mouse(b3, { x: b1.x, y: b1.top + 4 });
  ok((await order()).join(',') === 'right,move,left', 'mouse drag reorder → ' + (await order()).join(','));
  b1 = await rect('B1'); b3 = await rect('B3');
  await touch(b1, { x: b3.x, y: b3.bottom }, 40);   // 끌기가 시작되면 노란 줄 차이(4px)만큼 아래 블록이 내려간다 → 셋째 블록 아래쪽 반
  ok((await order()).join(',') === 'move,left,right', 'touch drag → ' + (await order()).join(','));
  // 살짝 누르기는 끌기가 아니라 자리 고르기
  b1 = await rect('B1');
  await P.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [b1] }); await sleep(60); await P.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(250);
  ok((await order()).join(',') === 'move,left,right' && await P.ev("!!document.querySelector('#code .list>.blk:first-child+.slot,#code .list>.blk+.slot')&&document.querySelector('#code .list>.slot').previousElementSibling===document.querySelectorAll('#code .list>.blk')[0]"), 'tap selects slot, no drag');
  // 블록 상자의 반복을 첫 블록 앞에, 점프를 반복 안으로
  b1 = await rect('B1');
  await touch(await rect('#pal .blk[data-t=rep]'), { x: b1.x, y: b1.top + 3 }, 30);
  ok((await order()).join(',') === 'rep[],move,left,right', 'palette drag rep to top → ' + (await order()).join(','));
  await touch(await rect('#pal .blk[data-t=jump]'), await rect('.repbox .body'), 30);   // 반복을 넣으면 그 안이 노란 줄 자리
  ok((await order()).join(',') === 'rep[jump],move,left,right', 'palette drag jump into repeat → ' + (await order()).join(','));
  // 반복 블록을 통째로 맨 끝으로
  const last = await rect('Blast');
  await mouse(await rect('.repbox>.blk .grip'), { x: last.x, y: last.bottom - 3 });
  ok((await order()).join(',') === 'move,left,right,rep[jump]', 'drag repeat with body to end → ' + (await order()).join(','));
  await P.shot(OUT + 'coding-drag.png');
  // 휴지통에 놓기
  await mouse(await rect('B1'), await rect('#clearBtn'));
  ok((await order()).join(',') === 'left,right,rep[jump]', 'drag to trash deletes → ' + (await order()).join(','));
  // 끈 뒤에는 누르기(click)가 따로 일어나지 않음: 블록 수 그대로
  ok(await P.ev(`document.querySelectorAll('#code .blk[data-p]').length`) === 4, 'no extra click after drag');
  await P.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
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

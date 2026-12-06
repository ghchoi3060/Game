// 리듬 게임 확인: 곡 목록·채보 받기, 곡 고르기(미리 듣기), 시작, 자동 연주(노트 시간에 맞춰 누르기·롱노트 떼기)로 끝까지 → 피버 타임(콤보 50·점수 2배)·ALL PERFECT(등급 S+)·결과 창, 오류 없음.
// 실행: node tools/test/test-rhythm.mjs [곡 id] [난이도]   (headless Chrome, 곡 길이만큼 1~2분)
import { serve, launch, sleep, until } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const [song = 'chip', diff = 'hard'] = process.argv.slice(2);
const { server, base } = await serve(root);
const b = await launch(); let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
const p = await b.page(base + '/' + encodeURIComponent('리듬') + '/?test=1');
await sleep(800);
const songs = await until(() => p.ev(`document.querySelectorAll('.song').length&&!document.querySelector('.song small:last-child').textContent.includes('…')?document.querySelectorAll('.song').length:0`), 10000);
ok(songs > 0, `곡 ${songs}개, 채보 받음`);
const lv = await p.ev(`[...document.querySelectorAll('#diffs small')].map(x=>x.textContent).join(' / ')`);
ok(/Lv\.\d/.test(lv), '난이도 표시: ' + lv);
await p.ev(`document.getElementById('manualOk').click();document.querySelector('.song[data-id="${song}"]').click();document.querySelector('#diffs [data-d="${diff}"]').click();1`);
await sleep(1500);
await p.ev(`document.getElementById('goBtn').click();1`);
const on = await until(() => p.ev(`__R.G.on&&!document.getElementById('play').hidden`), 15000);
ok(!!on, '시작');
// 자동 연주
await p.ev(`(function(){var R=__R;window.__auto=setInterval(function(){var t=R.songTime(performance.now());R.G.notes.forEach(function(n){
  if(n.st===0&&t>=n.t-.004&&t<n.t+.03)R.press(n.l,performance.now());
  if(n.st===3&&t>=n.e-.05)R.release(n.l,performance.now());
  if(n.st===1&&n.h===0&&R.G.down[n.l]&&!R.G.held[n.l]&&t>n.t+.03&&t<n.t+.08)R.release(n.l,performance.now());});},3);})();1`);
await sleep(6000);
await p.shot(join(dirname(fileURLToPath(import.meta.url)), 'rhythm-play.png'));
const mid = await p.ev(`({score:__R.G.score,combo:__R.G.combo,cnt:__R.G.cnt,t:__R.songTime(performance.now())})`);
ok(mid.combo > 5 && mid.cnt.m === 0, '연주 중 ' + JSON.stringify(mid));
// 피버 타임: 콤보 50 에서 시작 → 점수 2배, 배경·글자 바뀜, 소리·그림 파일 받음
const fv = await until(() => p.ev(`__R.G.fever?{combo:__R.G.combo,acc:__R.G.acc,score:__R.G.score,fx:!!(__R.FX.buf&&__R.FX.img.naturalWidth)}:0`), 60000, 100);
ok(fv && fv.combo >= 50 && fv.fx, '피버 시작 ' + JSON.stringify(fv));
await sleep(1800); const fv2 = await p.ev(`({acc:__R.G.acc,score:__R.G.score,fever:__R.G.fever})`);
ok(fv2.fever && fv2.score - fv2.acc > (fv ? fv.score - fv.acc : 0), '피버 중 보너스 쌓임 ' + JSON.stringify(fv2));
await p.shot(join(dirname(fileURLToPath(import.meta.url)), 'rhythm-fever.png'));
const done = await until(() => p.ev(`!document.getElementById('result').hidden&&document.getElementById('resScore').textContent`), 150000, 500);
ok(!!done, '결과 창: ' + done);
const res = await p.ev(`({rank:document.getElementById('resRank').textContent,badge:document.getElementById('resBadges').textContent,counts:document.getElementById('resCounts').textContent,info:document.getElementById('resInfo').textContent,best:localStorage.getItem('rhythm.best')})`);
ok(res.rank === 'S+' && /ALL PERFECT/.test(res.badge) && /피버 보너스/.test(res.info), '자동 연주 결과 ' + JSON.stringify(res));
await p.shot(join(dirname(fileURLToPath(import.meta.url)), 'rhythm-result.png'));
const errs = p.logs.filter((l) => /^(EXC|error)/.test(l) && !/supabase|Failed to load resource|net::/i.test(l));
ok(!errs.length, '콘솔 오류 없음' + (errs.length ? ': ' + errs.join(' | ') : ''));
b.close(); server.close();
console.log(fail ? `${fail}개 실패` : '모두 통과'); process.exit(fail ? 1 : 0);

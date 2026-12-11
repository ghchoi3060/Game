// 숨은그림 재미나이 그림 확인: 초급·중급에서 그림을 받아 위·아래가 만들어지고, 틀린 곳 상자 가운데를 누르면 다 찾아 결과 창. 틀린 자리 누르면 +3초. 오류 없음.
// 실행: node tools/test/test-hidden-pics.mjs [장르] (headless Chrome)
import { serve, launch, sleep, until } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const theme = process.argv[2] || 'block';
const { server, base } = await serve(root);
const b = await launch(); let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
const p = await b.page(base + '/' + encodeURIComponent('숨은그림') + '/?test=1');
await sleep(800);
await p.ev(`localStorage.setItem('hidden.seenManual','true');localStorage.removeItem('hidden.game');location.reload();1`);
await sleep(1500);
for (const lv of ['easy', 'normal', 'hard']) {
  await p.ev(`document.getElementById('manualBg').hidden=true;__H.newGame('${lv}','${theme}');1`);
  const ready = await until(() => p.ev(`(function(){var S=__H.S();return S&&!S.loading&&S.diffs.length?{n:S.diffs.length,pic:S.pic||null,img:!!document.querySelector('#pane1 svg image')}:0})()`), 15000, 200);
  ok(ready && ready.pic && ready.img && (lv === 'hard' ? ready.n >= 6 && ready.n <= 8 : ready.n === (lv === 'easy' ? 3 : 6)), lv + ' 그림 장면 ' + JSON.stringify(ready));
  await p.shot(join(here, 'hidden-' + lv + '.png'));
  // 틀린 자리(모든 상자에서 먼 곳) 한 번
  const t0 = await p.ev(`__H.G().time`);
  const miss = await p.ev(`(function(){var S=__H.S();for(var y=10;y<260;y+=10)for(var x=10;x<390;x+=10){if(S.diffs.every(function(d){var b=d.box;return Math.abs(x-(b[0]+b[2]/2))>b[2]/2+30&&Math.abs(y-(b[1]+b[3]/2))>b[3]/2+30;}))return [x,y];}return null;})()`);
  if (miss) { await p.ev(`(function(){var s=document.querySelector('#pane0 svg'),r=s.getBoundingClientRect();s.parentNode.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+${miss[0]}/400*r.width,clientY:r.top+${miss[1]}/270*r.height}));})();1`); }
  const t1 = await p.ev(`__H.G().time`);
  ok(!miss || (lv === 'easy' ? t1 - t0 <= 1 : t1 - t0 >= 3), '틀린 곳 벌점 ' + (t1 - t0) + '초' + (lv === 'easy' ? '(초급은 0)' : ''));
  // 초급: 틀리게 누른 뒤 몇 초 안에 저절로 힌트(정확한 자리 깜빡임, 힌트 수 그대로)
  if (lv === 'easy' && miss) { const h = await until(() => p.ev(`document.querySelectorAll('.mk-hint').length>0&&__H.G().hints===0`), 9000, 300); ok(h, '초급 자동 힌트'); }
  // 차이 전부 누르기(번갈아 위·아래)
  const n = ready ? ready.n : 0;
  for (let k = 0; k < n; k++) {
    await p.ev(`(function(){var S=__H.S(),d=S.diffs[${k}],b=d.box,s=document.querySelector('#pane${k % 2} svg'),r=s.getBoundingClientRect();s.parentNode.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+(b[0]+b[2]/2)/400*r.width,clientY:r.top+(b[1]+b[3]/2)/270*r.height}));})();1`);
    await sleep(250);
  }
  const won = await until(() => p.ev(`!document.getElementById('result').hidden&&__H.G().found.length`), 5000, 200);
  ok(won === n, lv + ' 다 찾음 → 결과 창 (' + won + '/' + n + ')');
  await p.ev(`document.getElementById('result').hidden=true;1`);
}
const errs = p.logs.filter((l) => /^(EXC|error)/.test(l) && !/supabase|Failed to load resource|net::/i.test(l));
ok(!errs.length, '콘솔 오류 없음' + (errs.length ? ': ' + errs.join(' | ') : ''));
b.close(); server.close();
console.log(fail ? `${fail}개 실패` : '모두 통과'); process.exit(fail ? 1 : 0);

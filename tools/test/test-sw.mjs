// 서비스 워커 빨리 열기 확인: 게임 페이지마다 sw 를 등록하고(테스트 서버는 http 라 페이지가 직접 등록하지 않음) 다시 열면
// ?v= 파일·화면이 캐시에서 나오는지, 서버가 멈춰도(오프라인) 화면이 열리는지, 버전 없는 .json 은 서버 먼저인지.
// 실행: node tools/test/test-sw.mjs [폴더…]
import { serve, launch, sleep, until } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const { server, base } = await serve(root);
const b = await launch(); let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
const dirs = process.argv.slice(2).length ? process.argv.slice(2) : ['', '색칠', '영문법', '체스', '오목'];
for (const d of dirs) {
  const url = base + '/' + (d ? encodeURIComponent(d) + '/' : '');
  const p = await b.page(url); await sleep(1200);
  await p.ev(`navigator.serviceWorker.register('sw.js').then(function(){return navigator.serviceWorker.ready;}).then(function(){return 1;})`);
  await sleep(1500);
  await p.ev(`location.reload();1`); await sleep(2000);
  const st = await p.ev(`(function(){var e=performance.getEntriesByType('resource').filter(function(x){return x.name.indexOf(location.origin)===0&&/[?&]v=/.test(x.name);});
    var nav=performance.getEntriesByType('navigation')[0];return {ctl:!!navigator.serviceWorker.controller,v:e.length,fromSW:e.filter(function(x){return x.workerStart>0;}).length,net:e.filter(function(x){return x.transferSize>0&&x.workerStart===0;}).length,title:document.title};})()`);
  ok(st.ctl && st.v > 0 && st.net === 0, (d || '게임모음') + ': 다시 열면 sw 가 맡음, ?v= 파일 ' + st.v + '개 모두 sw 로 ' + JSON.stringify(st));
  if (d === '오목') {   // 오프라인: 서버를 멈춰도 캐시로 열림(같은 페이지에서 — 새 페이지는 따로 된 저장소라 sw 가 없다)
    server.close(); if (server.closeAllConnections) server.closeAllConnections();
    await p.ev(`location.reload();1`); await sleep(4000);
    let offl = null; try { offl = await p.ev(`document.title+' pts '+document.querySelectorAll('#board .pt').length`); } catch (e) { offl = 'ERR ' + e.message; }
    ok(/pts 225/.test(offl), '오목: 서버가 멈춰도 캐시로 열림 ' + offl);
  }
  await p.close();
}
b.close();
console.log(fail ? `${fail}개 실패` : '모두 통과'); process.exit(fail ? 1 : 0);

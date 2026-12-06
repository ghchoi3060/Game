// 여러 게임 첫 화면 캡처(그림 바꾼 뒤 눈으로 확인용). 실행: node tools/test/shot-games.mjs 체스 장기 …
import { serve, launch, sleep } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const { server, base } = await serve(root); const b = await launch();
for (const g of process.argv.slice(2)) {
  const p = await b.page(base + '/' + encodeURIComponent(g) + '/'); await sleep(1500);
  await p.ev(`document.querySelectorAll('.modal-bg,.overlay').forEach(function(e){e.hidden=true});1`); await sleep(600);
  await p.shot(join(here, 'shot-' + g + '.png'));
  const errs = p.logs.filter((l) => /^(EXC|error)/.test(l) && !/supabase|Failed to load resource|net::/i.test(l));
  console.log(g, errs.length ? '오류: ' + errs.join(' | ') : '오류 없음');
}
b.close(); server.close(); process.exit(0);

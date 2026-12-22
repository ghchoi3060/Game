// 색칠: 예전 저장(color.prog·done·time·reset·dt)이 새 저장(그림마다 color.p.<그림>)으로 한 번 옮겨지는지(2026-12-22 저장 새로 짬)
// 실행: node tools/test/test-color-migrate.mjs
import { serve, launch, sleep, until } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { readFileSync } from 'node:fs';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const index = JSON.parse(readFileSync(join(root, '색칠', 'pics', 'index.json'), 'utf8'));
const easy = index.pics.filter((p) => p.lv === 'easy');
const [A, B, C, Dd] = easy.map((p) => p.id);
const { server, base } = await serve(root);
const b = await launch(); let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
const p = await b.page(base + '/' + encodeURIComponent('색칠') + '/?test=1');
await sleep(600);
const t = Date.parse('2026-12-19T10:00:00');
await p.ev(`localStorage.clear();localStorage.setItem('color.seenManual','true');localStorage.setItem('color.seenRenew','true');localStorage.setItem('color.last',JSON.stringify({lv:'easy',th:'all'}));
  localStorage.setItem('color.done',JSON.stringify({'${A}':'2026-12-10','${C}':'2026-12-18'}));
  localStorage.setItem('color.prog',JSON.stringify({'${B}':btoa('\\x06\\x01')}));
  localStorage.setItem('color.time',JSON.stringify({'${A}':300,'${B}':40}));
  localStorage.setItem('color.reset',JSON.stringify({'${C}':${t}}));
  localStorage.setItem('color.stats',JSON.stringify({cells:123}));location.reload();1`);
await until(() => p.ev(`document.querySelectorAll('.pcard').length`), 5000, 200);
const r = (id) => p.ev(`JSON.stringify(__C.rec('${id}'))`).then((s) => JSON.parse(s));
const a = await r(A), bb = await r(B), c = await r(C);
ok(a && a.d === '2026-12-10' && a.t === 300 && a.at === 1, '완성 그림 옮김 ' + JSON.stringify(a));
ok(bb && bb.b === await p.ev(`btoa('\\x06\\x01')`) && !bb.d && bb.t === 40, '칠하던 그림 옮김 ' + JSON.stringify(bb));
ok(c && !c.d, "예전에 '다시 칠하기' 한 그림의 옛 완성은 안 옮김");
ok(!(await r(Dd)), '기록 없던 그림은 그대로 없음');
ok(await p.ev(`!!JSON.parse(localStorage.getItem('color.v2'))`), '한 번만 옮김 표시');
ok(await p.ev(`(document.querySelector('.pcard[data-id="${A}"]')||{}).textContent`).then((s) => /완성/.test(s)), '목록에 완성으로 보임');
// 다시 열어도 또 옮기지 않음(옮긴 뒤 새로 칠한 기록을 예전 키로 덮지 않음)
await p.ev(`localStorage.setItem('color.p.${B}',JSON.stringify({b:btoa('\\x0e\\x01'),d:'',t:50,at:Date.now()}));location.reload();1`);
await sleep(1500);
ok((await r(B)).b === await p.ev(`btoa('\\x0e\\x01')`), '두 번째 열 때는 다시 옮기지 않음');
ok(await p.ev(`(function(){var s=JSON.parse(localStorage.getItem('color.stats'));return s.cells;})()`) === 123, '칸 수 합계 그대로');
await b.close(); server.close();
console.log(fail ? fail + '개 실패' : '모두 통과'); process.exit(fail ? 1 : 0);

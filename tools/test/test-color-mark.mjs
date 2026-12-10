// 색칠: 칠할 칸 표시 버튼(회색 → 연한 색 → 줄무늬 → 체크무늬)이 바뀌고, 새로고침 뒤에도 이 기기에 남는지.
// 실행: node tools/test/test-color-mark.mjs [그림 id]
import { serve, launch, sleep, until } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { readFileSync } from 'node:fs';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const index = JSON.parse(readFileSync(join(root, '색칠', 'pics', 'index.json'), 'utf8'));
const id = process.argv[2] || index.pics[0].id, meta = index.pics.find((p) => p.id === id);
const { server, base } = await serve(root);
const b = await launch(); let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
const p = await b.page(base + '/' + encodeURIComponent('색칠') + '/?test=1');
await sleep(600);
await p.ev(`localStorage.clear();localStorage.setItem('color.seenManual','true');localStorage.setItem('color.last',JSON.stringify({lv:'${meta.lv}',th:'all'}));location.reload();1`);
await sleep(1500);
const open = async () => {
  await until(() => p.ev(`document.querySelectorAll('.pcard').length`), 5000, 200);
  await p.ev(`document.querySelector('.pcard[data-id="${id}"]').click();1`);
  return until(() => p.ev(`__C.P.D&&__C.P.D.id==='${id}'&&document.getElementById('loading').hidden?1:0`), 15000, 200);
};
ok(await open(), '그림 열림');
// 고른 색의 빈 칸 하나의 점 색 몇 개
const sample = () => p.ev(`(function(){var P=__C.P,D=P.D,a=P.img.data,set={};for(var i=0;i<D.ids.length;i+=7){var r=D.ids[i];if(!r)continue;var e=D.r[r-1];if(e[0]!==P.sel||e[4]||__C.has(r))continue;set[a[i*4]+','+a[i*4+1]+','+a[i*4+2]]=1;}return Object.keys(set);})()`);
const names = ['gray', 'tint', 'stripe', 'check'];
const seen = [];
for (let m = 0; m < 4; m++) {
  if (m) { await p.ev(`document.getElementById('markBtn').click();1`); await sleep(300); }
  const cols = await sample(); seen.push(cols);
  await p.shot(join(here, 'color-mark-' + names[m] + '.png'));
  ok(await p.ev(`document.getElementById('markIc').className`) === 'mk m' + m, '버튼 모양 ' + names[m]);
}
ok(seen[0].length === 1 && seen[0][0] === '204,208,216', '회색: 한 가지 회색 ' + JSON.stringify(seen[0]));
ok(seen[1].length === 1 && seen[1][0] !== '204,208,216', '연한 색: 회색 아닌 한 색 ' + JSON.stringify(seen[1]));
ok(seen[2].length === 2 && seen[2].includes('255,255,255'), '줄무늬: 두 색 ' + JSON.stringify(seen[2]));
ok(seen[3].length === 2 && seen[3].includes('255,255,255'), '체크무늬: 두 색 ' + JSON.stringify(seen[3]));
ok(JSON.parse(await p.ev(`localStorage.getItem('colormark')`)) === 3, '기기에 저장(3)');
await p.ev(`location.reload();1`); await sleep(1500);
ok(await open(), '새로고침 뒤 다시 열림');
ok(await p.ev(`document.getElementById('markIc').className`) === 'mk m3', '새로고침 뒤에도 체크무늬 유지');
const after = await sample();
ok(after.length === 2, '새로고침 뒤 그림도 체크무늬 ' + JSON.stringify(after));
await p.ev(`document.getElementById('markBtn').click();1`); await sleep(200);
ok(JSON.parse(await p.ev(`localStorage.getItem('colormark')`)) === 0, '한 바퀴 돌면 회색으로');
const errs = p.logs.filter((l) => /^(EXC|error)/.test(l) && !/supabase|Failed to load resource|net::/i.test(l));
ok(!errs.length, '콘솔 오류 없음 ' + (errs.length ? JSON.stringify(errs) : ''));
console.log(fail ? fail + '개 실패' : '모두 통과');
b.close(); server.close(); process.exit(fail ? 1 : 0);

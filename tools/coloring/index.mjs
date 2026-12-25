// 색칠/pics/*.json 을 읽어 그림 목록 색칠/pics/index.json 을 만든다. 실행: node tools/coloring/index.mjs
// 이미 목록에 있던 그림은 추가된 날짜(added)를 그대로 두고, 새 그림은 오늘 날짜를 넣는다.
// 순서: 추가된 날짜 → 이름. 게임은 이 순서로 보여 준다(새 그림이 뒤에).
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '색칠', 'pics');
const idxPath = join(dir, 'index.json');
const old = existsSync(idxPath) ? JSON.parse(readFileSync(idxPath, 'utf8')) : { pics: [] };
const added = Object.fromEntries(old.pics.map((p) => [p.id, p.added]));
const d = new Date(), today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const pics = readdirSync(dir).filter((f) => /^[a-z]+-(easy|normal|adv|hard)-\d+\.json$/.test(f)).map((f) => {
  const id = f.replace('.json', ''), [theme, lv] = id.split('-'), j = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  for (const ext of ['.png', '.webp', '-l.webp']) if (!existsSync(join(dir, id + ext))) throw Error(id + ext + ' 없음');
  const p = { id, theme, lv, n: j.r.filter((e) => !e[4]).length, c: j.pal.length, added: added[id] || today };
  if (existsSync(join(dir, id + '-art.webp'))) p.art = 1;   // 칠한 칸에 일러스트가 그대로(내 사진과 같은 방식, 크리스마스 테마부터 2026-12-25)
  return p;
}).sort((a, b) => a.added.localeCompare(b.added) || a.id.localeCompare(b.id, 'en', { numeric: true }));
writeFileSync(idxPath, JSON.stringify({ v: (old.v || 0) + 1, pics }, null, 0).replace(/\},\{/g, '},\n{') + '\n');
const cnt = {}; pics.forEach((p) => (cnt[p.lv] = (cnt[p.lv] || 0) + 1));
console.log('그림', pics.length, cnt, '새 그림', pics.filter((p) => !added[p.id]).map((p) => p.id).join(' ') || '없음');

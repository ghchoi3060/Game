// 스프라이트에서 몸통과 떨어진 작은 조각(재미나이 ✦ 조각, 가는 줄 등)을 지운다.
// 실행: node tools/art/prune.mjs [--write] 파일들…  (--write 없으면 지울 것만 알려 줌)
// 기준: 8방향으로 이어진 덩어리(알파>24) 중 가장 큰 것의 6%보다 작은 것
import { readPng, writePng } from './png.mjs';
const write = process.argv.includes('--write'), sparkle = process.argv.includes('--sparkle'), files = process.argv.slice(2).filter((a) => !a.startsWith('--'));
for (const f of files) {
  const im = readPng(f), { w, h, d } = im, lab = new Int32Array(w * h).fill(-1), sizes = [];
  for (let i = 0; i < w * h; i++) { if (lab[i] >= 0 || d[i * 4 + 3] <= 24) continue;
    const id = sizes.length, st = [i]; lab[i] = id; let n = 0;
    while (st.length) { const j = st.pop(); n++; const x = j % w, y = (j / w) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const k = Y * w + X; if (lab[k] < 0 && d[k * 4 + 3] > 24) { lab[k] = id; st.push(k); } } }
    sizes.push(n); }
  // --sparkle: 몸에 붙은 재미나이 ✦(오른쪽 아래 구석의 연두색)를 먼저 지운다
  let sp = 0; if (sparkle) for (let y = (h * .7) | 0; y < h; y++) for (let x = (w * .62) | 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i + 3] > 0 && d[i + 1] > 140 && d[i + 1] - d[i] > 45 && d[i + 1] - d[i + 2] > 45) { d[i + 3] = 0; sp++; } }
  if (sp) console.log(f.replace(/.*[\/](.+[\/].+)$/, '$1'), '✦ 지움', sp);
  const big = Math.max(...sizes), drop = sizes.map((n) => n < big * 0.06);
  if (!sizes.some((n, k) => drop[k])) { if (sp && write) writePng(f, im); continue; }
  const dropped = sizes.filter((n, k) => drop[k]);
  // 알파 24 이하의 흐린 테두리도 지운 조각 옆이면 함께 지운다
  for (let i = 0; i < w * h; i++) { if (lab[i] >= 0 && drop[lab[i]]) d[i * 4 + 3] = 0; }
  for (let i = 0; i < w * h; i++) { if (d[i * 4 + 3] === 0 || d[i * 4 + 3] > 24) continue; const x = i % w, y = (i / w) | 0; let keep = false;
    for (let dy = -2; dy <= 2 && !keep; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const k = Y * w + X; if (lab[k] >= 0 && !drop[lab[k]]) { keep = true; break; } }
    if (!keep) d[i * 4 + 3] = 0; }
  console.log(f.replace(/.*[\/](.+[\/].+)$/, '$1'), '본체', big, '지움', dropped.join(','));
  if (write) writePng(f, im);
}

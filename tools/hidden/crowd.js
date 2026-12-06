// 숨은그림 고급(군중) 캐릭터: 재미나이 캐릭터 스프라이트 → 게임용 160px PNG + 색 바꿀 수 있는 부분(모자·옷 등) 목록.
// 실행: ELECTRON_RUN_AS_NODE=1 Code.exe tools/audio/run.mjs tools/hidden/crowd.js <원본 폴더> <결과 폴더>
// 원본: cr-<종류>-<번호>.png (tools/art/sprites.js 로 자른 256px, 바닥 가운데 맞춤) + pics.js(숨은그림/pics.js 복사본)
// 결과: <장르>-<번호>.png(160px), index.json {v, themes:{장르:[{id, r:[{t:'hue', b, h, tol, m}…]}]}}, check-<장르>.png(아래 줄: 부분마다 색 바꾼 모습)
// 부분 = 같은 색(색상 ±tol)으로 이어진 곳. 살색·너무 작은/큰 곳·가는 곳·테두리가 또렷하지 않은 곳은 뺀다. 좌표는 160px 그림 기준.
const S = 160, KIND = { block: 'block', robot: 'robot', slime: 'slime', kid: 'anime', animal: 'animal', wizard: 'magic', alien: 'space', fish: 'sea', dino: 'dino', snow: 'snow', ghost: 'ghost', pirate: 'pirate' };
job(async () => {
  const sc = document.createElement('script'); sc.src = '/src/pics.js'; await new Promise((r) => { sc.onload = r; document.head.append(sc); });
  const P = HiddenPics(), themes = {};
  const files = FILES.filter((f) => /^cr-[a-z]+-\d+\.png$/.test(f)).sort((a, b) => { const x = a.match(/cr-([a-z]+)-(\d+)/), y = b.match(/cr-([a-z]+)-(\d+)/); return x[1] === y[1] ? x[2] - y[2] : x[1] < y[1] ? -1 : 1; });
  const byTheme = {};
  for (const f of files) { const m = f.match(/cr-([a-z]+)-(\d+)/), th = KIND[m[1]]; if (!th) continue; (byTheme[th] = byTheme[th] || []).push(f); }
  for (const th in byTheme) {
    const list = [], chk = document.createElement('canvas'); chk.width = byTheme[th].length * (S + 4); chk.height = S * 3; const cg = chk.getContext('2d');
    let n = 0;
    for (const f of byTheme[th]) {
      const im = await createImageBitmap(await (await fetch('/src/' + f)).blob()), c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, S, S);
      const id = th + '-' + n, D = g.getImageData(0, 0, S, S).data, r = regions(D);
      // 투명 부분이 너무 많거나(조각) 부분이 없는 그림은 그래도 넣되(다른 친구로) 보기 후보에서는 빠진다
      let op = 0; for (let i = 3; i < D.length; i += 4) if (D[i] > 128) op++;
      if (op < S * S * 0.06) continue;
      await save(id + '.png', await new Promise((res) => c.toBlob(res, 'image/png')));
      list.push({ id, r });
      // 확인용: 위 = 원본, 가운데·아래 = 부분 1·2 색 바꾼 모습
      const x0 = n * (S + 4); cg.fillStyle = '#ddd'; cg.fillRect(x0, 0, S, S * 3); cg.drawImage(c, x0, 0);
      const src = g.getImageData(0, 0, S, S);
      [0, 1].forEach((k) => { if (!r[k]) return; const dst = new ImageData(new Uint8ClampedArray(src.data), S, S); P.apply(src.data, dst.data, S, S, 1, r[k], 140); const t = document.createElement('canvas'); t.width = t.height = S; t.getContext('2d').putImageData(dst, 0, 0); cg.drawImage(t, x0, S * (k + 1)); });
      n++;
    }
    themes[th] = list;
    await save('check-' + th + '.png', await new Promise((res) => chk.toBlob(res, 'image/png')));
    await log(th, list.length + '명', '부분 ' + list.map((x) => x.r.length).join(','));
  }
  await save('index.json', JSON.stringify({ v: 1, size: S, themes }));
});

function regions(D) {
  const N = S * S, R = new Float32Array(N), G = new Float32Array(N), B = new Float32Array(N), A = new Float32Array(N), HU = new Float32Array(N), SA = new Float32Array(N), L = new Float32Array(N);
  for (let i = 0; i < N; i++) { const r = D[i * 4] / 255, g = D[i * 4 + 1] / 255, b = D[i * 4 + 2] / 255; R[i] = r; G[i] = g; B[i] = b; A[i] = D[i * 4 + 3];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; L[i] = l; SA[i] = d < 1e-6 ? 0 : d / (1 - Math.abs(2 * l - 1) + 1e-6);
    let h = 0; if (d > 1e-6) { h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } HU[i] = h; }
  const ok = (i) => A[i] > 200 && SA[i] > 0.22 && L[i] > 0.12 && L[i] < 0.93 && !(HU[i] < 0.13 && SA[i] < 0.62 && L[i] > 0.45);
  let opaque = 0; for (let i = 0; i < N; i++) if (A[i] > 128) opaque++;
  const seen = new Uint8Array(N), out = [], tol = 0.06;
  for (let s0 = 0; s0 < N; s0++) {
    if (seen[s0] || !ok(s0)) continue;
    const h0 = HU[s0], px = [], st = [s0]; seen[s0] = 1;
    while (st.length) { const i = st.pop(); px.push(i); const x = i % S, y = (i - x) / S;
      for (const j of [x > 0 ? i - 1 : -1, x < S - 1 ? i + 1 : -1, y > 0 ? i - S : -1, y < S - 1 ? i + S : -1]) { if (j < 0 || seen[j] || !ok(j)) continue; let hd = Math.abs(HU[j] - h0); hd = Math.min(hd, 1 - hd); if (hd > tol) continue; seen[j] = 1; st.push(j); } }
    const n = px.length; if (n < opaque * 0.03 || n > opaque * 0.25) continue;   // 몸통 같은 큰 면은 반만 바뀌기 쉬워서 뺀다
    let x0 = S, y0 = S, x1 = 0, y1 = 0; for (const i of px) { const x = i % S, y = (i - x) / S; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1; if (bw < 6 || bh < 6 || n / (bw * bh) < 0.2) continue;
    // 테두리: 둘레 밖이 어두운 선·투명·확실히 다른 색이어야(같은 면이 이어지면 잘린 자국이 보인다)
    const inR = new Set(px); let bd = 0, soft = 0;
    for (const i of px) { const x = i % S, y = (i - x) / S; for (const j of [x > 0 ? i - 1 : -1, x < S - 1 ? i + 1 : -1, y > 0 ? i - S : -1, y < S - 1 ? i + S : -1]) { if (j < 0 || inR.has(j)) continue; bd++;
      if (A[j] < 128 || L[j] < 0.3) continue; let hd = Math.abs(HU[j] - h0); hd = Math.min(hd, 1 - hd); const cdst = Math.abs(R[j] - R[i]) + Math.abs(G[j] - G[i]) + Math.abs(B[j] - B[i]); if ((SA[j] > 0.18 && hd < 0.1) || cdst < 0.3) soft++; } }
    if (soft / (bd || 1) > 0.18) continue;
    const b = [Math.max(0, x0 - 2), Math.max(0, y0 - 2), 0, 0]; b[2] = Math.min(S, x1 + 3) - b[0]; b[3] = Math.min(S, y1 + 3) - b[1];
    const a = new Uint8Array(b[2] * b[3]); for (const i of px) { const x = i % S, y = (i - x) / S; a[(y - b[1]) * b[2] + x - b[0]] = 1; }
    const runs = []; let v = 0, c = 0; for (let k = 0; k < a.length; k++) { if (a[k] === v) c++; else { runs.push(c); v = a[k]; c = 1; } } runs.push(c);
    out.push({ t: 'hue', b, h: Math.round(h0 * 1000) / 1000, tol, m: runs.join(','), n });
  }
  out.sort((p, q) => q.n - p.n);
  return out.slice(0, 6).map((r) => { delete r.n; return r; });
}

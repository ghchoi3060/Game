// 색만 다시 나누기: 칸 지도(<id>.png)는 그대로 두고 칸 색을 K색으로 다시 묶는다(칠한 기록이 이어진다).
//   node tools/audio/run.mjs tools/coloring/recolor.js <작업 폴더> <결과 폴더>
// 작업 폴더: <id>.png(재미나이 원본) + m-<id>.png(지금 칸 지도) + <id>.json(지금 칸 정보). 환경: window.K(기본 150)
// 결과: <id>.json(pal·색번호만 바뀜), <id>.webp, <id>-l.webp, check-<id>.png
const K = 150, MERGE = 2.5;   // 묶은 색끼리 Lab 거리가 이보다 가까우면 한 색
job(async () => {
  const ids = FILES.filter((f) => /^m-.+\.png$/.test(f)).map((f) => f.slice(2, -4)).sort();
  for (const id of ids) {
    const J = await (await fetch('/src/' + id + '.json')).json(), w = J.w, h = J.h, N = w * h, n = J.r.length;
    const im = await createImageBitmap(await (await fetch('/src/' + id + '.png')).blob());
    const [cx0, cy0, cw0, ch0] = frameCrop(im);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
    g.imageSmoothingQuality = 'high'; g.drawImage(im, cx0, cy0, cw0, ch0, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data;
    const mb = await createImageBitmap(await (await fetch('/src/m-' + id + '.png')).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    if (mb.width !== w || mb.height !== h) throw new Error(id + ' 지도 크기 다름');
    const mc = document.createElement('canvas'); mc.width = w; mc.height = h; const mg = mc.getContext('2d'); mg.drawImage(mb, 0, 0);
    const md = mg.getImageData(0, 0, w, h).data, lab = new Int32Array(N);
    const area = new Float64Array(n + 1), sr = new Float64Array(n + 1), sg = new Float64Array(n + 1), sb = new Float64Array(n + 1);
    for (let i = 0; i < N; i++) { const l = md[i * 4] + md[i * 4 + 1] * 256; lab[i] = l; if (l > n) throw new Error(id + ' 지도 번호 이상 ' + l);
      if (!l) continue; const L = 0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2]; if (L < 60) continue;   // 테두리 번짐 점은 빼고
      area[l]++; sr[l] += d[i * 4]; sg[l] += d[i * 4 + 1]; sb[l] += d[i * 4 + 2]; }
    const oldRgb = J.pal.map((x) => [parseInt(x.slice(1, 3), 16), parseInt(x.slice(3, 5), 16), parseInt(x.slice(5, 7), 16)]);
    const pts = J.r.map((e, k) => { const r = k + 1, m = area[r] ? [sr[r] / area[r], sg[r] / area[r], sb[r] / area[r]] : oldRgb[e[0]];
      return { r, rgb: m, lab: rgb2lab(...m), w: Math.sqrt(Math.max(1, area[r])) * (e[4] ? 0.15 : 1), fix: !!e[4] }; });
    const cent = kmeans(pts, K); pts.forEach((p) => (p.c = nearest(cent, p.lab)));
    const pal = [], palOf = new Int32Array(cent.length).fill(-1);
    cent.forEach((c, ci) => { if (palOf[ci] >= 0) return; palOf[ci] = pal.length; cent.forEach((o, cj) => { if (cj > ci && palOf[cj] < 0 && de(c, o) < MERGE) palOf[cj] = pal.length; }); pal.push(ci); });
    const pc = pal.map(() => [0, 0, 0, 0]);
    pts.forEach((p) => { p.g = palOf[p.c]; const a = Math.max(1, area[p.r]), c = pc[p.g]; c[0] += p.rgb[0] * a; c[1] += p.rgb[1] * a; c[2] += p.rgb[2] * a; c[3] += a; });
    const use = pal.map(() => 0), any = pal.map(() => 0); pts.forEach((p) => { any[p.g]++; if (!p.fix) use[p.g]++; });
    const ord = pal.map((_, i) => i).filter((i) => any[i]).sort((a, b) => use[b] - use[a]);
    const idx = new Int32Array(pal.length).fill(-1), hexs = [];
    ord.forEach((gi) => { idx[gi] = hexs.length; const c = pc[gi]; hexs.push(hex(c[0] / c[3], c[1] / c[3], c[2] / c[3])); });
    const regs = J.r.map((e, k) => { const o = e.slice(); o[0] = idx[pts[k].g]; return o; });
    await save(id + '.json', JSON.stringify({ w, h, pal: hexs, r: regs }));
    const rgbOf = hexs.map((x) => [parseInt(x.slice(1, 3), 16), parseInt(x.slice(3, 5), 16), parseInt(x.slice(5, 7), 16)]);
    const done = new ImageData(w, h), blank = new ImageData(w, h);
    for (let i = 0; i < N; i++) { const l = lab[i], o = i * 4;
      if (!l) { done.data.set([40, 36, 44, 255], o); blank.data.set([40, 36, 44, 255], o); continue; }
      const e = regs[l - 1], c = rgbOf[e[0]]; done.data.set([c[0], c[1], c[2], 255], o);
      if (e[4]) blank.data.set([c[0], c[1], c[2], 255], o); else blank.data.set([255, 255, 255, 255], o); }
    const dc = document.createElement('canvas'); dc.width = w; dc.height = h; dc.getContext('2d').putImageData(done, 0, 0);
    const T = 360, tc = document.createElement('canvas'); tc.width = T; tc.height = Math.round(T * h / w); const tg = tc.getContext('2d'); tg.imageSmoothingQuality = 'high'; tg.drawImage(dc, 0, 0, tc.width, tc.height);
    await save(id + '.webp', await new Promise((r) => tc.toBlob(r, 'image/webp', 0.85)));
    const bc = document.createElement('canvas'); bc.width = w; bc.height = h; bc.getContext('2d').putImageData(blank, 0, 0);
    tg.clearRect(0, 0, tc.width, tc.height); tg.drawImage(bc, 0, 0, tc.width, tc.height);
    await save(id + '-l.webp', await new Promise((r) => tc.toBlob(r, 'image/webp', 0.85)));
    const ck = document.createElement('canvas'); ck.width = w * 2 + 8; ck.height = h; const kg = ck.getContext('2d'); kg.fillStyle = '#000'; kg.fillRect(0, 0, ck.width, h);
    kg.drawImage(im, cx0, cy0, cw0, ch0, 0, 0, w, h); kg.drawImage(dc, w + 8, 0);
    await save('check-' + id + '.png', await new Promise((r) => ck.toBlob(r, 'image/png')));
    // 가장 가까운 두 색 거리(구별되는지)
    const L3 = rgbOf.map((c) => rgb2lab(...c)); let mind = 1e9; for (let a = 0; a < L3.length; a++) for (let b = a + 1; b < L3.length; b++) mind = Math.min(mind, de(L3[a], L3[b]));
    await log(id, '칸 ' + n, '색 ' + J.pal.length + ' → ' + hexs.length, '칠할 색 ' + use.filter((u) => u).length, '가장 가까운 두 색 ΔE ' + mind.toFixed(1));
  }
});
// 액자 찾기: 가장자리 8% 안에서 70% 넘게 어두운 줄(가로·세로)이 있으면 그 안쪽으로 자른다
function frameCrop(im) {
  const W = im.width, H = im.height, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, W, H).data, dark = (x, y) => { const o = (y * W + x) * 4; return 0.3 * d[o] + 0.59 * d[o + 1] + 0.11 * d[o + 2] < 90; };
  const rowDark = (y) => { let n = 0; for (let x = 0; x < W; x += 2) if (dark(x, y)) n++; return n / (W / 2); };
  const colDark = (x) => { let n = 0; for (let y = 0; y < H; y += 2) if (dark(x, y)) n++; return n / (H / 2); };
  const lim = 0.08;
  const scan = (n, f, from, step) => { let hit = -1; for (let k = 0; k < n * lim; k++) { const a = from + k * step; if (f(a) > 0.7) hit = a; else if (hit >= 0) return hit; } return -1; };
  const t = scan(H, rowDark, 0, 1), b = scan(H, rowDark, H - 1, -1), l = scan(W, colDark, 0, 1), r = scan(W, colDark, W - 1, -1);
  if (t < 0 || b < 0 || l < 0 || r < 0) return [0, 0, W, H];
  const m = 2; return [l + m, t + m, r - l - 2 * m, b - t - 2 * m];
}
function distT(lab, w, h) {
  const N = w * h, D = new Float32Array(N), INF = 1e9;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, l = lab[i];
    if (l <= 0) { D[i] = 0; continue; }
    D[i] = (x === 0 || y === 0 || x === w - 1 || y === h - 1 || lab[i - 1] !== l || lab[i + 1] !== l || lab[i - w] !== l || lab[i + w] !== l) ? 1 : INF; }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (D[i] <= 1) continue;
    D[i] = Math.min(D[i], D[i - 1] + 1, D[i - w] + 1, D[i - w - 1] + 1.414, D[i - w + 1] + 1.414); }
  for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) { const i = y * w + x; if (D[i] <= 1) continue;
    D[i] = Math.min(D[i], D[i + 1] + 1, D[i + w] + 1, D[i + w + 1] + 1.414, D[i + w - 1] + 1.414); }
  return D;
}
function rgb2lab(r, g, b) {
  const f = (c) => { c /= 255; return c > 0.04045 ? Math.pow((c + 0.055) / 1.055, 2.4) : c / 12.92; };
  const R = f(r), G = f(g), B = f(b);
  let x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, y = R * 0.2126 + G * 0.7152 + B * 0.0722, z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const t = (v) => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116; x = t(x); y = t(y); z = t(z);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const de = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const nearest = (cent, p) => { let bi = 0, bd = 1e9; cent.forEach((c, i) => { const v = de(c, p); if (v < bd) { bd = v; bi = i; } }); return bi; };
// 넓이 가중 k-means(첫 중심: 가장 무거운 점, 그다음은 가장 먼 점 — 매번 같은 결과)
function kmeans(pts, K) {
  K = Math.min(K, pts.length); const cent = [pts.reduce((a, b) => (b.w > a.w ? b : a)).lab.slice()];
  while (cent.length < K) { let bp = null, bd = -1; for (const p of pts) { const v = Math.min(...cent.map((c) => de(c, p.lab))) * Math.sqrt(p.w); if (v > bd) { bd = v; bp = p; } } if (bd < 1e-6) break; cent.push(bp.lab.slice()); }
  for (let it = 0; it < 30; it++) {
    const s = cent.map(() => [0, 0, 0, 0]);
    for (const p of pts) { const c = s[nearest(cent, p.lab)]; c[0] += p.lab[0] * p.w; c[1] += p.lab[1] * p.w; c[2] += p.lab[2] * p.w; c[3] += p.w; }
    s.forEach((c, i) => { if (c[3]) cent[i] = [c[0] / c[3], c[1] / c[3], c[2] / c[3]]; });
  }
  return cent;
}
const hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');

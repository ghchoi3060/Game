// 매끈한 선 겹(<id>-line.webp) 만들기: 재미나이 원본의 부드러운(안티에일리어싱) 선을 그대로 따서, 칸 지도 위에 겹쳐 그린다.
// 칸 지도는 점마다 "선/칸" 둘 중 하나라 확대하면 선이 계단처럼 자글거린다 → 게임은 칸 색을 그린 뒤 이 선 겹을 매끈하게 얹는다.
//   node tools/audio/run.mjs tools/coloring/lines.js <작업 폴더> <결과 폴더>
// 작업 폴더: <id>.png(원본) + m-<id>.png(칸 지도) + <id>.json. 결과: <id>-line.webp, <id>.webp, <id>-l.webp(선이 매끈한 썸네일), zoom-<id>.png(확인용 확대)
const MAXW = 2048, L_IN = 75, L_OUT = 200, SPECK = 40;   // 원본 밝기 L_IN 이하 = 선 100%, L_OUT 이상 = 0%
job(async () => {
  const ids = FILES.filter((f) => /^m-.+\.png$/.test(f)).map((f) => f.slice(2, -4)).sort();
  for (const id of ids) {
    const J = await (await fetch('/src/' + id + '.json')).json(), w = J.w, h = J.h, N = w * h;
    const im = await createImageBitmap(await (await fetch('/src/' + id + '.png')).blob());
    const [cx0, cy0, cw0, ch0] = frameCrop(im);
    const k2 = Math.min(1, MAXW / Math.max(cw0, ch0), 2 * w / cw0), W = Math.round(cw0 * k2), H = Math.round(ch0 * k2);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    g.imageSmoothingQuality = 'high'; g.drawImage(im, cx0, cy0, cw0, ch0, 0, 0, W, H);
    const d = g.getImageData(0, 0, W, H).data;
    const mb = await createImageBitmap(await (await fetch('/src/m-' + id + '.png')).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    const mc = document.createElement('canvas'); mc.width = w; mc.height = h; const mg = mc.getContext('2d'); mg.drawImage(mb, 0, 0);
    const md = mg.getImageData(0, 0, w, h).data, lab = new Int32Array(N);
    for (let i = 0; i < N; i++) lab[i] = md[i * 4] + md[i * 4 + 1] * 256;
    // 칸 평균 밝기(원본, 지도 크기로): 어두운 칸(남색 바다 등)은 가장자리 번짐을 선으로 치지 않는다
    const sc = document.createElement('canvas'); sc.width = w; sc.height = h; const sg = sc.getContext('2d'); sg.imageSmoothingQuality = 'high'; sg.drawImage(im, cx0, cy0, cw0, ch0, 0, 0, w, h);
    const sd = sg.getImageData(0, 0, w, h).data, n = J.r.length, sl = new Float64Array(n + 1), sa = new Float64Array(n + 1);
    for (let i = 0; i < N; i++) { const l = lab[i]; if (l) { sl[l] += 0.3 * sd[i * 4] + 0.59 * sd[i * 4 + 1] + 0.11 * sd[i * 4 + 2]; sa[l]++; } }
    // 작은 점 같은 선 조각(재미나이 잡티)은 선으로 치지 않는다
    const comp = new Int32Array(N).fill(-1), cq = new Int32Array(N), small = new Uint8Array(N);
    for (let s0 = 0; s0 < N; s0++) { if (lab[s0] || comp[s0] >= 0) continue; let qh = 0, qt = 0; cq[qt++] = s0; comp[s0] = s0;
      while (qh < qt) { const i = cq[qh++], x = i % w; for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i >= w ? i - w : -1, i + w < N ? i + w : -1]) if (j >= 0 && !lab[j] && comp[j] < 0) { comp[j] = s0; cq[qt++] = j; } }
      if (qt < SPECK) for (let k = 0; k < qt; k++) small[cq[k]] = 1; }
    const own = ownMap(lab, w, h), regL = (i) => sl[own[i]] / sa[own[i]];
    const nearLine = new Uint8Array(N);   // 1 = 선, 2 = 선 옆 칸
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, l = lab[i]; if (!l) { if (!small[i]) nearLine[i] = 1; continue; }
      for (let dy = -1; dy <= 1 && !nearLine[i]; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const j = yy * w + xx; if (!lab[j] && !small[j]) { nearLine[i] = 2; break; }  } }
    // 내 사진(id ph-…): 원본에 선이 없는 칸 경계(사진풍 일러스트는 색으로만 나뉜 칸이 많음). 선 겹에는 넣지 않고 빈 그림 썸네일에만 —
    // 게임은 빈 칸에만 이 경계를 그려서, 다 칠하면 원래 그림처럼 깔끔하다(사용자 2026-12-18 '선이 너무 없다' → '완성은 그전게 낫다')
    const edge = new Uint8Array(N);
    if (/^(ph|xmas)-/.test(id)) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, a0 = own[i];
      if (x < w - 1 && own[i + 1] !== a0) { edge[i] = 1; edge[i + 1] = 1; } if (y < h - 1 && own[i + w] !== a0) { edge[i] = 1; edge[i + w] = 1; } }
    const out = new ImageData(W, H), o = out.data;
    for (let Y = 0; Y < H; Y++) { const my = Math.min(h - 1, Math.floor(Y * h / H)); for (let X = 0; X < W; X++) { const mx = Math.min(w - 1, Math.floor(X * w / W)), p = (Y * W + X) * 4;
      const mi = my * w + mx, nl = nearLine[mi]; let a = 0;
      if (nl) { const L = 0.3 * d[p] + 0.59 * d[p + 1] + 0.11 * d[p + 2], R = Math.min(L_OUT, regL(mi));   // 옆 칸 색보다 어두운 만큼만 선
        a = R < L_IN + 30 ? (nl === 1 ? 1 : 0) : Math.max(0, Math.min(1, (R - 12 - L) / (R - 12 - L_IN))); }
      // 흰 바탕에 선(곱하기로 얹는다 — 알파가 없어 파일이 작다)
      o[p] = Math.round(255 - a * (255 - 43)); o[p + 1] = Math.round(255 - a * (255 - 39)); o[p + 2] = Math.round(255 - a * (255 - 48)); o[p + 3] = 255; } }
    const lc = document.createElement('canvas'); lc.width = W; lc.height = H; lc.getContext('2d').putImageData(out, 0, 0);
    await save(id + '-line.webp', await new Promise((r) => lc.toBlob(r, 'image/webp', 0.65)));
    // 썸네일: 칸 색(선 자리는 가까운 칸 색) + 선 겹
    const rgb = J.pal.map((x) => [parseInt(x.slice(1, 3), 16), parseInt(x.slice(3, 5), 16), parseInt(x.slice(5, 7), 16)]);
    const mk = (blank) => { const a = new ImageData(w, h); for (let i = 0; i < N; i++) { const e = J.r[own[i] - 1], c = !blank || e[4] ? rgb[e[0]] : edge[i] ? [120, 118, 128] : [255, 255, 255]; a.data.set([c[0], c[1], c[2], 255], i * 4); }
      const c = document.createElement('canvas'); c.width = w; c.height = h; const cg = c.getContext('2d'); cg.putImageData(a, 0, 0); cg.imageSmoothingQuality = 'high'; cg.globalCompositeOperation = 'multiply'; cg.drawImage(lc, 0, 0, w, h); return c; };
    const T = 360;
    // 내 사진(ph-, 2026-12-21 사용자 "완성된 그림이 처음 일러스트 느낌이 되도록"): 칠한 칸에 일러스트가 그대로 보이게 지도 크기 일러스트(<id>-art.webp)를 만들고,
    // 완성 썸네일도 일러스트로
    let artC = null;
    if (/^(ph|xmas)-/.test(id)) { artC = document.createElement('canvas'); artC.width = w; artC.height = h; const ag = artC.getContext('2d'); ag.imageSmoothingQuality = 'high'; ag.drawImage(im, cx0, cy0, cw0, ch0, 0, 0, w, h);
      await save(id + '-art.webp', await new Promise((r) => artC.toBlob(r, 'image/webp', 0.9))); }
    for (const [blank, name] of [[0, id + '.webp'], [1, id + '-l.webp']]) { const c = !blank && artC ? artC : mk(blank), tc = document.createElement('canvas'); tc.width = T; tc.height = Math.round(T * h / w);
      const tg = tc.getContext('2d'); tg.imageSmoothingQuality = 'high'; tg.drawImage(c, 0, 0, tc.width, tc.height); await save(name, await new Promise((r) => tc.toBlob(r, 'image/webp', 0.85))); }
    // 확인용: 가운데 1/6 을 4배 확대(왼쪽 예전 계단 선, 오른쪽 새 선)
    const full = mk(0), Z = 4, cw = Math.round(w / 6), ch = Math.round(h / 6), zx = Math.round(w / 2 - cw / 2), zy = Math.round(h / 2 - ch / 2);
    const old = new ImageData(w, h); for (let i = 0; i < N; i++) { const l = lab[i], c = l ? rgb[J.r[l - 1][0]] : [43, 39, 48]; old.data.set([c[0], c[1], c[2], 255], i * 4); }
    const oc = document.createElement('canvas'); oc.width = w; oc.height = h; oc.getContext('2d').putImageData(old, 0, 0);
    const zc = document.createElement('canvas'); zc.width = cw * Z * 2 + 8; zc.height = ch * Z; const zg = zc.getContext('2d'); zg.imageSmoothingEnabled = false;
    zg.drawImage(oc, zx, zy, cw, ch, 0, 0, cw * Z, ch * Z); zg.imageSmoothingEnabled = true; zg.imageSmoothingQuality = 'high'; zg.drawImage(full, zx, zy, cw, ch, cw * Z + 8, 0, cw * Z, ch * Z);
    await save('zoom-' + id + '.png', await new Promise((r) => zc.toBlob(r, 'image/png')));
    await log(id, W + 'x' + H);
  }
});
// 선 점마다 가장 가까운 칸(여러 곳에서 동시에 넓히기)
function ownMap(lab, w, h) {
  const N = w * h, own = new Int32Array(lab), q = new Int32Array(N); let qh = 0, qt = 0;
  for (let i = 0; i < N; i++) if (own[i]) q[qt++] = i;
  while (qh < qt) { const i = q[qh++], x = i % w; for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i >= w ? i - w : -1, i + w < N ? i + w : -1]) if (j >= 0 && !own[j]) { own[j] = own[i]; q[qt++] = j; } }
  return own;
}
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

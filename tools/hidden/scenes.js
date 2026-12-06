// 숨은그림 재미나이 그림 → 게임용 장면. 실행(headless Chrome, tools/audio/run.mjs 를 같이 씀):
//   ELECTRON_RUN_AS_NODE=1 Code.exe tools/audio/run.mjs tools/hidden/scenes.js <원본 폴더> <결과 폴더>
// 원본 폴더: <장르>-<번호>.png (재미나이 이미지, 예: block-1.png) + pics.js(숨은그림/pics.js 복사본)
// 결과: <id>.jpg(400:270 로 가운데 자르기, 가로 960) + index.json {v, pics:[{id, theme, c:[후보…]}]} + 확인용 check-<id>.png(위: 후보 번호, 아래: 후보 전부 적용)
// 후보 {t:'hue'|'flip'|'patch', b:[x,y,w,h], s:[x,y](patch 의 가져올 자리)} — 장면 단위 400×270.
const OUTW = 960, W = 400, H = 270;
// 뒤집기·옮겨 붙이기는 재미나이 그림(붓 질감·복잡한 배경)에서 이음새·번짐이 티 나서 2026-12-06 에 껐다. 색 바꾸기만 쓴다
const USE = { region: true, hue: true, flip: false, patch: false };   // region = 물건 통째로 색 바꾸기, hue = 상자(타원) 안만 색 바꾸기
job(async () => {
  const s = document.createElement('script'); s.src = '/src/pics.js'; await new Promise((r) => { s.onload = r; document.head.append(s); });
  const P = HiddenPics(), pics = [];
  const files = FILES.filter((f) => /^[a-z]+-\d+\.png$/.test(f)).sort();
  for (const f of files) {
    const id = f.replace('.png', ''), theme = id.split('-')[0];
    const im = await createImageBitmap(await (await fetch('/src/' + f)).blob());
    // 400:270 로 가운데 자르기
    let cw = im.width, ch = Math.round(cw * H / W); if (ch > im.height) { ch = im.height; cw = Math.round(ch * W / H); }
    const cx = (im.width - cw) / 2, cy = (im.height - ch) / 2, OH = Math.round(OUTW * H / W);
    const big = document.createElement('canvas'); big.width = OUTW; big.height = OH; big.getContext('2d').drawImage(im, cx, cy, cw, ch, 0, 0, OUTW, OH);
    await save(id + '.jpg', await new Promise((r) => big.toBlob(r, 'image/jpeg', 0.86)));
    // 분석은 장면 크기(400×270)로
    const sm = document.createElement('canvas'); sm.width = W; sm.height = H; const sg = sm.getContext('2d'); sg.drawImage(big, 0, 0, W, H);
    const D = sg.getImageData(0, 0, W, H).data, c = find(P, D);
    pics.push({ id, theme, c });
    // 확인용: 위 = 원본 + 후보 상자·번호, 아래 = 후보 전부 적용
    const chk = document.createElement('canvas'); chk.width = OUTW; chk.height = OH * 2 + 8; const g = chk.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, chk.width, chk.height);
    g.drawImage(big, 0, 0); const src = big.getContext('2d').getImageData(0, 0, OUTW, OH), dst = new ImageData(new Uint8ClampedArray(src.data), OUTW, OH);
    c.forEach((d) => P.apply(src.data, dst.data, OUTW, OH, OUTW / W, d, 140));
    g.putImageData(dst, 0, OH + 8);
    const k = OUTW / W; g.lineWidth = 3; g.font = 'bold 22px sans-serif';
    c.forEach((d, i) => { const col = d.t === 'hue' ? '#ff3b6b' : d.t === 'flip' ? '#2e9bd6' : '#f6c945'; g.strokeStyle = col; g.fillStyle = col;
      g.strokeRect(d.b[0] * k, d.b[1] * k, d.b[2] * k, d.b[3] * k); g.fillText(i + (d.t === 'patch' ? 'p' : d.t[0]), d.b[0] * k + 3, d.b[1] * k + 22);
      if (d.s) { g.setLineDash([6, 4]); g.strokeRect(d.s[0] * k, d.s[1] * k, d.b[2] * k, d.b[3] * k); g.setLineDash([]); } });
    await save('check-' + id + '.png', await new Promise((r) => chk.toBlob(r, 'image/png')));
    await log(id, c.length + '곳', c.map((d) => d.t).join(','));
  }
  await save('index.json', JSON.stringify({ v: 1, pics }));
});

// 후보 찾기
function find(P, D) {
  const N = W * H, R = new Float32Array(N), G = new Float32Array(N), B = new Float32Array(N), L = new Float32Array(N), S = new Float32Array(N), E = new Float32Array(N);
  for (let i = 0; i < N; i++) { const r = D[i * 4], g = D[i * 4 + 1], b = D[i * 4 + 2]; R[i] = r; G[i] = g; B[i] = b; L[i] = 0.3 * r + 0.59 * g + 0.11 * b;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 510; S[i] = mx === mn ? 0 : (mx - mn) / 255 / (1 - Math.abs(2 * l - 1) + 1e-6); }
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; E[i] = Math.abs(L[i + 1] - L[i - 1]) + Math.abs(L[i + W] - L[i - W]); }
  const ii = (A) => { const I = new Float64Array((W + 1) * (H + 1)); for (let y = 0; y < H; y++) { let row = 0; for (let x = 0; x < W; x++) { row += A[y * W + x]; I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + row; } } return I; };
  const SAT = new Float32Array(N); for (let i = 0; i < N; i++) SAT[i] = S[i] > 0.2 && L[i] > 30 && L[i] < 235 ? 1 : 0;
  const IE = ii(E), IS = ii(SAT), IL = ii(L), IL2 = ii(L.map((v) => v * v));
  const sum = (I, x, y, w, h) => I[(y + h) * (W + 1) + x + w] - I[y * (W + 1) + x + w] - I[(y + h) * (W + 1) + x] + I[y * (W + 1) + x];
  // 상자 안 타원에서: 바꾼 뒤 평균 색 차이(얼마나 눈에 띄나), 가장자리 고리에서의 차이(이음새)
  const img = new Uint8ClampedArray(D), tmp = new Uint8ClampedArray(D.length);
  function measure(d) {
    const b = d.b, x0 = Math.floor(b[0]), y0 = Math.floor(b[1]), x1 = Math.ceil(b[0] + b[2]), y1 = Math.ceil(b[1] + b[3]);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const o = (y * W + x) * 4; tmp[o] = img[o]; tmp[o + 1] = img[o + 1]; tmp[o + 2] = img[o + 2]; }
    P.apply(img, tmp, W, H, 1, d, 140);
    if (d.m) { let s2 = 0, n2 = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const o = (y * W + x) * 4, v = (Math.abs(tmp[o] - img[o]) + Math.abs(tmp[o + 1] - img[o + 1]) + Math.abs(tmp[o + 2] - img[o + 2])) / 3; if (v > 4) { s2 += v; n2++; } } return { change: n2 ? s2 / n2 * Math.min(1, n2 / 60) : 0, ring: 0, rm: 0 }; }
    // ring = 가장자리 고리에서 붙일 것과 원래 것의 점마다 차이, rm = 고리 평균 색 차이(이음새가 티 나는지)
    let ch = 0, cn = 0, ring = 0, rn = 0; const ra = [0, 0, 0], rb = [0, 0, 0], cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const nx = (x + 0.5 - cx) / (b[2] / 2), ny = (y + 0.5 - cy) / (b[3] / 2), dd = Math.sqrt(nx * nx + ny * ny); if (dd >= 1) continue;
      const o = (y * W + x) * 4, v = (Math.abs(tmp[o] - img[o]) + Math.abs(tmp[o + 1] - img[o + 1]) + Math.abs(tmp[o + 2] - img[o + 2])) / 3;
      if (dd < 0.6) { ch += v; cn++; }
      if (d.t !== 'hue' && dd > 0.62 && dd < 1) {
        const sx = d.t === 'flip' ? Math.round(2 * cx - x - 1) : Math.min(W - 1, x + Math.round(d.s[0] - b[0])), sy = d.t === 'flip' ? y : Math.min(H - 1, y + Math.round(d.s[1] - b[1])), q = (sy * W + Math.max(0, sx)) * 4;
        ring += (Math.abs(img[q] - img[o]) + Math.abs(img[q + 1] - img[o + 1]) + Math.abs(img[q + 2] - img[o + 2])) / 3; rn++;
        for (let k = 0; k < 3; k++) { ra[k] += img[q + k]; rb[k] += img[o + k]; } } }
    const rm = rn ? (Math.abs(ra[0] - rb[0]) + Math.abs(ra[1] - rb[1]) + Math.abs(ra[2] - rb[2])) / 3 / rn : 0;
    return { change: ch / (cn || 1), ring: rn ? ring / rn : 0, rm };
  }
  // 색 바꾸기 후보: 상자 가운데에서 가장 많은 색(색상)을 찾고, 그 색이 타원 안에 다 들어 있을 때만(가장자리에 거의 없을 때) → 물건 한 부분만 색이 바뀐다
  function hueOf(i) { const r = R[i] / 255, g = G[i] / 255, b = B[i] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (d < 1e-6) return 0; let h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return h / 6; }
  function hueTarget(bx) {
    const [x0, y0, w, h] = bx, cx = x0 + w / 2, cy = y0 + h / 2, hist = new Float32Array(36), tol = 0.075;
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const nx = (x + 0.5 - cx) / (w / 2), ny = (y + 0.5 - cy) / (h / 2); if (nx * nx + ny * ny > 0.36) continue; const i = y * W + x; if (!SAT[i]) continue; hist[Math.floor(hueOf(i) * 36) % 36]++; }
    let bi = 0, bv = -1; for (let k = 0; k < 36; k++) { const v = hist[k] + 0.5 * (hist[(k + 35) % 36] + hist[(k + 1) % 36]); if (v > bv) { bv = v; bi = k; } }
    const h0 = (bi + 0.5) / 36; let inn = 0, all = 0, rg = 0, rall = 0, sl = 0, ss = 0;
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const nx = (x + 0.5 - cx) / (w / 2), ny = (y + 0.5 - cy) / (h / 2), dd = Math.sqrt(nx * nx + ny * ny); if (dd >= 1) continue; const i = y * W + x;
      let m = false; if (SAT[i]) { let hd = Math.abs(hueOf(i) - h0); hd = Math.min(hd, 1 - hd); m = hd <= tol; }
      if (m) { const mx = Math.max(R[i], G[i], B[i]) / 255, mn = Math.min(R[i], G[i], B[i]) / 255; sl += (mx + mn) / 2; ss += S[i]; }
      if (dd < 0.82) { all++; if (m) inn++; } else { rall++; if (m) rg++; } }
    const nm = inn + rg, skin = h0 > 0.015 && h0 < 0.12 && nm && sl / nm > 0.55 && ss / nm < 0.8;   // 살색이면 안 바꾼다(얼굴이 초록이 되면 무섭다)
    return { h: Math.round(h0 * 1000) / 1000, tol, inner: skin ? 0 : inn / (all || 1), ring: rg / (rall || 1) };
  }
  const cands = [], M = 6;
  // 물건 통째로 색 바꾸기: 같은 색(색상 ±tol)으로 이어진 자리를 칠하기(flood fill)로 찾고, 너무 크거나(강·하늘) 작거나 가는 것, 살색은 뺀다
  if (USE.region) {
    const HU = new Float32Array(N); for (let i = 0; i < N; i++) HU[i] = hueOf(i);
    const seen = new Uint8Array(N), tol = 0.06, stack = new Int32Array(N);
    // 살색 점은 칠하기에 넣지 않는다(주황 옷과 얼굴이 이어져 얼굴까지 바뀌지 않게)
    const SK = new Uint8Array(N); for (let i = 0; i < N; i++) { const mx = Math.max(R[i], G[i], B[i]) / 255, mn = Math.min(R[i], G[i], B[i]) / 255, l = (mx + mn) / 2; SK[i] = HU[i] < 0.13 && S[i] < 0.62 && l > 0.45 && l < 0.93 ? 1 : 0; }
    for (let y0 = 4; y0 < H - 4; y0 += 2) for (let x0 = 4; x0 < W - 4; x0 += 2) {
      const s0 = y0 * W + x0; if (!SAT[s0] || seen[s0] || SK[s0]) continue;
      const h0 = HU[s0], px = []; let sp = 0; stack[sp++] = s0; seen[s0] = 1; let big = false;
      while (sp) { const i = stack[--sp]; px.push(i); if (px.length > 1500) { big = true; }
        const x = i % W, y = (i - x) / W;
        for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1]) {
          if (j < 0 || seen[j] || !SAT[j] || SK[j]) continue; let hd = Math.abs(HU[j] - h0); hd = Math.min(hd, 1 - hd); if (hd > tol) continue; seen[j] = 1; stack[sp++] = j; } }
      if (big || px.length < 70) continue;   // 폰 화면에서 보일 만큼
      let bx0 = W, by0 = H, bx1 = 0, by1 = 0, sl = 0, ss = 0, ed = 0;
      for (const i of px) { const x = i % W, y = (i - x) / W; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
        const mx = Math.max(R[i], G[i], B[i]) / 255, mn = Math.min(R[i], G[i], B[i]) / 255; sl += (mx + mn) / 2; ss += S[i]; ed += E[i]; }
      const bw = bx1 - bx0 + 1, bh = by1 - by0 + 1, n = px.length;
      if (bw > 95 || bh > 85 || (h0 > 0.47 && h0 < 0.64 && px.length > 600) || bw < 7 || bh < 7 || n / (bw * bh) < 0.22 || bx0 < 3 || by0 < 3 || bx1 > W - 4 || by1 > H - 4) continue;
      if (h0 > 0.0 && h0 < 0.13 && sl / n > 0.45 && ss / n < 0.62) continue;   // 살색(그늘진 얼굴 포함)
      if (h0 > 0.45 && h0 < 0.66 && sl / n > 0.5) continue;   // 밝은 파랑(하늘·물)은 조각나 보여서 뺀다
      // 색이 둘레 밖으로 비슷하게 이어지면(바다·지붕처럼 큰 면의 일부) 뺀다 → 잘린 모서리가 티 나지 않게
      const inR = new Set(px); let bd = 0, leak = 0;
      for (const i of px) { const x = i % W, y = (i - x) / W; for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1]) { if (j < 0 || inR.has(j)) continue; bd++; let hd = Math.abs(HU[j] - h0); hd = Math.min(hd, 1 - hd); const cd = (Math.abs(R[j] - R[i]) + Math.abs(G[j] - G[i]) + Math.abs(B[j] - B[i])) / 3; if ((SAT[j] && hd < 0.1) || (cd < 18 && S[j] > 0.15 && L[j] > 70)) leak++; } }
      if (leak / (bd || 1) > 0.4) continue;
      // 상자(물건 + 2칸 여유)와 줄마다 이어 적은 자리
      const b = [Math.max(0, bx0 - 2), Math.max(0, by0 - 2), 0, 0]; b[2] = Math.min(W, bx1 + 3) - b[0]; b[3] = Math.min(H, by1 + 3) - b[1];
      const a = new Uint8Array(b[2] * b[3]); for (const i of px) { const x = i % W, y = (i - x) / W; a[(y - b[1]) * b[2] + x - b[0]] = 1; }
      const runs = []; let v = 0, c = 0; for (let k = 0; k < a.length; k++) { if (a[k] === v) c++; else { runs.push(c); v = a[k]; c = 1; } } runs.push(c);
      const d = { t: 'hue', b, h: Math.round(h0 * 1000) / 1000, tol, m: runs.join(',') }, r = measure(d);
      if (r.change < 18) continue;
      cands.push({ d, score: r.change * Math.sqrt(n) * (0.5 + Math.min(1, ed / n / 30)) });
    }
  }
  for (const w of [32, 42, 54, 68]) {
    const h = Math.round(w * 0.9), st = Math.round(w / 4), boxes = [];
    for (let y = M; y + h <= H - M; y += st) for (let x = M; x + w <= W - M; x += st) {
      const a = w * h, e = sum(IE, x, y, w, h) / a, sf = sum(IS, x, y, w, h) / a, m = sum(IL, x, y, w, h) / a, v = sum(IL2, x, y, w, h) / a - m * m;
      boxes.push({ b: [x, y, w, h], e, sf, v });
    }
    const es = boxes.map((q) => q.e).sort((a, b) => a - b), pct = (p) => es[Math.floor(p * (es.length - 1))];
    const hiE = pct(0.45), objE = pct(0.7), loE = pct(0.25);
    const plain = boxes.filter((q) => q.e <= loE);
    for (const q of boxes) {
      if (USE.hue && q.e >= hiE && q.sf > 0.1) { const ht = hueTarget(q.b);
        if (ht.inner >= 0.08 && ht.ring <= 0.07) { const d = { t: 'hue', b: q.b, h: ht.h, tol: ht.tol }, r = measure(d); if (r.change >= 17) cands.push({ d, score: r.change * (0.7 + ht.inner) * (1 - ht.ring * 3) }); } }
      // 뒤집기: 가장자리가 뒤집어도 비슷해야(이음새 없음)
      if (USE.flip && q.e >= objE) { const d = { t: 'flip', b: q.b }, r = measure(d); if (r.change >= 28 && r.ring <= 34 && r.rm <= 12) cands.push({ d, score: r.change * 0.9 - r.ring }); }
      // 없애기: 물건 자리에 비슷한 높이의 덜 복잡한 자리를 붙인다
      if (USE.patch && q.e >= objE) { let best = null;
        for (const p of plain) { if (Math.abs(p.b[1] - q.b[1]) > 15 || P.overlap(p.b, q.b, 4)) continue; const d = { t: 'patch', b: q.b, s: [p.b[0], p.b[1]] }, r = measure(d); if (r.change >= 26 && r.ring <= 46 && r.rm <= 16 && (!best || r.ring + r.rm * 2 < best.k)) best = { d, r, k: r.ring + r.rm * 2 }; }
        if (best) cands.push({ d: best.d, score: best.r.change * 1.1 - best.k * 0.6 }); }
      // 하나 더: 덜 복잡한 자리에 물건을 붙인다
      if (USE.patch && q.e <= loE) { let best = null;
        for (const p of boxes) { if (p.e < objE || Math.abs(p.b[1] - q.b[1]) > 15 || P.overlap(p.b, q.b, 4)) continue; const d = { t: 'patch', b: q.b, s: [p.b[0], p.b[1]] }, r = measure(d); if (r.change >= 26 && r.ring <= 44 && r.rm <= 16 && (!best || r.ring + r.rm * 2 < best.k)) best = { d, r, k: r.ring + r.rm * 2 }; }
        if (best) cands.push({ d: best.d, score: best.r.change * 1.05 - best.k * 0.6 }); }
    }
  }
  // 겹치지 않게 고르기(가져오는 자리 s 도 다른 후보 자리와 안 겹치게). 종류별 개수 제한
  cands.sort((a, b) => b.score - a.score);
  const out = [], quota = { hue: 18, flip: 4, patch: 6 }, cnt = {};
  const area = (d) => [d.b].concat(d.s ? [[d.s[0], d.s[1], d.b[2], d.b[3]]] : []);
  for (const c of cands) { if ((cnt[c.d.t] || 0) >= quota[c.d.t]) continue;
    if (out.some((o) => area(o).some((a) => area(c.d).some((b) => P.overlap(a, b, 4))))) continue;
    out.push(c.d); cnt[c.d.t] = (cnt[c.d.t] || 0) + 1; if (out.length >= 18) break; }
  return out;
}

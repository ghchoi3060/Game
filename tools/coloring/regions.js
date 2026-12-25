// 색칠(숫자 색칠) 재미나이 그림 → 게임용 칸 지도. 실행(headless Chrome):
//   node tools/audio/run.mjs tools/coloring/regions.js <원본 폴더> <결과 폴더>
// 원본: <테마>-<난이도>-<번호>.png (예: animal-easy-1.png). 굵은 검은 테두리 + 단색 면 그림.
// 결과: <id>.png  칸 지도(R + G*256 = 칸 번호, 0 = 테두리). 게임이 이 지도로 칠한다
//       <id>.json {w,h,pal:[색…],r:[[색번호,x,y,글자크기,고정?]…]}  r 의 k번째 = 칸 번호 k+1
//       <id>.webp 완성 그림 작은 것(갤러리), <id>-l.webp 빈 그림 작은 것(고르기)
//       check-<id>.png 확인용(왼쪽 번호 붙은 빈 그림, 오른쪽 완성 그림)
// 칸 나누기: 어두운 점 = 테두리. 나머지는 옆 점과 색이 비슷하면 같은 칸.
//   작거나 가는 칸은 옆 칸에 붙이고(테두리 번짐), 색이 다른 작은 칸은 "고정"(처음부터 칠해져 있고 번호 없음).
//   칸 색을 난이도별 색 수로 묶고(k-means, Lab), 맞닿은 같은 색 칸은 합친다.
const LV = {
  easy:   { W: 1024, minA: 600, minR: 7, K: 12 },   // 2026-12-17 8→12(입체 명암 조각이 한 색으로 합쳐지지 않게), 작은 칸 기준 1400/11→600/7(사용자: 칠할 곳 늘려줘 — 코끼리 42→65칸)
  normal: { W: 1280, minA: 260, minR: 5, K: 32 },   // 2026-12-17 16→32
  adv:    { W: 1408, minA: 200, minR: 4.2, K: 48 },   // 2026-12-17 22→48   // 고급(13살~): 칸 500~900
  hard:   { W: 1536, minA: 110, minR: 3.2, K: 150 }   // 2026-12-17 28→150(색이 더 다양하게)
};
const LINE_L = 92;              // 이보다 어두우면 테두리
const T_NEIGH = 20, T_SEED = 52; // 같은 칸: 옆 점과의 색 차이, 칸 평균과의 색 차이(RGB 거리)

job(async () => {
  let R, G, B, w, h;
  const files = FILES.filter((f) => /^[a-z]+-(easy|normal|adv|hard)-\d+\.png$/.test(f)).sort();
  for (const f of files) {
    const id = f.replace('.png', ''), lv = id.split('-')[1], PHOTO = /^(ph|xmas)-/.test(id) /* xmas-: 크리스마스 테마도 내 사진처럼 칠한 칸에 일러스트(2026-12-25 사용자 "사진 변환 퀄리티로").  2026-12-21~ 칠한 칸에 일러스트가 그대로 보여서(art.webp) 자잘한 칸은 합친다. 12-19~21 엔 꺼서 일반 그림 규칙(806칸)이었음 */;
    // 내 사진(id ph-…, 2026-12-18 사용자 '자잘한 게 많다, 작으면 안 쪼개도 돼'): 작은 칸 기준을 키우고, 선으로 갇힌 작은 칸도 선 너머 옆 칸에 합친다
    const P = PHOTO ? { ...LV[lv], minA: LV[lv].minA * 1.4, minR: LV[lv].minR * 1.15 } : LV[lv];
    const im = await createImageBitmap(await (await fetch('/src/' + f)).blob());
    // 재미나이가 둘레에 흰 여백 + 검은 액자 줄을 넣는 일이 있다 → 액자 안쪽만 쓴다
    const [cx0, cy0, cw0, ch0] = frameCrop(im);
    const k = P.W / Math.max(cw0, ch0); w = Math.round(cw0 * k); h = Math.round(ch0 * k); const N = w * h;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
    g.imageSmoothingQuality = 'high'; g.drawImage(im, cx0, cy0, cw0, ch0, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data;
    R = new Float32Array(N); G = new Float32Array(N); B = new Float32Array(N); const L = new Float32Array(N);
    for (let i = 0; i < N; i++) { R[i] = d[i * 4]; G[i] = d[i * 4 + 1]; B[i] = d[i * 4 + 2]; L[i] = 0.3 * R[i] + 0.59 * G[i] + 0.11 * B[i]; }
    const dist = (i, r, gg, b) => Math.hypot(R[i] - r, G[i] - gg, B[i] - b);

    // 1. 칸 나누기(번짐 채우기)
    let lab = new Int32Array(N), n = 0; const q = new Int32Array(N);
    for (let i = 0; i < N; i++) if (L[i] < LINE_L) lab[i] = 0; else lab[i] = -1;
    // 두꺼운 어두운 면(남색 바다·밤하늘·검은 눈동자)은 테두리가 아니라 칠할 면: 테두리 굵기보다 깊은 곳을 면으로 되돌린다
    { const dk = darkDepth(lab, w, h), grow = new Uint8Array(N);
      // 그림마다 테두리 굵기가 달라서(초급은 굵다) 테두리 한가운데 깊이의 중간값을 재고, 그 2.2배보다 깊은 곳만 면으로 친다
      const ridge = [];
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x += 1) { const i = y * w + x, v = dk[i]; if (lab[i] !== 0 || v < 1) continue;
        if (v >= dk[i - 1] && v >= dk[i + 1] && v >= dk[i - w] && v >= dk[i + w]) ridge.push(v); }
      ridge.sort((a, b) => a - b);
      const T = Math.max(P.W / 1024 * 3.2, (ridge[ridge.length >> 1] || 1) * 2.2);
      for (let i = 0; i < N; i++) if (dk[i] >= T) grow[i] = 1;
      // 깊은 곳에서 테두리 굵기만큼 남기고 넓힌다(가장자리 줄은 테두리로 남는다)
      for (let i = 0; i < N; i++) if (lab[i] === 0 && dk[i] >= T - 1.5 && grow[i] === 0) { const x = i % w; if (grow[i - 1] || grow[i + 1] || grow[i - w] || grow[i + w]) grow[i] = 2; }
      for (let i = 0; i < N; i++) if (grow[i]) lab[i] = -1; }
    for (let s = 0; s < N; s++) {
      if (lab[s] !== -1) continue;
      n++; let qh = 0, qt = 0, sr = 0, sg = 0, sb = 0, c = 0; q[qt++] = s; lab[s] = n;
      while (qh < qt) {
        const i = q[qh++]; sr += R[i]; sg += G[i]; sb += B[i]; c++;
        const x = i % w, mr = sr / c, mg = sg / c, mb = sb / c;
        for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
          if (j < 0 || j >= N || lab[j] !== -1) continue;
          if (dist(j, R[i], G[i], B[i]) < T_NEIGH && dist(j, mr, mg, mb) < T_SEED) { lab[j] = n; q[qt++] = j; }
        }
      }
    }
    // 2. 작은 칸 정리
    let st = stats(lab, n);
    const fixed = new Uint8Array(n + 1);
    const order = [...Array(n).keys()].map((x) => x + 1).filter((x) => st.area[x] < P.minA || st.rad[x] < P.minR).sort((a, b) => st.area[a] - st.area[b]);
    const remap = new Int32Array(n + 1).map((_, i) => i), find = (x) => { while (remap[x] !== x) x = remap[x] = remap[remap[x]]; return x; };
    const nb = neighbors(lab, n);
    // 사진: 작은 칸마다 선(4점까지) 너머 맞닿은 칸 세기
    const cross = new Map();
    if (PHOTO) { const small = new Uint8Array(n + 1); for (const a of order) small[a] = 1;
      for (let i = 0; i < N; i++) { const a = lab[i]; if (a <= 0 || !small[a]) continue; const x = i % w;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { for (let k = 1; k <= 4; k++) { const xx = x + dx * k, j = i + (dx + dy * w) * k; if (xx < 0 || xx >= w || j < 0 || j >= N) break; const b = lab[j]; if (b === 0) continue; if (b > 0 && b !== a && k > 1) { let m = cross.get(a); if (!m) cross.set(a, m = new Map()); m.set(b, (m.get(b) || 0) + 1); } break; } } } }
    for (const a of order) {
      const ra = find(a); if (ra !== a) continue;
      // 옆에 바로 붙은 칸(테두리 없이) 중 경계가 가장 긴 것
      let best = 0, bl = 0; for (const [b, len] of nb[a]) { const rb = find(b); if (rb !== a && rb !== 0 && len > bl) { bl = len; best = rb; } }
      const ma = st.mean(a);
      if (best) {
        const mb = st.mean(best), cd = Math.hypot(ma[0] - mb[0], ma[1] - mb[1], ma[2] - mb[2]);
        if (cd < 75 || st.rad[a] < 1.6) { remap[a] = best; st.absorb(best, a); continue; }
      }
      if (best && PHOTO) { remap[a] = best; st.absorb(best, a); continue; }
      if (PHOTO && cross.has(a)) { let cb = 0, cl = 0; for (const [b, c] of cross.get(a)) { const rb = find(b); if (rb !== a && rb > 0 && c > cl) { cl = c; cb = rb; } } if (cb) { remap[a] = cb; st.absorb(cb, a); continue; } }
      if (0.3 * ma[0] + 0.59 * ma[1] + 0.11 * ma[2] < 140 && st.rad[a] < 2.5) { remap[a] = 0; continue; }   // 테두리 번짐
      fixed[a] = 1;
    }
    for (let i = 0; i < N; i++) if (lab[i] > 0) lab[i] = find(lab[i]);
    // 3. 색 묶기
    st = stats(lab, n);
    const live = []; for (let x = 1; x <= n; x++) if (st.area[x] > 0) live.push(x);
    const lab3 = (m) => rgb2lab(m[0], m[1], m[2]);
    const pts = live.map((x) => ({ x, lab: lab3(st.mean(x)), w: Math.sqrt(st.area[x]) * (fixed[x] ? 0.15 : 1) }));
    const cent = kmeans(pts, P.K);
    pts.forEach((p) => (p.c = nearest(cent, p.lab)));
    // 가까운 색 묶음 합치기
    const pal = [], palOf = new Int32Array(cent.length).fill(-1);
    cent.forEach((c, ci) => { if (palOf[ci] >= 0) return; palOf[ci] = pal.length; cent.forEach((o, cj) => { if (cj > ci && palOf[cj] < 0 && de(c, o) < 9) palOf[cj] = pal.length; }); pal.push(ci); });
    const colOf = new Int32Array(n + 1).fill(-1); pts.forEach((p) => (colOf[p.x] = palOf[p.c]));
    // 묶음 색 = 그 묶음 칸들의 넓이 가중 평균(RGB)
    const pc = pal.map(() => [0, 0, 0, 0]);
    pts.forEach((p) => { const m = st.mean(p.x), a = st.area[p.x], c = pc[colOf[p.x]]; c[0] += m[0] * a; c[1] += m[1] * a; c[2] += m[2] * a; c[3] += a; });
    // 4. 맞닿은 같은 색 칸 합치기(고정끼리 / 칠할 칸끼리)
    const nb2 = neighbors(lab, n), rm2 = new Int32Array(n + 1).map((_, i) => i), f2 = (x) => { while (rm2[x] !== x) x = rm2[x] = rm2[rm2[x]]; return x; };
    for (const a of live) for (const [b] of nb2[a]) if (b > 0 && colOf[a] === colOf[b] && fixed[a] === fixed[b]) { const ra = f2(a), rb = f2(b); if (ra !== rb) rm2[Math.max(ra, rb)] = Math.min(ra, rb); }
    // 번호 다시 매기기(위→아래)
    const newId = new Int32Array(n + 1); let m = 0;
    for (let i = 0; i < N; i++) { const l = lab[i]; if (l <= 0) { lab[i] = 0; continue; } const r = f2(l); if (!newId[r]) newId[r] = ++m; lab[i] = newId[r]; }
    const regCol = [], regFix = [];
    for (const x of live) { const r = f2(x); if (newId[r] && regCol[newId[r] - 1] === undefined) { regCol[newId[r] - 1] = colOf[r]; regFix[newId[r] - 1] = fixed[r]; } }
    // 쓰지 않는 색 빼기, 칠할 칸이 많은 색부터 번호
    const useCnt = pal.map(() => 0); regCol.forEach((c, i) => { if (!regFix[i]) useCnt[c]++; });
    const order2 = pal.map((_, i) => i).sort((a, b) => useCnt[b] - useCnt[a]);
    const palIdx = new Int32Array(pal.length).fill(-1); const palHex = [];
    order2.forEach((ci) => { if (!useCnt[ci] && !regCol.some((c, i) => c === ci && regFix[i])) return; palIdx[ci] = palHex.length; const c = pc[ci]; palHex.push(hex(c[0] / c[3], c[1] / c[3], c[2] / c[3])); });
    // 5. 글자 자리: 칸 안에서 테두리와 가장 먼 점
    const dt = distT(lab, w, h), best = new Float32Array(m + 1), bx = new Int32Array(m + 1);
    for (let i = 0; i < N; i++) { const l = lab[i]; if (l && dt[i] > best[l]) { best[l] = dt[i]; bx[l] = i; } }
    const regs = []; let paint = 0;
    for (let r = 1; r <= m; r++) { const c = palIdx[regCol[r - 1]], fx = regFix[r - 1] ? 1 : 0; if (!fx) paint++;
      const e = [c, bx[r] % w, Math.floor(bx[r] / w), Math.round(best[r] * 10) / 10]; if (fx) e.push(1); regs.push(e); }
    // 저장: 칸 지도
    const mc = document.createElement('canvas'); mc.width = w; mc.height = h; const mg = mc.getContext('2d'), md = mg.createImageData(w, h);
    for (let i = 0; i < N; i++) { md.data[i * 4] = lab[i] & 255; md.data[i * 4 + 1] = lab[i] >> 8; md.data[i * 4 + 2] = 0; md.data[i * 4 + 3] = 255; }
    mg.putImageData(md, 0, 0);
    await save(id + '.png', await new Promise((r) => mc.toBlob(r, 'image/png')));
    await save(id + '.json', JSON.stringify({ w, h, pal: palHex, r: regs }));
    // 완성 그림 / 빈 그림
    const rgbOf = palHex.map((x) => [parseInt(x.slice(1, 3), 16), parseInt(x.slice(3, 5), 16), parseInt(x.slice(5, 7), 16)]);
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
    kg.putImageData(blank, 0, 0); kg.drawImage(dc, w + 8, 0); kg.fillStyle = '#556'; kg.textAlign = 'center'; kg.textBaseline = 'middle';
    regs.forEach((e) => { if (e[4]) return; const s = Math.min(40, Math.max(6, e[3] * 1.1)); kg.font = 'bold ' + s + 'px sans-serif'; kg.fillText(e[0] + 1, e[1], e[2]); });
    await save('check-' + id + '.png', await new Promise((r) => ck.toBlob(r, 'image/png')));
    const sizes = regs.filter((e) => !e[4]).map((e) => e[3]).sort((a, b) => a - b);
    await log(id, w + 'x' + h, '칠할 칸 ' + paint, '고정 ' + (m - paint), '색 ' + palHex.length, '글자 반지름 최소 ' + sizes[0] + ' 중간 ' + sizes[sizes.length >> 1]);
  }

  // ---------- 도우미 ----------
  function stats(lab, n) {
    const area = new Float64Array(n + 1), sr = new Float64Array(n + 1), sg = new Float64Array(n + 1), sb = new Float64Array(n + 1);
    for (let i = 0; i < lab.length; i++) { const l = lab[i]; if (l > 0) { area[l]++; sr[l] += R[i]; sg[l] += G[i]; sb[l] += B[i]; } }
    // 반지름 = 칸 안에서 가장 깊은 점(테두리·다른 칸까지 거리)
    const dt = distT(lab, w, h), rad = new Float32Array(n + 1);
    for (let i = 0; i < lab.length; i++) { const l = lab[i]; if (l > 0 && dt[i] > rad[l]) rad[l] = dt[i]; }
    return { area, rad, mean: (x) => [sr[x] / area[x], sg[x] / area[x], sb[x] / area[x]],
      absorb: (a, b) => { area[a] += area[b]; sr[a] += sr[b]; sg[a] += sg[b]; sb[a] += sb[b]; rad[a] = Math.max(rad[a], rad[b]); } };
  }
  function neighbors(lab, n) {
    const mp = Array.from({ length: n + 1 }, () => new Map());
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, a = lab[i]; if (a <= 0) continue;
      for (const j of [x < w - 1 ? i + 1 : -1, y < h - 1 ? i + w : -1]) { if (j < 0) continue; const b = lab[j]; if (b <= 0 || b === a) continue;
        mp[a].set(b, (mp[a].get(b) || 0) + 1); mp[b].set(a, (mp[b].get(a) || 0) + 1); } }
    return mp;
  }
});

// 테두리(lab 0) 점마다 밝은 점까지 거리
function darkDepth(lab, w, h) {
  const N = w * h, D = new Float32Array(N);
  for (let i = 0; i < N; i++) D[i] = lab[i] === 0 ? 1e9 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!D[i]) continue;
    if (x === 0 || y === 0) { D[i] = 1; continue; } D[i] = Math.min(D[i], D[i - 1] + 1, D[i - w] + 1, (x < w - 1 ? D[i - w + 1] : 1e9) + 1.414, D[i - w - 1] + 1.414); }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (!D[i]) continue;
    if (x === w - 1 || y === h - 1) { D[i] = Math.min(D[i], 1); continue; } D[i] = Math.min(D[i], D[i + 1] + 1, D[i + w] + 1, D[i + w + 1] + 1.414, (x > 0 ? D[i + w - 1] : 1e9) + 1.414); }
  return D;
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
// 칸 경계까지 거리(chamfer 3-4). 경계 = 다른 번호와 맞닿은 점·그림 가장자리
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

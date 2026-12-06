// 재미나이 스프라이트 시트(단색 초록 배경에 물건 여러 개) → 물건마다 배경 없는 PNG. 실행(headless Chrome):
//   ELECTRON_RUN_AS_NODE=1 Code.exe tools/audio/run.mjs tools/art/sprites.js <원본 폴더> <결과 폴더>
// 원본: <시트>.png. 결과: <시트>-<번호>.png (왼쪽→오른쪽, 위→아래 순), 확인용 check-<시트>.png(체크무늬 위)
// 크기: 시트 안에서 같은 배율(가장 큰 물건이 SIZE-16 에 맞게), 정사각 SIZE 칸에 바닥 가운데 맞춤 → 기물 높이 차이가 그대로 남는다.
const SIZE = 256;
job(async () => {
  for (const f of FILES.filter((x) => x.endsWith('.png')).sort()) {
    const name = f.replace('.png', ''), im = await createImageBitmap(await (await fetch('/src/' + f)).blob());
    // 처리는 가로 1600 정도로 줄여서
    const k = Math.min(1, 1600 / im.width), w = Math.round(im.width * k), h = Math.round(im.height * k);
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, 0, 0, w, h);
    const id = g.getImageData(0, 0, w, h), d = id.data, N = w * h;
    // 배경색: 네 모서리 평균
    const bg = [0, 0, 0]; let bn = 0;
    for (const [x0, y0] of [[0, 0], [w - 12, 0], [0, h - 12], [w - 12, h - 12]]) for (let y = y0; y < y0 + 12; y++) for (let x = x0; x < x0 + 12; x++) { const o = (y * w + x) * 4; bg[0] += d[o]; bg[1] += d[o + 1]; bg[2] += d[o + 2]; bn++; }
    bg.forEach((v, i) => (bg[i] = v / bn));
    // 초록 크로마키: 초록이 강한 정도(g - max(r,b))와 배경색 거리로 투명도
    // 바깥(가장자리)에서 이어진 배경색 점만 지운다 → 테두리 안쪽의 초록 물건(초록 로봇 등)은 남는다
    const A = new Float32Array(N).fill(1), DS = new Float32Array(N), reach = new Uint8Array(N), q = new Int32Array(N); let qh = 0, qt = 0;
    for (let i = 0; i < N; i++) { const o = i * 4; DS[i] = Math.hypot(d[o] - bg[0], d[o + 1] - bg[1], d[o + 2] - bg[2]); }
    const NEAR = 95;
    for (let x = 0; x < w; x++) for (const y of [0, h - 1]) { const i = y * w + x; if (DS[i] < NEAR && !reach[i]) { reach[i] = 1; q[qt++] = i; } }
    for (let y = 0; y < h; y++) for (const x of [0, w - 1]) { const i = y * w + x; if (DS[i] < NEAR && !reach[i]) { reach[i] = 1; q[qt++] = i; } }
    while (qh < qt) { const i = q[qh++], x = i % w, y = (i - x) / w;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) if (j >= 0 && !reach[j] && DS[j] < NEAR) { reach[j] = 1; q[qt++] = j; } }
    // 닫힌 틈(팔과 몸 사이 등)도 배경색과 아주 가까우면 지운다
    if (!/tiles/.test(name)) for (let i = 0; i < N; i++) if (!reach[i] && DS[i] < 28) reach[i] = 1;   // 타일은 안쪽 흰 반짝임을 지우지 않게 건너뜀
    for (let i = 0; i < N; i++) { if (!reach[i]) continue; const o = i * 4, r = d[o], gg = d[o + 1], b = d[o + 2], green = gg - Math.max(r, b);
      const a = Math.min(1, Math.max(0, (DS[i] - 35) / 60)); A[i] = a;
      if (green > 0) d[o + 1] = Math.max(r, b) + green * a * 0.3;   // 가장자리 초록 번짐 빼기
      d[o + 3] = Math.round(a * 255); }
    g.putImageData(id, 0, 0);
    // 이어진 덩어리(8방향) 찾기
    const lab = new Int32Array(N).fill(-1), comps = [], st = new Int32Array(N);
    for (let s = 0; s < N; s++) { if (lab[s] >= 0 || A[s] < 0.5) continue; let sp = 0; st[sp++] = s; lab[s] = comps.length; let x0 = w, y0 = h, x1 = 0, y1 = 0, n = 0;
      while (sp) { const i = st[--sp], x = i % w, y = (i - x) / w; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = Y * w + X; if (lab[j] < 0 && A[j] >= 0.5) { lab[j] = comps.length; st[sp++] = j; } } }
      comps.push({ x0, y0, x1, y1, n }); }
    // 작은 조각 버리고, 작은 조각이 큰 덩어리 상자 안에 있으면 합침
    const big = comps.filter((q) => q.n > N * 0.002);
    big.forEach((q) => comps.forEach((p) => { if (p.n <= N * 0.002 && p.n > 30 && p.x0 >= q.x0 - 10 && p.x1 <= q.x1 + 10 && p.y0 >= q.y0 - 30 && p.y1 <= q.y1 + 10) { q.x0 = Math.min(q.x0, p.x0); q.y0 = Math.min(q.y0, p.y0); q.x1 = Math.max(q.x1, p.x1); q.y1 = Math.max(q.y1, p.y1); } }));
    // 줄 나누기: 세로 가운데가 비슷하면 같은 줄
    big.sort((a, b) => (a.y0 + a.y1) / 2 - (b.y0 + b.y1) / 2); const rows = [];
    for (const q of big) { const cy = (q.y0 + q.y1) / 2, r = rows.find((rw) => Math.abs(rw.cy - cy) < h * 0.15); if (r) r.items.push(q); else rows.push({ cy, items: [q] }); }
    const list = rows.flatMap((r) => r.items.sort((a, b) => a.x0 - b.x0));
    const maxH = Math.max(...list.map((q) => q.y1 - q.y0 + 1)), maxW = Math.max(...list.map((q) => q.x1 - q.x0 + 1)), sc = Math.min((SIZE - 16) / maxH, (SIZE - 16) / maxW);
    const chk = document.createElement('canvas'); chk.width = list.length * (SIZE + 8); chk.height = SIZE * 2 + 8; const cg = chk.getContext('2d');
    for (let i = 0; i < list.length; i++) { const q = list[i], cw = q.x1 - q.x0 + 1, ch = q.y1 - q.y0 + 1;
      const o = document.createElement('canvas'); o.width = o.height = SIZE; const og = o.getContext('2d'); og.imageSmoothingQuality = 'high';
      // 다른 덩어리 점은 지우고 그리기
      const t = document.createElement('canvas'); t.width = cw; t.height = ch; const tg = t.getContext('2d'), td = tg.createImageData(cw, ch);
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const si = (q.y0 + y) * w + q.x0 + x, L = lab[si], src = si * 4, dst = (y * cw + x) * 4;
        const mine = L < 0 || (comps[L] && comps[L].n <= N * 0.002) || list[i] === comps[L] || (comps[L].x0 >= q.x0 && comps[L].x1 <= q.x1 && comps[L].y0 >= q.y0 && comps[L].y1 <= q.y1);
        if (!mine) continue; td.data[dst] = d[src]; td.data[dst + 1] = d[src + 1]; td.data[dst + 2] = d[src + 2]; td.data[dst + 3] = d[src + 3]; }
      tg.putImageData(td, 0, 0);
      const dw = cw * sc, dh = ch * sc; og.drawImage(t, (SIZE - dw) / 2, SIZE - 8 - dh, dw, dh);
      await save(name + '-' + i + '.png', await new Promise((r) => o.toBlob(r, 'image/png')));
      // 확인용: 위 밝은 체크무늬, 아래 어두운 바탕
      for (const [yy, a, b2] of [[0, '#ffffff', '#dddddd'], [SIZE + 8, '#2a2a2a', '#3a3a3a']]) { for (let cy = 0; cy < SIZE; cy += 16) for (let cx = 0; cx < SIZE; cx += 16) { cg.fillStyle = ((cx + cy) / 16) % 2 ? a : b2; cg.fillRect(i * (SIZE + 8) + cx, yy + cy, 16, 16); } cg.drawImage(o, i * (SIZE + 8), yy); }
    }
    await save('check-' + name + '.png', await new Promise((r) => chk.toBlob(r, 'image/png')));
    await log(name, list.length + '개', 'bg', bg.map((v) => v | 0).join(','));
  }
});

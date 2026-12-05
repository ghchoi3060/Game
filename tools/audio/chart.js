// 리듬 게임(리듬/) 채보 만들기. 재미나이 곡(MP3)을 분석해 박자를 찾고, 소리가 실제로 나는 자리에 노트를 놓는다.
// 1) 스펙트럼 변화량(onset) 3대역(저·중·고) 5.8ms 간격. 프레임 시각은 분석 창 가운데(+11.6ms)로 맞춘다  2) 박자: 접어 보기로 템포 → 동적 계획법(Ellis)으로 박마다 위치 → 8박 창 직선 맞춤으로 흔들림 제거
// 3) 16분음표 칸마다 소리 세기 → 난이도별로 마디마다 할당량만큼 센 칸을 고름  4) 줄(4줄)은 소리 높낮이(스펙트럼 무게중심) + 겹침 피하기
const CH = { N: 1024, H: 256 };
function onsets(x) {
  const { N, H } = CH, n = Math.floor((x.length - N) / H), bands = [new Float32Array(n), new Float32Array(n), new Float32Array(n)], cen = new Float32Array(n), rms = new Float32Array(n);
  const w = new Float32Array(N); for (let i = 0; i < N; i++) w[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
  let prev = new Float32Array(N / 2); const re = new Float64Array(N), im = new Float64Array(N), b1 = Math.round(200 * N / SR), b2 = Math.round(2500 * N / SR);
  for (let f = 0; f < n; f++) {
    const o = f * H; let e = 0;
    for (let i = 0; i < N; i++) { re[i] = x[o + i] * w[i]; im[i] = 0; e += x[o + i] * x[o + i]; }
    rms[f] = Math.sqrt(e / N); fft(re, im);
    const cur = new Float32Array(N / 2); let s0 = 0, s1 = 0, s2 = 0, cw = 0, cs = 0;
    for (let k = 1; k < N / 2; k++) { const m = Math.log(1 + 1000 * Math.hypot(re[k], im[k])); cur[k] = m; const d = m - prev[k];
      if (d > 0) { if (k < b1) s0 += d; else if (k < b2) s1 += d; else s2 += d; cw += d * k; cs += d; } }
    bands[0][f] = s0; bands[1][f] = s1; bands[2][f] = s2; cen[f] = cs > 0 ? cw / cs : 0; prev = cur;
  }
  const all = new Float32Array(n); for (let f = 0; f < n; f++) all[f] = bands[0][f] * 1.5 + bands[1][f] + bands[2][f] * 0.7;
  return { n, bands, all, cen, rms, dt: H / SR };
}
// 국소 평균 빼기(느린 변화 제거) + 음수 0
function hipass(o, r) { const n = o.length, out = new Float32Array(n); let s = 0; const q = []; for (let i = 0; i < n; i++) { s += o[i]; q.push(o[i]); if (q.length > 2 * r) s -= q.shift(); out[i] = Math.max(0, o[i] - s / q.length); } return out; }
function tempo(o, dt, bpm, lo, hi) {
  let best = [-1, bpm]; const B = 120;
  for (let t = bpm * lo; t <= bpm * hi; t += 0.02) {
    const T = 60 / t / dt, h = new Float32Array(B);
    for (let f = 0; f < o.length; f++) { const p = (f / T) % 1; h[Math.floor(p * B)] += o[f]; }
    let m = 0; for (let k = 0; k < B; k++) { const v = h[k] + 0.5 * (h[(k + 1) % B] + h[(k + B - 1) % B]); if (v > m) m = v; }
    if (m > best[0]) best = [m, t];
  }
  return best[1];
}
function beatTrack(o, dt, bpm) {
  const T = 60 / bpm / dt, n = o.length, sc = new Float32Array(n), bk = new Int32Array(n).fill(-1), a = 400;
  let mx = 0; for (const v of o) mx = Math.max(mx, v); const on = o.map((v) => v / (mx || 1));
  for (let t = 0; t < n; t++) { let b = -1e9, bi = -1; for (let p = Math.max(0, Math.round(t - 1.5 * T)); p <= t - Math.round(0.67 * T); p++) { const v = sc[p] - a * Math.pow(Math.log((t - p) / T), 2); if (v > b) { b = v; bi = p; } }
    sc[t] = on[t] + (bi >= 0 ? b : 0); bk[t] = bi; }
  let t = n - 1, m = -1e9; for (let i = Math.max(0, n - Math.round(T)); i < n; i++) if (sc[i] > m) { m = sc[i]; t = i; }
  const beats = []; while (t >= 0) { beats.unshift(t * dt + CH.N / 2 / SR); t = bk[t]; }
  // 8박 창 직선 맞춤: 각 박 = 앞뒤 8박을 지나는 직선 위의 값 (음악 템포가 일정하다는 가정, 박마다 ±몇 ms 흔들림 제거)
  const sm = beats.map((_, i) => { const a0 = Math.max(0, i - 8), a1 = Math.min(beats.length - 1, i + 8); let sx = 0, sy = 0, sxx = 0, sxy = 0, c = 0;
    for (let k = a0; k <= a1; k++) { sx += k; sy += beats[k]; sxx += k * k; sxy += k * beats[k]; c++; } const sl = (c * sxy - sx * sy) / (c * sxx - sx * sx); return (sy - sl * sx) / c + sl * i; });
  return sm;
}
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
// 채보 만들기. 반환 {bpm, beats, charts:{easy,normal,hard}: [[ms, lane, holdMs], …]}
function makeCharts(x, bpmGuess, opt) {
  opt = opt || {};
  const A = onsets(x), dt = A.dt, r = Math.round(0.3 / dt);
  const B = A.bands.map((b) => hipass(b, r)), all = hipass(A.all, r);
  const bpm0 = tempo(all, dt, bpmGuess, opt.lo || 0.85, opt.hi || 1.15);
  const beats = beatTrack(all, dt, bpm0), spb = (beats[beats.length - 1] - beats[0]) / (beats.length - 1), bpm = 60 / spb;
  // 소리 나는 구간: 0.5초 RMS 가 곡 최대치 -30dB 넘는 처음~끝
  const lv = A.rms; let pk = 0; for (const v of lv) pk = Math.max(pk, v); const th = pk * 0.03;
  let f0 = 0; while (f0 < lv.length && lv[f0] < th) f0++; let f1 = lv.length - 1; while (f1 > 0 && lv[f1] < th) f1--;
  const t0 = f0 * dt, t1 = f1 * dt;
  // 마디 첫 박: 2·4박에 스네어(중역)가 세게 오는 위상
  const mid = (t) => { const f = Math.round((t - CH.N / 2 / SR) / dt); let m = 0; for (let k = f - 2; k <= f + 2; k++) m = Math.max(m, B[1][k] || 0); return m; };
  const ph = [0, 1, 2, 3].map((p) => { let s = 0; beats.forEach((b, i) => { if ((i - p + 400) % 4 === 1 || (i - p + 400) % 4 === 3) s += mid(b); else s -= mid(b) * 0.5; }); return s; });
  const down = ph.indexOf(Math.max(...ph));
  // 16분 칸
  const slots = [];
  for (let i = 0; i < beats.length - 1; i++) for (let q = 0; q < 4; q++) {
    const t = beats[i] + (beats[i + 1] - beats[i]) * q / 4; if (t < t0 + 0.02 || t > t1 - 0.05) continue;
    const f = Math.round((t - CH.N / 2 / SR) / dt); let s = [0, 0, 0], a = 0, ci = 0, cm = 0;
    for (let k = f - 3; k <= f + 2; k++) { for (let j = 0; j < 3; j++) s[j] = Math.max(s[j], B[j][k] || 0); if ((all[k] || 0) > cm) { cm = all[k]; ci = k; } a = Math.max(a, all[k] || 0); }
    slots.push({ t, beat: i, q, bar: Math.floor((i - down + 400) / 4) - 100, inBar: ((i - down + 400) % 4) * 4 + q, s, a, cen: A.cen[ci] || 0, sus: 0 });
  }
  // 세기를 국소(±4초) 상위 값으로 나눠 조용한 구간도 고르게
  const win = Math.round(4 / (spb / 4));
  slots.forEach((sl, i) => { const arr = []; for (let k = Math.max(0, i - win); k < Math.min(slots.length, i + win); k++) arr.push(slots[k].a); arr.sort((p, q) => p - q); sl.n = sl.a / (arr[Math.floor(arr.length * 0.9)] || 1); });
  // 칸 다음 1박 동안 소리가 유지되는지(롱노트 후보): RMS 가 칸 위치의 60% 이상 유지
  slots.forEach((sl) => { const f = Math.round(sl.t / dt), e0 = A.rms[f + 4] || 0; let k = 0; const fe = Math.round((sl.t + spb * 2) / dt); for (let g = f + 4; g < fe; g++) { if ((A.rms[g] || 0) < e0 * 0.6) break; k++; } sl.sus = k * dt; });
  const D = {
    easy: { nps: opt.easy || 1.5, grid: [0, 8], w: { 0: 1, 4: 0.9, 8: 1, 12: 0.9, 2: 0.35, 6: 0.3, 10: 0.35, 14: 0.3 }, gap: 0.5, chord: 0, hold: 0.1, jack: 1 },
    normal: { nps: opt.normal || 3, gap: 0.25, chord: 0.03, hold: 0.12, jack: 1 },
    hard: { nps: opt.hard || 5.2, gap: 0.25, chord: 0.12, hold: 0.12, jack: 0.5 },
  };
  const metric = (k, inBar) => { const q = inBar % 4; if (k === 'easy') return D.easy.w[inBar] || 0; if (q === 0) return 1; if (q === 2) return 0.8; return k === 'hard' ? 0.6 : 0.3; };
  const out = {};
  for (const k of ['easy', 'normal', 'hard']) {
    const d = D[k], R = rng(opt.seed || 7), bars = {}; slots.forEach((s) => { (bars[s.bar] = bars[s.bar] || []).push(s); });
    let picked = [];
    const barE = Object.values(bars).map((a) => a.reduce((m, s) => m + s.a, 0) / a.length), me = barE.slice().sort((a, b) => a - b)[Math.floor(barE.length / 2)] || 1;
    Object.values(bars).forEach((arr) => {
      const e = arr.reduce((m, s) => m + s.a, 0) / arr.length, dur = spb * 4 * arr.length / 16;
      const quota = Math.round(d.nps * dur * Math.max(0.45, Math.min(1.25, e / me)));
      const cand = arr.map((s) => ({ s, v: s.n * metric(k, s.inBar) })).filter((c) => c.v > 0.12).sort((a, b) => b.v - a.v);
      const sel = []; for (const c of cand) { if (sel.length >= quota) break; if (sel.some((o) => Math.abs(o.t - c.s.t) < d.gap * spb - 1e-3)) continue; sel.push(c.s); }
      picked.push(...sel);
    });
    picked.sort((a, b) => a.t - b.t);
    const pc = picked.map((s) => s.cen).sort((a, b) => a - b), pq = [0.25, 0.5, 0.75].map((p) => pc[Math.floor(pc.length * p)] || 0);
    const level = (c) => (c < pq[0] ? 0 : c < pq[1] ? 1 : c < pq[2] ? 2 : 3);
    // 줄 배정
    const notes = []; let last = [-9, -9, -9, -9], prevLane = 1, holdEnd = [-9, -9, -9, -9];
    picked.forEach((s, i) => {
      const nx = picked[i + 1], gapB = nx ? (nx.t - s.t) / spb : 4;
      let want = level(s.cen); if (s.s[0] > s.s[1] * 1.3 && R() < 0.5) want = R() < 0.5 ? 0 : 3;
      const free = (L) => s.t - last[L] >= d.jack * spb - 1e-3 && s.t > holdEnd[L] + 0.05;
      let lane = want; if (!free(lane) || (lane === prevLane && R() < 0.6)) { const order = [0, 1, 2, 3].filter((L) => L !== prevLane && free(L)).sort((a, b) => Math.abs(a - want) - Math.abs(b - want) + (R() - 0.5) * 0.8); lane = order.length ? order[0] : [0, 1, 2, 3].find(free); }
      if (lane == null) return;
      let hold = 0;
      if (d.hold && gapB >= 1.5 && s.sus >= spb * 0.6 && R() < d.hold * 5 && s.q % 2 === 0) hold = Math.min(s.sus, (gapB - 0.75) * spb);
      if (hold > 0 && hold < spb * 0.5) hold = 0;
      notes.push([Math.round(s.t * 1000), lane, Math.round(hold * 1000)]); last[lane] = s.t; prevLane = lane; if (hold) holdEnd[lane] = s.t + hold;
      // 동시 노트: 마디 첫 박에 센 소리
      if (d.chord && s.q === 0 && s.n > 1 && R() < d.chord * 3) { const L2 = [3 - lane, lane < 2 ? lane + 2 : lane - 2].find((L) => L !== lane && free(L) && s.t > holdEnd[L]); if (L2 != null) { notes.push([Math.round(s.t * 1000), L2, 0]); last[L2] = s.t; } }
    });
    out[k] = notes;
  }
  let fb = beats.findIndex((b, i) => b >= t0 - 0.03 && (i - down + 400) % 4 === 0);
  return { bpm: Math.round(bpm * 100) / 100, bpmFold: bpm0, beats: beats.length, spb, t0, t1, down, firstBeat: fb >= 0 ? beats[fb] : beats[0], charts: out };
}

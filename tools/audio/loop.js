// 배경음악 반복 구간 만들기. 원본 MP3(재미나이 음악) → 반복 구간 L초 + 앞뒤 0.5초 덧붙인 AAC.
// 앞뒤 덧붙임은 반복 구간의 끝/처음과 같은 소리라, 파일 전체가 L초 주기로 이어진다 → 디코더 지연이 기기마다 달라도 이음새가 안 들린다.
const PAD = 0.5, TARGET_DB = -17;
function mel(x) { // 10ms 프레임, 24대역 로그 에너지 (간단한 FFT 대신 2차 IIR 필터뱅크)
  const H = 441, n = Math.floor(x.length / H), B = 24, F = new Float32Array(n * B);
  for (let b = 0; b < B; b++) {
    const fc = 60 * Math.pow(2, b * 8 / B), w = 2 * Math.PI * fc / SR, al = Math.sin(w) / (2 * 2), a0 = 1 + al;
    const b0 = al / a0, b2 = -al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let k = 0; k < n; k++) { let s = 0; for (let i = k * H; i < k * H + H; i++) { const y = b0 * x[i] + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = y; s += y * y; } F[k * B + b] = Math.log(s / H + 1e-9); }
  }
  return { F, n, B };
}
async function makeLoop(name, bpm, opt) {
  opt = opt || {};
  const b = await load(name), x = mono(b), M = mel(x), e = env(x, 10), n = M.n, B = M.B;
  // 안정 구간: 2초 평균 크기가 곡 중앙값 -4dB 이상인 곳 (앞 인트로·뒤 마무리 제외)
  const lv = []; for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let k = Math.max(0, i - 100); k < Math.min(n, i + 100); k++) { s += e[k] * e[k]; c++; } lv.push(db(Math.sqrt(s / c))); }
  const med = [...lv].sort((a, b) => a - b)[Math.floor(n / 2)];
  let lo = 0; while (lo < n && lv[lo] < med - 4) lo++; let hi = n - 1; while (hi > 0 && lv[hi] < med - 4) hi--;
  lo = Math.max(lo + 50, opt.from ? opt.from * 100 : 0); hi = Math.min(hi - 150, n - 150);   // 끝 1.5초 전까지
  const beat = 6000 / bpm, W = 150; // 비교 창 1.5초(앞뒤)
  const dist = (s, t) => { let d = 0; for (let k = -W; k < W; k += 2) { const p = (s + k) * B, q = (t + k) * B; for (let j = 0; j < B; j++) { const v = M.F[p + j] - M.F[q + j]; d += v * v; } } return d; };
  // 50ms 프레임으로 줄여 모든 (시작, 끝) 쌍을 비교 → 가장 비슷한 쌍을 10ms 로 다시 다듬는다(박자 가정 없음)
  const R = 5, m = Math.floor(n / R), G = new Float32Array(m * B);
  for (let k = 0; k < m; k++) for (let j = 0; j < B; j++) { let v = 0; for (let r = 0; r < R; r++) v += M.F[(k * R + r) * B + j]; G[k * B + j] = v / R; }
  const W5 = W / R, d5 = (s, t) => { let d = 0; for (let k = -W5; k < W5; k++) { const p = (s + k) * B, q = (t + k) * B; for (let j = 0; j < B; j++) { const v = G[p + j] - G[q + j]; d += v * v; } } return d; };
  let cands = [];
  const lo5 = Math.ceil((lo + W) / R), hi5 = Math.floor((hi) / R), mn = Math.round(opt.min * 100 / R), mx = Math.round(opt.max * 100 / R);
  for (let s = lo5; s < hi5 - mn; s++) for (let t = s + mn; t <= Math.min(hi5, s + mx); t++) { const d = d5(s, t) * (1 - 0.08 * (t - s - mn) / (mx - mn)); cands.push([d, s, t]); }
  cands.sort((a, b) => a[0] - b[0]);
  const onAt = (c) => { const o = []; for (let k = c - 300; k < c + 300; k++) o.push(Math.max(0, Math.log(e[k] + 1e-3) - Math.log(e[k - 1] + 1e-3))); return o; };
  const lagOf = (s, t) => { const oa = onAt(s), ob = onAt(t); let lag = 0, lc = -1; for (let l = -8; l <= 8; l++) { let c = 0; for (let i = 10; i < 590; i++) c += oa[i] * (ob[i + l] || 0); if (c > lc) { lc = c; lag = l; } } return lag; };
  let best = null, seen = [];
  for (const c of cands.slice(0, 4000)) { if (seen.some((q) => Math.abs(q[1] - c[1]) < 20 && Math.abs(q[2] - c[2]) < 20)) continue; seen.push(c); if (seen.length > 60) break;
    const lv2 = (k) => { let q = 0; for (let i = k - 30; i < k + 30; i++) q += e[i] * e[i]; return db(Math.sqrt(q / 60)); };
    const lvl = Math.max(Math.abs(lv2(c[1] * R - 30) - lv2(c[2] * R - 30)), Math.abs(lv2(c[1] * R + 30) - lv2(c[2] * R + 30)));
    const lg = lagOf(c[1] * R, c[2] * R); if (Math.abs(lg) <= 1 && lvl < 1.5) { best = { d: c[0], s: c[1], t: c[2] }; break; } }
  if (!best) best = { d: cands[0][0], s: cands[0][1], t: cands[0][2] };
  let bs = best.s * R, bt2 = best.t * R, bd = 1e30;
  for (let s = bs - R; s <= bs + R; s++) for (let t = bt2 - R; t <= bt2 + R; t++) { const d = dist(s, t); if (d < bd) { bd = d; best.s = s; best.t = t; } }
  best.d = bd; best.beats = +((best.t - best.s) / beat).toFixed(2);
  const rnd = []; for (let k = 0; k < 60; k++) { const s = lo + W + Math.floor(Math.random() * (hi - lo - 2 * W - 400)), t = Math.min(hi, s + Math.round(beat * 16 * (1 + Math.floor(Math.random() * 3)))); if (t + W < n) rnd.push(dist(s, t)); } rnd.sort((a, b) => a - b); best.ratio = best.d / rnd[rnd.length >> 1];
  // 샘플 단위로 맞추기: 끝점 근처 ±15ms 에서 파형 상관이 가장 큰 곳
  let s0 = best.s * 441, t0 = best.t * 441, bc = -1, bt = t0;
  for (let dt = -660; dt <= 660; dt++) { let c = 0, u = 0, v = 0; for (let i = -2048; i < 2048; i += 2) { const a = x[s0 + i], z = x[t0 + dt + i]; c += a * z; u += a * a; v += z * z; } c /= Math.sqrt(u * v) + 1e-12; if (c > bc) { bc = c; bt = t0 + dt; } }
  // 박자 어긋남 확인: 이음새 앞뒤 3초의 타격(onset) 곡선을 비교해 가장 잘 맞는 어긋남(ms)
  const on = (c) => { const o = []; for (let k = c - 300; k < c + 300; k++) o.push(Math.max(0, Math.log(e[k] + 1e-3) - Math.log(e[k - 1] + 1e-3))); return o; };
  const oa = on(Math.round(s0 / 441)), ob = on(Math.round(bt / 441)); let lag = 0, lc = -1; for (let l = -8; l <= 8; l++) { let c = 0; for (let i = 10; i < 590; i++) c += oa[i] * (ob[i + l] || 0); if (c > lc) { lc = c; lag = l; } }
  best.lag = lag * 10;
  t0 = bt; const L = t0 - s0, P = Math.round(PAD * SR), XF = Math.round(0.06 * SR);
  // 소리 크기 맞추기
  let rs = 0; for (let i = s0; i < t0; i++) rs += x[i] * x[i]; const gain = Math.pow(10, (TARGET_DB - db(Math.sqrt(rs / L))) / 20);
  const chans = [0, 1].map((c) => { const src = b.getChannelData(Math.min(c, b.numberOfChannels - 1)), loop = new Float32Array(L);
    for (let i = 0; i < L; i++) loop[i] = src[s0 + i];
    for (let i = 0; i < XF; i++) { const a = i / XF; loop[i] = src[s0 + i] * Math.sqrt(a) + src[t0 + i] * Math.sqrt(1 - a); } // 끝→처음 겹치기
    const o = new Float32Array(L + 2 * P); for (let i = 0; i < o.length; i++) { const v = loop[((i - P) % L + L) % L] * gain; o[i] = Math.max(-1, Math.min(1, v)); }
    return o; });
  const blob = await aac(chans, opt.kbps ? opt.kbps * 1000 : 96000);
  return { blob, info: { s: +(s0 / SR).toFixed(3), e: +(t0 / SR).toFixed(3), loop: +(L / SR).toFixed(4), L: L, beats: best.beats, match: +bc.toFixed(3), gain: +db(gain).toFixed(1), ratio: +best.ratio.toFixed(2), lagms: best.lag, stable: [lo / 100, hi / 100] } };
}

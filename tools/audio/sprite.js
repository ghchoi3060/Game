// 여러 소리를 한 파일(묶음)로: 클립마다 앞 30ms·뒤 여유를 두고 0.35초 쉼으로 잇는다. 지도 {이름:[시작, 길이, 음높이, 볼륨]}
// _first: 첫 소리가 시작되는 초(임계값 _th 로 잰 값). 기기에서 디코드한 뒤 같은 방법으로 재서 디코더 지연을 맞춘다
const GAP = 0.35, TH = 0.02;
function trim(x, th, pre, post) { let a = 0; while (a < x.length && Math.abs(x[a]) < th) a++; let z = x.length - 1; while (z > a && Math.abs(x[z]) < th * .5) z--;
  a = Math.max(0, a - Math.round(pre * SR)); z = Math.min(x.length, z + Math.round(post * SR)); return x.slice(a, z); }
function fade(x, fi, fo) { const a = Math.round(fi * SR), b = Math.round(fo * SR); for (let i = 0; i < a && i < x.length; i++) x[i] *= i / a; for (let i = 0; i < b && i < x.length; i++) x[x.length - 1 - i] *= i / b; return x; }
function norm(x, peakDb, rmsDb) { let p = 0, s = 0; for (const v of x) { p = Math.max(p, Math.abs(v)); s += v * v; } const r = Math.sqrt(s / x.length);
  const g = Math.min(Math.pow(10, peakDb / 20) / p, rmsDb == null ? 1e9 : Math.pow(10, rmsDb / 20) / r); for (let i = 0; i < x.length; i++) x[i] *= g; return x; }
function resample(x, from) { if (from === SR) return x; const n = Math.round(x.length * SR / from), o = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i * from / SR, k = Math.floor(t), f = t - k; o[i] = (x[k] || 0) * (1 - f) + (x[k + 1] || 0) * f; } return o; }
async function sprite(clips, kbps) { // clips: [{name, x(Float32Array 44.1k), midi, vol}]
  const lead = Math.round(0.3 * SR), gap = Math.round(GAP * SR); let n = lead; clips.forEach((c) => n += c.x.length + gap);
  const o = new Float32Array(n), map = {}; let at = lead;
  clips.forEach((c) => { o.set(c.x, at); map[c.name] = [+(at / SR).toFixed(4), +(c.x.length / SR).toFixed(4)]; if (c.midi != null || c.vol != null) map[c.name].push(c.midi == null ? 0 : c.midi, c.vol == null ? 1 : c.vol); at += c.x.length + gap; });
  let i = 0; while (i < o.length && Math.abs(o[i]) < TH) i++; map._first = +(i / SR).toFixed(5); map._th = TH;
  return { blob: await aac([o], kbps * 1000), map };
}
function highpass(x, fc) { const w = 2 * Math.PI * fc / SR, al = Math.sin(w) / (2 * 0.707), a0 = 1 + al, c = Math.cos(w);
  const b0 = (1 + c) / 2 / a0, b1 = -(1 + c) / a0, b2 = b0, a1 = -2 * c / a0, a2 = (1 - al) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; const o = new Float32Array(x.length);
  for (let p = 0; p < 2; p++) { const s = p ? o : x; x1 = x2 = y1 = y2 = 0; for (let i = 0; i < s.length; i++) { const v = s[i], y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; o[i] = y; } } return o; }

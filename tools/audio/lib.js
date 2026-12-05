const post = (p, b) => fetch(p, { method: 'POST', body: b });
const log = (...a) => post('/log', a.map((x) => typeof x === 'string' ? x : JSON.stringify(x)).join(' '));
const save = (n, b) => post('/save/' + encodeURIComponent(n), b);
const SR = 44100, AC = new OfflineAudioContext(2, SR, SR);
const load = async (n, dir) => AC.decodeAudioData(await (await fetch((dir || '/src/') + encodeURIComponent(n))).arrayBuffer());
const mono = (b) => { const a = b.getChannelData(0), c = b.numberOfChannels > 1 ? b.getChannelData(1) : a, o = new Float32Array(a.length); for (let i = 0; i < o.length; i++) o[i] = (a[i] + c[i]) / 2; return o; };
// ms 단위 크기(RMS)
const env = (x, ms) => { const h = Math.round(SR * ms / 1000), n = Math.floor(x.length / h), o = new Float32Array(n); for (let k = 0; k < n; k++) { let s = 0; for (let i = k * h; i < (k + 1) * h; i++) s += x[i] * x[i]; o[k] = Math.sqrt(s / h); } return o; };
const db = (v) => 20 * Math.log10(v + 1e-9);
// AAC(ADTS) 인코딩. chans = [Float32Array, …]
async function aac(chans, bitrate) {
  const out = []; let err; const n = chans[0].length, ch = chans.length;
  const e = new AudioEncoder({ output: (c) => { const b = new Uint8Array(c.byteLength); c.copyTo(b); out.push(b); }, error: (x) => { err = x; } });
  const cfg = { codec: 'mp4a.40.2', sampleRate: SR, numberOfChannels: ch, bitrate, aac: { format: 'adts' } };
  if (!(await AudioEncoder.isConfigSupported(cfg)).supported) throw Error('AAC 인코딩 안 됨');
  e.configure(cfg);
  for (let i = 0; i < n; i += 4096) { const m = Math.min(4096, n - i), d = new Float32Array(m * ch); chans.forEach((c, k) => d.set(c.subarray(i, i + m), k * m));
    e.encode(new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: m, numberOfChannels: ch, timestamp: Math.round(i / SR * 1e6), data: d })); }
  await e.flush(); if (err) throw err; return new Blob(out, { type: 'audio/aac' });
}
const job = (f) => addEventListener('load', () => f().then(() => post('/done', ''), (e) => post('/done', String(e && e.stack || e))));
// 스펙트로그램 PNG (로그 주파수 50Hz~16kHz). 확인용
function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let l = 2; l <= n; l <<= 1) { const a = -2 * Math.PI / l; for (let i = 0; i < n; i += l) for (let k = 0; k < l / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), p = i + k, q = p + l / 2, tr = re[q] * c - im[q] * s, ti = re[q] * s + im[q] * c; re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti; } } }
async function spectro(x, t0, t1, W, Hh, label) {
  const c = document.createElement('canvas'); c.width = W; c.height = Hh + 16; const g = c.getContext('2d'), img = g.createImageData(W, Hh), N = 2048;
  for (let px = 0; px < W; px++) { const at = Math.floor((t0 + (t1 - t0) * px / W) * SR), re = new Float64Array(N), im = new Float64Array(N);
    for (let i = 0; i < N; i++) re[i] = (x[at + i - N / 2] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)); fft(re, im);
    for (let py = 0; py < Hh; py++) { const f = 50 * Math.pow(320, 1 - py / Hh), k = Math.round(f * N / SR), v = Math.max(0, Math.min(1, (db(Math.hypot(re[k], im[k])) + 30) / 70));
      const o = (py * W + px) * 4; img.data[o] = 255 * Math.min(1, v * 1.8); img.data[o + 1] = 255 * Math.max(0, v * 1.8 - .6); img.data[o + 2] = 255 * Math.max(0, 1 - v * 3) * v * 3 + 255 * Math.max(0, v - .85) * 6; img.data[o + 3] = 255; } }
  g.putImageData(img, 0, 0); g.fillStyle = '#fff'; g.font = '11px sans-serif';
  for (let s = Math.ceil(t0 * 2) / 2; s < t1; s += 0.5) { const px = (s - t0) / (t1 - t0) * W; g.fillRect(px, Hh, 1, 5); if (Math.abs(s % 1) < 1e-6) g.fillText(s.toFixed(0), px + 2, Hh + 14); }
  [100, 500, 1000, 2000, 5000, 10000].forEach((f) => { const py = Hh * (1 - Math.log(f / 50) / Math.log(320)); g.fillRect(0, py, 6, 1); g.fillText(f >= 1000 ? f / 1000 + 'k' : f, 8, py + 4); });
  if (label) g.fillText(label, W - 200, 12);
  return new Promise((r) => c.toBlob(r, 'image/png'));
}

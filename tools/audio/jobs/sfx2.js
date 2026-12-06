// 둘째 효과음 묶음(sfx2.aac): 재미나이 동영상 2편(fx-a.mp4 보드게임 소리, fx-b.mp4 칭찬·축하 소리)에서 시간대별로 잘라 묶는다.
// 결과: sfx2.aac(AAC 96k) + sfx2.json {이름:[시작초, 길이초, 0, 1], _first, _th} → common/sounds/ 와 common/sound-map.js(SOLSOL_SFX2_MAP)
// 시간대는 스펙트로그램(spec-fx-a.png, spec-fx-b.png)을 보고 맞춘다. 프롬프트는 tools/audio/README.md "둘째 효과음 묶음".
const PARTS = {
  'fx-a.mp4': [['tock', 0.2, 1.8], ['clack', 2.1, 4.1], ['alert', 4.2, 6.45], ['pop', 6.45, 7.6], ['fwip', 7.8, 10]],
  'fx-b.mp4': [['rise', 0.0, 1.8], ['arp', 1.8, 3.8], ['levelup', 3.9, 6.4], ['crowd', 6.4, 8.6], ['tada', 8.6, 10]],
};
const GAP = 0.3, TH = 0.02;
// 다운로드가 막힐 때: 페이지에서 소리를 24kHz 16비트로 PNG 픽셀(RGB)에 담아 클립보드로 옮긴 파일(<이름>.png). 앞 12바이트 = 바이트 수, 표본률
async function loadPacked(f) {
  const im = await createImageBitmap(await (await fetch('/src/' + f)).blob()), c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data, n3 = c.width * c.height, all = new Uint8Array(n3 * 3);
  for (let p = 0; p < n3; p++) { all[p * 3] = d[p * 4]; all[p * 3 + 1] = d[p * 4 + 1]; all[p * 3 + 2] = d[p * 4 + 2]; }
  const dv = new DataView(all.buffer), len = dv.getUint32(0, true), rate = dv.getUint32(4, true), pcm = new Int16Array(all.buffer.slice(12, 12 + len));
  const n = Math.floor(pcm.length * SR / rate), b = AC.createBuffer(1, n, SR), ch = b.getChannelData(0);
  for (let i = 0; i < n; i++) { const t = i * rate / SR, j = Math.floor(t), fr = t - j; ch[i] = ((pcm[j] || 0) * (1 - fr) + (pcm[j + 1] || 0) * fr) / 32768; }
  return b;
}
job(async () => {
  const pieces = [];
  for (const f in PARTS) {
    const png = f.replace('.mp4', '.png'), has = FILES.includes(f), hasP = FILES.includes(png);
    if (!has && !hasP) continue;
    const b = has ? await load(f) : await loadPacked(png), x = mono(b);
    await save('spec-' + f.replace('.mp4', '') + '.png', await spectro(x, 0, b.duration, 1200, 300, f));
    const e = env(x, 10), L = [b.getChannelData(0), b.getChannelData(b.numberOfChannels > 1 ? 1 : 0)];
    for (const [name, a, z] of PARTS[f]) {
      const k0 = Math.floor(a * 100), k1 = Math.min(e.length, Math.ceil(z * 100)); let pk = 0; for (let k = k0; k < k1; k++) pk = Math.max(pk, e[k]);
      const lim = pk * Math.pow(10, -34 / 20); let s = k0, t = k1 - 1; while (s < k1 && e[s] < lim) s++; while (t > s && e[t] < lim) t--;
      const i0 = Math.max(a * SR, s * SR / 100 - SR * 0.008) | 0, i1 = Math.min(x.length, z * SR, (t + 1) * SR / 100 + SR * 0.05) | 0;
      pieces.push({ name, L, i0, i1 });
      await log(name, (i0 / SR).toFixed(2), '~', (i1 / SR).toFixed(2), 'peak', db(pk).toFixed(1));
    }
  }
  const gap = Math.round(GAP * SR), lead = Math.round(0.05 * SR); let total = lead; pieces.forEach((p) => { total += p.i1 - p.i0 + gap; });
  const out = [new Float32Array(total), new Float32Array(total)], map = {}; let at = lead;
  for (const p of pieces) {
    const n = p.i1 - p.i0; let m = 0; for (const c of p.L) for (let i = p.i0; i < p.i1; i++) m = Math.max(m, Math.abs(c[i]));
    const g = 0.9 / (m || 1), f = Math.round(0.006 * SR), rc = 1 / (2 * Math.PI * 70), dt = 1 / SR, al = rc / (rc + dt);
    p.L.forEach((c, k) => { let py = 0, px = 0; for (let i = 0; i < n; i++) { const v = c[p.i0 + i]; py = al * (py + v - px); px = v; let y = py * g; if (i < f) y *= i / f; if (n - i < f * 4) y *= (n - i) / (f * 4); out[k][at + i] = y; } });
    map[p.name] = [Math.round(at / SR * 10000) / 10000, Math.round(n / SR * 10000) / 10000, 0, 1]; at += n + gap;
  }
  let f0 = 0; while (f0 < total && Math.abs(out[0][f0]) < TH) f0++;
  map._first = Math.round(f0 / SR * 100000) / 100000; map._th = TH;
  const blob = await aac(out, 96000); await save('sfx2.aac', blob); await save('sfx2.json', JSON.stringify(map));
  await log('map', map, (blob.size / 1024 | 0) + 'KB');
});

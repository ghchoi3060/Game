// 리듬 피버 타임 소리: 재미나이 동영상(fever.mp4, 10초)의 소리에서 시간대별로 잘라 하나로 묶는다.
// 결과: fever.aac(AAC 96k) + fever.json {이름: [시작초, 길이초], _first, _th} → 리듬/ 으로 복사.
// 동영상 프롬프트는 tools/audio/README.md "피버 타임 소리". 시간대는 생성 결과를 스펙트로그램(fever-spec.png)으로 보고 맞춘다.
const PARTS = [
  // [이름, 찾을 구간 시작, 끝(초)] — 구간 안에서 소리가 있는 곳만 잘라낸다
  ['riser', 0.0, 1.94],
  ['hit', 1.94, 4.55],
  ['voice', 4.55, 6.98],
  ['cheer', 6.98, 8.95],
  ['down', 8.95, 10.0],
];
const GAP = 0.3, TH = 0.02;
job(async () => {
  const b = await load('fever.mp4'), x = mono(b);
  await save('fever-spec.png', await spectro(x, 0, b.duration, 1200, 300, 'fever.mp4'));
  const e = env(x, 10), parts = [];
  for (const [name, a, z] of PARTS) {
    const k0 = Math.floor(a * 100), k1 = Math.min(e.length, Math.ceil(z * 100));
    let pk = 0; for (let k = k0; k < k1; k++) pk = Math.max(pk, e[k]);
    const lim = pk * Math.pow(10, -36 / 20); let s = k0, t = k1 - 1;
    while (s < k1 && e[s] < lim) s++; while (t > s && e[t] < lim) t--;
    const i0 = Math.max(a * SR, s * SR / 100 - SR * 0.01) | 0, i1 = Math.min(x.length, z * SR, (t + 1) * SR / 100 + SR * 0.04) | 0;   // 앞 10ms·뒤 40ms 여유, 구간 밖으로는 안 넘게
    parts.push({ name, i0, i1, pk });
    await log(name, 'from', (i0 / SR).toFixed(2), 'to', (i1 / SR).toFixed(2), 'peak dB', db(pk).toFixed(1));
  }
  // 크기: 조각마다 최고점 0.9 로, 앞뒤 10ms 페이드, 저역 웅웅거림(60Hz 아래) 걸러냄
  const L = [b.getChannelData(0), b.getChannelData(b.numberOfChannels > 1 ? 1 : 0)];
  const gap = Math.round(GAP * SR), lead = Math.round(0.05 * SR);
  let total = lead; parts.forEach((p) => { total += p.i1 - p.i0 + gap; });
  const out = [new Float32Array(total), new Float32Array(total)], map = {};
  let at = lead;
  for (const p of parts) {
    const n = p.i1 - p.i0; let m = 0;
    for (const c of L) for (let i = p.i0; i < p.i1; i++) m = Math.max(m, Math.abs(c[i]));
    const g = 0.9 / (m || 1), f = Math.round(0.01 * SR), rc = 1 / (2 * Math.PI * 60), dt = 1 / SR, al = rc / (rc + dt);
    L.forEach((c, k) => { let py = 0, px = 0;
      for (let i = 0; i < n; i++) { const v = c[p.i0 + i]; py = al * (py + v - px); px = v; let y = py * g; if (i < f) y *= i / f; if (n - i < f) y *= (n - i) / f; out[k][at + i] = y; } });
    map[p.name] = [Math.round(at / SR * 10000) / 10000, Math.round(n / SR * 10000) / 10000]; at += n + gap;
  }
  let f0 = 0; while (f0 < total && Math.abs(out[0][f0]) < TH) f0++;
  map._first = Math.round(f0 / SR * 100000) / 100000; map._th = TH;
  const blob = await aac(out, 96000);
  await save('fever.aac', blob); await save('fever.json', JSON.stringify(map));
  await log('map', map, (blob.size / 1024 | 0) + 'KB');
  // 배경 그림(재미나이 이미지 fever-bg.png) → 가로 720 JPG
  if (FILES.includes('fever-bg.png')) {
    const im = await createImageBitmap(await (await fetch('/src/fever-bg.png')).blob()), w = Math.min(720, im.width), h = Math.round(im.height * w / im.width);
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h);
    const jpg = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.82)); await save('fever.jpg', jpg);
    await log('fever.jpg', im.width + 'x' + im.height, '→', w + 'x' + h, (jpg.size / 1024 | 0) + 'KB');
  }
});

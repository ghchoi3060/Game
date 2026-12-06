// 리듬 게임 곡 만들기: 원본 폴더의 곡마다 잘라서 크기 맞춤 → AAC 128kbps + 채보 JSON(쉬움·보통·어려움).
// 곡 목록과 예상 BPM은 아래 SONGS. 결과: <id>.aac, <id>.json → 리듬/songs/ 로 복사
const SONGS = [
  // [id, 원본 파일, 예상 BPM, 템포 찾기 범위(배수)]
  ['sunny', 'g-sunny.mp3', 112, 0.9, 1.1],
  ['disco', 'g-disco.mp3', 124, 0.9, 1.1],
  ['rocket', 'g-rocket.mp3', 150, 0.9, 1.1],
  ['arirang', 'g-arirang.mp3', 128, 0.9, 1.1],
  ['doraji', 'g-doraji.mp3', 120, 0.9, 1.1],
  ['ongheya', 'g-ongheya.mp3', 132, 0.9, 1.1],
  ['shine', 'f-shine.ogg', 140, 0.95, 1.05],
  ['hella', 'f-hella.mp3', 125, 0.8, 1.25],
  ['chip', 'f-chip.ogg', 140, 0.75, 1.3],
];
const ONLY = (location.hash.slice(1) || '').split(',').filter(Boolean);
job(async () => {
  const s = document.createElement('script'); s.src = '/chartjs'; await new Promise((r) => { s.onload = r; document.head.append(s); });
  for (const [id, file, bpm, lo, hi] of SONGS) {
    if (!FILES.includes(file) || (ONLY.length && !ONLY.includes(id))) continue;
    const b = await load(file), x = mono(b), r = makeCharts(x, bpm, { lo, hi, seed: id.length * 97 + 13 });
    const a = Math.max(0, r.t0 - 0.06), e = Math.min(b.duration, r.t1 + 0.6), i0 = Math.round(a * SR), i1 = Math.round(e * SR);
    const ch = [0, Math.min(1, b.numberOfChannels - 1)].map((k) => b.getChannelData(k).slice(i0, i1));
    // 크기: RMS -16dB, 최고점 0.98 넘지 않게. 끝 0.4초 페이드
    let ss = 0, pk = 0; for (const c of ch) for (let i = 0; i < c.length; i++) { ss += c[i] * c[i]; pk = Math.max(pk, Math.abs(c[i])); }
    const rms = Math.sqrt(ss / (ch[0].length * 2)), g = Math.min(Math.pow(10, -16 / 20) / rms, 0.98 / pk);
    const fl = Math.round(0.4 * SR); for (const c of ch) for (let i = 0; i < c.length; i++) { c[i] *= g; const k = c.length - i; if (k < fl) c[i] *= k / fl; }
    const th = 0.02; let f = 0; while (f < ch[0].length && Math.abs(ch[0][f]) < th) f++;
    const shift = Math.round(a * 1000), charts = {};
    for (const k in r.charts) charts[k] = r.charts[k].map((n) => [n[0] - shift, n[1], n[2]]).filter((n) => n[0] > 300);
    const firstBeat = (r.firstBeat || 0) - a;
    const blob = await aac(ch, 128000);
    const meta = { id, bpm: r.bpm, dur: Math.round(ch[0].length / SR * 1000) / 1000, first: Math.round(f / SR * 100000) / 100000, th, beat0: Math.round(firstBeat * 1000) / 1000, spb: Math.round(r.spb * 100000) / 100000, charts };
    await save(id + '.aac', blob); await save(id + '.json', JSON.stringify(meta));
    await log(id, 'bpm', r.bpm, '(fold', r.bpmFold.toFixed(2) + ')', 'dur', meta.dur, 'gain', g.toFixed(2), 'notes', Object.entries(charts).map(([k, v]) => k + ':' + v.length + '/' + v.filter((n) => n[2]).length + 'h').join(' '), (blob.size / 1024 | 0) + 'KB');
  }
});

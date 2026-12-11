// 솔솔학습(영어·일본어) 재미나이 그림 → 게임 파일. 실행: node tools/audio/run.mjs tools/lang/art.js tools/lang/src <결과 폴더>
// 원본(tools/lang/src, 저장소에 안 올림): eng.png · jpn.png (앱 아이콘), happy.png · oops.png (흰 바탕 카멜레온)
// 결과: eng-512.png · eng-96.png · jpn-512.png · jpn-96.png, happy.webp · oops.webp (320px, 바깥 흰 바탕을 투명하게)
job(async () => {
  const bmp = async (f) => createImageBitmap(await (await fetch('/src/' + f)).blob());
  const shrink = (im, n) => { let src = im, s = im.width;
    while (s / 2 > n) { const t = document.createElement('canvas'); t.width = t.height = Math.round(s / 2); t.getContext('2d').drawImage(src, 0, 0, s, s, 0, 0, t.width, t.height); src = t; s = t.width; }
    const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, s, s, 0, 0, n, n); return c; };
  const blob = (c, type, q) => new Promise((r) => c.toBlob(r, type, q));
  for (const k of ['eng', 'jpn']) {
    if (!FILES.includes(k + '.png')) continue;
    const im = await bmp(k + '.png');
    await save(k + '-512.png', await blob(shrink(im, 512), 'image/png'));
    await save(k + '-96.png', await blob(shrink(im, 96), 'image/png'));
  }
  for (const k of ['happy', 'oops']) {
    if (!FILES.includes(k + '.png')) continue;
    const c = shrink(await bmp(k + '.png'), 320), g = c.getContext('2d'), n = 320, d = g.getImageData(0, 0, n, n), p = d.data;
    // 가장자리에서 이어진 밝은(흰) 점만 지운다. 카멜레온 안의 흰 부분은 남는다
    const white = (i) => p[i] > 232 && p[i + 1] > 232 && p[i + 2] > 232, seen = new Uint8Array(n * n), st = [];
    for (let i = 0; i < n; i++) st.push(i, (n - 1) * n + i, i * n, i * n + n - 1);
    while (st.length) { const q = st.pop(); if (seen[q]) continue; seen[q] = 1; if (!white(q * 4)) continue; p[q * 4 + 3] = 0;
      const x = q % n, y = q / n | 0; if (x > 0) st.push(q - 1); if (x < n - 1) st.push(q + 1); if (y > 0) st.push(q - n); if (y < n - 1) st.push(q + n); }
    // 지운 곳 옆의 밝은 테두리 점은 반투명으로(흰 테 줄이기)
    for (let q = 0; q < n * n; q++) { if (p[q * 4 + 3] === 0) continue; const x = q % n, y = q / n | 0;
      const nb = [q - 1, q + 1, q - n, q + n].some((r, j) => (j === 0 && x === 0) || (j === 1 && x === n - 1) || (j === 2 && y === 0) || (j === 3 && y === n - 1) ? false : p[r * 4 + 3] === 0);
      if (nb && p[q * 4] > 200 && p[q * 4 + 1] > 200 && p[q * 4 + 2] > 200) p[q * 4 + 3] = 90; }
    g.putImageData(d, 0, 0);
    await save(k + '.webp', await blob(c, 'image/webp', 0.9));
  }
  await log('done');
});

// 재미나이 그림 → 게임 아이콘·로고·리듬 곡 표지. 실행(headless Chrome):
//   ELECTRON_RUN_AS_NODE=1 Code.exe tools/audio/run.mjs tools/art/icons.js <원본 폴더> <결과 폴더>
// 원본: <게임키>.png (정사각 앱 아이콘, 예: chess.png), cv-<곡id>.png (곡 표지)
// 결과: <게임키>-512.png (앱 아이콘·홈 화면), <게임키>-96.png (이름 옆 로고), cv-<곡id>.jpg (192×192)
job(async () => {
  const square = async (f) => { const im = await createImageBitmap(await (await fetch('/src/' + f)).blob()), s = Math.min(im.width, im.height); return { im, sx: (im.width - s) / 2, sy: (im.height - s) / 2, s }; };
  const out = async (q, n, type, quality) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    // 한 번에 크게 줄이면 거칠어서 반씩 줄인다
    let src = q.im, sx = q.sx, sy = q.sy, s = q.s;
    while (s / 2 > n) { const t = document.createElement('canvas'); t.width = t.height = Math.round(s / 2); t.getContext('2d').drawImage(src, sx, sy, s, s, 0, 0, t.width, t.height); src = t; sx = sy = 0; s = t.width; }
    g.drawImage(src, sx, sy, s, s, 0, 0, n, n); return new Promise((r) => c.toBlob(r, type, quality)); };
  for (const f of FILES.filter((x) => x.endsWith('.png')).sort()) {
    const k = f.replace('.png', ''), q = await square(f);
    if (k.startsWith('cv-')) { const b = await out(q, 192, 'image/jpeg', 0.85); await save(k + '.jpg', b); await log(k, (b.size / 1024 | 0) + 'KB'); continue; }
    const a = await out(q, 512, 'image/png'), b = await out(q, 96, 'image/png');
    await save(k + '-512.png', a); await save(k + '-96.png', b); await log(k, (a.size / 1024 | 0) + 'KB', (b.size / 1024 | 0) + 'KB');
  }
});

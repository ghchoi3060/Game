// PNG → 같은 크기 webp(투명 유지). 실행: node tools/audio/run.mjs tools/art/towebp.js <원본 폴더> <결과 폴더>
// 2026-12-11 첫 화면 줄이기: 게임 art/*.png(장당 40~90KB)를 webp(5~15KB)로. 옛 png 는 옛 화면이 깨지지 않게 남겨 둔다.
const Q = 0.9;
job(async () => {
  for (const f of FILES.filter((x) => x.endsWith('.png')).sort()) {
    const im = await createImageBitmap(await (await fetch('/src/' + encodeURIComponent(f))).blob());
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0);
    await save(f.replace('.png', '.webp'), await new Promise((r) => c.toBlob(r, 'image/webp', Q)));
  }
  await log('done');
});

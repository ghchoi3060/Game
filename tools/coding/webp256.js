// PNG 그림들을 작은 webp 로(가장자리 투명 유지). 실행: ELECTRON_RUN_AS_NODE=1 Code.exe tools/audio/run.mjs tools/art/shrink.js <원본 폴더> <결과 폴더>
// 크기 SIZE 정사각, 화질 Q. 장기 말(2026-12-07): 256px PNG 14장 1.3MB → 160px webp 로 줄여 첫 화면이 빨리 그려지게.
const SIZE = 256, Q = 0.88;
job(async () => {
  for (const f of FILES.filter((x) => x.endsWith('.png')).sort()) {
    const im = await createImageBitmap(await (await fetch('/src/' + f)).blob(), { resizeWidth: SIZE, resizeHeight: SIZE, resizeQuality: 'high' });
    const c = document.createElement('canvas'); c.width = c.height = SIZE; c.getContext('2d').drawImage(im, 0, 0);
    await save(f.replace('.png', '.webp'), await new Promise((r) => c.toBlob(r, 'image/webp', Q)));
  }
});

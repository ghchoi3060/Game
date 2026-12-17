// 확인용 모아보기: 작업 폴더의 <id>.webp(완성 썸네일)를 격자로 → sheet.png
//   node tools/audio/run.mjs tools/coloring/sheet.js <작업 폴더> <결과 폴더>
job(async () => {
  const fs = FILES.filter((f) => /^[a-z]+-(easy|normal|adv|hard)-\d+\.webp$/.test(f)).sort((a, b) => { const L = { hard: 0, adv: 1, normal: 2, easy: 3 }; return L[a.split('-')[1]] - L[b.split('-')[1]] || a.localeCompare(b, 'en', { numeric: true }); });
  const C = 7, S = 300, H = S + 26, R = Math.ceil(fs.length / C), cv = document.createElement('canvas'); cv.width = C * S; cv.height = R * H;
  const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.font = 'bold 18px sans-serif'; g.fillStyle = '#222';
  for (let i = 0; i < fs.length; i++) { const im = await createImageBitmap(await (await fetch('/src/' + fs[i])).blob()); const x = (i % C) * S, y = Math.floor(i / C) * H;
    g.drawImage(im, x + 4, y + 4, S - 8, S - 8); g.fillText(fs[i].replace('.webp', ''), x + 8, y + S + 18); }
  await save('sheet.png', await new Promise((r) => cv.toBlob(r, 'image/png')));
});

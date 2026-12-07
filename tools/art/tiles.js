// 흰 바탕에 둥근 사각형 그림이 격자로 놓인 재미나이 시트 → 칸마다 하나씩 잘라 낸 webp(바깥 흰 바탕은 투명). 실행(headless Chrome):
//   ELECTRON_RUN_AS_NODE=1 Code.exe tools/audio/run.mjs tools/art/tiles.js <원본 폴더> <결과 폴더>
// 원본: <시트>.png. 결과: <시트>-<번호>.webp (왼쪽→오른쪽, 위→아래), 확인용 check-<시트>.png
// 칸 찾기: 거의 흰 줄(가로·세로)을 틈으로 보고 그 사이를 칸으로 친다.
const SIZE = 240;
job(async () => {
  for (const f of FILES.filter((x) => x.endsWith('.png')).sort()) {
    const name = f.replace('.png', ''), im = await createImageBitmap(await (await fetch('/src/' + f)).blob());
    const w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, w, h).data;
    const white = (i) => d[i] > 246 && d[i + 1] > 246 && d[i + 2] > 246;   // 옅은 테두리도 그림으로 잡히게 높게
    const runs = (n, m, at) => {   // 한 방향으로 "흰 줄이 아닌" 구간들
      const out = []; let s = -1;
      for (let a = 0; a < n; a++) {
        let k = 0; for (let b = 0; b < m; b += 2) if (!white(at(a, b))) k++;
        const ink = k > m / 2 * 0.04;
        if (ink && s < 0) s = a; if (!ink && s >= 0) { if (a - s > n * 0.08) out.push([s, a]); s = -1; }
      }
      if (s >= 0 && n - s > n * 0.08) out.push([s, n]);
      return out;
    };
    const cols = runs(w, h, (x, y) => (y * w + x) * 4), rows = runs(h, w, (y, x) => (y * w + x) * 4);
    log(name + ' 칸 ' + cols.length + '×' + rows.length);
    const chk = document.createElement('canvas'); chk.width = cols.length * (SIZE + 8); chk.height = rows.length * (SIZE + 8);
    const cg = chk.getContext('2d'); cg.fillStyle = '#334'; cg.fillRect(0, 0, chk.width, chk.height);
    let n = 0;
    for (let r = 0; r < rows.length; r++) for (let q = 0; q < cols.length; q++) {
      // 칸 안에서 실제 그림 테두리까지 다시 좁힌다
      let [x0, x1] = cols[q], [y0, y1] = rows[r];
      const has = (x, y) => !white((y * w + x) * 4);
      const colInk = (x) => { let k = 0; for (let y = y0; y < y1; y += 2) if (has(x, y)) k++; return k > (y1 - y0) / 2 * 0.3; };
      const rowInk = (y) => { let k = 0; for (let x = x0; x < x1; x += 2) if (has(x, y)) k++; return k > (x1 - x0) / 2 * 0.3; };
      while (x0 < x1 && !colInk(x0)) x0++; while (x1 > x0 && !colInk(x1 - 1)) x1--;
      while (y0 < y1 && !rowInk(y0)) y0++; while (y1 > y0 && !rowInk(y1 - 1)) y1--;
      const s = Math.max(x1 - x0, y1 - y0), o = document.createElement('canvas'); o.width = o.height = SIZE;
      const og = o.getContext('2d'); og.imageSmoothingQuality = 'high';
      // 둥근 사각형 모양으로 잘라 바깥 흰 바탕을 없앤다(안쪽이 흰 그림도 안전하게. 번짐 채우기는 안쪽까지 새어 나갔다)
      og.beginPath(); og.roundRect(0, 0, SIZE, SIZE, SIZE * 0.14); og.clip();
      og.drawImage(c, x0 + (x1 - x0 - s) / 2, y0 + (y1 - y0 - s) / 2, s, s, 0, 0, SIZE, SIZE);
      await save(name + '-' + n + '.webp', await new Promise((res) => o.toBlob(res, 'image/webp', 0.86)));
      cg.drawImage(o, q * (SIZE + 8) + 4, r * (SIZE + 8) + 4); n++;
    }
    await save('check-' + name + '.png', await new Promise((res) => chk.toBlob(res, 'image/png')));
  }
});

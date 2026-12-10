// 재미나이 그림 틀린 그림찾기(초급·중급·고급).
// 그림(scenes/<id>.jpg)은 재미나이로 그린 장면 한 장. 틀린 곳은 게임이 그림 위에 직접 만든다:
//   hue   그 자리 물건 색 바꾸기
//   flip  그 자리를 좌우로 뒤집기(물건 방향이 바뀜)
//   patch 다른 자리(sx,sy)를 그 자리에 옮겨 붙이기 → 물건이 사라지거나(빈 배경을 붙임) 하나 더 생김(물건을 붙임)
// 후보 자리는 tools/hidden/scenes.js 가 그림마다 골라 scenes/index.json 에 넣고, 판마다 씨앗으로 그중 3곳·6곳을 고른다.
// 좌표는 전부 장면 단위(400×270). 가장자리는 타원 모양으로 부드럽게 섞어서 이음새가 안 보이게 한다.
function HiddenPics() {
  'use strict';
  var W = 400, H = 270;
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function overlap(a, b, m) { return a[0] < b[0] + b[2] + m && b[0] < a[0] + a[2] + m && a[1] < b[1] + b[3] + m && b[1] < a[1] + a[3] + m; }
  // 판마다 틀린 곳 고르기. 초급은 가장 큰 후보들 중 3곳(색은 정반대로, 더 진하게), 중급은 6곳, 고급은 작은 후보 위주 8곳(후보가 모자라면 있는 만큼). 같은 씨앗이면 같은 결과
  function choose(pic, seed, lv) {
    var r = rng(seed ^ 0x5bd1e995), n = lv === 'easy' ? 3 : lv === 'hard' ? Math.min(8, pic.c.length) : 6, c = pic.c.map(function (d, i) { return { d: d, i: i, a: d.b[2] * d.b[3], k: r() }; });
    c.sort(function (x, y) { return x.k - y.k; });
    // 초급: 짧은 쪽이 가장 긴(가늘지 않은) 후보 4개 중에서 무작위로, 겹치면 그다음 큰 것 → 큰 곳만 나온다
    if (lv === 'easy') { var sz = function (x) { return Math.min(x.d.b[2], x.d.b[3]) * 1000 + x.a; }; c.sort(function (x, y) { return sz(y) - sz(x); }); var top = c.slice(0, 4); top.sort(function (x, y) { return x.k - y.k; }); c = top.concat(c.slice(4)); }
    if (lv === 'hard') c.sort(function (x, y) { return x.a - y.a; });   // 작은 것부터(잘 안 보이는 곳)
    var out = [], kinds = {};
    // 같은 종류만 몰리지 않게: 한 종류는 절반까지
    [true, false].forEach(function (limit) {
      c.forEach(function (x) {
        if (out.length >= n || out.some(function (o) { return o.i === x.i || overlap(o.box, x.d.b, 6); })) return;
        if (limit && (kinds[x.d.t] || 0) >= Math.ceil(n / 2)) return;
        kinds[x.d.t] = (kinds[x.d.t] || 0) + 1;
        out.push({ i: x.i, id: pic.id + ':' + x.i, box: x.d.b.slice(), op: x.d, side: r() < 0.5 ? 0 : 1, deg: lv === 'easy' ? 180 : (r() < 0.5 ? -1 : 1) * (110 + Math.floor(r() * 50)), boost: lv === 'easy' });
      });
    });
    return out;
  }
  // 색 바꾸기용
  function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d > 1e-6) { s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
  function hue2(p, q, t) { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }
  function hsl2rgb(h, s, l) { if (s < 1e-6) return [l * 255, l * 255, l * 255]; var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; return [hue2(p, q, h + 1 / 3) * 255, hue2(p, q, h) * 255, hue2(p, q, h - 1 / 3) * 255]; }
  // 틀린 곳 하나를 dst 에 적용. src·dst = ImageData 의 data(같은 크기 iw×ih), k = 장면 단위 → 픽셀 배율
  // 색 바꾸기(물건 통째로): d.m = 상자 안 물건 자리(장면 단위, 줄마다 이어 적은 길이 "0의 수,1의 수,…"). 한 칸 넓혀서 쓰고, 그 안에서 물건 색(d.h ± d.tol)인 점만 바꾼다
  var MASKS = {};
  function maskOf(d) {
    var key = d.b.join(',') + d.m; if (MASKS[key]) return MASKS[key];
    var w = d.b[2], h = d.b[3], a = new Uint8Array(w * h), runs = d.m.split(',').map(Number), p = 0, v = 0;
    runs.forEach(function (n) { if (v) for (var i = 0; i < n; i++) a[p + i] = 1; p += n; v = 1 - v; });
    var o = new Uint8Array(w * h);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var on = 0; for (var dy = -1; dy <= 1 && !on; dy++) for (var dx = -1; dx <= 1; dx++) { var X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h && a[Y * w + X]) { on = 1; break; } } o[y * w + x] = on; }
    return (MASKS[key] = o);
  }
  function applyRegion(src, dst, iw, ih, k, d, deg, boost) {
    var b = d.b, mk = maskOf(d), x0 = Math.floor(b[0] * k), y0 = Math.floor(b[1] * k), x1 = Math.min(iw, Math.ceil((b[0] + b[2]) * k)), y1 = Math.min(ih, Math.ceil((b[1] + b[3]) * k));
    for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) {
      var mx = Math.floor(x / k) - b[0], my = Math.floor(y / k) - b[1]; if (mx < 0 || my < 0 || mx >= b[2] || my >= b[3] || !mk[my * b[2] + mx]) continue;
      var o = (y * iw + x) * 4, hs = rgb2hsl(src[o], src[o + 1], src[o + 2]); if (hs[1] < 0.12 || hs[2] < 0.08 || hs[2] > 0.95) continue;
      if (hs[0] < 0.13 && hs[1] < 0.62 && hs[2] > 0.45 && hs[2] < 0.93) continue;   // 살색은 안 바꾼다
      var hd = Math.abs(hs[0] - d.h); hd = Math.min(hd, 1 - hd); if (hd > d.tol * 1.3) continue;
      var m = Math.min(1, (d.tol * 1.3 - hd) / (d.tol * 0.5)) * Math.min(1, (hs[1] - 0.12) / 0.1), c = hsl2rgb((hs[0] + deg / 360 + 1) % 1, boost ? Math.min(1, hs[1] * 1.3 + 0.15) : hs[1], hs[2]);
      dst[o] = dst[o] * (1 - m) + c[0] * m; dst[o + 1] = dst[o + 1] * (1 - m) + c[1] * m; dst[o + 2] = dst[o + 2] * (1 - m) + c[2] * m;
    }
  }
  function apply(src, dst, iw, ih, k, d, deg, boost) {
    if (d.t === 'hue' && d.m) return applyRegion(src, dst, iw, ih, k, d, deg, boost);
    var b = d.b, x0 = Math.max(0, Math.floor(b[0] * k)), y0 = Math.max(0, Math.floor(b[1] * k)), x1 = Math.min(iw, Math.ceil((b[0] + b[2]) * k)), y1 = Math.min(ih, Math.ceil((b[1] + b[3]) * k));
    var cx = (b[0] + b[2] / 2) * k, cy = (b[1] + b[3] / 2) * k, rx = b[2] / 2 * k, ry = b[3] / 2 * k, dx = d.t === 'patch' ? Math.round((d.s[0] - b[0]) * k) : 0, dy = d.t === 'patch' ? Math.round((d.s[1] - b[1]) * k) : 0;
    for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) {
      var nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, dd = Math.sqrt(nx * nx + ny * ny); if (dd >= 1) continue;
      var m = dd < 0.68 ? 1 : (1 - dd) / 0.32; m = m * m * (3 - 2 * m);
      var o = (y * iw + x) * 4, r, g, bb;
      if (d.t === 'hue') {
        var hs = rgb2hsl(src[o], src[o + 1], src[o + 2]); if (hs[1] < 0.16 || hs[2] < 0.1 || hs[2] > 0.94) continue;
        if (hs[0] < 0.13 && hs[1] < 0.62 && hs[2] > 0.45 && hs[2] < 0.93) continue;   // 살색은 안 바꾼다
        // d.h 가 있으면 그 색(물건 색) 근처만 바꾼다 → 물건 한 부분의 색이 통째로 바뀐 것처럼
        if (d.h != null) { var hd = Math.abs(hs[0] - d.h); hd = Math.min(hd, 1 - hd); if (hd > d.tol) continue; m *= Math.min(1, (d.tol - hd) / (d.tol * 0.4)); }
        var c = hsl2rgb((hs[0] + deg / 360 + 1) % 1, boost ? Math.min(1, hs[1] * 1.3 + 0.15) : hs[1], hs[2]); m *= Math.min(1, (hs[1] - 0.16) / 0.12); r = c[0]; g = c[1]; bb = c[2];
      } else {
        var sx = d.t === 'flip' ? Math.round(2 * cx - x - 1) : x + dx, sy = y + dy; sx = Math.max(0, Math.min(iw - 1, sx)); sy = Math.max(0, Math.min(ih - 1, sy));
        var q = (sy * iw + sx) * 4; r = src[q]; g = src[q + 1]; bb = src[q + 2];
      }
      dst[o] = dst[o] * (1 - m) + r * m; dst[o + 1] = dst[o + 1] * (1 - m) + g * m; dst[o + 2] = dst[o + 2] * (1 - m) + bb * m;
    }
  }
  // 위·아래 그림 만들기 → [위 canvas, 아래 canvas]
  function render(img, diffs) {
    var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, k = iw / W, out = [];
    var c0 = document.createElement('canvas'); c0.width = iw; c0.height = ih; var g0 = c0.getContext('2d'); g0.drawImage(img, 0, 0, iw, ih);
    var src = g0.getImageData(0, 0, iw, ih);
    [0, 1].forEach(function (side) {
      var cv = document.createElement('canvas'); cv.width = iw; cv.height = ih; var g = cv.getContext('2d'), id = g.createImageData(iw, ih); id.data.set(src.data);
      diffs.forEach(function (d) { if (d.side === side) apply(src.data, id.data, iw, ih, k, d.op, d.deg, d.boost); });
      g.putImageData(id, 0, 0); out.push(cv);
    });
    return out;
  }
  return { W: W, H: H, rng: rng, choose: choose, apply: apply, render: render, overlap: overlap };
}
if (typeof module !== 'undefined') module.exports = HiddenPics;

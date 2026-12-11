// 레슨에서 읽어 줄 문구 목록 (낱말·문장·문장 조각 + 낱말 천천히). 사용: node tools/lang/phrases.js → tools/lang/src/<key>-phrases.json
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..', '..');
for (const d of ['영어', '일본어']) {
  const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(root, d, 'lessons.js'), 'utf8'), ctx);
  const C = ctx.window.LANG_CFG, J = C.joiner == null ? ' ' : C.joiner;
  const parts = (s) => C.joiner != null ? s.split('|') : s.split(' ');
  const norm = [], slow = [], add = (a, t) => { if (t && !a.includes(t)) a.push(t); };
  C.units.forEach((u) => { u.words.forEach((w) => { add(norm, w[0]); add(slow, w[0]); });
    (u.sents || []).forEach((s) => { add(norm, parts(s[0]).join(J)); parts(s[0]).forEach((p) => add(norm, p)); }); });
  fs.writeFileSync(path.join(__dirname, 'src', C.key + '-phrases.json'), JSON.stringify({ tts: C.tts, normal: norm, slow }, null, 1));
  console.log(d, C.key, 'normal', norm.length, 'slow', slow.length);
  console.log(norm.filter(x=>/[^\w\s'?!.,\u3040-\u30ff\u4e00-\u9fff]/.test(x)).slice(0,10));
}

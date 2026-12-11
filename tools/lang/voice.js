// 음성 묶음 결과를 앱 폴더로: node tools/lang/voice.js <결과 폴더>
// <key>-voice.aac → <폴더>/voice.aac, <key>-voice-map.json → <폴더>/voice-map.js (window.LANG_VOICE_MAP, _v 는 파일 버전)
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..'), out = process.argv[2];
for (const [key, dir] of [['eng', '영어'], ['jpn', '일본어']]) {
  const a = path.join(out, key + '-voice.aac'), m = path.join(out, key + '-voice-map.json'); if (!fs.existsSync(a)) continue;
  const map = JSON.parse(fs.readFileSync(m, 'utf8')), mf = path.join(root, dir, 'voice-map.js');
  const old = fs.existsSync(mf) ? +(fs.readFileSync(mf, 'utf8').match(/"_v":(\d+)/) || [0, 0])[1] : 0; map._v = old + 1;
  fs.copyFileSync(a, path.join(root, dir, 'voice.aac'));
  fs.writeFileSync(mf, '// 자동 생성(tools/lang/voice.js): 읽어 주기 음성 묶음 안의 자리 {문구:[시작초, 길이]}. "~" 는 천천히. 직접 고치지 않는다\nwindow.LANG_VOICE_MAP=' + JSON.stringify(map) + ';\n');
  console.log(dir, Object.keys(map).length - 3, 'clips, v' + map._v);
}

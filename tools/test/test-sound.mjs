// 소리 확인: 4개 게임을 열어 소리 파일(common/sounds)이 받아지고 디코드되는지, 게임에서 쓰는 감탄 문구가 음성 묶음에 다 있는지, 배경음악 버튼으로 곡이 도는지.
// 실행: node tools/test/test-sound.mjs  (headless Chrome)
import { serve, launch, sleep, until } from './cdp.mjs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const { server, base } = await serve(root);
const b = await launch(); let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
// 1) 게임 코드의 감탄 문구가 음성 지도에 있는지(정적 검사)
const vm = JSON.parse(readFileSync(join(root, 'common/sound-map.js'), 'utf8').match(/SOLSOL_VOICE_MAP=(\{.*?\});/)[1]);
const low = new Set(Object.keys(vm).map((k) => k.toLowerCase()));
const want = new Set(["Let's go!"]);
const blk = readFileSync(join(root, '블록/index.html'), 'utf8'), st = readFileSync(join(root, '계단/index.html'), 'utf8'), hd = readFileSync(join(root, '숨은그림/index.html'), 'utf8');
for (const m of blk.match(/var PRAISE=\{[\s\S]*?\n\};/)[0].matchAll(/\['([^']+)','/g)) want.add(m[1]);
for (const m of st.match(/var MILES=\{[^}]*\}/)[0].matchAll(/'([^']+)'/g)) want.add(m[1]);
['Wow!', 'Unstoppable!', 'New record!'].forEach((p) => want.add(p));
for (const m of hd.match(/var YAY=\[[^;]*;/)[0].matchAll(/'([^']+)'/g)) want.add(m[1]);
['Perfect!', 'New Record!', 'Great!', 'Oh yeah!', 'Boom!', 'Whoa!', 'Yeah!', 'Woo!', 'Hey!'].forEach((p) => want.add(p));
const miss = [...want].filter((p) => !low.has(p.toLowerCase()));
ok(!miss.length, `감탄 문구 ${want.size}개 모두 음성 있음` + (miss.length ? ' — 없음: ' + miss.join(', ') : ''));
// 2) 게임마다 열어서 터치 → 효과음·음성 받기, 음악 버튼
const games = [['블록', 'bgm-block', true], ['계단', 'bgm-bunny', false], ['숨은그림', 'bgm-game', false], ['빙고', null, false]];
for (const [g, track, musicOff] of games) {
  const p = await b.page(base + '/' + encodeURIComponent(g) + '/');
  await sleep(500);
  await p.ev(`document.querySelectorAll('[id$=Close],#manualOk,#charOk').forEach(b=>{try{b.click()}catch(e){}});document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));1`);
  const st1 = await until(() => p.ev(`(()=>{const s=SolsolSound._state();return s.loaded.includes('sfx')&&s.loaded.includes('voices')?s:null})()`), 15000);
  ok(!!st1, `${g}: 효과음·음성 파일 받음 (${st1 ? st1.ctx : 'no'})`);
  // 효과음 전부·음성 한 번 재생(에러 없이)
  await p.ev(`['xylo','bell','sparkle','fanfare','cheer','whoosh','boom','fall','buzz','coin'].forEach((n,k)=>SolsolSound.sfx(n,{at:k*.05,midi:n==='xylo'?84:null}));SolsolSound.say(['Woo!','Amazing!']);1`);
  ok((await p.ev('SolsolSound._state().voices')) === 2, `${g}: 음성 2개 재생 예약`);
  if (track) {
    if (musicOff) await p.ev(`document.getElementById('musicBtn').click();1`);
    const m = await until(() => p.ev(`SolsolSound._state().music`), 15000);
    ok(m === track, `${g}: 배경음악 ${m}`);
  }
  const errs = p.logs.filter((l) => /^(EXC|error)/.test(l));
  ok(!errs.length, `${g}: 콘솔 에러 없음` + (errs.length ? ' — ' + errs.slice(0, 3).join(' | ') : ''));
  await p.close();
}
// 3) 반복 곡 10개 모두 디코드되고 길이가 지도와 맞는지
{
  const p = await b.page(base + '/블록/');
  const r = await p.ev(`(async()=>{const c=new AudioContext(),out=[];for(const [k,L] of Object.entries(SOLSOL_MUSIC_MAP)){const a=await (await fetch('../common/sounds/'+k+'.aac')).arrayBuffer();const d=await c.decodeAudioData(a);out.push([k,+(d.duration-L).toFixed(3)]);}return out})()`);
  ok(r.every((x) => x[1] > 0.99 && x[1] < 1.05), '배경음악 10곡 디코드·길이(반복 + 앞뒤 1초): ' + r.map((x) => x[0].slice(4) + ' ' + x[1]).join(', '));
  await p.close();
}
b.close(); server.close();
console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0);

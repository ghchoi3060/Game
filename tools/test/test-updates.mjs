// 업데이트 안내(common/updates.js, 2026-12-24 사용자) + 영문법 단원 접기·펼치기(%).
// - 처음 온 사람: 안 띄우고 지금 버전만 기억 / 예전에 해 본 사람(기록 있음, 마지막 버전 모름): 지금까지 목록
// - 마지막 버전이 있으면 그 뒤 것만(새것부터), 같으면 안 띄움 / 버전 글자 누르면 전체 기록 / 다른 창이 떠 있으면 기다림
// - 모든 게임이 changes.js·updates.js 를 불러오고, changes 첫 버전 = 게임 VERSION
// 실행: node tools/test/test-updates.mjs
import { serve, launch, sleep, until } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const { server, base } = await serve(root);
// 색칠 버전 목록(새것부터) — 새 버전이 늘어도 시험을 고치지 않게 changes.js 에서 읽는다
const COLORV = (() => { const w = {}; new Function('window', readFileSync(join(root, '색칠', 'changes.js'), 'utf8'))(w); return w.SOLSOL_CHANGES.list.map((e) => e[0]); })();
const b = await launch(); let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
const url = (d, q = '') => base + '/' + encodeURIComponent(d) + '/' + q;
const shown = (p) => p.ev(`(function(){var b=document.querySelector('.upd-bg');return !!b&&!b.hidden;})()`);

// 1) 모든 게임: 파일·버전 맞춤
const dirs = readdirSync(root).filter((d) => existsSync(join(root, d, 'changes.js')));
ok(dirs.length === 15, '게임 ' + dirs.length + '개에 changes.js');
for (const d of dirs) {
  const h = readFileSync(join(root, d, 'index.html'), 'utf8'), c = readFileSync(join(root, d, 'changes.js'), 'utf8');
  const now = (c.match(/list:\[\s*\["([^"]+)"/) || [])[1];
  const tag = (h.match(/changes\.js\?v=([^"]+)"><\/script><script src="\.\.\/common\/updates\.js/) || [])[1];
  const vs = [h, existsSync(join(root, d, 'app.js')) ? readFileSync(join(root, d, 'app.js'), 'utf8') : ''].map((t) => (t.match(/VERSION\s*=\s*'([^']*)'/) || [])[1]).filter(Boolean);
  ok(now && tag === now && vs.every((v) => v === now) && h.indexOf('common/updates.js') < h.indexOf('<script', h.indexOf('</head>')), d + ' 지금 버전 ' + now + (vs.length ? ' = VERSION' : '') + ', head 에서 먼저 불러옴');
}

// 2) 색칠: 처음 온 사람 / 예전 사람 / 마지막 버전 뒤 / 같은 버전
const p = await b.page(url('색칠'));
await sleep(500);
const fresh = async (setup) => { await p.ev(`localStorage.clear();${setup};location.reload();1`); await sleep(2200); };
await fresh('');
ok(!(await shown(p)) && (await p.ev(`localStorage.getItem('solsolver.color')`)) === (await p.ev('SolsolUpdates.now')), '처음 온 사람: 안 띄우고 지금 버전 기억');
// 설명서가 떠 있으면 기다렸다가
await fresh(`localStorage.setItem('color.seenManual','true');localStorage.setItem('color.v2','1')`);
const all = await p.ev(`SOLSOL_CHANGES.list.length`);
ok(await shown(p), '예전에 해 본 사람(기록 있음): 띄움');
ok(await p.ev(`document.querySelectorAll('.upd-list section').length`) === all && /지난번에 들어온 뒤로/.test(await p.ev(`document.querySelector('.upd-sum').textContent`)), '지금까지 목록 전부 ' + all + '개');
await p.shot(join(here, 'updates-color.png'));
const scrollable = await p.ev(`(function(){var l=document.querySelector('.upd-list');return l.scrollHeight>l.clientHeight;})()`);
ok(scrollable, '목록이 길면 아래로 내려 볼 수 있음');
await p.ev(`document.querySelector('.upd-ok').click();1`);
ok(!(await shown(p)) && (await p.ev(`localStorage.getItem('solsolver.color')`)) === COLORV[0], '알겠어요 → 닫히고 지금 버전 기억');
await p.ev('location.reload();1'); await sleep(2200);
ok(!(await shown(p)), '같은 버전이면 다시 안 띄움');
await p.ev(`localStorage.setItem('solsolver.color','12.22-9');location.reload();1`); await sleep(2200);
const vs = await p.ev(`[].map.call(document.querySelectorAll('.upd-list h3'),function(h){return h.firstChild.textContent.trim();})`);
ok(JSON.stringify(vs) === JSON.stringify(COLORV.slice(0, COLORV.indexOf('12.22-9'))), '12.22-9 뒤 것만 새것부터 ' + JSON.stringify(vs));
ok(/12\.22-9 뒤로/.test(await p.ev(`document.querySelector('.upd-sum').textContent`)), '마지막 버전 안내 문구');
await p.ev(`document.querySelector('.upd-x').click();1`);
// 버전 글자 누르면 전체
await p.ev(`document.getElementById('verLine').click();1`); await sleep(200);
ok(await shown(p) && (await p.ev(`document.querySelectorAll('.upd-list section').length`)) === all && (await p.ev(`document.getElementById('updTitle').textContent`)) === '업데이트 기록', '버전 글자 누르면 전체 기록');
await p.ev(`document.querySelector('.upd-ok').click();1`);
// 밝은/어두운 화면 둘 다 글씨가 보이는지(배경과 글씨 색이 다름)
for (const sc of ['light', 'dark']) {
  await p.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: sc }] });
  await p.ev(`SolsolUpdates.open();1`); await sleep(150);
  const cc = await p.ev(`(function(){var u=document.querySelector('.upd');return [getComputedStyle(u).backgroundColor,getComputedStyle(u.querySelector('li')).color];})()`);
  ok(cc[0] !== cc[1], sc + ' 화면 글씨/배경 ' + JSON.stringify(cc));
  if (sc === 'dark') await p.shot(join(here, 'updates-color-dark.png'));
  await p.ev(`document.querySelector('.upd-ok').click();1`);
}
await p.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });

// 3) 영문법: 예전 사람 → 안내 / 단원은 접혀 있고 % / 누르면 펼침
const g = await b.page(url('영문법'));
await sleep(500);
await g.ev(`localStorage.clear();localStorage.setItem('gram.seenManual','true');localStorage.setItem('gram.done',JSON.stringify({m1:1,m2:1,m3:1}));location.reload();1`);
await sleep(2200);
ok(await shown(g), '영문법: 예전 사람에게 업데이트 안내');
ok(/단원/.test(await g.ev(`document.querySelector('.upd-list').textContent`)), '영문법 변경사항에 단원 접기 안내');
await g.shot(join(here, 'updates-gram.png'));
await g.ev(`document.querySelector('.upd-ok').click();1`);
const st = await g.ev(`[document.querySelectorAll('.unit').length,[].filter.call(document.querySelectorAll('.path'),function(x){return x.offsetParent!==null;}).length,(document.querySelector('.unit[data-u="'+GRAM.units.findIndex(function(u){return u.t==='조동사';})+'"] .pct')||{}).textContent]`);
const n0 = await g.ev(`GRAM.units.find(function(u){return u.t==='조동사';}).lessons.length`), nU = await g.ev(`GRAM.units.length`); const ui = await g.ev(`GRAM.units.findIndex(function(u){return u.t==='조동사';})`), di = await g.ev(`GRAM.units.findIndex(function(u){return u.t==='부사';})`);
ok(st[0] === nU && st[1] === 0, '처음엔 단원 줄만(' + nU + '), 레슨 길은 접힘 ' + JSON.stringify(st));
ok(st[2] === Math.round(3 / n0 * 100) + '%', '조동사 진행 ' + st[2] + ' (3/' + n0 + ')');
ok(await g.ev(`(document.querySelector('.unit[data-u="${di}"] .pct')||{}).textContent`) === '0%', '부사 0%');
await g.shot(join(here, 'gram-units.png'));
await g.ev(`document.querySelector('.unit[data-u="${ui}"] .uhead').click();1`); await sleep(300);
const op = await g.ev(`[document.querySelector('.unit[data-u="${ui}"] .path').offsetParent!==null,document.querySelectorAll('.unit[data-u="${ui}"] .node').length,document.querySelector('.unit[data-u="${ui}"] .uhead').getAttribute('aria-expanded'),[].filter.call(document.querySelectorAll('.path'),function(x){return x.offsetParent!==null;}).length]`);
ok(op[0] && op[1] === n0 && op[2] === 'true' && op[3] === 1, '조동사 누르면 그 단원 레슨만 펼침 ' + JSON.stringify(op));
await g.shot(join(here, 'gram-unit-open.png'));
await g.ev('location.reload();1'); await sleep(2000);
ok(await g.ev(`document.querySelector('.unit[data-u="${ui}"] .path').offsetParent!==null`), '펼친 단원은 다시 열어도 펼쳐짐(이 기기)');
await g.ev(`document.querySelector('.unit[data-u="${ui}"] .uhead').click();1`); await sleep(200);
ok(await g.ev(`document.querySelector('.unit[data-u="0"] .path').offsetParent===null`), '다시 누르면 접힘');
await g.ev(`document.getElementById('verLine').click();1`); await sleep(200);
ok(await shown(g), '영문법 버전 글자 누르면 기록(화면을 다시 그린 뒤에도)');

// 4) 다른 게임 하나(오목, 버전 글자 id=ver): 처음 온 사람 조용 / 기록 있는 사람 안내
const o = await b.page(url('오목'));
await sleep(500);
await o.ev(`localStorage.clear();location.reload();1`); await sleep(2200);
ok(!(await shown(o)), '오목: 처음 온 사람 안 띄움');
await o.ev(`localStorage.clear();localStorage.setItem('omok.x','1');location.reload();1`); await sleep(2200);
ok(await shown(o), '오목: 기록 있는 사람 안내');
const logs = [p, g, o].flatMap((x) => (x.logs || []).filter((l) => /error/i.test(l.type || '') || /Error/.test(l.text || '')));
ok(!logs.length, '콘솔 오류 없음 ' + JSON.stringify(logs.slice(0, 3)));
server.close();
console.log(fail ? 'FAIL ' + fail : '모두 통과'); process.exit(fail ? 1 : 0);

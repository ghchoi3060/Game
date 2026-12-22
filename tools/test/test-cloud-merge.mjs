// cloud.js 의 색칠 합치기 규칙 시험(브라우저 없이): 두 기기 기록을 합쳐 완성·칠한 칸이 사라지지 않는지
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../../common/cloud.js', import.meta.url), 'utf8');
const body = src.slice(src.indexOf('  function pj('), src.indexOf('  function apply('));
const owned = (k) => k.startsWith('color.');
const { combine } = new Function('GAME', 'owned', 'atob', 'btoa', body + '; return {combine};')('color', owned, (s) => Buffer.from(s, 'base64').toString('latin1'), (s) => Buffer.from(s, 'latin1').toString('base64'));
let bad = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) bad++; };
const J = JSON.stringify, P = (o, k) => JSON.parse(o[k] || '{}');
const b64 = (...bytes) => Buffer.from(bytes).toString('base64');
// A: 하늘성 완성, B: 예전 기록(하늘성 없음) + 다른 그림 칠하는 중
const A = { 'color.done': J({ sky: '2026-12-18', a: '2026-12-10' }), 'color.prog': J({ x: b64(1, 0) }), 'color.time': J({ sky: 300, x: 10 }), 'color.stats': J({ cells: 500 }), 'color.voice': '"on"' };
const B = { 'color.done': J({ a: '2026-12-10' }), 'color.prog': J({ sky: b64(255), x: b64(0, 2) }), 'color.time': J({ sky: 100, x: 40 }), 'color.stats': J({ cells: 450 }), 'color.voice': '"off"' };
let M = combine(B, A, false);
ok(P(M, 'color.done').sky === '2026-12-18', 'B 가 올려도 A 의 하늘성 완성 남음');
ok(!P(M, 'color.prog').sky, '완성된 그림의 칠하던 기록은 지움');
ok(Buffer.from(P(M, 'color.prog').x, 'base64').equals(Buffer.from([1, 2])), '칠한 칸 합침(OR)');
ok(P(M, 'color.time').sky === 300 && P(M, 'color.time').x === 40, '시간은 큰 쪽');
ok(P(M, 'color.stats').cells === 500, '칸 수는 큰 쪽');
ok(M['color.voice'] === '"off"', '합치지 않는 키: 서버가 새것이 아니면 이 폰 것');
ok(combine(B, A, true)['color.voice'] === '"on"', '합치지 않는 키: 서버가 새것이면 서버 것');
M = combine(A, B, false);
ok(P(M, 'color.done').sky === '2026-12-18', 'A 쪽에서 합쳐도 완성 남음');
// 다시 칠하기: A 가 sky 를 다시 칠함(reset 오늘) → B 의 예전 완성은 되살리지 않음
const t = Date.parse('2026-12-19T10:00:00');
const A2 = { 'color.done': J({ a: '2026-12-10' }), 'color.prog': J({ sky: b64(4) }), 'color.reset': J({ sky: t }) };
const B2 = { 'color.done': J({ sky: '2026-12-18', a: '2026-12-10' }) };
M = combine(A2, B2, false);
ok(!P(M, 'color.done').sky && P(M, 'color.prog').sky, '다시 칠하기 뒤 예전 완성은 안 살아남');
M = combine(B2, A2, true);
ok(!P(M, 'color.done').sky, '예전 기록을 가진 기기에서 합쳐도 예전 완성은 지워짐');
ok(P(M, 'color.reset').sky === t, '다시 칠하기 표시가 퍼짐');
const A3 = { 'color.done': J({ sky: '2026-12-19' }), 'color.reset': J({ sky: t }) };
ok(P(combine(A3, B2, false), 'color.done').sky === '2026-12-19', '다시 칠해서 같은 날 완성하면 남음');
// 같은 날 다시 칠하고 완성(완성 시각 color.dt 가 다시 칠하기 뒤) → 어느 쪽에서 합쳐도 완성 남음
const t3 = Date.parse('2026-12-21T12:00:00'), d3 = Date.parse('2026-12-21T13:00:00');
const A5 = { 'color.done': J({ sky: '2026-12-21' }), 'color.reset': J({ sky: t3 }), 'color.dt': J({ sky: d3 }) };
const B3 = { 'color.done': J({}), 'color.reset': J({ sky: t3 }) };
ok(P(combine(B3, A5, true), 'color.done').sky === '2026-12-21', '같은 날 다시 칠해 완성: 서버 쪽 완성도 남음');
ok(P(combine(A5, B3, false), 'color.done').sky === '2026-12-21', '같은 날 다시 칠해 완성: 이 폰 쪽 완성 남음');
const B4 = { 'color.done': J({ sky: '2026-12-21' }), 'color.dt': J({ sky: Date.parse('2026-12-21T11:00:00') }) };
ok(!P(combine({ 'color.reset': J({ sky: t3 }) }, B4, true), 'color.done').sky, '다시 칠하기 전 완성(같은 날)은 안 살아남');
// 다시 칠하기 뒤에 칠한 칸(color.pt 가 reset 뒤)은 두 기기 것을 OR, 그 전 칸은 버림(2026-12-22)
const r6 = Date.parse('2026-12-22T08:00:00');
const A6 = { 'color.prog': J({ dr: b64(1) }), 'color.reset': J({ dr: r6 }), 'color.pt': J({ dr: r6 + 1000 }) };
const B6 = { 'color.prog': J({ dr: b64(2) }), 'color.reset': J({ dr: r6 }), 'color.pt': J({ dr: r6 + 2000 }) };
ok(Buffer.from(P(combine(A6, B6, false), 'color.prog').dr, 'base64')[0] === 3, '다시 칠하기 뒤 두 기기에서 칠한 칸 합침');
const B7 = { 'color.prog': J({ dr: b64(2) }), 'color.pt': J({ dr: r6 - 1000 }) };
ok(Buffer.from(P(combine(A6, B7, true), 'color.prog').dr, 'base64')[0] === 1, '다시 칠하기 전 서버 칸은 안 섞임');
ok(!P(combine({ 'color.reset': J({ dr: r6 }) }, B7, true), 'color.prog').dr, '다시 칠하기 뒤 예전 칸이 되살아나지 않음');
ok(P(combine(A6, B6, false), 'color.pt').dr === r6 + 2000, '칠한 시각은 큰 쪽');
console.log(bad ? bad + '개 실패' : '모두 통과'); process.exit(bad ? 1 : 0);

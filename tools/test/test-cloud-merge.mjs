// cloud.js 의 색칠 합치기 규칙 시험(브라우저 없이). 2026-12-22 새 저장 방식: 그림마다 기록 하나, '나중에 저장된 쪽'이 이김
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../../common/cloud.js', import.meta.url), 'utf8');
const body = src.slice(src.indexOf('  function pj('), src.indexOf('  function apply('));
const owned = (k) => k.startsWith('color.');
const { combine } = new Function('GAME', 'owned', 'atob', 'btoa', body + '; return {combine};')('color', owned, (s) => Buffer.from(s, 'base64').toString('latin1'), (s) => Buffer.from(s, 'latin1').toString('base64'));
let bad = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) bad++; };
const J = JSON.stringify, R = (o, id) => JSON.parse(o['color.p.' + id] || 'null');
const b64 = (...bytes) => Buffer.from(bytes).toString('base64');
const rec = (b, d, t, at, x) => J(Object.assign({ b, d, t, at }, x ? { x: 1 } : {}));

// 1. 그림마다 나중에 저장된 쪽
let M = combine({ 'color.p.a': rec(b64(1), '', 10, 100), 'color.p.b': rec('', '2026-12-20', 50, 300) },
                { 'color.p.a': rec(b64(3), '', 20, 200), 'color.p.b': rec(b64(1), '', 5, 100) }, false);
ok(R(M, 'a').b === b64(3) && R(M, 'a').at === 200, 'a: 서버 쪽이 나중 → 서버 것');
ok(R(M, 'b').d === '2026-12-20', 'b: 이 폰 쪽이 나중(완성) → 완성 남음');
// 2. 한쪽에만 있는 그림은 그대로
M = combine({ 'color.p.a': rec(b64(1), '', 1, 5) }, { 'color.p.c': rec('', '2026-12-01', 9, 7) }, true);
ok(R(M, 'a') && R(M, 'c').d === '2026-12-01', '한쪽에만 있는 그림 둘 다 남음');
// 3. 처음부터 다시(빈 기록, 더 나중) → 예전 완성을 이김
M = combine({ 'color.p.sky': rec('', '', 0, 500) }, { 'color.p.sky': rec('', '2026-12-18', 300, 400) }, true);
ok(!R(M, 'sky').d, '처음부터 다시가 나중이면 예전 완성 안 살아남');
// 4. 처음부터 다시 뒤 완성(더 나중) → 완성
M = combine({ 'color.p.sky': rec('', '', 0, 500) }, { 'color.p.sky': rec('', '2026-12-22', 30, 600) }, false);
ok(R(M, 'sky').d === '2026-12-22', '다시 칠해 완성한 것이 나중이면 완성');
// 5. 지운 사진 그림(x) 이 나중이면 지운 채로
M = combine({ 'color.p.my-1': rec('', '', 0, 900, 1) }, { 'color.p.my-1': rec(b64(7), '', 3, 800) }, true);
ok(R(M, 'my-1').x === 1, '지운 그림이 나중이면 되살아나지 않음');
// 6. 예전 키만 있는 기기(at:1) ↔ 새 기록 → 새 기록이 이김, 예전 것끼리는 합침
const OLD = { 'color.done': J({ sky: '2026-12-18', a: '2026-12-10' }), 'color.prog': J({ x: b64(1, 0) }), 'color.time': J({ sky: 300 }) };
M = combine({ 'color.p.x': rec(b64(0, 2), '', 40, 1000) }, OLD, true);
ok(R(M, 'x').b === b64(0, 2), '새로 저장한 기록이 예전 키보다 이김');
ok(R(M, 'sky').d === '2026-12-18' && R(M, 'sky').t === 300 && R(M, 'a').d === '2026-12-10', '예전 키의 완성도 옮겨짐');
M = combine({ 'color.p.x': rec(b64(2), '', 5, 1) }, OLD, true);
ok(Buffer.from(R(M, 'x').b, 'base64')[0] === 3, '옮긴 예전 기록끼리(at:1)는 칠한 칸 합침');
M = combine({ 'color.p.sky': rec(b64(4), '', 0, 1) }, OLD, true);
ok(R(M, 'sky').d === '2026-12-18' && !R(M, 'sky').b, '옮긴 예전 기록끼리 한쪽이 완성이면 완성');
// 7. 예전 '다시 칠하기' 표시가 있는 예전 완성은 옮기지 않음
const OLD2 = { 'color.done': J({ sky: '2026-12-18' }), 'color.reset': J({ sky: Date.parse('2026-12-19T10:00:00') }) };
M = combine({}, OLD2, true);
ok(!R(M, 'sky').d, '예전에 다시 칠한 그림의 예전 완성은 안 옮김');
// 8. 칸 수 합계는 큰 쪽, 합치지 않는 키는 예전대로
M = combine({ 'color.stats': J({ cells: 500 }), 'color.voice': '"off"' }, { 'color.stats': J({ cells: 450 }), 'color.voice': '"on"' }, false);
ok(JSON.parse(M['color.stats']).cells === 500 && M['color.voice'] === '"off"', '칸 수는 큰 쪽, 서버가 새것이 아니면 이 폰 설정');
ok(combine({ 'color.voice': '"off"' }, { 'color.voice': '"on"' }, true)['color.voice'] === '"on"', '서버가 새것이면 서버 설정');
// 9. 같은 기록을 두 번 합쳐도 그대로(합친 결과가 바뀌지 않아야 새로고침이 반복되지 않음)
const A = { 'color.p.a': rec(b64(1), '', 10, 100), 'color.stats': J({ cells: 3 }) };
M = combine(A, A, false);
ok(M['color.p.a'] === A['color.p.a'] && M['color.stats'] === A['color.stats'], '같은 기록끼리 합치면 글자 그대로');
console.log(bad ? bad + '개 실패' : '모두 통과'); process.exit(bad ? 1 : 0);

// cloud.js: 다른 화면이 새 익명 계정으로 로그인해 저장소의 로그인이 바뀌어도, 지금 계정으로 서버에 올리는지(2026-12-22 며칠째 'row-level security' 로 거절됨)
// 브라우저 없이 가짜 supabase 로 돌린다. 실행: node tools/test/test-cloud-account.mjs
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../../common/cloud.js', import.meta.url), 'utf8');
let bad = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) bad++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// 가짜 localStorage
const mem = new Map();
class Storage { getItem(k) { return mem.has(k) ? mem.get(k) : null; } setItem(k, v) { mem.set(k, String(v)); } removeItem(k) { mem.delete(k); } key(i) { return [...mem.keys()][i] ?? null; } get length() { return mem.size; } }
const localStorage = new Storage(), sessionStorage = new Storage();
// 가짜 서버: 계정마다 saves 한 줄, 올리는 계정이 지금 로그인과 다르면 RLS 거절
let session = { user: { id: 'old-user' } }; const rows = {}; const ups = [];
const client = {
  auth: { getSession: async () => ({ data: { session } }), signInAnonymously: async () => { session = { user: { id: 'anon-' + Math.random().toString(36).slice(2, 6) } }; return { data: { user: session.user } }; } },
  from: () => {
    const q = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: rows[session.user.id] || null, error: null }),
      upsert: async (row) => { ups.push(row.user_id); if (row.user_id !== session.user.id) return { error: { message: 'new row violates row-level security policy for table "saves"' } }; rows[row.user_id] = { data: row.data, updated_at: row.updated_at }; return { error: null }; } };
    return q;
  },
};
const listeners = {};
const window = { SOLSOL_SUPABASE: { url: 'x', anonKey: 'y' }, supabase: { createClient: () => client }, addEventListener: () => {}, dispatchEvent: () => {}, CustomEvent: class {} };
const document = { currentScript: { dataset: { game: 'color' } }, hidden: false, addEventListener: (t, f) => { listeners[t] = f; }, getElementById: () => null, head: { appendChild: () => {} } };
const location = { reload: () => {} };
new Function('window', 'document', 'localStorage', 'sessionStorage', 'Storage', 'location', 'atob', 'btoa', 'CustomEvent', src.replace(/^\(function\(\)\{/, '(function(){').replace(/window\.SolsolCloud=/, 'window.SolsolCloud='))(
  window, document, localStorage, sessionStorage, Storage, location, (s) => Buffer.from(s, 'base64').toString('latin1'), (s) => Buffer.from(s, 'latin1').toString('base64'), class {});
const C = window.SolsolCloud;
await C.ready;
ok(C.userId() === 'old-user', '처음 계정으로 연결');
// 다른 화면이 새 계정으로 로그인(저장소의 로그인이 바뀜)
session = { user: { id: 'new-user' } };
localStorage.setItem('color.done', JSON.stringify({ 'fairy-hard-15': '2026-12-22' }));
await C.push();
ok(!C.lastError(), '서버 오류 없음 ' + C.lastError());
ok(ups.at(-1) === 'new-user' && rows['new-user'], '바뀐 계정으로 올림 ' + ups.join(','));
ok(JSON.parse(rows['new-user'].data['color.done'])['fairy-hard-15'], '완성 기록이 서버에 들어감');
ok(C.userId() === 'new-user', '이 화면도 새 계정으로 바뀜');
ok(JSON.parse(localStorage.getItem('solsol.uids')).join() === 'old-user,new-user', '거쳐 간 계정을 기억(되살리기용)');
// 로그인이 풀렸으면 다시 로그인해서 올림
session = null; await C.push();
ok(!C.lastError() && /^anon-/.test(ups.at(-1)), '로그인이 풀려도 다시 로그인해서 올림 ' + ups.at(-1));
console.log(bad ? bad + '개 실패' : '모두 통과'); process.exit(bad ? 1 : 0);

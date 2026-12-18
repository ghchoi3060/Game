// 색칠 '내 사진' 처리 도구(이 PC 에서만). 가족이 보낸 사진 → 재미나이 일러스트 → 칸 나누기 → 보낸 사람에게 돌려주기.
// 관리 계정(익명)의 로그인 정보는 tools/coloring/.photo-admin.json(git 제외), 작업 파일은 tools/coloring/photo-work/(git 제외 — 가족 사진이라 공개 저장소에 올리지 않는다).
//   node tools/coloring/photo-jobs.mjs login            관리 계정 만들기(처음 한 번) → uuid 를 supabase/color-photo.sql 맨 아래에 넣어 실행
//   node tools/coloring/photo-jobs.mjs check            대기 요청 수만 출력(작업 스케줄러용, 토큰 안 씀). 있으면 종료 코드 10
//   node tools/coloring/photo-jobs.mjs pull             대기 사진을 photo-work/<요청>/photo.jpg 로 받기
//   node tools/coloring/photo-jobs.mjs build <요청>     photo-work/<요청>/gemini.png(재미나이 그림) → 칸 나누기·선 겹 → out/
//   node tools/coloring/photo-jobs.mjs push <요청>      out/ 을 올리고 '완료', 서버의 원본 사진은 지움
//   node tools/coloring/photo-jobs.mjs fail <요청> <사유>   '실패'로 표시하고 원본 사진 지움
//   node tools/coloring/photo-jobs.mjs clean <요청>     이 PC 의 작업 폴더 지우기(push 뒤)
//   node tools/coloring/photo-jobs.mjs list | drop <요청>   모든 요청 보기 / 요청·파일 지우기(시험 정리용)
//   node tools/coloring/photo-jobs.mjs lock [시각]      재미나이 한도에 걸림 → 앱에 '내일 완성돼요'(기본: 내일 9시까지)
//   node tools/coloring/photo-jobs.mjs unlock           한도 풀림 → 앱에 '5분 뒤에 다시 확인해 주세요'
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, copyFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const cfgSrc = readFileSync(join(root, 'common', 'supabase-config.js'), 'utf8');
const URL_ = cfgSrc.match(/url:\s*'([^']+)'/)[1], KEY = cfgSrc.match(/anonKey:\s*'([^']+)'/)[1];
const SESS = join(here, '.photo-admin.json'), WORK = join(here, 'photo-work'), BUCKET = 'color-photos';
const FILES = { 'pic.json': 'application/json', 'map.png': 'image/png', 'line.webp': 'image/webp', 'done.webp': 'image/webp', 'blank.webp': 'image/webp' };

async function api(path, opt = {}, tok) {
  const r = await fetch(URL_ + path, { ...opt, headers: { apikey: KEY, ...(tok ? { Authorization: 'Bearer ' + tok } : {}), ...(opt.headers || {}) } });
  const t = await r.text(); if (!r.ok) throw Error(r.status + ' ' + path + ' ' + t.slice(0, 300));
  try { return JSON.parse(t); } catch { return t; }
}
async function token() {
  if (!existsSync(SESS)) throw Error('먼저 login');
  const s = JSON.parse(readFileSync(SESS, 'utf8'));
  if (s.expires_at && s.expires_at * 1000 > Date.now() + 60000) return s.access_token;
  const n = await api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: s.refresh_token }) });
  writeFileSync(SESS, JSON.stringify({ access_token: n.access_token, refresh_token: n.refresh_token, expires_at: n.expires_at, user: n.user.id }));
  return n.access_token;
}
const rest = async (path, opt = {}) => api('/rest/v1/' + path, { ...opt, headers: { 'Content-Type': 'application/json', Prefer: 'return=representation', ...(opt.headers || {}) } }, await token());
const jobs = (q) => rest('color_photo_jobs?select=id,lv,status,created_at&order=created_at' + q);
const removeFiles = async (job, names) => api('/storage/v1/object/' + BUCKET, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prefixes: names.map((n) => job + '/' + n) }) }, await token());

const [cmd, a1, ...rest_] = process.argv.slice(2);
if (cmd === 'login') {
  if (existsSync(SESS)) { console.log('이미 있음. 관리 계정 uuid:', JSON.parse(readFileSync(SESS, 'utf8')).user); process.exit(0); }
  const n = await api('/auth/v1/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  writeFileSync(SESS, JSON.stringify({ access_token: n.access_token, refresh_token: n.refresh_token, expires_at: n.expires_at, user: n.user.id }));
  console.log('관리 계정 uuid:', n.user.id);
} else if (cmd === 'check') {
  const w = await jobs('&status=eq.wait');
  console.log('wait ' + w.length); process.exit(w.length ? 10 : 0);
} else if (cmd === 'pull') {
  const w = await jobs('&status=eq.wait');
  for (const j of w) {
    const d = join(WORK, j.id); mkdirSync(d, { recursive: true });
    const f = join(d, 'photo.jpg');
    if (!existsSync(f)) { const r = await fetch(URL_ + '/storage/v1/object/' + BUCKET + '/' + j.id + '/photo.jpg', { headers: { apikey: KEY, Authorization: 'Bearer ' + await token() } }); if (!r.ok) { console.log('사진 없음', j.id, r.status); continue; } writeFileSync(f, Buffer.from(await r.arrayBuffer())); }
    writeFileSync(join(d, 'job.json'), JSON.stringify(j));
    console.log(j.id, j.lv, f);
  }
  if (!w.length) console.log('대기 없음');
} else if (cmd === 'build') {
  const d = join(WORK, a1), j = JSON.parse(readFileSync(join(d, 'job.json'), 'utf8')), id = 'ph-' + j.lv + '-1';
  if (!existsSync(join(d, 'gemini.png'))) throw Error('gemini.png 없음');
  const t = join(d, 't'); rmSync(t, { recursive: true, force: true }); for (const s of ['src', 'rc', 'ln']) mkdirSync(join(t, s), { recursive: true });
  copyFileSync(join(d, 'gemini.png'), join(t, 'src', id + '.png'));
  const run = (job, i, o) => console.log(execFileSync('node', [join(root, 'tools/audio/run.mjs'), join(here, job), i, o], { cwd: root, encoding: 'utf8' }).split('\n').filter((l) => l && !/^saved/.test(l)).join('\n'));
  run('regions.js', join(t, 'src'), join(t, 'reg'));
  if (false) { // 사진은 150색으로 다시 묶지 않는다(칸이 적어 색만 많아짐, 2026-12-18)
    copyFileSync(join(t, 'src', id + '.png'), join(t, 'rc', id + '.png')); copyFileSync(join(t, 'reg', id + '.png'), join(t, 'rc', 'm-' + id + '.png')); copyFileSync(join(t, 'reg', id + '.json'), join(t, 'rc', id + '.json')); run('recolor.js', join(t, 'rc'), join(t, 'rco')); copyFileSync(join(t, 'rco', id + '.json'), join(t, 'reg', id + '.json')); }
  copyFileSync(join(t, 'src', id + '.png'), join(t, 'ln', id + '.png')); copyFileSync(join(t, 'reg', id + '.png'), join(t, 'ln', 'm-' + id + '.png')); copyFileSync(join(t, 'reg', id + '.json'), join(t, 'ln', id + '.json'));
  run('lines.js', join(t, 'ln'), join(t, 'lno'));
  const o = join(d, 'out'); rmSync(o, { recursive: true, force: true }); mkdirSync(o);
  copyFileSync(join(t, 'reg', id + '.json'), join(o, 'pic.json')); copyFileSync(join(t, 'reg', id + '.png'), join(o, 'map.png'));
  copyFileSync(join(t, 'lno', id + '-line.webp'), join(o, 'line.webp')); copyFileSync(join(t, 'lno', id + '.webp'), join(o, 'done.webp')); copyFileSync(join(t, 'lno', id + '-l.webp'), join(o, 'blank.webp'));
  if (existsSync(join(t, 'reg', 'check-' + id + '.png'))) copyFileSync(join(t, 'reg', 'check-' + id + '.png'), join(d, 'check.png'));
  const J = JSON.parse(readFileSync(join(o, 'pic.json'), 'utf8'));
  console.log('완료', a1, j.lv, '칠할 칸', J.r.filter((e) => !e[4]).length, '색', J.pal.length, '→', o, ' 확인:', join(d, 'check.png'));
} else if (cmd === 'push') {
  const o = join(WORK, a1, 'out');
  for (const [f, type] of Object.entries(FILES)) {
    await api('/storage/v1/object/' + BUCKET + '/' + a1 + '/' + f, { method: 'POST', headers: { 'Content-Type': type, 'x-upsert': 'true' }, body: readFileSync(join(o, f)) }, await token());
  }
  await rest('color_photo_jobs?id=eq.' + a1, { method: 'PATCH', body: JSON.stringify({ status: 'done', done_at: new Date().toISOString() }) });
  await removeFiles(a1, ['photo.jpg']);
  console.log('올림·완료, 서버 원본 사진 지움', a1);
} else if (cmd === 'fail') {
  await rest('color_photo_jobs?id=eq.' + a1, { method: 'PATCH', body: JSON.stringify({ status: 'fail', note: rest_.join(' ') || null, done_at: new Date().toISOString() }) });
  await removeFiles(a1, ['photo.jpg']);
  console.log('실패로 표시, 서버 원본 사진 지움', a1);
} else if (cmd === 'lock' || cmd === 'unlock') {
  let until = null;
  if (cmd === 'lock') { if (a1) until = new Date(a1); else { until = new Date(); until.setDate(until.getDate() + 1); until.setHours(9, 0, 0, 0); } }
  await rest('color_photo_status?id=eq.1', { method: 'PATCH', body: JSON.stringify({ locked_until: until && until.toISOString(), updated_at: new Date().toISOString() }) });
  console.log(cmd === 'lock' ? '한도 표시: ' + until.toLocaleString() + ' 까지' : '한도 표시 풀림');
} else if (cmd === 'drop') {
  await removeFiles(a1, ['photo.jpg', ...Object.keys(FILES)]); await rest('color_photo_jobs?id=eq.' + a1, { method: 'DELETE' }); console.log('요청·파일 지움', a1);
} else if (cmd === 'list') {
  for (const j of await jobs('')) console.log(j.id, j.lv, j.status, j.created_at);
} else if (cmd === 'markdone') {   // 폰에서 다 칠한 기록이 날아갔을 때: 결과에 '완성' 표시를 붙여 다시 올리면 앱이 완성 상태로 받는다
  const r = await fetch(URL_ + '/storage/v1/object/' + BUCKET + '/' + a1 + '/pic.json', { headers: { apikey: KEY, Authorization: 'Bearer ' + await token() } });
  if (!r.ok) throw Error('pic.json 없음 ' + r.status);
  const J = await r.json(); J.done = rest_[0] || new Date().toISOString().slice(0, 10);
  await api('/storage/v1/object/' + BUCKET + '/' + a1 + '/pic.json', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-upsert': 'true' }, body: JSON.stringify(J) }, await token());
  await rest('color_photo_jobs?id=eq.' + a1, { method: 'PATCH', body: JSON.stringify({ done_at: new Date().toISOString() }) });
  console.log('완성 표시', a1, J.done);
} else if (cmd === 'clean') {
  rmSync(join(WORK, a1), { recursive: true, force: true }); console.log('지움', join(WORK, a1));
} else {
  console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 10).join('\n'));
}

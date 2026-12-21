// 색칠 '내 사진' 실제 서버 시험: 폰(익명 사용자 A)이 사진 보내기 → 처리 도구가 받아 그림으로(시험이라 재미나이 대신 이미 있는 그림) 올림 →
// A 가 받아 열기. 다른 사용자 B 는 A 의 요청·파일을 못 봄. 끝나면 A 가 지워서 서버에 남기지 않는다.
// 실행: node tools/test/test-color-photo-e2e.mjs   (supabase/color-photo.sql 실행·관리 계정 login 뒤)
import { serve, launch, sleep, until } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { readFileSync, copyFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const tool = (...a) => execFileSync('node', [join(root, 'tools/coloring/photo-jobs.mjs'), ...a], { cwd: root, encoding: 'utf8' });
const pic = join(root, 'tools/coloring/src/dino-normal-12.png'), b64 = readFileSync(pic).toString('base64');
const { server, base } = await serve(root);
const b = await launch(); let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
const A = await b.page(base + '/색칠/index.html?test=1', { width: 412, height: 860 });
await sleep(1500);
await A.ev(`localStorage.setItem('color.seenManual','true');localStorage.setItem('color.seenRenew','true');localStorage.setItem('color.last',JSON.stringify({lv:'normal',th:'my'}));location.reload();1`);
await sleep(2500);
const uA = await until(() => A.ev(`SolsolCloud.ready.then(function(u){return u&&u.id;})`), 15000, 500);
ok(uA, 'A 익명 로그인');
await A.ev(`window.confirm=function(){return true;};1`);
// 1) 보내기
await A.ev(`(function(){var f=new File([Uint8Array.from(atob('${b64}'),function(c){return c.charCodeAt(0);})],'photo.png',{type:'image/png'}),dt=new DataTransfer();dt.items.add(f);var i=document.getElementById('photoIn');i.files=dt.files;i.dispatchEvent(new Event('change'));return 1;})()`);
const job = await until(() => A.ev(`(__MY.jobs().filter(function(j){return j.status==='wait';})[0]||{}).id`), 20000, 500);
ok(job, 'A 사진 보냄 → 요청 ' + job);
ok(/5분 뒤|내일 완성/.test(await A.ev(`(document.querySelector('.pcard[data-wait]')||{}).textContent||''`)), '기다리는 카드 안내(한도 상태에 따라 5분 뒤 / 내일)');
// 2) 다른 사용자 B 는 못 봄
const B = await b.page(base + '/색칠/index.html?test=1', { width: 412, height: 860 });
await sleep(2500);
const uB = await until(() => B.ev(`SolsolCloud.ready.then(function(u){return u&&u.id;})`), 15000, 500);
const seeB = await B.ev(`(function(){var c=SolsolCloud.client();return Promise.all([c.from('color_photo_jobs').select('id'),c.storage.from('color-photos').download('${job}/photo.jpg')]).then(function(a){return [(a[0].data||[]).length,!!a[1].data];});})()`);
ok(uB && uB !== uA && seeB[0] === 0 && !seeB[1], 'B 는 A 의 요청·사진을 못 봄 ' + JSON.stringify(seeB));
// B 가 A 의 요청을 지우거나 파일을 못 올림
const hackB = await B.ev(`(function(){var c=SolsolCloud.client();return c.storage.from('color-photos').upload('${job}/pic.json',new Blob(['{}']),{upsert:true}).then(function(r){return !!r.error;});})()`);
ok(hackB, 'B 는 A 요청에 파일을 못 올림');
// 3) 처리 도구: 받기 → (재미나이 대신 원본 그림) → 칸 나누기 → 올리기
const pulled = tool('pull'); ok(pulled.includes(job), '처리 도구 pull: ' + pulled.trim().split('\n').find((l) => l.includes(job)));
const wd = join(root, 'tools/coloring/photo-work', job);
ok(existsSync(join(wd, 'photo.jpg')), '사진 받음(긴 변 1600 JPEG)');
// AUTO=1: 배치(auto)가 가짜 재미나이 API 로 받아 build·push·clean 까지(진짜 키가 있거나 다른 대기 사진이 있으면 건너뜀 — 가족 사진을 시험 그림으로 바꾸지 않게)
const KF = join(root, 'tools/coloring/.gemini-key.json');
if (process.env.AUTO && !existsSync(KF) && /wait 1\b/.test((() => { try { return tool('check'); } catch (e) { return e.stdout || ''; } })())) {
  const { spawn } = await import('node:child_process'); const { readFileSync, writeFileSync, rmSync } = await import('node:fs');
  // 가짜 API 는 다른 프로세스로(이 시험은 execFileSync 로 기다리는 동안 응답을 못 함)
  const AK = join(root, 'tools/coloring/photo-work/asked.txt'), PORT = 18766;
  const srvP = spawn('node', [join(root, 'tools/test/fake-gemini.mjs'), pic, AK, String(PORT)]);
  await new Promise((r) => srvP.stdout.once('data', r));
  const srv = { address: () => ({ port: PORT }), close: () => srvP.kill() };
  writeFileSync(KF, JSON.stringify({ key: 'test', base: 'http://127.0.0.1:' + srv.address().port }));
  try { const out = tool('auto'); console.log(out.trim().split('\n').slice(-2).join(' | ')); ok(/auto done 1 fail 0/.test(out), '배치 auto 가 변환·올림'); const asked = readFileSync(AK, 'utf8'); rmSync(AK, { force: true }); ok(/Redraw the attached photo/.test(asked) && /never black/.test(asked), '사진 프롬프트(검정 칠 금지)'); ok(!existsSync(wd), '작업 폴더 지움'); }
  finally { rmSync(KF, { force: true }); srv.close(); }
} else if (process.env.WEB && !existsSync(KF)) {
  // WEB=1: 진짜 배치(photo-check.ps1)가 Claude 를 불러 웹 재미나이로 바꾸게 한다(엣지·Claude 확장 필요, 재미나이 한 장 씀, 몇 분 걸림).
  // 작업 스케줄러가 먼저 잡아도 되게, 끝났는지는 요청 상태로 본다.
  const { rmSync } = await import('node:fs');
  rmSync(join(root, 'tools/coloring/photo-work/.web-last'), { force: true });
  const ps = (await import('node:child_process')).spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(root, 'tools/coloring/photo-check.ps1')], { stdio: 'ignore' });
  const st = await until(async () => { const l = tool('list').split('\n').find((x) => x.startsWith(job)); return l && !/\bwait\b/.test(l) ? l : null; }, 40 * 60000, 15000);
  ok(st && /\bdone\b/.test(st), '배치 → Claude → 웹 재미나이 변환·올림: ' + st);
  ok(!existsSync(wd), '작업 폴더 지움');
  ps.kill();
} else {
copyFileSync(pic, join(wd, 'gemini.png'));
console.log(tool('build', job).trim().split('\n').pop());
console.log(tool('push', job).trim());
}
// 4) A 가 받기
await A.ev(`__MY.sync().then(function(){return 1;})`); await sleep(800);
const my = await A.ev(`__MY.my().filter(function(p){return p.job==='${job}';}).map(function(p){return [p.id,p.n];})[0]`);
ok(my, 'A 가 그림 받음 ' + JSON.stringify(my));
await A.ev(`document.querySelector('.pcard[data-id="${my[0]}"]').click();1`);
const ready = await until(() => A.ev(`__C.P.D&&__C.P.D.id==='${my[0]}'&&document.getElementById('loading').hidden?__C.P.D.paint.length:0`), 15000, 200);
ok(ready === my[1], 'A 그림 열림 ' + ready + '칸, 선 겹 ' + await A.ev(`!!__C.P.D.line`));
await A.shot(join(here, 'color-photo-e2e.png'));
const gone = await A.ev(`SolsolCloud.client().storage.from('color-photos').download('${job}/photo.jpg').then(function(r){return !r.data;})`);
ok(gone, '서버 원본 사진 지워짐');
// 5) 지우기(서버의 요청·결과까지)
await A.ev(`document.getElementById('tab-pick').click();1`); await sleep(400);
await A.ev(`document.querySelector('.del[data-id="${my[0]}"]').click();1`); await sleep(2500);
const left = await A.ev(`SolsolCloud.client().from('color_photo_jobs').select('id').then(function(r){return (r.data||[]).length;})`);
ok(left === 0 && (await A.ev(`__MY.my().length`)) === 0, 'A 가 지우면 서버 요청도 없어짐');
tool('clean', job);
console.log(fail ? fail + '개 실패' : '모두 통과');
await b.close(); server.close(); process.exit(fail ? 1 : 0);

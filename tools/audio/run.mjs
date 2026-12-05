// 소리 작업 페이지를 headless Chrome 으로 돌린다. 사용: ELECTRON_RUN_AS_NODE=1 Code.exe run.mjs <작업.js> <원본 폴더> <결과 폴더>
// 작업.js 안에서 load(이름)=AudioBuffer, save(이름, 내용), log(글), aac(buffer, bitrate) 를 쓸 수 있다
import http from 'node:http';
import { readFileSync, writeFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync } from 'node:fs';
import { join, resolve, basename, dirname } from 'node:path';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const [job, src, out] = process.argv.slice(2).map((p) => resolve(p));
mkdirSync(out, { recursive: true });
let chrome;
const done = (c) => { try { chrome.kill(); } catch {} setTimeout(() => process.exit(c), 300); };
const server = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'), name = basename(decodeURIComponent(u.pathname));
  if (q.method === 'POST') {
    const p = []; q.on('data', (d) => p.push(d)); q.on('end', () => {
      const b = Buffer.concat(p); r.end('ok');
      if (u.pathname === '/log') console.log(b.toString());
      else if (u.pathname === '/done') { if (b.length) console.error(b.toString()); done(b.length ? 1 : 0); }
      else { writeFileSync(join(out, name), b); console.log('saved', name, b.length); }
    });
    return;
  }
  if (u.pathname === '/') { r.setHeader('Content-Type', 'text/html; charset=utf-8'); return r.end('<meta charset=utf-8><script src=/lib.js></script><script>window.FILES=' + JSON.stringify(readdirSync(src)) + '</script><script src=/job.js></script>'); }
  const f = u.pathname === '/lib.js' ? join(here, 'lib.js') : u.pathname === '/loopjs' ? join(here, 'loop.js') : u.pathname === '/spritejs' ? join(here, 'sprite.js') : u.pathname === '/chartjs' ? join(here, 'chart.js') : u.pathname === '/job.js' ? job : u.pathname.startsWith('/out/') ? join(out, name) : join(src, name);
  if (!existsSync(f)) { r.statusCode = 404; return r.end(); }
  r.setHeader('Content-Type', f.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'application/octet-stream'); r.end(readFileSync(f));
});
server.listen(0, '127.0.0.1', () => {
  chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--user-data-dir=' + mkdtempSync(join(tmpdir(), 'aud-')), '--autoplay-policy=no-user-gesture-required', '--no-first-run', 'http://127.0.0.1:' + server.address().port + '/'], { stdio: 'ignore' });
  setTimeout(() => { console.error('timeout'); done(1); }, 240000);
});

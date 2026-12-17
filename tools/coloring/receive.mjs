// 재미나이 그림 받기(브라우저 다운로드 없이). 실행: node tools/coloring/receive.mjs [저장 폴더]  (기본 tools/coloring/src)
// 이 PC 의 Chrome 은 다운로드가 .crdownload 로 멈춰 새 다운로드가 막히는 일이 있어서(2026-12-08) 만든 길.
// 1) 이 서버를 켠다(127.0.0.1:8765). 2) 재미나이 탭에서 아래 SNIPPET 을 실행해 버튼을 만든다(__saveAs('animal-easy-2.png')).
// 3) 버튼을 실제로 누르면 받는 창(이 서버 페이지)이 열리고, 그림을 postMessage 로 넘겨 저장한다.
import http from 'node:http';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const out = resolve(process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), 'src'));
mkdirSync(out, { recursive: true });
const PAGE = `<!doctype html><meta charset=utf-8><title>받는 창</title><body style="font:16px sans-serif;padding:20px">그림 받는 창 — 열어 두세요<div id=l></div><script>
addEventListener('message',async(e)=>{if(!/^https:\\/\\/(gemini\\.google\\.com|chatgpt\\.com)$/.test(e.origin))return;const {name,buf}=e.data||{};if(!name||!buf)return;
const r=await fetch('/save/'+encodeURIComponent(name),{method:'POST',body:buf});const t=await r.text();document.getElementById('l').insertAdjacentHTML('afterbegin','<div>'+name+' '+t+'</div>');e.source.postMessage({saved:name,ok:r.ok,t},e.origin);});
</script>`;
http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x');
  if (q.method === 'POST' && u.pathname.startsWith('/save/')) {
    const name = basename(decodeURIComponent(u.pathname.slice(6)));
    if (!/^[a-z]+-(easy|normal|adv|hard)-\d+\.png$|^icon[\w-]*\.png$/.test(name)) { r.statusCode = 400; return r.end('bad name'); }
    const p = []; q.on('data', (d) => p.push(d)); q.on('end', () => { const b = Buffer.concat(p); writeFileSync(join(out, name), b); console.log('saved', name, b.length); r.end(String(b.length)); });
    return;
  }
  r.setHeader('Content-Type', 'text/html; charset=utf-8'); r.end(PAGE);
}).listen(8765, '127.0.0.1', () => console.log('받는 창 http://127.0.0.1:8765 →', out));
// SNIPPET(재미나이 탭에서 실행):
// window.__saveAs=function(name){document.getElementById('__sv')?.remove();const bt=document.createElement('button');bt.id='__sv';bt.textContent='SAVE '+name;
//  bt.style.cssText='position:fixed;left:300px;top:8px;z-index:99999;width:220px;height:44px;background:#ff0;color:#000;font:bold 14px sans-serif';
//  bt.onclick=async()=>{const im=[...document.querySelectorAll('img')].find(i=>i.naturalWidth>1000&&i.complete);const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;
//   c.getContext('2d').drawImage(im,0,0);const b=await (await new Promise(r=>c.toBlob(r,'image/png'))).arrayBuffer();
//   const w=window.open('http://127.0.0.1:8765/','solsol-rcv');addEventListener('message',(e)=>{if(e.data&&e.data.saved===name)bt.textContent='SAVED '+e.data.t;});
//   let n=0;const tick=()=>{try{w.postMessage({name,buf:b},'*');}catch(e){}if(++n<10&&!/^SAVED/.test(bt.textContent))setTimeout(tick,600);};setTimeout(tick,800);};document.body.append(bt);return 'ok'};

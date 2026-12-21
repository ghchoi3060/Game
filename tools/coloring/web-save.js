// 재미나이 탭에서 javascript_tool 로 실행하는 저장 버튼(photo-web.md 4단계). __NAME__ 을 webnext 의 save 로 바꿔 넣는다.
// 화면의 마지막 큰 그림(naturalWidth>1000)을 받는 창(127.0.0.1:8765, receive.mjs)으로 넘긴다. 버튼은 실제로 눌러야 한다(window.open 이 사람 클릭을 요구).
(() => {
  const name = '__NAME__';
  document.getElementById('__sv')?.remove();
  const ims = [...document.querySelectorAll('img')].filter((i) => i.naturalWidth > 1000 && i.complete);
  if (!ims.length) return 'noimage';
  const im = ims[ims.length - 1];
  const bt = document.createElement('button');
  bt.id = '__sv'; bt.textContent = 'SAVE ' + name;
  bt.style.cssText = 'position:fixed;left:300px;top:8px;z-index:99999;width:220px;height:44px;background:#ff0;color:#000;font:bold 14px sans-serif';
  bt.onclick = async () => {
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    c.getContext('2d').drawImage(im, 0, 0);
    const b = await (await new Promise((r) => c.toBlob(r, 'image/png'))).arrayBuffer();
    const w = window.open('http://127.0.0.1:8765/', 'solsol-rcv');
    addEventListener('message', (e) => { if (e.data && e.data.saved === name) bt.textContent = 'SAVED ' + e.data.t; });
    let n = 0; const tick = () => { try { w.postMessage({ name, buf: b }, '*'); } catch (e) {} if (++n < 10 && !/^SAVED/.test(bt.textContent)) setTimeout(tick, 600); };
    setTimeout(tick, 800);
  };
  document.body.append(bt);
  return 'button ' + im.naturalWidth;
})();

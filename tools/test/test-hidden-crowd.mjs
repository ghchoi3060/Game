// 숨은그림 고급(재미나이 캐릭터) 확인: 캐릭터 그림으로 바뀌고, 똑같은 친구 3명을 누르면 결과 창, 닮은꼴 누르면 +5초. 오류 없음.
// 실행: node tools/test/test-hidden-crowd.mjs [장르]
import { serve, launch, sleep, until } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..'), theme = process.argv[2] || 'pirate';
const { server, base } = await serve(root); const b = await launch(); let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
const p = await b.page(base + '/' + encodeURIComponent('숨은그림') + '/?test=1'); await sleep(800);
await p.ev(`localStorage.setItem('hidden.seenManual','true');localStorage.removeItem('hidden.game');location.reload();1`); await sleep(1500);
await p.ev(`document.getElementById('manualBg').hidden=true;__H.newGame('crowd','${theme}');1`);
const ready = await until(() => p.ev(`(function(){var S=__H.S();return S&&S.mode==='crowd'&&!S.loading?{pics:!!S.pics,n:S.people.length,imgs:document.querySelectorAll('#crowdIn image').length,copies:S.copies.length,target:document.querySelectorAll('#targetSvg image').length}:0})()`), 20000, 200);
ok(ready && ready.pics && ready.imgs >= ready.n && ready.target === 1, '캐릭터 그림 ' + JSON.stringify(ready));
await p.shot(join(here, 'hidden-crowd.png'));
const click = (k) => p.ev(`(function(){var S=__H.S(),pp=S.people[${k}],s=document.querySelector('#crowdIn svg'),r=s.getBoundingClientRect();var x=pp.x,y=pp.y-${58 * 0.5};s.parentNode.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+x/S.w*r.width,clientY:r.top+y/S.h*r.height}));return 1;})()`);
const decoy = await p.ev(`__H.S().people.findIndex(function(q){return q.role==='decoy'})`);
const t0 = await p.ev(`__H.G().time`); await click(decoy); await sleep(200); const t1 = await p.ev(`__H.G().time`);
ok(t1 - t0 >= 5, '닮은꼴 벌점 ' + (t1 - t0) + '초');
const copies = await p.ev(`__H.S().copies`);
for (const k of copies) { await click(k); await sleep(300); }
const won = await until(() => p.ev(`!document.getElementById('result').hidden&&__H.G().found.length`), 5000, 200);
ok(won === 3, '똑같은 친구 3명 → 결과 창 (' + won + ')');
const errs = p.logs.filter((l) => /^(EXC|error)/.test(l) && !/supabase|Failed to load resource|net::/i.test(l));
ok(!errs.length, '콘솔 오류 없음' + (errs.length ? ': ' + errs.join(' | ') : ''));
b.close(); server.close(); console.log(fail ? `${fail}개 실패` : '모두 통과'); process.exit(fail ? 1 : 0);

// 솔솔대국(오목) 확인: 엔진(5목·막기·이기기) → 화면 두 번 눌러 두기 → 봇 응답 → 봇(레벨 1)을 끝까지 이겨 결과 창·전적 → 친구 방 메시지(가짜 연결) → 오류 없음.
// 실행: node tools/test/test-omok.mjs (headless Chrome). 화면 사진 tools/test/omok-*.png
import { serve, launch, sleep, until } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const { server, base } = await serve(root);
const b = await launch(); let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
const p = await b.page(base + '/' + encodeURIComponent('오목') + '/?test=1');
await sleep(800);
await p.ev(`localStorage.clear();location.reload();1`);
await sleep(1500);

// 엔진
const eng = await p.ev(`(function(){var E=__O.E,at=function(r,c){return r*15+c;};
  var g=E.create([at(7,3),at(0,0),at(7,4),at(0,1),at(7,5),at(0,2),at(7,6),at(0,3),at(7,7)]),r=E.result(g);
  var g2=E.create([at(7,3),at(0,0),at(7,4),at(0,14),at(7,5),at(14,0),at(7,6)]),blk=E.bestMove(g2,{depth:0});
  var g3=E.create([at(7,3),at(1,1),at(7,4),at(1,2),at(7,5),at(1,3),at(7,6),at(1,4)]),win=E.bestMove(g3,{depth:2});
  var g4=E.create([at(7,3),at(0,0),at(7,4),at(0,1),at(7,5),at(0,2),at(7,6),at(0,3),at(7,7),at(0,4),at(7,8)]);
  return {five:r&&r.winner===1&&r.line.length===5,block:blk===at(7,2)||blk===at(7,7),win:win===at(7,2)||win===at(7,7),six:!!E.winLine(g4,at(7,8))};})()`);
ok(eng.five, '엔진: 가로 5개 → 흑 승');
ok(eng.block, '엔진: 상대 넷 막기');
ok(eng.win, '엔진: 내 넷 → 다섯 만들기');
ok(eng.six, '엔진: 6개도 이김(자유룰)');

// 화면: 레벨 1, 흑으로 시작 → 한 번 누르면 미리 보기, 한 번 더 누르면 둠 → 봇이 둠
await p.ev(`__O.newBotGame(1,'b');1`); await sleep(300);
const tap = (i) => p.ev(`(function(){var el=document.querySelectorAll('#board .pt')[${i}];el.click();return 1;})()`);
await tap(112);
ok(await p.ev(`__O.g.ply===0&&!!document.querySelector('#board .pt img.st.ghost')`), '한 번 누르면 연한 돌(아직 안 둠)');
await tap(112);
ok(await p.ev(`__O.g.ply>=1&&__O.g.b[112]===1`), '같은 자리 한 번 더 → 흑을 둠');
const botMoved = await until(() => p.ev(`__O.g.ply===2`), 5000, 100);
ok(botMoved, '봇이 백을 둠');
await p.shot(join(here, 'omok-play.png'));

// 봇 레벨 1 을 끝까지(내 수는 엔진 깊이 2 로)
for (let k = 0; k < 120; k++) {
  const st = await p.ev(`(function(){var O=__O;if(O.over)return 'over';if(O.g.turn!==O.cur.human)return 'wait';return O.E.bestMove(O.E.create(O.g.hist.slice()),{depth:2,K:8,time:300});})()`);
  if (st === 'over') break;
  if (st === 'wait') { await sleep(150); continue; }
  await tap(st); await tap(st); await sleep(120);
}
const res = await until(() => p.ev(`__O.over&&!document.getElementById('result').hidden?[__O.over.winner,document.getElementById('resTitle').textContent]:0`), 4000, 200);
ok(res && res[0] === 1 && res[1] === '승리!', '레벨 1 봇을 이김 → 결과 창 ' + JSON.stringify(res));
ok(await p.ev(`(JSON.parse(localStorage.getItem('omok.botStats'))||{}).L1.w===1`), '봇 전적 저장(L1 1승)');
ok(await p.ev(`document.querySelectorAll('#board .pt.win').length>=5`), '다섯 줄 반짝임');
await p.shot(join(here, 'omok-win.png'));

// 친구 방: 방장(흑)으로 열고 가짜 친구가 hello → move → end
await p.ev(`(function(){var me=JSON.parse(localStorage.getItem('solsol.me'));__O.room={id:'ABCDEF',gid:'ABCDEF-1',host:true,b:me,w:null,status:'open',moves:[],result:null,reason:null,oppId:null,oppName:''};__O.openFriendGame();return 1;})()`);
await p.ev(`__O.onMsg({t:'hello',id:'friend1',name:'친구A',gid:null,moves:[],status:'joining'});1`); await sleep(200);
ok(await p.ev(`__O.room.status==='play'&&__O.room.w==='friend1'&&__O.cur.mode==='friend'&&__O.cur.human===1`), '친구가 들어오면 대국 시작(나는 흑)');
await tap(112); await tap(112);
ok(await p.ev(`__O.room.moves.length===1&&__O.room.moves[0]===112`), '내 수가 방에 기록');
await p.ev(`__O.onMsg({t:'move',gid:'ABCDEF-1',moves:[112,113]});1`); await sleep(200);
ok(await p.ev(`__O.g.b[113]===2&&__O.g.turn===1`), '친구 수(백) 받아서 판에 놓임');
await p.ev(`__O.onMsg({t:'end',gid:'ABCDEF-1',result:'b',reason:'resign'});1`); await sleep(300);
ok(await p.ev(`__O.over&&__O.over.winner===1&&(JSON.parse(localStorage.getItem('omok.friends'))||{}).friend1.w===1`), '친구 기권 → 내 승 · 친구 전적');
await p.ev(`document.getElementById('tab-friends').click();1`); await sleep(200);
await p.shot(join(here, 'omok-friends.png'));

// 배경음악: 첫 터치 때 시작. 화면을 떠나면(pagehide) 소리가 멈추고, 돌아오면(pageshow) 다시
await p.ev(`document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));1`);
const mus = await until(() => p.ev(`(function(){var s=SolsolSound._state();return s.music==='bgm-toon'&&s.ctx==='running'?s.music:0;})()`), 8000, 200);
ok(mus === 'bgm-toon', '배경음악 bgm-toon 재생');
await p.ev(`window.dispatchEvent(new Event('pagehide'));1`); await sleep(300);
ok(await p.ev(`SolsolSound._state().ctx==='suspended'`), '화면을 떠나면 소리 멈춤(다른 게임 뒤에서 안 나옴)');
await p.ev(`window.dispatchEvent(new Event('pageshow'));1`); await sleep(300);
ok(await p.ev(`SolsolSound._state().ctx==='running'`), '돌아오면 소리 다시');
await p.ev(`document.getElementById('musicBtn').click();1`); await sleep(200);
ok(await p.ev(`localStorage.getItem('omok.music')==='false'&&!SolsolSound._state().music`), '🎵 누르면 배경음악 끔·저장');

const errs = p.logs.filter((l) => /^(EXC|error)/.test(l) && !/supabase|Failed to load resource|net::|realtime|websocket/i.test(l));
ok(!errs.length, '콘솔 오류 없음' + (errs.length ? ': ' + errs.join(' | ') : ''));
b.close(); server.close();
console.log(fail ? `${fail}개 실패` : '모두 통과'); process.exit(fail ? 1 : 0);

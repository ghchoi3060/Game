// 솔솔학습(영문법) 앱. lessons.js 의 window.GRAM 을 읽는다. 모양(CSS)은 영어 앱(../common/lang.js)과 같다.
// 화면: 코스 길(단원 → 레슨·퀴즈) → 레슨(설명 카드 → 문제, 하트 3개, 틀린 문제는 끝에 다시) / 퀴즈(하트 없음, 점수·별, 70% 넘으면 통과) → 결과.
// 저장(gram.*): done(레슨별 끝낸 횟수), best(퀴즈 최고 점수 %), xp(날짜별), seenManual.
(function(){
'use strict';
var G=window.GRAM,K=G.key+'.',VERSION='12.24-1',HEARTS=3,GOAL=30,PASS=.7;
var C={bg:'#EEF7EC',accent:'#3FA34D',accentDeep:'#2C7A37'};
var $=function(id){return document.getElementById(id);};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
var ld=function(k,d){try{var v=localStorage.getItem(K+k);return v==null?d:JSON.parse(v);}catch(e){return d;}};
var sv=function(k,v){try{localStorage.setItem(K+k,JSON.stringify(v));}catch(e){}};
var SND=window.SolsolSound||{sfx:function(){},unlock:function(){}};
var shuffle=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t;}return a;};
var today=function(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);};
function norm(s){return String(s).toLowerCase().replace(/[\s.,!?’']/g,'');}

// ---------- 레슨 목록 ----------
var LESSONS=[],BYID={};
G.units.forEach(function(u,ui){u.lessons.forEach(function(l,li){l.ui=ui;l.li=li;LESSONS.push(l);BYID[l.id]=l;});});
var done=ld('done',{}),best=ld('best',{});
function isDone(l){return (done[l.id]||0)>0;}
// 단원마다 첫 레슨과 open 표시 레슨(조동사 단원의 조동사 2 첫 레슨 n1)은 늘 열림, 그 밖에는 앞 레슨을 끝내야 다음
function isOpen(l){if(l.li===0||l.open)return true;return isDone(G.units[l.ui].lessons[l.li-1]);}

// ---------- XP·연속 학습일 ----------
function xpMap(){return ld('xp',{});}
function todayXP(){return xpMap()[today()]||0;}
function totalXP(){var m=xpMap(),s=0;for(var k in m)s+=m[k];return s;}
function streak(){var m=xpMap(),d=new Date(),n=0;
  var key=function(x){return x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2)+'-'+('0'+x.getDate()).slice(-2);};
  if(!m[key(d)])d.setDate(d.getDate()-1);
  while(m[key(d)]){n++;d.setDate(d.getDate()-1);}return n;}
function addXP(n){var m=xpMap(),t=today();m[t]=(m[t]||0)+n;sv('xp',m);}

// ---------- 화면 뼈대 ----------
var css=':root{--bg:'+C.bg+';--surface:#fff;--ink:#22302F;--muted:#6A7775;--line:#D8E2E6;--accent:'+C.accent+';--accent-deep:'+C.accentDeep+';--on-accent:#fff;--ok:#3FAE3A;--ok-bg:#DFF5D9;--bad:#E0533D;--bad-bg:#FDE3DE;--sun:#F6C945;--sky:#2E9BD6;--shade:rgba(30,40,40,.14);--f-display:"Fredoka","Jua","Nunito",ui-rounded,system-ui,sans-serif;--f-body:"Nunito",ui-rounded,system-ui,-apple-system,sans-serif}'+
'@media (prefers-color-scheme:dark){:root{--bg:#121718;--surface:#1C2325;--ink:#E4ECEC;--muted:#9AA8A8;--line:#2E3A3D;--ok-bg:#1F3A1D;--bad-bg:#43211C;--shade:rgba(0,0,0,.45);color-scheme:dark}}'+
'[hidden]{display:none!important}html{height:100%;box-sizing:border-box;touch-action:manipulation;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);overscroll-behavior:none}'+
'body{margin:0;height:100%;background:var(--bg);color:var(--ink);font-family:var(--f-body);font-size:16px;line-height:1.45;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}*,*::before,*::after{box-sizing:inherit}'+
'button{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}'+
'#app{height:100%;max-width:560px;margin:0 auto;display:flex;flex-direction:column;padding:10px max(12px,env(safe-area-inset-left,0px)) 8px}'+
'.top{display:flex;align-items:center;gap:8px}.brand{font-family:var(--f-display);font-weight:700;font-size:20px;display:flex;align-items:center;gap:6px;white-space:nowrap;flex:1;min-width:0}.brand img{width:30px;height:30px;border-radius:9px}'+
'.stat{display:flex;align-items:center;gap:3px;font-weight:800;font-size:15px;padding:4px 8px;border-radius:12px;background:var(--surface);border:2px solid var(--line)}'+
'.ibtn{height:38px;min-width:38px;border-radius:12px;border:2px solid var(--line);background:var(--surface);color:var(--muted);font-size:16px;font-weight:800;display:grid;place-items:center;padding:0 8px;box-shadow:0 3px 0 var(--line)}.ibtn:active{transform:translateY(2px);box-shadow:0 1px 0 var(--line)}'+
'main{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;padding-top:10px}'+
'.goal{display:flex;align-items:center;gap:12px;background:var(--surface);border:2px solid var(--line);border-radius:18px;padding:12px 14px;margin-bottom:14px}.goal img{width:58px;height:58px;object-fit:contain}.goal b{font-family:var(--f-display);font-size:17px}.bar{height:12px;border-radius:8px;background:var(--line);overflow:hidden;margin-top:6px}.bar i{display:block;height:100%;background:var(--sun);border-radius:8px;transition:width .4s}'+
'.unit{margin:6px 0 18px}.uhead{background:var(--accent);color:var(--on-accent);border-radius:18px;padding:12px 16px;box-shadow:0 4px 0 var(--accent-deep);display:flex;align-items:center;gap:10px}.uhead .n{font-size:13px;font-weight:800;opacity:.85}.uhead b{font-family:var(--f-display);font-size:20px;display:block}.uhead .ic{font-size:30px;margin-left:auto}'+
'.uhead.lock{background:var(--line);color:var(--muted);box-shadow:0 4px 0 #c5d0d4}'+
// 단원 접기·펼치기(2026-12-24 사용자): 처음엔 단원 줄만, 누르면 레슨 길. 오른쪽에 진행 %
'.uhead{width:100%;border:0;font:inherit;text-align:left;cursor:pointer}.uhead:active{transform:translateY(3px);box-shadow:0 1px 0 var(--accent-deep)}.uhead .ut{flex:1;min-width:0}'+
'.uhead .ub{height:7px;border-radius:4px;background:rgba(255,255,255,.35);overflow:hidden;margin-top:6px}.uhead .ub i{display:block;height:100%;background:var(--sun);border-radius:4px}'+
'.uhead .pct{font-family:var(--f-display);font-size:22px;font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums}.uhead .pct small{font-size:13px;opacity:.85}'+
'.uhead .ic{margin-left:0}.uhead .chev{font-size:16px;font-weight:800;transition:transform .2s;opacity:.85}.unit.open .uhead .chev{transform:rotate(180deg)}'+
'.unit{margin:6px 0 12px}.unit.full .uhead{background:var(--sun);color:#5A4317;box-shadow:0 4px 0 #CFA21E}.unit.full .uhead .ub{background:rgba(0,0,0,.12)}.unit.full .uhead .ub i{background:#fff}'+
'.path{display:flex;flex-direction:column;align-items:center;gap:50px;padding:18px 0 34px}.path[hidden]{display:none}'+
'.node{width:74px;height:70px;border-radius:50%;border:none;background:var(--accent);box-shadow:0 7px 0 var(--accent-deep);color:#fff;font-size:28px;display:grid;place-items:center;position:relative}.node:active{transform:translateY(5px);box-shadow:0 2px 0 var(--accent-deep)}'+
'.node.lock{background:#DDE4E7;box-shadow:0 7px 0 #BCC7CB;color:#9AA8AD}.node.done{background:var(--sun);box-shadow:0 7px 0 #CFA21E}'+
'.node.cur::before{content:"";position:absolute;inset:-9px;border-radius:50%;border:4px solid var(--accent);opacity:.45;animation:ring 1.4s ease-out infinite}@keyframes ring{0%{transform:scale(.9);opacity:.6}100%{transform:scale(1.15);opacity:0}}'+
'.node .lb{position:absolute;top:100%;left:50%;transform:translateX(-50%);margin-top:10px;font-size:12px;line-height:1.3;font-weight:800;color:var(--muted);width:max-content;max-width:min(200px,62vw);text-align:center;white-space:normal;word-break:keep-all;overflow-wrap:anywhere}.node.cur .go{position:absolute;bottom:100%;margin-bottom:8px;background:var(--surface);color:var(--accent);border:2px solid var(--line);border-radius:10px;padding:2px 8px;font-size:13px;font-weight:800;white-space:nowrap;animation:bob 1.2s ease-in-out infinite}@keyframes bob{50%{transform:translateY(-4px)}}'+
'.verline{text-align:center;font-size:11px;font-weight:700;color:var(--muted);padding:6px 0}'+
// 레슨
'#lesson{position:fixed;inset:0;background:var(--bg);z-index:20;display:flex;flex-direction:column;max-width:560px;margin:0 auto;padding:max(10px,env(safe-area-inset-top,0px)) 14px 0}'+
'.lt{display:flex;align-items:center;gap:10px}.lt .bar{flex:1;height:16px;margin:0}.lt .bar i{background:var(--ok)}.cnt{font-weight:800;color:var(--muted);font-size:14px;white-space:nowrap}.hearts{font-weight:800;color:var(--bad);font-size:17px;white-space:nowrap}'+
'.q{flex:1;overflow-y:auto;padding:18px 2px 10px;display:flex;flex-direction:column;gap:14px}.q h3{margin:0;font-family:var(--f-display);font-size:21px}'+
'.prompt{display:flex;align-items:center;gap:12px;background:var(--surface);border:2px solid var(--line);border-radius:18px;padding:14px}.prompt img{width:64px;height:64px;object-fit:contain;flex:none}.prompt .tx{font-size:24px;font-weight:800;line-height:1.3}.prompt .rd{font-size:14px;color:var(--muted);font-weight:700}'+
'.spk{flex:none;width:52px;height:52px;border-radius:16px;border:none;background:var(--sky);color:#fff;font-size:24px;box-shadow:0 4px 0 #1D74A6;display:grid;place-items:center}.spk.slow{width:44px;height:44px;font-size:18px;background:#7DBBE0;box-shadow:0 4px 0 #4F95BF}.spk:active{transform:translateY(3px);box-shadow:none}'+
'.big-listen{display:flex;gap:14px;justify-content:center;padding:10px}.big-listen .spk{width:96px;height:96px;font-size:44px;border-radius:26px}.big-listen .spk.slow{width:70px;height:70px;font-size:28px;align-self:flex-end}'+
'.opts{display:grid;grid-template-columns:1fr 1fr;gap:10px}.opts.one{grid-template-columns:1fr}'+
'.opt{border:2px solid var(--line);background:var(--surface);border-radius:16px;padding:14px 10px;box-shadow:0 4px 0 var(--line);font-weight:800;font-size:18px;min-height:64px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}.opt .em{font-size:30px}.opt .rd{font-size:12px;color:var(--muted)}'+
'.opt.sel{border-color:var(--accent-deep);border-width:3px;background:var(--accent);color:#fff;box-shadow:0 4px 0 var(--accent-deep)}.opt.sel .rd{color:rgba(255,255,255,.85)}.opt.ok{border-color:var(--ok);background:var(--ok-bg);box-shadow:0 4px 0 var(--ok)}.opt.bad{border-color:var(--bad);background:var(--bad-bg);box-shadow:0 4px 0 var(--bad);animation:shake .3s}.opt.gone{opacity:.25;pointer-events:none}'+
'@keyframes shake{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}'+
'.answer{min-height:112px;border-bottom:2px solid var(--line);display:flex;flex-wrap:wrap;align-content:flex-start;gap:8px;padding:8px 0}.bank{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding-top:6px}'+
'.tile{border:2px solid var(--line);background:var(--surface);border-radius:12px;padding:8px 12px;font-weight:800;font-size:18px;box-shadow:0 3px 0 var(--line);min-height:46px}.tile.used{visibility:hidden}.tile:active{transform:translateY(2px);box-shadow:none}'+
'.match{display:grid;grid-template-columns:1fr 1fr;gap:10px}'+
'.foot{padding:12px 2px max(14px,env(safe-area-inset-bottom,0px));border-top:2px solid var(--line);margin:0 -14px;padding-left:14px;padding-right:14px;display:flex;flex-direction:column;gap:10px;background:var(--bg)}'+
'.foot.ok{background:var(--ok-bg);border-color:transparent}.foot.bad{background:var(--bad-bg);border-color:transparent}.fb{display:flex;align-items:center;gap:10px}.fb img{width:54px;height:54px;object-fit:contain}.fb b{font-family:var(--f-display);font-size:20px;display:block}.foot.ok .fb b{color:var(--ok)}.foot.bad .fb b{color:var(--bad)}.fb .ans{font-weight:700}'+
'.cta{border:none;border-radius:16px;padding:14px;font-weight:800;font-size:17px;background:var(--accent);color:#fff;box-shadow:0 5px 0 var(--accent-deep);width:100%}.cta:disabled{background:var(--line);color:var(--muted);box-shadow:0 5px 0 #c5d0d4}.cta.ok{background:var(--ok);box-shadow:0 5px 0 #2C8228}.cta.bad{background:var(--bad);box-shadow:0 5px 0 #B23A28}.cta:active{transform:translateY(4px);box-shadow:none}'+
'.cta.ghost{background:var(--surface);color:var(--muted);border:2px solid var(--line);box-shadow:0 4px 0 var(--line)}'+
'.res{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center}.res img{width:170px;height:170px;object-fit:contain;animation:pop .5s cubic-bezier(.3,1.5,.5,1)}.res h2{margin:0;font-family:var(--f-display);font-size:28px}.res .boxes{display:flex;gap:10px}.res .bx{border:2px solid var(--line);background:var(--surface);border-radius:16px;padding:10px 16px;min-width:96px}.res .bx b{display:block;font-size:22px}.res .bx span{font-size:12px;font-weight:800;color:var(--muted)}'+
'@keyframes pop{0%{transform:scale(.6)}70%{transform:scale(1.08)}100%{transform:scale(1)}}'+
'.modal-bg{position:fixed;inset:0;background:rgba(17,23,23,.5);z-index:40;display:grid;place-items:center;padding:16px}.modal{background:var(--surface);border-radius:22px;padding:18px;width:min(100%,420px);max-height:90%;overflow:auto;display:flex;flex-direction:column;gap:10px;animation:pop .3s}.modal h2{margin:0;font-family:var(--f-display)}.modal p{margin:0;line-height:1.6}'+
'.row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}';
css+='.ulv{font-size:11px;font-weight:800;background:rgba(255,255,255,.25);border-radius:8px;padding:1px 7px;margin-left:6px}'+
'.node.quiz{background:var(--sky);box-shadow:0 7px 0 #1D74A6}.node.quiz.done{background:var(--sun);box-shadow:0 7px 0 #CFA21E}'+
'.card{background:var(--surface);border:2px solid var(--line);border-radius:20px;padding:16px;display:flex;flex-direction:column;gap:10px;animation:pop .3s}'+
'.card h4{margin:0;font-family:var(--f-display);font-size:20px;color:var(--accent-deep)}.card p{margin:0;line-height:1.6;font-weight:700}'+
'.ex{background:var(--bg);border-radius:14px;padding:10px 12px}.ex b{display:block;font-size:18px}.ex span{font-size:14px;color:var(--muted);font-weight:700}'+
'.dots{display:flex;gap:6px;justify-content:center}.dots i{width:8px;height:8px;border-radius:50%;background:var(--line)}.dots i.on{background:var(--accent)}'+
'.sent{font-size:21px;font-weight:800;line-height:1.5}.sent u{text-decoration:none;display:inline-block;min-width:64px;border-bottom:3px solid var(--accent);text-align:center;color:var(--accent-deep)}'+
'.words{display:flex;flex-wrap:wrap;gap:8px}.words .tile.sel{border-color:var(--accent-deep);background:var(--accent);color:#fff;box-shadow:0 3px 0 var(--accent-deep)}.words .tile.ok{border-color:var(--ok);background:var(--ok-bg)}.words .tile.bad{border-color:var(--bad);background:var(--bad-bg)}'+
'.tipline{font-size:12px;font-weight:800;color:var(--muted);text-align:center;margin-top:-6px}.answer .tile{position:relative;touch-action:none}.answer .tile.before::before{content:"";position:absolute;left:-7px;top:4px;bottom:4px;width:4px;border-radius:2px;background:var(--accent)}.answer.atend::after{content:"";width:4px;height:38px;border-radius:2px;background:var(--accent);align-self:center}.answer .tile.drag{z-index:5;box-shadow:0 8px 16px rgba(0,0,0,.25);transition:none}'+
'.fb .why{font-weight:700;font-size:14px;line-height:1.5;margin-top:2px}'+
'.score{font-family:var(--f-display);font-size:44px;font-weight:700}.stars{font-size:34px;letter-spacing:4px}'+
'.review{width:100%;display:flex;flex-direction:column;gap:8px;text-align:left;max-height:34vh;overflow:auto}.review div{background:var(--surface);border:2px solid var(--line);border-radius:14px;padding:8px 10px;font-size:14px;font-weight:700}.review em{font-style:normal;color:var(--ok)}';
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
document.body.innerHTML='<div id="app"><div class="top"><div class="brand"><img src="logo-96.png" alt="">영문법</div>'+
  '<span class="stat" title="연속 학습일">🔥<span id="stStreak">0</span></span><span class="stat" title="모은 XP">⚡<span id="stXP">0</span></span>'+
  '<button class="ibtn" id="btnHelp" aria-label="사용 방법">?</button></div><main id="home"></main></div>'+
  '<div id="lesson" hidden></div><div class="modal-bg" id="modal" hidden><div class="modal" id="modalBox"></div></div>';
var ART={happy:'art/happy.webp?v=2',oops:'art/oops.webp?v=2'};

// ---------- 코스 길 ----------
// 펼친 단원(이 기기에만 'gramopen' — gram. 로 시작하지 않아 서버에 안 올라감). 처음엔 모두 접힘
var OPENU=(function(){try{return JSON.parse(localStorage.getItem('gramopen')||'{}')||{};}catch(e){return {};}})();
function renderHome(){
  $('stStreak').textContent=streak();$('stXP').textContent=totalXP();
  var tx=todayXP(),h='',cur=null;
  for(var i=0;i<LESSONS.length&&!cur;i++)if(isOpen(LESSONS[i])&&!isDone(LESSONS[i]))cur=LESSONS[i];
  h+='<div class="goal"><img src="'+ART.happy+'" alt=""><div style="flex:1"><b>오늘의 목표 '+Math.min(tx,GOAL)+' / '+GOAL+' XP</b><div class="bar"><i style="width:'+Math.min(100,tx/GOAL*100)+'%"></i></div></div></div>';
  G.units.forEach(function(u,ui){
    var nd=u.lessons.filter(isDone).length,pc=Math.round(nd/u.lessons.length*100),op=!!OPENU[ui];
    h+='<section class="unit'+(op?' open':'')+(pc===100?' full':'')+'" data-u="'+ui+'"><button type="button" class="uhead" aria-expanded="'+op+'" aria-label="'+esc(u.t+' '+pc+'% '+(op?'접기':'펼치기'))+'"><span class="ic">'+esc(u.ic)+'</span><div class="ut"><span class="n">단원 '+(ui+1)+'<span class="ulv">'+esc(u.lv)+'</span> · '+nd+'/'+u.lessons.length+'</span><b>'+esc(u.t)+'</b><div class="ub"><i style="width:'+pc+'%"></i></div></div><span class="pct">'+pc+'<small>%</small></span><span class="chev">▾</span></button><div class="path"'+(op?'':' hidden')+'>';
    u.lessons.forEach(function(l,k){
      var st=isDone(l)?'done':!isOpen(l)?'lock':l===cur?'cur':'';
      var off=[0,-60,0,60][k%4],icon=st==='done'?'★':st==='lock'?'🔒':l.quiz?'❓':'📖';
      var sub=l.quiz&&best[l.id]!=null?' '+best[l.id]+'%':'';
      h+='<button class="node '+st+(l.quiz?' quiz':'')+'" data-id="'+l.id+'" style="transform:translateX('+off+'px)" aria-label="'+esc(u.t+' '+l.t)+'">'+icon+(st==='cur'?'<span class="go">시작!</span>':'')+'<span class="lb">'+esc(l.t+sub)+'</span></button>';
    });
    h+='</div></section>';
  });
  h+='<div id="cloudBox" style="display:contents"></div><div class="verline" id="verLine">'+esc(G.title)+' · 버전 '+VERSION+'</div>';
  $('home').innerHTML=h;
  [].forEach.call($('home').querySelectorAll('.uhead'),function(b){b.onclick=function(){
    var ui=+b.parentNode.dataset.u;if(OPENU[ui])delete OPENU[ui];else OPENU[ui]=1;
    try{localStorage.setItem('gramopen',JSON.stringify(OPENU));}catch(e){}
    SND.sfx('pop',{vol:.25});renderHome();
    if(OPENU[ui]){var sec=$('home').querySelector('.unit[data-u="'+ui+'"]');if(sec){setTimeout(function(){sec.scrollIntoView({block:'start',behavior:'smooth'});},30);}}};});
  [].forEach.call($('home').querySelectorAll('.node'),function(b){b.onclick=function(){
    var l=BYID[b.dataset.id];if(!isOpen(l)){SND.sfx('buzz');toast('앞 레슨을 먼저 끝내요');return;}SND.unlock();startLesson(l);};});
  if(window.SolsolCloud)SolsolCloud.mount($('cloudBox'),{board:false});
  var c=$('home').querySelector('.path:not([hidden]) .node.cur');if(c&&!renderHome.scrolled){renderHome.scrolled=1;setTimeout(function(){c.scrollIntoView({block:'center'});},50);}
}
function toast(t){modal('<p style="text-align:center;font-weight:800">'+esc(t)+'</p><button class="cta" data-close>알겠어요</button>');}
function modal(html){$('modalBox').innerHTML=html;$('modal').hidden=false;[].forEach.call($('modalBox').querySelectorAll('[data-close]'),function(b){b.onclick=closeModal;});}
function closeModal(){$('modal').hidden=true;}
$('modal').onclick=function(e){if(e.target===$('modal'))closeModal();};
function manual(){modal('<h2>사용 방법</h2><p>📖 레슨은 <b>설명 카드</b>를 먼저 읽고 문제를 풀어요. 하트는 3개, 틀린 문제는 끝에 다시 나와요.</p><p>❓ 단원 끝 <b>퀴즈</b>는 하트 없이 10문제. 70% 넘게 맞히면 통과, 틀린 문제는 설명과 함께 다시 보여 줘요.</p><p>🎓 단원마다 학년이 적혀 있어요. 중학생은 조동사 단원의 "조동사 2" 첫 레슨부터 바로 시작해도 돼요.</p><p>⚡ 끝내면 XP, 날마다 하면 🔥 연속 학습일이 늘어요.</p><button class="cta" data-close>시작하기</button>');sv('seenManual',true);}
$('btnHelp').onclick=manual;

// ---------- 문제 만들기 ----------
// 문제 객체 q 에 종류(t)와 섞은 보기(opts), 정답(ans)을 붙인다
function prep(q){
  var o={src:q,e:q.e};
  if(q.c!=null){o.t='c';o.ans=q.o[0];o.opts=shuffle(q.o);}
  else if(q.k!=null){o.t='k';o.ans=q.o[0];o.opts=shuffle(q.o);}
  else if(q.f!=null){o.t='f';o.words=q.f.split(' ');}
  else if(q.s!=null){o.t='s';o.tgt=q.s.split(' ');o.bank=shuffle(o.tgt.concat(q.x||[]));}
  return o;
}
function quizPool(l){var a=[];(l.from||[]).forEach(function(id){a=a.concat(BYID[id].qs||[]);});return a;}
function makeQs(l){
  if(l.quiz){var own=shuffle(l.qs||[]),n=l.n||10,rest=shuffle(quizPool(l)).slice(0,Math.max(0,n-own.length));return shuffle(own.concat(rest)).slice(0,n).map(prep);}
  return shuffle(l.qs).map(prep);
}

// ---------- 레슨 ----------
var L=null;
function startLesson(l){
  L={l:l,qs:makeQs(l),k:0,hearts:HEARTS,wrong:0,right:0,total:0,t0:Date.now(),card:l.quiz?-1:0,miss:[]};L.total=L.qs.length;
  $('lesson').hidden=false;if(L.card>=0)showCard();else showQ();
}
function quit(){modal('<h2>그만할까요?</h2><p>지금 그만두면 이 레슨의 진행은 사라져요.</p><div class="row2"><button class="cta ghost" id="qY">그만하기</button><button class="cta" data-close>계속하기</button></div>');
  $('qY').onclick=function(){closeModal();endLesson();};}
function endLesson(){L=null;$('lesson').hidden=true;renderHome();}
function topBar(){
  var w=L.l.quiz?(L.k/L.total):(L.right/L.total);
  return '<div class="lt"><button class="ibtn" id="lqX" aria-label="그만하기">✕</button><div class="bar"><i style="width:'+(L.card>=0?0:w*100)+'%"></i></div>'+
    (L.card>=0?'':'<span class="cnt" id="lqN">'+(L.l.quiz?(L.k+1)+'/'+L.total:L.right+'/'+L.total)+'</span>')+(L.l.quiz?'':'<span class="hearts">❤️ '+L.hearts+'</span>')+'</div>';
}
// 설명 카드: [제목, 설명, 예문…] 예문은 "영어|우리말"
function showCard(){
  var cards=L.l.card,c=cards[L.card],h=topBar()+'<div class="q">';
  h+='<h3>'+esc(L.l.t)+'</h3><div class="card"><h4>'+esc(c[0])+'</h4><p>'+esc(c[1])+'</p>';
  c.slice(2).forEach(function(x){var p=x.split('|');h+='<div class="ex"><b>'+esc(p[0])+'</b>'+(p[1]?'<span>'+esc(p[1])+'</span>':'')+'</div>';});
  h+='</div><div class="dots">'+cards.map(function(_,i){return '<i'+(i===L.card?' class="on"':'')+'></i>';}).join('')+'</div></div>';
  h+='<div class="foot"><button class="cta" id="cta">'+(L.card<cards.length-1?'다음':'문제 풀기')+'</button></div>';
  $('lesson').innerHTML=h;$('lqX').onclick=quit;
  $('cta').onclick=function(){SND.sfx('pop');if(L.card<cards.length-1){L.card++;showCard();}else{L.card=-1;showQ();}};
}
function showQ(){
  var q=L.qs[L.k],h=topBar()+'<div class="q" id="qBody">',st={sel:null,ans:[]};
  if(q.t==='c'){
    h+='<h3>빈칸에 알맞은 말은?</h3><div class="prompt"><div class="sent">'+esc(q.src.c).replace('___','<u>?</u>')+'</div></div><div class="opts one">';
    q.opts.forEach(function(o,i){h+='<button class="opt" data-i="'+i+'">'+esc(o)+'</button>';});h+='</div>';
  }else if(q.t==='k'){
    h+='<h3>무슨 뜻일까요?</h3><div class="prompt"><div class="sent">'+esc(q.src.k)+'</div></div><div class="opts one">';
    q.opts.forEach(function(o,i){h+='<button class="opt" data-i="'+i+'">'+esc(o)+'</button>';});h+='</div>';
  }else if(q.t==='f'){
    h+='<h3>틀린 낱말을 눌러 보세요</h3><div class="prompt"><div class="words">';
    q.words.forEach(function(w,i){h+='<button class="tile" data-i="'+i+'">'+esc(w)+'</button>';});h+='</div></div>';
  }else{
    h+='<h3>영어 문장으로 만들어 보세요</h3><div class="prompt"><div class="sent" style="font-size:19px">'+esc(q.src.ko)+'</div></div><div class="answer" id="ans"></div><div class="tipline" id="ansTip" hidden>↔ 고른 낱말을 끌어서 순서를 바꿔요 · 누르면 빼요</div><div class="bank" id="bank">';
    q.bank.forEach(function(t,i){h+='<button class="tile" data-i="'+i+'">'+esc(t)+'</button>';});h+='</div>';
  }
  h+='</div><div class="foot" id="foot"><div class="fb" id="fb" hidden></div><button class="cta" id="cta" disabled>확인</button></div>';
  $('lesson').innerHTML=h;$('lqX').onclick=quit;
  var cta=$('cta'),body=$('qBody');
  if(q.t==='c'||q.t==='k'){
    [].forEach.call(body.querySelectorAll('.opt'),function(b){b.onclick=function(){if(L.locked)return;
      [].forEach.call(body.querySelectorAll('.opt'),function(x){x.classList.remove('sel');});b.classList.add('sel');st.sel=+b.dataset.i;cta.disabled=false;SND.sfx('pop');};});
    cta.onclick=function(){var ok=q.opts[st.sel]===q.ans,sel=body.querySelector('.opt.sel');sel.classList.add(ok?'ok':'bad');
      if(!ok)[].forEach.call(body.querySelectorAll('.opt'),function(x){if(q.opts[+x.dataset.i]===q.ans)x.classList.add('ok');});
      judge(ok,q.t==='c'?q.src.c.replace('___',q.ans):q.ans);};
  }else if(q.t==='f'){
    [].forEach.call(body.querySelectorAll('.tile'),function(b){b.onclick=function(){if(L.locked)return;
      [].forEach.call(body.querySelectorAll('.tile'),function(x){x.classList.remove('sel');});b.classList.add('sel');st.sel=+b.dataset.i;cta.disabled=false;SND.sfx('pop');};});
    cta.onclick=function(){var ok=st.sel===q.src.w,tiles=body.querySelectorAll('.tile');tiles[st.sel].classList.remove('sel');tiles[st.sel].classList.add(ok?'ok':'bad');
      if(!ok)tiles[q.src.w].classList.add('ok');judge(ok,q.words[q.src.w]+' → '+q.src.r);};
  }else{
    var bank=$('bank'),ansEl=$('ans');
    var redraw=function(){ansEl.innerHTML=st.ans.map(function(i,k){return '<button class="tile" data-k="'+k+'">'+esc(q.bank[i])+'</button>';}).join('');
      [].forEach.call(bank.querySelectorAll('.tile'),function(t){t.classList.toggle('used',st.ans.indexOf(+t.dataset.i)>=0);});
      [].forEach.call(ansEl.querySelectorAll('.tile'),function(t){dragTile(t,ansEl,st,redraw);});
      $('ansTip').hidden=st.ans.length<2;
      cta.disabled=!st.ans.length;};
    [].forEach.call(bank.querySelectorAll('.tile'),function(t){t.onclick=function(){if(L.locked||st.ans.indexOf(+t.dataset.i)>=0)return;st.ans.push(+t.dataset.i);SND.sfx('pop');redraw();};});
    cta.onclick=function(){var mine=st.ans.map(function(i){return q.bank[i];});judge(norm(mine.join(' '))===norm(q.src.s),q.src.s);};
  }
}
// 고른 낱말 끌어서 순서 바꾸기(2026-12-12 사용자: 확인 누르기 전에 위치를 옮기고 싶다). 8px 넘게 움직이면 끌기, 아니면 누르기(빼기).
// 끄는 동안 들어갈 자리 왼쪽에 초록 세로줄(맨 끝이면 줄 끝에)
function dragTile(t,box,st,redraw){
  t.addEventListener('pointerdown',function(e){
    if(L.locked)return;e.preventDefault();
    var k=+t.dataset.k,sx=e.clientX,sy=e.clientY,moved=false,target=k,others=[].filter.call(box.querySelectorAll('.tile'),function(x){return x!==t;});
    try{t.setPointerCapture(e.pointerId);}catch(_){}
    var idxAt=function(px,py){for(var i=0;i<others.length;i++){var r=others[i].getBoundingClientRect();if(py<r.top)return i;if(py<=r.bottom&&px<r.left+r.width/2)return i;}return others.length;};
    var mv=function(ev){var dx=ev.clientX-sx,dy=ev.clientY-sy;if(!moved&&Math.hypot(dx,dy)>8){moved=true;t.classList.add('drag');}
      if(!moved)return;t.style.transform='translate('+dx+'px,'+dy+'px)';var ni=idxAt(ev.clientX,ev.clientY);
      if(ni!==target){target=ni;others.forEach(function(o,i){o.classList.toggle('before',i===ni);});box.classList.toggle('atend',ni===others.length);}};
    var up=function(ev){t.removeEventListener('pointermove',mv);t.removeEventListener('pointerup',up);t.removeEventListener('pointercancel',up);box.classList.remove('atend');
      if(!moved){if(ev.type==='pointerup'){st.ans.splice(k,1);SND.sfx('pop');redraw();}return;}
      var it=st.ans.splice(k,1)[0];st.ans.splice(target,0,it);SND.sfx('pop');redraw();};
    t.addEventListener('pointermove',mv);t.addEventListener('pointerup',up);t.addEventListener('pointercancel',up);
  });
}
function judge(ok,answer){
  L.locked=true;var q=L.qs[L.k],foot=$('foot'),fb=$('fb'),cta=$('cta');
  foot.className='foot '+(ok?'ok':'bad');fb.hidden=false;
  fb.innerHTML='<img src="'+(ok?ART.happy:ART.oops)+'" alt=""><div><b>'+(ok?['잘했어요!','정답!','멋져요!','좋아요!'][Math.random()*4|0]:'아쉬워요')+'</b>'+
    (!ok&&answer?'<div class="ans">정답: '+esc(answer)+'</div>':'')+(q.e?'<div class="why">💡 '+esc(q.e)+'</div>':'')+'</div>';
  cta.disabled=false;cta.textContent='계속';cta.className='cta '+(ok?'ok':'bad');cta.onclick=next;
  if(ok){SND.sfx('coin');L.right++;}
  else{SND.sfx('buzz');L.wrong++;L.miss.push({q:q,answer:answer});
    if(!L.l.quiz){L.hearts--;L.qs.push(prep(q.src));var hh=$('lesson').querySelector('.hearts');if(hh)hh.textContent='❤️ '+L.hearts;}}
  if(!L.l.quiz){var bi=$('lesson').querySelector('.lt .bar i');if(bi)bi.style.width=(L.right/L.total*100)+'%';var n=$('lqN');if(n)n.textContent=L.right+'/'+L.total;}
}
function next(){
  L.locked=false;L.k++;
  if(!L.l.quiz&&L.hearts<=0)return fail();
  if(L.k>=L.qs.length)return finish();
  showQ();
}
function fail(){
  $('lesson').innerHTML='<div class="res"><img src="'+ART.oops+'" alt=""><h2>하트를 다 썼어요</h2><p style="margin:0;color:var(--muted);font-weight:700">괜찮아요. 설명을 한 번 더 보고 다시 해 봐요!</p></div><div class="foot"><button class="cta" id="rt">다시 하기</button><button class="cta ghost" id="hm">코스로</button></div>';
  SND.sfx('fall');var l=L.l;$('rt').onclick=function(){startLesson(l);};$('hm').onclick=endLesson;
}
function finish(){
  var l=L.l,sec=Math.round((Date.now()-L.t0)/1000),h;
  if(l.quiz){
    var pct=Math.round(L.right/L.total*100),pass=pct>=PASS*100,stars=pct>=90?3:pct>=70?2:pct>=50?1:0,xp=pass?15+(stars===3?5:0):5;
    if(pass){done[l.id]=(done[l.id]||0)+1;sv('done',done);}
    if(best[l.id]==null||pct>best[l.id]){best[l.id]=pct;sv('best',best);}
    addXP(xp);
    h='<div class="res"><img src="'+(pass?ART.happy:ART.oops)+'" alt=""><h2>'+(pass?'퀴즈 통과!':'조금만 더!')+'</h2><div class="score">'+L.right+' / '+L.total+'</div><div class="stars">'+'⭐'.repeat(stars)+'☆'.repeat(3-stars)+'</div>'+
      '<div class="boxes"><div class="bx"><b>+'+xp+'</b><span>XP</span></div><div class="bx"><b>'+pct+'%</b><span>'+(pass?'통과':'70%면 통과')+'</span></div></div>';
    if(L.miss.length)h+='<div class="review">'+L.miss.map(function(m){var s=m.q.src;return '<div>'+esc(s.c||s.k||s.f||s.ko)+'<br>→ <em>'+esc(m.answer)+'</em><br>💡 '+esc(s.e||'')+'</div>';}).join('')+'</div>';
    h+='</div><div class="foot"><button class="cta" id="hm">코스로</button>'+(pass?'':'<button class="cta ghost" id="rt">다시 풀기</button>')+'</div>';
    $('lesson').innerHTML=h;SND.sfx(pass?'fanfare':'fall');
  }else{
    var perfect=L.wrong===0,xp2=10+(perfect?5:0);done[l.id]=(done[l.id]||0)+1;sv('done',done);addXP(xp2);
    h='<div class="res"><img src="'+ART.happy+'" alt=""><h2>'+(perfect?'완벽해요!':'레슨 완료!')+'</h2><div class="boxes"><div class="bx"><b>+'+xp2+'</b><span>XP</span></div><div class="bx"><b>'+Math.round(L.total/(L.total+L.wrong)*100)+'%</b><span>정확도</span></div><div class="bx"><b>'+Math.floor(sec/60)+':'+('0'+sec%60).slice(-2)+'</b><span>시간</span></div></div></div>'+
      '<div class="foot"><button class="cta" id="hm">계속하기</button></div>';
    $('lesson').innerHTML=h;SND.sfx('fanfare');
  }
  $('hm').onclick=endLesson;if($('rt'))$('rt').onclick=function(){startLesson(l);};
}

if(/[?&]test=1/.test(location.search))window.__G={LESSONS:LESSONS,BYID:BYID,start:startLesson,showQ:function(){showQ();},get L(){return L;},judge:judge,next:next,prep:prep,makeQs:makeQs,norm:norm};
renderHome();
if(!ld('seenManual',false))manual();
})();

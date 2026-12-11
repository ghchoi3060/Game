// 솔솔학습 외국어(영어·일본어) 공통 앱. 각 폴더의 lessons.js 가 window.LANG_CFG 를 정하고 이 파일을 불러온다.
// 화면: 코스 길(단원 → 레슨 동그라미) → 레슨(문제 10개 안팎, 하트 3개) → 결과(XP·연속 학습일).
// 문제 종류: pick(낱말 → 뜻), pickT(뜻 → 낱말), listen(듣고 낱말), match(짝 맞추기), build(뜻 → 조각으로 문장), buildK(문장 → 뜻 조각).
// 저장(키 앞에 cfg.key + '.'): done(레슨별 완료 횟수), xp(날짜별 XP), romaji, voice, seenManual. 배경 음악은 없음(2026-12-11 사용자 요청), 효과음만.
(function(){
'use strict';
var C=window.LANG_CFG, K=C.key+'.', VERSION='12.11-3', HEARTS=3, GOAL=30;
var $=function(id){return document.getElementById(id);};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
var ld=function(k,d){try{var v=localStorage.getItem(K+k);return v==null?d:JSON.parse(v);}catch(e){return d;}};
var sv=function(k,v){try{localStorage.setItem(K+k,JSON.stringify(v));}catch(e){}};
var SND=window.SolsolSound||{sfx:function(){},say:function(){},music:function(){},stopMusic:function(){},unlock:function(){}};
var shuffle=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t;}return a;};
var today=function(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);};
var J=C.joiner==null?' ':C.joiner;

// ---------- 문장 조각 ----------
function parts(s){return C.joiner!=null?s.split('|'):s.split(' ');}
function joinT(a){return a.join(J);}
function sentText(s){return joinT(parts(s));}
function norm(s){return String(s).toLowerCase().replace(/[\s.,!?。、！？]/g,'');}

// ---------- 레슨 목록 ----------
var LESSONS=[];
C.units.forEach(function(u,ui){
  var w=u.words,h=Math.ceil(w.length/2);
  var add=function(kind,name){LESSONS.push({id:ui+'-'+LESSONS.filter(function(l){return l.ui===ui;}).length,ui:ui,kind:kind,name:name});};
  add('w1','낱말 1');add('w2','낱말 2');
  if(u.sents.length)add('s','문장');else add('wa','낱말 모두');
  add('r','복습');
  u._w1=w.slice(0,h);u._w2=w.slice(h);
});
var done=ld('done',{});
function isDone(l){return (done[l.id]||0)>0;}
function nextIdx(){for(var i=0;i<LESSONS.length;i++)if(!isDone(LESSONS[i]))return i;return LESSONS.length;}

// ---------- XP·연속 학습일 ----------
function xpMap(){return ld('xp',{});}
function todayXP(){return xpMap()[today()]||0;}
function totalXP(){var m=xpMap(),s=0;for(var k in m)s+=m[k];return s;}
function streak(){var m=xpMap(),d=new Date(),n=0;
  var key=function(x){return x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2)+'-'+('0'+x.getDate()).slice(-2);};
  if(!m[key(d)])d.setDate(d.getDate()-1);
  while(m[key(d)]){n++;d.setDate(d.getDate()-1);}return n;}
function addXP(n){var m=xpMap(),t=today();m[t]=(m[t]||0)+n;sv('xp',m);}

// ---------- 소리(읽어 주기) ----------
var voice=null;
function pickVoice(){try{var vs=speechSynthesis.getVoices(),lg=C.tts.toLowerCase(),base=lg.split('-')[0];
  voice=vs.filter(function(v){return v.lang.toLowerCase().replace('_','-')===lg;})[0]||vs.filter(function(v){return v.lang.toLowerCase().indexOf(base)===0;})[0]||null;}catch(e){}}
if(window.speechSynthesis){pickVoice();speechSynthesis.onvoiceschanged=pickVoice;}
// 읽어 주기: 재미나이로 미리 만든 음성 묶음(<폴더>/voice.aac + voice-map.js)을 먼저 쓰고, 없는 문구만 폰 음성(speechSynthesis)으로.
// 폰 음성은 기기마다 그 언어 음성이 없거나 막혀 있어 소리가 안 나는 일이 있었다(2026-12-11 사용자: 영어 스피커 무음).
var VM=window.LANG_VOICE_MAP||null,vbuf=null,vload=null,vsrc=null,vtok=0;
function vLoad(){if(vbuf)return Promise.resolve(vbuf);if(vload)return vload;var c=SND.ctx;if(!VM||!c)return null;
  vload=fetch("voice.aac?v="+(VM._v||1)).then(function(r){if(!r.ok)throw new Error(r.status);return r.arrayBuffer();})
    .then(function(a){return new Promise(function(res,rej){c.decodeAudioData(a,res,rej);});})
    .then(function(bf){var d=bf.getChannelData(0),th=VM._th||.02,i=0;while(i<d.length&&Math.abs(d[i])<th)i++;bf.shift=VM._first!=null?i/bf.sampleRate-VM._first:0;if(Math.abs(bf.shift)>.25)bf.shift=0;vbuf=bf;return bf;})
    .catch(function(){vload=null;return null;});
  return vload;}
// 첫 터치(소리 잠금 풀림) 때 음성 묶음을 미리 받아 둔다. 레슨 첫 문제에서 기다리지 않게
document.addEventListener("pointerdown",function pre(){if(SND.ctx){vLoad();document.removeEventListener("pointerdown",pre,true);}},true);
function tts(text,slow){if(!window.speechSynthesis)return;try{var go=function(){var u=new SpeechSynthesisUtterance(text);u.lang=C.tts;if(voice)u.voice=voice;u.rate=slow?.55:.9;speechSynthesis.speak(u);};
  if(speechSynthesis.speaking||speechSynthesis.pending){speechSynthesis.cancel();setTimeout(go,80);}else go();}catch(e){}}
function speak(text,slow){if(!text||!ld("voice",true))return;var t=++vtok,m=VM&&((slow&&VM["~"+text])||VM[text]);
  if(vsrc){try{vsrc.stop();}catch(e){}vsrc=null;}
  if(!m||!SND.ctx){tts(text,slow);return;}
  SND.unlock&&SND.unlock();var p=vLoad();if(!p){tts(text,slow);return;}
  p.then(function(bf){if(t!==vtok)return;if(!bf){tts(text,slow);return;}var c=SND.ctx;try{if(c.state==="suspended")c.resume();
    var src=c.createBufferSource();src.buffer=bf;src.playbackRate.value=slow&&!VM["~"+text]?.8:1;src.connect(c.destination);
    src.start(0,Math.max(0,m[0]+bf.shift-.02),m[1]+.06);vsrc=src;}catch(e){tts(text,slow);}});}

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
'.path{display:flex;flex-direction:column;align-items:center;gap:14px;padding:18px 0 4px}'+
'.node{width:74px;height:70px;border-radius:50%;border:none;background:var(--accent);box-shadow:0 7px 0 var(--accent-deep);color:#fff;font-size:28px;display:grid;place-items:center;position:relative}.node:active{transform:translateY(5px);box-shadow:0 2px 0 var(--accent-deep)}'+
'.node.lock{background:#DDE4E7;box-shadow:0 7px 0 #BCC7CB;color:#9AA8AD}.node.done{background:var(--sun);box-shadow:0 7px 0 #CFA21E}'+
'.node.cur::before{content:"";position:absolute;inset:-9px;border-radius:50%;border:4px solid var(--accent);opacity:.45;animation:ring 1.4s ease-out infinite}@keyframes ring{0%{transform:scale(.9);opacity:.6}100%{transform:scale(1.15);opacity:0}}'+
'.node .lb{position:absolute;top:100%;margin-top:10px;font-size:12px;font-weight:800;color:var(--muted);white-space:nowrap}.node.cur .go{position:absolute;bottom:100%;margin-bottom:8px;background:var(--surface);color:var(--accent);border:2px solid var(--line);border-radius:10px;padding:2px 8px;font-size:13px;font-weight:800;white-space:nowrap;animation:bob 1.2s ease-in-out infinite}@keyframes bob{50%{transform:translateY(-4px)}}'+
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

document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
document.body.innerHTML='<div id="app"><div class="top"><div class="brand"><img src="logo-96.png" alt="">'+esc(C.name)+'</div>'+
  '<span class="stat" title="연속 학습일">🔥<span id="stStreak">0</span></span><span class="stat" title="모은 XP">⚡<span id="stXP">0</span></span>'+
  '<button class="ibtn" id="btnSet" aria-label="설정">⚙</button></div><main id="home"></main></div>'+
  '<div id="lesson" hidden></div><div class="modal-bg" id="modal" hidden><div class="modal" id="modalBox"></div></div>';

var ART={happy:'art/happy.webp?v=2',oops:'art/oops.webp?v=2'};

// ---------- 코스 길 ----------
function renderHome(){
  $('stStreak').textContent=streak();$('stXP').textContent=totalXP();
  var nx=nextIdx(),tx=todayXP(),h='';
  h+='<div class="goal"><img src="'+ART.happy+'" alt=""><div style="flex:1"><b>오늘의 목표 '+Math.min(tx,GOAL)+' / '+GOAL+' XP</b><div class="bar"><i style="width:'+Math.min(100,tx/GOAL*100)+'%"></i></div></div></div>';
  C.units.forEach(function(u,ui){
    var ls=LESSONS.filter(function(l){return l.ui===ui;}),first=LESSONS.indexOf(ls[0]),locked=first>nx;
    h+='<section class="unit"><div class="uhead'+(locked?' lock':'')+'"><div><span class="n">단원 '+(ui+1)+'</span><b>'+esc(u.t)+'</b></div><span class="ic">'+esc(u.ic)+'</span></div><div class="path">';
    ls.forEach(function(l,k){
      var gi=LESSONS.indexOf(l),st=isDone(l)?'done':gi===nx?'cur':gi>nx?'lock':'';
      var off=[0,-60,0,60][k%4];
      var icon=st==='done'?'★':st==='lock'?'🔒':l.kind==='r'?'🏆':l.kind==='s'?'💬':'📖';
      h+='<button class="node '+st+'" data-i="'+gi+'" style="transform:translateX('+off+'px)" aria-label="'+esc(u.t+' '+l.name)+'">'+icon+(st==='cur'?'<span class="go">시작!</span>':'')+'<span class="lb">'+esc(l.name)+'</span></button>';
    });
    h+='</div></section>';
  });
  h+='<div id="cloudBox" style="display:contents"></div><div class="verline">'+esc(C.title)+' · 버전 '+VERSION+'</div>';
  $('home').innerHTML=h;
  [].forEach.call($('home').querySelectorAll('.node'),function(b){b.onclick=function(){
    var i=+b.dataset.i;if(i>nextIdx()){SND.sfx('buzz');toast('앞 레슨을 먼저 끝내요');return;}SND.unlock();startLesson(i);};});
  if(window.SolsolCloud)SolsolCloud.mount($('cloudBox'),{board:false});
  var cur=$('home').querySelector('.node.cur');if(cur&&!renderHome.scrolled){renderHome.scrolled=1;setTimeout(function(){cur.scrollIntoView({block:'center'});},50);}
}
function toast(t){modal('<p style="text-align:center;font-weight:800">'+esc(t)+'</p><button class="cta" data-close>알겠어요</button>');}
function modal(html){$('modalBox').innerHTML=html;$('modal').hidden=false;[].forEach.call($('modalBox').querySelectorAll('[data-close]'),function(b){b.onclick=closeModal;});}
function closeModal(){$('modal').hidden=true;}
$('modal').onclick=function(e){if(e.target===$('modal'))closeModal();};

// ---------- 설정 ----------
$('btnSet').onclick=function(){
  var r=ld('romaji',true),v=ld('voice',true);
  modal('<h2>설정</h2>'+(C.romaji?'<button class="cta ghost" id="tgR">로마자 보기: '+(r?'켜짐':'꺼짐')+'</button>':'')+
    '<button class="cta ghost" id="tgV">읽어 주기: '+(v?'켜짐':'꺼짐')+'</button>'+
    '<button class="cta ghost" id="tgH">사용 방법</button><button class="cta" data-close>닫기</button>');
  if($('tgR'))$('tgR').onclick=function(){sv('romaji',!r);closeModal();$('btnSet').onclick();};
  $('tgV').onclick=function(){sv('voice',!v);closeModal();$('btnSet').onclick();};
  $('tgH').onclick=manual;
};
function manual(){modal('<h2>사용 방법</h2><p>📖 동그라미를 눌러 레슨을 시작해요. 한 레슨은 문제 5~7개예요. 위 막대와 숫자는 맞힌 문제 수예요.</p><p>❤️ 하트는 3개. 틀리면 하나씩 줄고, 틀린 문제는 끝에 다시 나와요.</p><p>🔊 파란 단추를 누르면 읽어 줘요. 🐢 는 천천히.</p><p>⚡ 레슨을 끝내면 XP, 날마다 하면 🔥 연속 학습일이 늘어요.</p><button class="cta" data-close>시작하기</button>');sv('seenManual',true);}

// ---------- 문제 만들기 ----------
function pool(u,l){return l.kind==='w1'?u._w1:l.kind==='w2'?u._w2:u.words;}
function allWords(){var a=[];C.units.forEach(function(u){a=a.concat(u.words);});return a;}
function distract(w,from,n,key){var c=shuffle(from.filter(function(x){return x[key]!==w[key];}));var out=[],seen={};seen[w[key]]=1;
  for(var i=0;i<c.length&&out.length<n;i++)if(!seen[c[i][key]]){seen[c[i][key]]=1;out.push(c[i]);}return out;}
function makeQs(l){
  var u=C.units[l.ui],ws=pool(u,l),qs=[],aw=allWords(),near=u.words.length>=4?u.words:aw;
  var wq=function(w,type){var d=distract(w,near.length>=4?near:aw,3,type==='pick'?1:0);return {type:type,w:w,opts:shuffle([w].concat(d))};};
  if(l.kind==='w1'||l.kind==='w2'||l.kind==='wa'){
    shuffle(ws).forEach(function(w,i){qs.push(wq(w,['pick','listen','pickT'][i%3]));});
    qs.splice(Math.min(3,qs.length),0,{type:'match',pairs:shuffle(ws).slice(0,4)});
    if(l.kind==='wa')qs.push({type:'match',pairs:shuffle(ws).slice(0,4)});
  }else if(l.kind==='s'){
    shuffle(u.sents).forEach(function(s,i){qs.push({type:i%2?'buildK':'build',s:s});});
    shuffle(u.words).slice(0,4).forEach(function(w,i){qs.splice(i*2+1,0,wq(w,i%2?'listen':'pickT'));});
  }else{
    shuffle(u.words).slice(0,5).forEach(function(w,i){qs.push(wq(w,['pickT','listen','pick'][i%3]));});
    qs.push({type:'match',pairs:shuffle(u.words).slice(0,4)});
    shuffle(u.sents).slice(0,3).forEach(function(s,i){qs.push({type:i%2?'buildK':'build',s:s});});
  }
  return qs;
}

// ---------- 레슨 ----------
var L=null;
function startLesson(i){
  var l=LESSONS[i];L={l:l,qs:makeQs(l),k:0,hearts:HEARTS,wrong:0,right:0,total:0,t0:Date.now()};L.total=L.qs.length;
  $('lesson').hidden=false;vLoad();showQ();
}
function quit(){modal('<h2>그만할까요?</h2><p>지금 그만두면 이 레슨의 진행은 사라져요.</p><div class="row2"><button class="cta ghost" id="qY">그만하기</button><button class="cta" data-close>계속하기</button></div>');
  $('qY').onclick=function(){closeModal();endLesson();};}
function endLesson(){L=null;$('lesson').hidden=true;SND.stopMusic&&SND.stopMusic();try{speechSynthesis.cancel();}catch(e){}renderHome();}
function rd(w){return C.romaji&&ld('romaji',true)&&w[3]?'<span class="rd">'+esc(w[3])+'</span>':'';}
function rdS(s){return C.romaji&&ld('romaji',true)&&s[2]?'<div class="rd">'+esc(s[2])+'</div>':'';}

function showQ(){
  var q=L.qs[L.k],h='';
  h+='<div class="lt"><button class="ibtn" id="lqX" aria-label="그만하기">✕</button><div class="bar"><i style="width:'+(L.right/L.total*100)+'%"></i></div><span class="cnt" id="lqN">'+L.right+'/'+L.total+'</span><span class="hearts">❤️ '+L.hearts+'</span></div><div class="q" id="qBody">';
  var st={sel:null,ans:[]};
  if(q.type==='pick'){
    h+='<h3>무슨 뜻일까요?</h3><div class="prompt"><button class="spk" id="sp">🔊</button><div><div class="tx">'+esc(q.w[0])+'</div>'+rd(q.w)+'</div></div><div class="opts">';
    q.opts.forEach(function(o,i){h+='<button class="opt" data-i="'+i+'">'+(o[2]?'<span class="em">'+o[2]+'</span>':'')+esc(o[1])+'</button>';});h+='</div>';
  }else if(q.type==='pickT'){
    h+='<h3>"'+esc(q.w[1])+'"'+(q.w[2]?' '+q.w[2]:'')+'은(는) '+esc(C.name)+'로?</h3><div class="opts">';
    q.opts.forEach(function(o,i){h+='<button class="opt" data-i="'+i+'">'+esc(o[0])+rd(o)+'</button>';});h+='</div>';
  }else if(q.type==='listen'){
    h+='<h3>듣고 고르세요</h3><div class="big-listen"><button class="spk" id="sp">🔊</button><button class="spk slow" id="sps">🐢</button></div><div class="opts">';
    q.opts.forEach(function(o,i){h+='<button class="opt" data-i="'+i+'">'+esc(o[0])+rd(o)+'</button>';});h+='</div>';
  }else if(q.type==='match'){
    h+='<h3>짝을 맞춰 보세요</h3><div class="match"><div class="opts one" id="mL">';
    var left=shuffle(q.pairs),right=shuffle(q.pairs);
    left.forEach(function(w){h+='<button class="opt" data-side="L" data-k="'+esc(w[0])+'">'+esc(w[0])+rd(w)+'</button>';});
    h+='</div><div class="opts one" id="mR">';right.forEach(function(w){h+='<button class="opt" data-side="R" data-k="'+esc(w[0])+'">'+esc(w[1])+'</button>';});h+='</div></div>';
  }else{
    var tgt=q.type==='build'?parts(q.s[0]):q.s[1].split(' ');
    var other=[];C.units[L.l.ui].sents.forEach(function(s){if(s!==q.s)other=other.concat(q.type==='build'?parts(s[0]):s[1].split(' '));});
    var extra=shuffle(other.filter(function(x){return tgt.indexOf(x)<0;})).filter(function(x,i,a){return a.indexOf(x)===i;}).slice(0,Math.max(2,4-Math.floor(tgt.length/2)));
    q.bank=shuffle(tgt.concat(extra));q.tgt=tgt;
    if(q.type==='build')h+='<h3>'+esc(C.name)+'로 바꿔 보세요</h3><div class="prompt"><div class="tx" style="font-size:20px">'+esc(q.s[1])+'</div></div>';
    else h+='<h3>무슨 뜻일까요?</h3><div class="prompt"><button class="spk" id="sp">🔊</button><div><div class="tx" style="font-size:20px">'+esc(sentText(q.s[0]))+'</div>'+rdS(q.s)+'</div></div>';
    h+='<div class="answer" id="ans"></div><div class="bank" id="bank">';
    q.bank.forEach(function(t,i){h+='<button class="tile" data-i="'+i+'">'+esc(t)+'</button>';});h+='</div>';
  }
  h+='</div><div class="foot" id="foot"><div class="fb" id="fb" hidden></div><button class="cta" id="cta" disabled>확인</button></div>';
  $('lesson').innerHTML=h;
  $('lqX').onclick=quit;
  var say=q.type==='buildK'?sentText(q.s[0]):q.w?q.w[0]:null;
  if($('sp'))$('sp').onclick=function(){speak(say);};if($('sps'))$('sps').onclick=function(){speak(say,true);};
  if(say&&(q.type==='pick'||q.type==='listen'||q.type==='buildK'))setTimeout(function(){speak(say);},250);
  var cta=$('cta');
  if(q.opts){
    [].forEach.call($('qBody').querySelectorAll('.opt'),function(b){b.onclick=function(){
      if(L.locked)return;[].forEach.call($('qBody').querySelectorAll('.opt'),function(x){x.classList.remove('sel');});b.classList.add('sel');st.sel=+b.dataset.i;cta.disabled=false;
      if(q.type!=='pick'){var o=q.opts[st.sel];speak(o[0]);}SND.sfx('pop');};});
    cta.onclick=function(){if(L.locked){next();return;}var ok=q.opts[st.sel]===q.w;mark($('qBody').querySelector('.opt.sel'),ok);
      if(!ok){[].forEach.call($('qBody').querySelectorAll('.opt'),function(x){if(q.opts[+x.dataset.i]===q.w)x.classList.add('ok');});}
      judge(ok,q.type==='pick'?q.w[1]:q.w[0]+(q.w[3]&&C.romaji?' ('+q.w[3]+')':''));};
  }else if(q.type==='match'){
    var pick=null,left=q.pairs.length;
    [].forEach.call($('qBody').querySelectorAll('.opt'),function(b){b.onclick=function(){
      if(b.classList.contains('gone'))return;
      if(b.dataset.side==='L')speak(b.dataset.k);
      if(!pick||pick.dataset.side===b.dataset.side){if(pick)pick.classList.remove('sel');pick=b;b.classList.add('sel');SND.sfx('pop');return;}
      if(pick.dataset.k===b.dataset.k){[pick,b].forEach(function(x){x.classList.remove('sel');x.classList.add('ok');setTimeout(function(){x.classList.add('gone');},300);});SND.sfx('coin');left--;pick=null;
        if(!left){judge(true,null);}}
      else{var a=pick,c=b;[a,c].forEach(function(x){x.classList.remove('sel');x.classList.add('bad');setTimeout(function(){x.classList.remove('bad');},450);});SND.sfx('buzz');pick=null;L.mistake=true;}
    };});
    cta.textContent='짝을 모두 맞춰요';
  }else{
    var bank=$('bank'),ansEl=$('ans');
    var redraw=function(){ansEl.innerHTML=st.ans.map(function(i,k){return '<button class="tile" data-k="'+k+'">'+esc(q.bank[i])+'</button>';}).join('');
      [].forEach.call(bank.querySelectorAll('.tile'),function(t){t.classList.toggle('used',st.ans.indexOf(+t.dataset.i)>=0);});
      [].forEach.call(ansEl.querySelectorAll('.tile'),function(t){t.onclick=function(){if(L.locked)return;st.ans.splice(+t.dataset.k,1);SND.sfx('pop');redraw();};});
      cta.disabled=!st.ans.length;};
    [].forEach.call(bank.querySelectorAll('.tile'),function(t){t.onclick=function(){if(L.locked||st.ans.indexOf(+t.dataset.i)>=0)return;st.ans.push(+t.dataset.i);SND.sfx('pop');
      if(q.type==='build')speak(q.bank[+t.dataset.i]);redraw();};});
    cta.onclick=function(){if(L.locked){next();return;}
      var mine=st.ans.map(function(i){return q.bank[i];}),ok=q.type==='build'?norm(joinT(mine))===norm(joinT(q.tgt)):norm(mine.join(' '))===norm(q.s[1]);
      if(q.type==='build')speak(sentText(q.s[0]));
      judge(ok,q.type==='build'?sentText(q.s[0])+(q.s[2]&&C.romaji?' ('+q.s[2]+')':''):q.s[1]);};
  }
}
function mark(b,ok){if(b)b.classList.add(ok?'ok':'bad');}
function judge(ok,answer){
  L.locked=true;var q=L.qs[L.k],foot=$('foot'),fb=$('fb'),cta=$('cta');
  if(q.type==='match'&&L.mistake){L.mistake=false;}
  foot.className='foot '+(ok?'ok':'bad');fb.hidden=false;
  fb.innerHTML='<img src="'+(ok?ART.happy:ART.oops)+'" alt=""><div><b>'+(ok?['잘했어요!','정답!','멋져요!','좋아요!'][Math.random()*4|0]:'아쉬워요')+'</b>'+(!ok&&answer?'<div class="ans">정답: '+esc(answer)+'</div>':'')+'</div>';
  cta.disabled=false;cta.textContent='계속';cta.className='cta '+(ok?'ok':'bad');
  cta.onclick=next;
  if(ok){SND.sfx('coin');L.right++;var bi=$('lesson').querySelector('.lt .bar i');if(bi)bi.style.width=(L.right/L.total*100)+'%';$('lqN').textContent=L.right+'/'+L.total;}
  else{SND.sfx('buzz');L.hearts--;L.wrong++;L.qs.push(q);
    var hh=$('lesson').querySelector('.hearts');if(hh)hh.textContent='❤️ '+L.hearts;}
}
function next(){
  L.locked=false;L.k++;
  if(L.hearts<=0)return fail();
  if(L.k>=L.qs.length)return finish();
  showQ();
}
function fail(){
  $('lesson').innerHTML='<div class="res"><img src="'+ART.oops+'" alt=""><h2>하트를 다 썼어요</h2><p style="margin:0;color:var(--muted);font-weight:700">괜찮아요. 다시 하면 더 잘할 수 있어요!</p></div><div class="foot"><button class="cta" id="rt">다시 하기</button><button class="cta ghost" id="hm">코스로</button></div>';
  SND.sfx('fall');var i=LESSONS.indexOf(L.l);$('rt').onclick=function(){startLesson(i);};$('hm').onclick=endLesson;
}
function finish(){
  var l=L.l,first=!isDone(l),perfect=L.wrong===0,xp=10+(perfect?5:0);
  done[l.id]=(done[l.id]||0)+1;sv('done',done);
  var before=todayXP();addXP(xp);var after=todayXP();
  var sec=Math.round((Date.now()-L.t0)/1000),acc=Math.round(L.total/(L.total+L.wrong)*100);
  $('lesson').innerHTML='<div class="res"><img src="'+ART.happy+'" alt=""><h2>'+(perfect?'완벽해요!':'레슨 완료!')+'</h2>'+
    '<div class="boxes"><div class="bx"><b>⚡ '+xp+'</b><span>XP</span></div><div class="bx"><b>🎯 '+acc+'%</b><span>정확도</span></div><div class="bx"><b>⏱ '+(sec>=60?Math.floor(sec/60)+'분 ':'')+(sec%60)+'초</b><span>걸린 시간</span></div></div>'+
    '<p style="margin:0;font-weight:800">🔥 연속 '+streak()+'일째'+(before<GOAL&&after>=GOAL?' · 오늘의 목표 달성!':'')+'</p></div><div class="foot"><button class="cta" id="hm">계속</button></div>';
  SND.sfx('fanfare');try{SND.say([perfect?'Perfect!':'Great!']);}catch(e){}
  $('hm').onclick=endLesson;
}

renderHome();
if(!ld('seenManual',false))manual();
window.__LANG={LESSONS:LESSONS,makeQs:makeQs,start:startLesson,get L(){return L;},judge:judge,next:next,parts:parts,joinT:joinT,norm:norm,cfg:C,VM:VM,speak:speak,get vbuf(){return vbuf;},get vsrc(){return vsrc;}};
})();

// 업데이트 안내(2026-12-24 사용자): 게임을 열었을 때 이 기기에서 마지막으로 본 버전 뒤의 변경사항을 팝업으로 보여 준다.
// 게임마다 <head> 에 `<script src="changes.js?v=<지금 버전>"></script><script src="../common/updates.js?v=1"></script>` 를 둔다
// (게임 스크립트보다 먼저 — 게임이 기록을 쓰기 전에 '예전에 해 본 사람'인지 본다).
// changes.js: window.SOLSOL_CHANGES = {game:'color', prefix:'color.', list:[['12.24-2','12월 24일',['바뀐 것', …]], …]}  ← 새것이 맨 위, list[0][0] = 지금 버전
// - 마지막으로 본 버전은 localStorage 'solsolver.<game>'(cloud.js 가 올리지 않는 이름 — 기기마다).
// - 기록이 없을 때: 그 게임 기록(prefix 로 시작하는 키)이 있으면 지금까지의 목록을 보여 주고, 없으면(처음 온 사람) 기억만 한다.
// - 마지막 버전이 목록에 없으면(아주 예전) 전부. 다른 창(설명서 등)이 떠 있으면 닫힐 때까지 기다렸다가 띄운다.
// - #verLine(없으면 #ver, 버전 글자)이 있으면 누를 때 전체 기록. 주소에 ?test=1 이면 저절로 띄우지 않는다(?ver=1 이면 띄움).
// 색·글꼴은 게임마다 있는 공통 CSS 변수(--bg, --surface, --line, --ink, --muted, --accent …).
(function(){
  'use strict';
  var C=window.SOLSOL_CHANGES;if(!C||!C.game||!C.list||!C.list.length)return;
  var KEY='solsolver.'+C.game,NOW=C.list[0][0];
  function get(){try{return localStorage.getItem(KEY);}catch(e){return null;}}
  function set(){try{localStorage.setItem(KEY,NOW);}catch(e){}}
  // 게임 스크립트가 돌기 전에: 이 게임을 해 본 적 있는지
  var had=false;
  try{var pre=[].concat(C.prefix||[]);for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(pre.some(function(p){return k&&k.indexOf(p)===0;})){had=true;break;}}}catch(e){}
  var last=get();
  function since(v){for(var i=0;i<C.list.length;i++)if(C.list[i][0]===v)return C.list.slice(0,i);return C.list;}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  var bg=null;
  function build(){
    if(bg){if(!bg.isConnected)document.body.appendChild(bg);return;}
    var st=document.createElement('style');
    st.textContent='.upd-bg{position:fixed;inset:0;background:rgba(17,23,17,.5);z-index:70;display:grid;place-items:center;padding:max(16px,env(safe-area-inset-top,0px)) 16px max(16px,env(safe-area-inset-bottom,0px));touch-action:none;overscroll-behavior:contain}'+
      '.upd-bg[hidden]{display:none!important}'+
      '.upd{background:var(--bg,#F2F6EC);color:var(--ink,#22301F);border-radius:22px;width:min(100%,520px);max-height:100%;display:flex;flex-direction:column;box-shadow:0 8px 0 var(--shade,rgba(34,48,31,.14));overflow:hidden;font-family:var(--f-body,system-ui,sans-serif)}'+
      '.upd header{display:flex;align-items:center;gap:10px;padding:14px 14px 10px 18px;border-bottom:2px solid var(--line,#D9E3CE)}'+
      '.upd h2{margin:0;font-family:var(--f-display,inherit);font-size:22px;font-weight:700;flex:1}'+
      '.upd .upd-x{width:38px;height:38px;border-radius:12px;border:2px solid var(--line,#D9E3CE);background:var(--surface,#fff);color:inherit;font:inherit;font-size:18px;font-weight:800;display:grid;place-items:center;padding:0;cursor:pointer}'+
      '.upd-list{overflow-y:auto;padding:14px 18px 18px;display:flex;flex-direction:column;gap:14px;-webkit-overflow-scrolling:touch;touch-action:pan-y;overscroll-behavior:contain}'+
      '.upd-list section{display:flex;flex-direction:column;gap:6px}'+
      '.upd-list section+section{border-top:2px dashed var(--line,#D9E3CE);padding-top:14px}'+
      '.upd-list h3{display:flex;align-items:baseline;gap:8px;margin:0;font-family:var(--f-display,inherit);font-size:16px;font-weight:700;color:var(--accent,#58B030)}'+
      '.upd-list h3 small{font-family:var(--f-body,inherit);font-size:12px;font-weight:700;color:var(--muted,#64735D)}'+
      '.upd-list .upd-now{font-size:11px;font-weight:800;padding:1px 7px;border-radius:999px;background:var(--pink,#FF7EA8);color:#fff}'+
      '.upd-list .upd-sum{margin:0;font-size:13px;color:var(--muted,#64735D);font-weight:700}'+
      '.upd-list ul{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:4px}'+
      '.upd-list li,.upd-list .upd-sum{word-break:keep-all;overflow-wrap:anywhere}.upd-list li{font-size:14px;line-height:1.6;font-weight:600}'+
      '#verLine,#ver{cursor:pointer;text-decoration:underline dotted}'+
      '.upd footer{padding:10px 18px 14px;border-top:2px solid var(--line,#D9E3CE)}'+
      '.upd .upd-ok{width:100%;border-radius:16px;padding:11px 10px;font:inherit;font-weight:800;font-size:15px;background:var(--accent,#58B030);color:var(--on-accent,#fff);border:2px solid var(--accent,#58B030);box-shadow:0 4px 0 var(--accent-deep,#3E871C);min-height:46px;cursor:pointer}';
    document.head.appendChild(st);
    bg=document.createElement('div');bg.className='upd-bg';bg.hidden=true;
    bg.innerHTML='<div class="upd" role="dialog" aria-modal="true" aria-labelledby="updTitle"><header><h2 id="updTitle"></h2><button type="button" class="upd-x" aria-label="닫기">✕</button></header><div class="upd-list"></div><footer><button type="button" class="upd-ok">알겠어요</button></footer></div>';
    document.body.appendChild(bg);
    bg.querySelector('.upd-x').onclick=close;bg.querySelector('.upd-ok').onclick=close;
    bg.addEventListener('click',function(e){if(e.target===bg)close();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!bg.hidden)close();});
  }
  function close(){if(bg)bg.hidden=true;set();}
  function open(list,from){
    build();
    bg.querySelector('#updTitle').textContent=from?'업데이트 됐어요 ✨':'업데이트 기록';
    var head=from?'<p class="upd-sum">'+(from==='?'?'지난번에 들어온 뒤로':'마지막으로 들어온 버전 '+esc(from)+' 뒤로')+' 바뀐 것이에요.'+(list.length>1?' 아래로 내리면 더 있어요.':'')+'</p>':'';
    bg.querySelector('.upd-list').innerHTML=head+list.map(function(c){
      return '<section><h3>'+esc(c[0])+' <small>'+esc(c[1]||'')+'</small>'+(c[0]===NOW?'<span class="upd-now">지금</span>':'')+'</h3><ul>'+
        (c[2]||[]).map(function(t){return '<li>'+t+'</li>';}).join('')+'</ul></section>';}).join('');
    bg.hidden=false;bg.querySelector('.upd-list').scrollTop=0;bg.querySelector('.upd-ok').focus();
  }
  // 다른 창이 떠 있는지(게임마다 이름이 달라 보이는 대화상자·덮개를 넓게 본다)
  function busy(){
    var n=document.querySelectorAll('[role=dialog],[aria-modal=true],.modal-bg,.overlay,.home-bg');
    for(var i=0;i<n.length;i++){var el=n[i];if(bg&&bg.contains(el))continue;if(el.closest('[hidden]'))continue;var r=el.getBoundingClientRect();if(r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden')return true;}
    return false;
  }
  function auto(){
    if(last===NOW)return;
    if(!last&&!had){set();return;}
    var list=since(last||'');if(!list.length){set();return;}
    var tries=0;(function wait(){if(document.hidden||busy()){if(++tries<120)setTimeout(wait,1000);return;}open(list,last||'?');})();
  }
  function init(){
    build();
    // 버전 글자는 게임이 화면을 다시 그리며 새로 만들 수 있어 문서에서 받는다
    document.addEventListener('click',function(e){var v=e.target.closest&&e.target.closest('#verLine,#ver');if(v)open(C.list,'');});
    var q=location.search;if(/[?&]test=1/.test(q)&&!/[?&]ver=1/.test(q))return;
    setTimeout(auto,800);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  window.SolsolUpdates={open:function(){open(C.list,'');},since:since,had:function(){return had;},last:function(){return last;},now:NOW};
})();

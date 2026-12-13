// 게임 모음 목록. 메인 페이지 두 개가 함께 쓴다: index.html(묶음 이름 앞에 "솔솔"), jw.html(앞에 "정원/주원").
// 새 게임을 추가할 때는 여기 한 곳에만 넣으면 두 페이지에 모두 나온다. [폴더, 화면에 보일 이름]
window.SOLSOL_GAMES=[
  {group:'대국',games:[['체스','체스'],['장기','장기'],['오목','오목'],['빙고','빙고']]},
  {group:'퍼즐',games:[['스도쿠','스도쿠'],['지뢰찾기','지뢰찾기'],['블록','블록'],['숨은그림','숨은그림']]},
  {group:'놀이',games:[['계단','계단'],['리듬','리듬'],['색칠','색칠']]},
  {group:'학습',games:[['코딩','코딩'],['영문법','영문법']]}   // 영어·일본어는 다듬을 때까지 목록에서 숨김(2026-12-11 사용자). 주소로는 그대로 열린다. 되살리려면 ['영어','영어'],['일본어','일본어']
];
// 페이지 그리기: <body data-prefix="솔솔"> 의 prefix 를 묶음 이름 앞에 그대로 붙인다(솔솔대국 / 정원/주원 대국 — 띄어쓰기는 prefix 에).
// 이 페이지에서 게임에 들어갔다가 게임 안 "게임 모음으로"를 누르면 이 페이지로 돌아오게 기억한다(common/home.js 가 읽음).
(function(){
  var b=document.body,pre=b.dataset.prefix||'솔솔',home=b.dataset.home||'',m=document.querySelector('main');
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
  var h='';
  window.SOLSOL_GAMES.forEach(function(g){
    h+='<h2>'+esc(pre+g.group)+'</h2><nav>'+g.games.map(function(x){
      return '<a href="'+encodeURI(x[0])+'/"><img src="'+encodeURI(x[0])+'/thumb.webp?v=1" alt="" width="72" height="72" decoding="async"><b>'+esc(x[1])+'</b></a>';}).join('')+'</nav>';
  });
  // 홈 화면 앱 안내(#appTip)는 목록 아래에 오게 그 앞에 넣는다(예전에는 안내 글이 목록 위에 나왔다)
  var tip=document.getElementById('appTip');if(tip&&tip.parentNode===m)tip.insertAdjacentHTML('beforebegin',h);else m.insertAdjacentHTML('beforeend',h);
  try{if(home)localStorage.setItem('solsol.home',home);else localStorage.removeItem('solsol.home');}catch(e){}
})();

// 솔솔 게임 공통 소리: 재미나이로 만든 배경음악·효과음·감탄 음성(common/sounds/*.aac)을 Web Audio 로 튼다.
// 파일 목록·자르는 법은 tools/audio/README.md. 게임 스크립트보다 먼저 불러온다(window.SolsolSound).
// iOS 는 사용자가 화면을 한 번 만져야 소리가 나서, 첫 터치 때 AudioContext 를 연다.
(function(){
  'use strict';
  var BASE=(document.currentScript&&document.currentScript.src||'').replace(/sound\.js.*$/,'')+'sounds/';
  var V='2';   // 소리 파일을 바꾸면 올린다(GitHub Pages 캐시)
  // 효과음 묶음(sfx.aac) 안의 자리: [시작초, 길이초]. note 는 이 소리의 원래 음높이(MIDI) — 다른 음은 재생 속도로 바꾼다
  var SFX=window.SOLSOL_SFX_MAP||{};
  var VOICES=window.SOLSOL_VOICE_MAP||{};
  // 둘째 묶음(sfx2.aac·voices2.aac, 2026-12-07 추가): 첫 묶음에 없는 이름이면 여기서 찾는다
  var SFX2=window.SOLSOL_SFX2_MAP||{},VOICES2=window.SOLSOL_VOICE2_MAP||{};
  var ctx=null,bus={},buf={},loading={},music={name:null,src:null,gain:null,rate:1,want:null},duckUntil=0;

  function ac(){
    if(!ctx){var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
      try{ctx=new AC();}catch(e){return null;}
      ['music','sfx','voice'].forEach(function(k){bus[k]=ctx.createGain();bus[k].connect(ctx.destination);});
      bus.music.gain.value=.55;bus.sfx.gain.value=.9;bus.voice.gain.value=1;
      // 폰에서 다른 소리(알림·전화·다른 앱)가 끼어들면 iOS 는 상태를 interrupted 로, 안드로이드는 suspended 로 바꾸고 돌려놓지 않는다.
      // 화면이 보이는 동안이면 곧바로 다시 켜 본다(막히면 다음 터치 때 unlock 이 켠다). 2026-12-14 사용자: 색칠 음악이 나오다가 끊김
      ctx.onstatechange=function(){if(ctx.state!=='running'&&ctx.state!=='closed'&&!document.hidden&&!hiddenStop&&!(window.SolsolSound&&SolsolSound.hold))setTimeout(revive,300);};}
    return ctx;
  }
  function revive(){var c=ctx;if(c&&c.state!=='running'&&c.state!=='closed'&&!(window.SolsolSound&&SolsolSound.hold)){try{var r=c.resume();if(r&&r.catch)r.catch(function(){});}catch(e){}}}
  function unlock(){var c=ac();if(c&&c.state!=='running'&&c.state!=='closed'&&!(window.SolsolSound&&SolsolSound.hold)){try{c.resume();}catch(e){}}   // suspended 뿐 아니라 iOS 의 interrupted 도
    if(c&&!unlock.done){unlock.done=true;load('sfx');load('voices');if(SFX2._first!=null)load('sfx2');if(VOICES2._first!=null)load('voices2');}}   // 첫 터치 때 효과음·음성을 미리 받아 둔다
  ['pointerdown','touchstart','touchend','keydown'].forEach(function(ev){document.addEventListener(ev,unlock,{passive:true,capture:true});});
  // 화면을 떠나거나(다른 게임·게임 모음으로, 앱 전환) 가려지면 소리를 모두 멈춘다. 브라우저가 떠난 페이지를 잠시 살려 두면(뒤로 가기 캐시)
  // 그 페이지의 음성·음악이 다른 화면 뒤에서 계속 나왔다(2026-12-11 사용자: 영어 → 체스 → 게임 모음에서 영어 소리가 남).
  var hiddenStop=false;
  function hush(){if(ctx&&ctx.state==='running'){try{ctx.suspend();}catch(e){}hiddenStop=true;}try{if(window.speechSynthesis)speechSynthesis.cancel();}catch(e){}}
  function wake(){if(window.SolsolSound&&SolsolSound.hold)return;   // 게임이 일시정지로 멈춰 둔 것(리듬)은 다시 틀지 않는다
    if(hiddenStop&&ctx&&!document.hidden){hiddenStop=false;try{ctx.resume();}catch(e){}}}
  document.addEventListener('visibilitychange',function(){if(document.hidden)hush();else wake();});
  window.addEventListener('pagehide',hush);window.addEventListener('pageshow',wake);

  // 파일 받기 + 디코드. 묶음 파일은 디코더가 앞에 넣는 지연(기기마다 다름)을 실제 첫 소리 자리로 재서 맞춘다
  function load(name){
    if(buf[name])return Promise.resolve(buf[name]);
    if(loading[name])return loading[name];
    var c=ac();if(!c)return Promise.reject(new Error('no audio'));
    loading[name]=fetch(BASE+name+'.aac?v='+V).then(function(r){if(!r.ok)throw new Error(r.status);return r.arrayBuffer();})
      .then(function(a){return new Promise(function(res,rej){c.decodeAudioData(a,res,rej);});})
      .then(function(b){var map=name==='sfx'?SFX:name==='voices'?VOICES:name==='sfx2'?SFX2:name==='voices2'?VOICES2:null;b.shift=0;
        if(map&&map._first!=null){var d=b.getChannelData(0),th=map._th||.02,i=0;while(i<d.length&&Math.abs(d[i])<th)i++;b.shift=i/b.sampleRate-map._first;if(Math.abs(b.shift)>.25)b.shift=0;}
        buf[name]=b;return b;})
      .catch(function(e){delete loading[name];throw e;});
    return loading[name];
  }
  function m2r(midi,base){return Math.pow(2,(midi-base)/12);}

  // 효과음. opt: {vol, rate, midi(원하는 음), at(초 뒤), pan}
  function sfx(name,opt){
    opt=opt||{};var bank=SFX[name]?'sfx':SFX2[name]?'sfx2':null,c=ac(),s=bank==='sfx2'?SFX2[name]:SFX[name];if(!c||!s)return;
    var b=buf[bank];if(!b){load(bank).catch(function(){});return;}
    try{
      var src=c.createBufferSource(),g=c.createGain(),t=c.currentTime+(opt.at||0),rate=opt.rate||1;
      if(opt.midi!=null&&s[2])rate*=m2r(opt.midi,s[2]);
      src.buffer=b;src.playbackRate.value=rate;g.gain.value=(opt.vol==null?1:opt.vol)*(s[3]||1);
      src.connect(g);g.connect(bus.sfx);
      var dur=opt.dur?Math.min(opt.dur*rate,s[1]):s[1];
      if(opt.dur){g.gain.setValueAtTime(g.gain.value,t+dur/rate-.04);g.gain.linearRampToValueAtTime(0,t+dur/rate);}
      src.start(t,Math.max(0,s[0]+b.shift),dur);
    }catch(e){}
  }
  // 감탄 음성. list 의 문구를 차례로(앞 함성 → 감탄). opt: {rate}
  var vSrc=[],VLOW={};
  [[VOICES,'voices'],[VOICES2,'voices2']].forEach(function(m){Object.keys(m[0]).forEach(function(k){if(k.charAt(0)!=='_'&&!VLOW[k.toLowerCase()]){var v=m[0][k].slice();v.bank=m[1];VLOW[k.toLowerCase()]=v;}});});
  // 아직 음성 묶음에 없는 문구는 비슷한 기존 음성으로(새 음성을 넣으면 그게 먼저 쓰인다)
  var VFALL={'check!':'whoa!','checkmate!':'perfect!','you win!':'oh yeah!','victory!':'legendary!','bingo!':'oh yeah!','so close!':'phew!','draw!':'nice!','solved!':'perfect!','all clear!':'spotless!','kaboom!':'boom!','oops!':'whoa!','well done!':'excellent!','nice capture!':'nice one!','good move!':'good!','lucky!':'wow!','level up!':'super star!','combo!':'on fire!','try again!':'phew!','your turn!':"let's go!"};
  function voiceOf(p){p=String(p).toLowerCase();var q=p.replace(/!*$/,'!');return VLOW[p]||VLOW[q]||(VFALL[q]&&VLOW[VFALL[q]])||null;}
  function say(list,opt){
    opt=opt||{};var c=ac();if(!c)return;
    var need={};list.forEach(function(p){var s=voiceOf(p);if(s)need[s.bank]=1;});
    var miss=Object.keys(need).filter(function(n){return !buf[n];});if(miss.length){miss.forEach(function(n){load(n).catch(function(){});});return;}
    vSrc.forEach(function(s){try{s.stop();}catch(e){}});vSrc=[];
    var t=c.currentTime+.02;
    list.forEach(function(p,k){
      var s=voiceOf(p);if(!s)return;var b=buf[s.bank];
      var rate=(opt.rate||1)*(k===0&&list.length>1?1.06:1);
      try{var src=c.createBufferSource();src.buffer=b;src.playbackRate.value=rate;src.connect(bus.voice);src.start(t,Math.max(0,s[0]+b.shift),s[1]);vSrc.push(src);
        t+=s[1]/rate-(k===0&&list.length>1?.08:0);}catch(e){}
    });
    duck(t-c.currentTime);
  }
  function stopVoice(){vSrc.forEach(function(s){try{s.stop();}catch(e){}});vSrc=[];}
  // 음성이 나오는 동안 배경음악을 살짝 줄인다
  function duck(sec){if(!ctx)return;var g=bus.music.gain,t=ctx.currentTime;try{g.cancelScheduledValues(t);g.setTargetAtTime(.3,t,.04);g.setTargetAtTime(.55,t+sec,.25);}catch(e){}}

  // 배경음악: 파일 하나가 [앞 0.5초][반복 구간 L초][뒤 0.5초]. 반복 구간 길이는 SOLSOL_MUSIC_MAP[name]
  var MUSIC=window.SOLSOL_MUSIC_MAP||{};
  function playMusic(name){
    music.want=name;var c=ac();if(!c)return;
    if(music.name===name&&music.src)return;
    load(name).then(function(b){
      if(music.want!==name||(music.name===name&&music.src))return;
      var L=MUSIC[name]||b.duration-1,P=.5,old=music.src,og=music.gain,t=c.currentTime;
      var src=c.createBufferSource(),g=c.createGain();src.buffer=b;src.loop=true;src.loopStart=P+b.shift;src.loopEnd=P+L+b.shift;
      src.playbackRate.value=music.rate;src.connect(g);g.connect(bus.music);
      g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(1,t+(old?.6:.05));
      src.start(t,P+b.shift);
      if(old){og.gain.setValueAtTime(og.gain.value,t);og.gain.linearRampToValueAtTime(0,t+.6);try{old.stop(t+.65);}catch(e){}}
      var oldName=music.name;music.src=src;music.gain=g;music.name=name;
      src.onended=function(){if(music.src===src){music.src=null;music.name=null;if(music.want)setTimeout(function(){if(music.want&&!music.src)playMusic(music.want);},200);}};   // 멈추라고 한 적 없는데 끝나면 다시 튼다
      // 곡을 바꿀 때 지난 곡 버퍼를 놓는다(곡 하나가 풀면 10MB 넘음. 폰에서 곡이 쌓이면 메모리가 모자라 소리가 끊길 수 있다)
      if(oldName&&oldName!==name&&/^bgm-/.test(oldName)){setTimeout(function(){if(music.name!==oldName&&music.want!==oldName){delete buf[oldName];delete loading[oldName];}},1000);}
    }).catch(function(){});
  }
  function stopMusic(){music.want=null;if(music.src&&ctx){var t=ctx.currentTime,g=music.gain,s=music.src;g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+.25);try{s.stop(t+.3);}catch(e){}}music.src=null;music.name=null;}
  function musicRate(r){r=Math.max(.5,Math.min(2,r));if(Math.abs(r-music.rate)<.005)return;music.rate=r;if(music.src&&ctx){try{music.src.playbackRate.setTargetAtTime(r,ctx.currentTime,.3);}catch(e){}}}
  function preload(names){names.forEach(function(n){if(ac())load(n).catch(function(){});});}

  window.SolsolSound={unlock:unlock,sfx:sfx,say:say,stopVoice:stopVoice,music:playMusic,stopMusic:stopMusic,musicRate:musicRate,preload:preload,
    _state:function(){return {ctx:ctx&&ctx.state,loaded:Object.keys(buf),music:music.name,rate:music.rate,voices:vSrc.length};},
    has:function(p){return !!voiceOf(p);},get ctx(){return ctx;},playing:function(){return !!music.src;}};
})();

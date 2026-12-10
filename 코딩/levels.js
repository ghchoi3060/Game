// 솔솔학습(코딩) 단계 지도와 풀이기. 화면(index.html)과 시험(tools/test/test-coding.mjs)이 함께 쓴다.
// 지도 글자: . 풀밭  S 출발(풀밭)  H 집(도착)  a 도토리
//            # 바위  b 덤불  m 버섯  f 꽃밭 (못 지나감, 점프로도 못 넘음)
//            L 통나무  ~ 물웅덩이 (못 지나감, 점프로 넘을 수 있음)
// d: 출발 방향 0 위 · 1 오른쪽 · 2 아래 · 3 왼쪽
(function(root){
  'use strict';
  var CHAPTERS=[
    {id:1,name:'차례대로',emoji:'👣',desc:'블록을 차례대로 놓으면 그 순서대로 움직여요',blocks:['move','left','right'],levels:[
      {map:['mbfbm','S...H','bfmbf'],d:1,blocks:['move'],tip:'"앞으로" 블록을 눌러 쌓고 ▶ 를 눌러요. 집까지 몇 칸일까요?'},
      {map:['fbbbf','S.a.H','bmfbb'],d:1,blocks:['move'],tip:'가는 길에 도토리를 주워요. 도토리를 모두 주워야 집 문이 열려요!'},
      {map:['S..b','fb.m','bf.f','mbHb'],d:1,tip:'"오른쪽으로" 블록은 그 자리에서 오른쪽으로 몸을 돌려요.'},
      {map:['S.a#','bf.b','mb.f','fb.H'],d:1,tip:'돌고, 가고, 또 돌아요. 다람쥐가 보는 쪽을 잘 봐요.'},
      {map:['fbHbf','b.a.m','f.#.b','b.S.f'],d:0,tip:'바로 앞에 바위가 있어요. 옆으로 돌아서 가요.'},
      {map:['S.bm..','b.ab.b','f...ab','bmfb.H'],d:1,tip:'도토리 두 개를 줍고 집으로! 순서를 천천히 생각해요.'}
    ]},
    {id:2,name:'반복하기',emoji:'🔁',desc:'같은 일을 여러 번 할 때는 반복 블록 하나면 돼요',blocks:['move','left','right','rep'],levels:[
      {map:['fbmbfbmbf','S.......H','bmfbmbfbm'],d:1,tip:'"앞으로"를 8번 놓는 대신 "반복" 블록 안에 하나만 넣고 숫자를 8로!'},
      {map:['bfmbfbmbf','S.a.a.a.H','mbfbmbfbf'],d:1,tip:'반복 블록 안에 넣은 블록들이 정한 횟수만큼 되풀이돼요.'},
      {map:['bmfbbH','fbmb..','bfm.ab','mb..fm','f.abmb','S.bfbm'],d:1,tip:'계단처럼 올라가요. "앞으로 → 왼쪽 → 앞으로 → 오른쪽"이 되풀이돼요.'},
      {map:['S...a','H#fm.','.bmb.','.mfb.','a...a'],d:1,tip:'네모 길을 한 바퀴! 모서리마다 도토리가 있어요.'},
      {map:['S...a.','bmfbm.','.a....','.bfmbf','....aH'],d:1,tip:'꼬불꼬불 뱀 길이에요. 어디가 되풀이되는지 찾아봐요.'},
      {map:['S.abmfb','fb..abm','mbfb..a','bfmbfbH'],d:1,tip:'"앞으로 두 번 → 오른쪽 → 앞으로 → 왼쪽"을 반복해 볼까요?'}
    ]},
    {id:3,name:'점프',emoji:'🦘',desc:'통나무와 물웅덩이는 폴짝 점프로 넘어요(두 칸 앞으로)',blocks:['move','left','right','jump','rep'],levels:[
      {map:['fbmbf','S.L.H','bmfbb'],d:1,tip:'"점프"는 앞의 한 칸을 넘어 두 칸 앞에 내려요. 통나무를 넘어 봐요!'},
      {map:['fbmbfb','S~.~.H','bmfbmf'],d:1,tip:'물웅덩이도 점프로 넘어요. 바위·덤불은 너무 높아서 못 넘어요.'},
      {map:['fbmbfbmb','SLaLaL.H','bmfbmbfb'],d:1,tip:'점프를 여러 번! 반복 블록을 써 봐요.'},
      {map:['S.L.b','fbm.f','bmf~b','fbmHm'],d:1,tip:'돌고 나서 점프! 다람쥐가 보는 쪽으로 뛰어요.'},
      {map:['fbmbfbmbf','S.LaLa~.H','bmfbmbfbm'],d:1,tip:'앞으로 한 칸, 그다음은 점프를 반복!'},
      {map:['S.L.a','Hbmb.','~fbmL','.mbf.','a.L.a'],d:1,tip:'네모 길에 통나무와 물이 있어요. 한 변에서 하는 일이 다 같아요.'}
    ]},
    {id:4,name:'도전',emoji:'🏆',desc:'반복 안에 반복! 배운 블록을 모두 써서 풀어요',blocks:['move','left','right','jump','rep'],levels:[
      {map:['S....a','Hbfmb.','.mfbm.','.bm#f.','.fbmb.','a....a'],d:1,tip:'큰 네모 길이에요. 반복 블록 안에 또 반복 블록을 넣을 수 있어요!'},
      {map:['bmfH','fbmL','bfa.','mbLf','f.ab','bLmf','S.fb'],d:1,tip:'통나무 계단을 올라가요. 무엇이 되풀이될까요?'},
      {map:['S..a...','bmfbmf.','..a....','.fbmbfm','...a..H'],d:1,tip:'긴 뱀 길! 한 줄을 반복 블록 하나로 만들어 봐요.'},
      {map:['bmafb','fb.bm','a.S.a','mb.bf','bfaHb'],d:0,tip:'가운데에서 네 방향으로 도토리를 주우러 가요.'},
      {map:['S.~.a.f','bfmbf.b','f.L.~.m','m.bfmbf','fa..L.H'],d:1,tip:'물과 통나무가 섞인 길. 천천히 한 칸씩 생각해요.'},
      {map:['S.L..La','bmfbmb.','Hfbm#fL','.bmfbm.','Lmfb#b.','.fbmfmL','aL..L.a'],d:1,tip:'마지막 도전! 큰 네모 길을 점프하며 한 바퀴 돌아요.'}
    ]}
  ];
  var LEVELS=[];
  CHAPTERS.forEach(function(c){c.levels.forEach(function(l,i){l.id=c.id+'-'+(i+1);l.ch=c;l.no=i+1;l.idx=LEVELS.length;if(!l.blocks)l.blocks=c.blocks;LEVELS.push(l);});});

  var DX=[0,1,0,-1],DY=[-1,0,1,0];
  var BLOCK='#bmf',JUMPABLE='L~';
  function cell(l,x,y){var r=l.map[y];if(!r||x<0||x>=r.length)return null;return r.charAt(x);}
  function start(l){for(var y=0;y<l.map.length;y++){var x=l.map[y].indexOf('S');if(x>=0)return {x:x,y:y};}return {x:0,y:0};}
  function acorns(l){var a=[];l.map.forEach(function(r,y){for(var x=0;x<r.length;x++)if(r.charAt(x)==='a')a.push(x+','+y);});return a;}
  // 한 동작: 결과 {x,y,d,ok,why,over(점프로 넘은 칸)}
  function step(l,s,act){
    var x=s.x,y=s.y,d=s.d;
    if(act==='left')return {x:x,y:y,d:(d+3)%4,ok:true};
    if(act==='right')return {x:x,y:y,d:(d+1)%4,ok:true};
    if(act==='move'){
      var nx=x+DX[d],ny=y+DY[d],c=cell(l,nx,ny);
      if(c==null)return {x:x,y:y,d:d,ok:false,why:'edge',tx:nx,ty:ny};
      if(BLOCK.indexOf(c)>=0||JUMPABLE.indexOf(c)>=0)return {x:x,y:y,d:d,ok:false,why:c,tx:nx,ty:ny};
      return {x:nx,y:ny,d:d,ok:true};
    }
    if(act==='jump'){
      var mx=x+DX[d],my=y+DY[d],jx=x+2*DX[d],jy=y+2*DY[d],mc=cell(l,mx,my),jc=cell(l,jx,jy);
      if(mc!=null&&BLOCK.indexOf(mc)>=0)return {x:x,y:y,d:d,ok:false,why:'high',tx:mx,ty:my};
      // 넘을 것(통나무·물)이 없으면 제자리에서 폴짝(실패 아님). 빈 풀밭을 두 칸씩 건너뛰면 퍼즐이 너무 쉬워진다
      if(mc==null||JUMPABLE.indexOf(mc)<0)return {x:x,y:y,d:d,ok:true,hop:true};
      if(jc==null)return {x:x,y:y,d:d,ok:false,why:'edge',tx:jx,ty:jy,jump:true};
      if(BLOCK.indexOf(jc)>=0||JUMPABLE.indexOf(jc)>=0)return {x:x,y:y,d:d,ok:false,why:jc,tx:jx,ty:jy,jump:true};
      return {x:jx,y:jy,d:d,ok:true};
    }
    return {x:x,y:y,d:d,ok:true};
  }
  // 가장 짧은 길(동작 수)들을 찾고, 반복 블록으로 가장 짧게 줄인 블록 수를 best 로
  function solve(l){
    var acts=l.blocks.filter(function(b){return b!=='rep';}),A=acorns(l),ai={};A.forEach(function(k,i){ai[k]=i;});
    var full=(1<<A.length)-1,s0=start(l),key=function(x,y,d,m){return x+','+y+','+d+','+m;};
    var k0=key(s0.x,s0.y,l.d,0),dist={},par={},q=[[s0.x,s0.y,l.d,0]],goal=[],gd=-1;dist[k0]=0;
    for(var qi=0;qi<q.length;qi++){
      var c=q[qi],ck=key(c[0],c[1],c[2],c[3]),cd=dist[ck];
      if(gd>=0&&cd>=gd)break;
      for(var a=0;a<acts.length;a++){
        var r=step(l,{x:c[0],y:c[1],d:c[2]},acts[a]);if(!r.ok)continue;
        var m=c[3],ak=r.x+','+r.y;if(ai[ak]!=null)m|=1<<ai[ak];
        var nk=key(r.x,r.y,r.d,m);
        if(dist[nk]==null){dist[nk]=cd+1;par[nk]=[];q.push([r.x,r.y,r.d,m]);}
        if(dist[nk]===cd+1){par[nk].push([ck,acts[a]]);
          if(m===full&&cell(l,r.x,r.y)==='H'&&goal.indexOf(nk)<0){goal.push(nk);gd=cd+1;}}
      }
    }
    if(!goal.length)return null;
    // 가장 짧은 길 여러 개(최대 400개)
    var paths=[];
    function back(k,tail){if(paths.length>=400)return;if(k===k0){paths.push(tail.slice().reverse());return;}(par[k]||[]).forEach(function(p){tail.push(p[1]);back(p[0],tail);tail.pop();});}
    goal.forEach(function(g){back(g,[]);});
    var canRep=l.blocks.indexOf('rep')>=0,best=null;
    // 집에 닿는 순간 성공이라 그 뒤 블록은 실행되지 않는다 → 끝을 되풀이 무늬로 채운 길도 후보(반복 블록이 한 번 더 돌아도 됨)
    paths.forEach(function(p){
      var cands=[p];
      if(canRep)for(var per=1;per<=12&&per<p.length;per++){var e=p.slice();while(e.length%per)e.push(e[e.length-per]);if(e.length>p.length)cands.push(e);}
      cands.forEach(function(c){var r=compress(c,canRep);if(!best||r.cost<best.cost)best=r;});
    });
    return {steps:gd,best:best.cost,prog:best.prog,path:paths[0]};
  }
  // 동작 목록 → 블록 수가 가장 적은 프로그램(반복은 2~10번, 안에 또 반복 가능)
  function compress(seq,canRep){
    var n=seq.length,memo={};
    function f(i,j){
      var k=i+','+j;if(memo[k])return memo[k];
      var best={cost:j-i,prog:seq.slice(i,j).map(function(t){return {t:t};})};
      if(j-i>1){
        for(var m=i+1;m<j;m++){var a=f(i,m),b=f(m,j);if(a.cost+b.cost<best.cost)best={cost:a.cost+b.cost,prog:a.prog.concat(b.prog)};}
        if(canRep){var len=j-i;
          for(var p=1;p<=len/2;p++){if(len%p)continue;var reps=len/p;if(reps>10)continue;var okk=true;
            for(var z=i+p;z<j;z++)if(seq[z]!==seq[z-p]){okk=false;break;}
            if(okk){var in1=f(i,i+p);if(1+in1.cost<best.cost)best={cost:1+in1.cost,prog:[{t:'rep',n:reps,body:in1.prog}]};}}}
      }
      memo[k]=best;return best;
    }
    return n?f(0,n):{cost:0,prog:[]};
  }
  root.CodingLevels={CHAPTERS:CHAPTERS,LEVELS:LEVELS,step:step,solve:solve,start:start,acorns:acorns,cell:cell,DX:DX,DY:DY,BLOCK:BLOCK,JUMPABLE:JUMPABLE};
})(typeof window!=='undefined'?window:globalThis);

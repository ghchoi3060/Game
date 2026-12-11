// 솔솔대국(오목) 규칙·봇 (OmokEngine). 화면과 Web Worker 양쪽에서 쓴다(함수 하나로 닫혀 있어야 toString 으로 Worker 에 넘어간다).
// 판 15×15, 칸 번호 i = 줄*15 + 칸(0줄이 위). 돌: 0 빈칸, 1 흑(먼저), 2 백. 같은 색 5개 이상 이으면 이긴다(자유룰, 금수 없음).
// 봇: ① 바로 이기는 수 ② 상대가 바로 이기는 자리 막기 ③ 후보(돌 둘레 2칸)를 "5칸 창" 점수로 줄 세워 negamax(알파베타, 시간 제한).
function OmokEngine(){
  'use strict';
  var N=15,NN=N*N,DIRS=[[0,1],[1,0],[1,1],[1,-1]];
  var COLS='ABCDEFGHJKLMNOP';   // I 는 1 과 헷갈려서 뺀다(바둑 기보 관례)
  var ROW=new Int8Array(NN),COL=new Int8Array(NN);
  for(var i=0;i<NN;i++){ROW[i]=(i/N)|0;COL[i]=i%N;}
  // 창(5칸)마다 그 창에 든 같은 색 돌 수 k 에 따른 점수. 상대 돌이 섞인 창은 0
  var W=[0,1,8,60,1000,1000000];
  var WTO=[0,1,12,150,100000],WWAIT=[0,1,10,120,3000];   // 판 전체 평가: 둘 차례 쪽(to) / 기다리는 쪽(wait)
  // 창 목록(판 전체 평가용): 방향마다 5칸이 판 안에 드는 시작점
  var WINS=[];
  for(var r=0;r<N;r++)for(var c=0;c<N;c++)DIRS.forEach(function(d){
    var er=r+d[0]*4,ec=c+d[1]*4;if(er<0||er>=N||ec<0||ec>=N)return;
    var w=[];for(var k=0;k<5;k++)w.push((r+d[0]*k)*N+c+d[1]*k);WINS.push(w);
  });

  function create(moves){var g={b:new Int8Array(NN),turn:1,ply:0,hist:[]};(moves||[]).forEach(function(m){make(g,m);});return g;}
  function make(g,i){g.b[i]=g.turn;g.hist.push(i);g.ply++;g.turn=3-g.turn;}
  function unmake(g){var i=g.hist.pop();g.b[i]=0;g.ply--;g.turn=3-g.turn;}
  function inb(r,c){return r>=0&&r<N&&c>=0&&c<N;}
  // i 에 둔 돌로 5개 이상 이어졌으면 그 줄의 칸들, 아니면 null
  function winLine(g,i){
    var col=g.b[i];if(!col)return null;
    for(var d=0;d<4;d++){var dr=DIRS[d][0],dc=DIRS[d][1],line=[i],r,c;
      for(r=ROW[i]+dr,c=COL[i]+dc;inb(r,c)&&g.b[r*N+c]===col;r+=dr,c+=dc)line.push(r*N+c);
      for(r=ROW[i]-dr,c=COL[i]-dc;inb(r,c)&&g.b[r*N+c]===col;r-=dr,c-=dc)line.unshift(r*N+c);
      if(line.length>=5)return line;}
    return null;
  }
  function full(g){return g.ply>=NN;}
  // 결과: {winner:1|2, line:[칸…]} / {winner:0} (판이 다 참) / null
  function result(g){
    if(!g.hist.length)return null;
    var last=g.hist[g.hist.length-1],l=winLine(g,last);
    if(l)return {winner:g.b[last],line:l};
    return full(g)?{winner:0}:null;
  }
  // col 이 i 에 둔다고 칠 때의 창 점수(공격력). 이미 둔 돌은 세지 않음
  function cellScore(g,i,col){
    var s=0,b=g.b;
    for(var d=0;d<4;d++){var dr=DIRS[d][0],dc=DIRS[d][1];
      for(var st=-4;st<=0;st++){var k=0,ok=true;
        for(var t=st;t<st+5;t++){var r=ROW[i]+dr*t,c=COL[i]+dc*t;if(!inb(r,c)){ok=false;break;}
          var v=t===0?col:b[r*N+c];if(v===col)k++;else if(v){ok=false;break;}}
        if(ok)s+=W[k];}}
    return s;
  }
  function makesFive(g,i,col){g.b[i]=col;var l=winLine(g,i);g.b[i]=0;return !!l;}
  // 후보: 돌 둘레 2칸 안의 빈칸(판이 비면 가운데)
  function cands(g){
    if(!g.ply)return [7*N+7];
    var seen=new Uint8Array(NN),out=[];
    for(var i=0;i<NN;i++)if(g.b[i])for(var dr=-2;dr<=2;dr++)for(var dc=-2;dc<=2;dc++){
      var r=ROW[i]+dr,c=COL[i]+dc;if(!inb(r,c))continue;var j=r*N+c;if(!g.b[j]&&!seen[j]){seen[j]=1;out.push(j);}}
    return out;
  }
  function ranked(g,defW){
    var me=g.turn,op=3-me;defW=defW==null?.9:defW;
    return cands(g).map(function(i){var a=cellScore(g,i,me),d=cellScore(g,i,op);return {i:i,a:a,d:d,s:a+d*defW};}).sort(function(x,y){return y.s-x.s;});
  }
  function evalBoard(g){   // 둘 차례 쪽에서 본 점수
    var me=g.turn,b=g.b,s=0;
    for(var w=0;w<WINS.length;w++){var x=WINS[w],m=0,o=0;
      for(var k=0;k<5;k++){var v=b[x[k]];if(v===me)m++;else if(v)o++;}
      if(m&&!o)s+=WTO[m];else if(o&&!m)s-=WWAIT[o];}
    return s;
  }
  var deadline=0,nodes=0,TIMEOUT={};
  function negamax(g,depth,alpha,beta,K){
    if(++nodes%512===0&&Date.now()>deadline)throw TIMEOUT;
    var me=g.turn,list=ranked(g);
    if(!list.length)return 0;
    for(var q=0;q<list.length;q++)if(list[q].a>=W[5])return 1e9-g.ply;   // 바로 이김
    if(depth<=0)return evalBoard(g);
    // 상대가 바로 이기는 자리가 있으면 그곳만 본다(안 막으면 짐)
    var forced=list.filter(function(x){return x.d>=W[5];});
    var use=forced.length?forced.slice(0,1):list.slice(0,K);
    var best=-Infinity;
    for(var j=0;j<use.length;j++){
      make(g,use[j].i);var v=-negamax(g,depth-1,-beta,-alpha,K);unmake(g);
      if(v>best)best=v;if(v>alpha)alpha=v;if(alpha>=beta)break;
    }
    return best;
  }
  // opts: {depth, K, noise(0~1: 상위 후보 중 무작위로 고를 정도), miss(막기를 놓칠 확률), defW, time(ms)}
  function bestMove(g,opts){
    opts=opts||{};var me=g.turn,list=ranked(g,opts.defW);
    if(!list.length)return -1;
    if(g.ply===0)return 7*N+7;
    for(var q=0;q<list.length;q++)if(list[q].a>=W[5])return list[q].i;   // ① 이기는 수
    var block=list.filter(function(x){return x.d>=W[5];});                // ② 막기
    if(block.length&&!(opts.miss&&Math.random()<opts.miss))return block[0].i;
    var depth=opts.depth||0;
    if(depth<=0||list.length===1){
      var n=Math.max(1,Math.min(list.length,1+Math.round((opts.noise||0)*8)));
      // 낮은 레벨: 상위 n 개 중 점수가 너무 낮지 않은 것에서 무작위
      var pool=list.slice(0,n).filter(function(x){return x.s>=list[0].s*.25;});
      return pool[Math.floor(Math.random()*pool.length)].i;
    }
    var K=opts.K||10,top=list.slice(0,K),bestI=top[0].i;
    deadline=Date.now()+(opts.time||1500);nodes=0;
    try{
      for(var d=1;d<=depth;d++){   // 깊이를 늘려 가며, 시간이 다 되면 마지막으로 끝난 깊이의 수
        var alpha=-Infinity,cur=top[0].i,curV=-Infinity;
        for(var j=0;j<top.length;j++){
          make(g,top[j].i);var v=-negamax(g,d-1,-Infinity,-alpha,K);unmake(g);
          if(v>curV){curV=v;cur=top[j].i;}if(v>alpha)alpha=v;
        }
        bestI=cur;
        // 다음 깊이는 좋았던 수부터
        top.sort(function(x,y){return x.i===cur?-1:y.i===cur?1:0;});
        if(curV>=1e8)break;
      }
    }catch(e){if(e!==TIMEOUT)throw e;while(g.ply>opts._base)unmake(g);}   // 시간이 다 되면 탐색 중 둔 돌을 걷어 낸다
    return bestI;
  }
  function sqName(i){return COLS[COL[i]]+(N-ROW[i]);}
  function pos(g){return g.hist.join(',');}
  function fromPos(s){return create(s?s.split(',').map(Number):[]);}
  return {N:N,NN:NN,ROW:ROW,COL:COL,create:create,make:make,unmake:unmake,winLine:winLine,result:result,full:full,cands:cands,ranked:ranked,cellScore:cellScore,makesFive:makesFive,
    bestMove:function(g,o){o=o||{};o._base=g.ply;return bestMove(g,o);},sqName:sqName,pos:pos,fromPos:fromPos,evalBoard:evalBoard};
}

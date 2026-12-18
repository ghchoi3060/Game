// 내 사진으로 색칠(시험판, 2026-12-18): 사진을 폰 안에서 숫자 색칠 그림으로 바꾸고, 그 폰(IndexedDB)에만 저장한다.
// 서버로 올라가지 않는다(cloud.js 는 localStorage 의 color.* 만 올림). 원본 사진은 저장하지 않고 바꾼 결과만 둔다.
// 바꾸는 법(AI 없음): 줄이기 → 흐리게 → 색 묶기(k-means, Lab) → 잡티 다듬기 → 같은 색 덩어리 = 칸 → 작은 칸은 옆 칸에 합치기 → 칸 경계 = 선.
// 결과는 게임 그림과 같은 모양 {J:{w,h,pal,r}, ids:Uint16Array(0 = 선)} 이라 색칠판이 그대로 쓴다.
(function(){
'use strict';
// 난이도별: 긴 변(점), 색 수, 칸 최소 넓이(점), 칸 최소 두께(반지름, 점 — 가늘고 긴 칸·안 보이는 칸을 막음), 흐림 정도
var LV={easy:{L:640,k:7,minA:2600,minR:12,blur:4},normal:{L:820,k:13,minA:900,minR:8,blur:3},adv:{L:1000,k:20,minA:420,minR:7,blur:2},hard:{L:1200,k:28,minA:240,minR:5.5,blur:1.5}};

function srgb2lin(c){c/=255;return c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4);}
function toLab(r,g,b){
  r=srgb2lin(r);g=srgb2lin(g);b=srgb2lin(b);
  var x=(r*0.4124+g*0.3576+b*0.1805)/0.95047,y=r*0.2126+g*0.7152+b*0.0722,z=(r*0.0193+g*0.1192+b*0.9505)/1.08883;
  function f(t){return t>0.008856?Math.cbrt(t):7.787*t+16/116;}
  var fx=f(x),fy=f(y),fz=f(z);return [116*fy-16,500*(fx-fy),200*(fy-fz)];
}
function hex(c){return '#'+c.map(function(v){v=Math.max(0,Math.min(255,Math.round(v)));return (v<16?'0':'')+v.toString(16);}).join('');}
function tick(){return new Promise(function(r){setTimeout(r,0);});}

async function convert(file,lv,onStep){
  var P=LV[lv]||LV.normal,step=onStep||function(){};
  step('사진을 읽는 중…');
  var bmp=await createImageBitmap(file,{imageOrientation:'from-image'});
  var s=Math.min(1,P.L/Math.max(bmp.width,bmp.height)),w=Math.max(8,Math.round(bmp.width*s)),h=Math.max(8,Math.round(bmp.height*s)),N=w*h;
  var c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d',{willReadFrequently:true});
  g.filter='blur('+P.blur+'px) saturate(1.25)';g.drawImage(bmp,0,0,w,h);g.filter='none';bmp.close&&bmp.close();
  var d=g.getImageData(0,0,w,h).data;
  await tick();step('색을 고르는 중…');
  // Lab 으로
  var lab=new Float32Array(N*3);for(var i=0;i<N;i++){var L=toLab(d[i*4],d[i*4+1],d[i*4+2]);lab[i*3]=L[0];lab[i*3+1]=L[1];lab[i*3+2]=L[2];}
  // k-means(표본 2만 점, k-means++ 시작)
  var K=P.k,S=Math.min(N,20000),smp=new Int32Array(S);for(i=0;i<S;i++)smp[i]=Math.floor(Math.random()*N);
  var cen=new Float32Array(K*3),dist=new Float32Array(S).fill(1e9);
  var first=smp[0];cen[0]=lab[first*3];cen[1]=lab[first*3+1];cen[2]=lab[first*3+2];
  for(var k=1;k<K;k++){var tot=0;for(i=0;i<S;i++){var p=smp[i]*3,dd=sq(lab,p,cen,(k-1)*3);if(dd<dist[i])dist[i]=dd;tot+=dist[i];}
    var r=Math.random()*tot,j=0;for(;j<S-1;j++){r-=dist[j];if(r<=0)break;}var q=smp[j]*3;cen[k*3]=lab[q];cen[k*3+1]=lab[q+1];cen[k*3+2]=lab[q+2];}
  for(var it=0;it<12;it++){var sum=new Float64Array(K*3),cn=new Int32Array(K);
    for(i=0;i<S;i++){p=smp[i]*3;var b=near(lab,p,cen,K);sum[b*3]+=lab[p];sum[b*3+1]+=lab[p+1];sum[b*3+2]+=lab[p+2];cn[b]++;}
    for(k=0;k<K;k++)if(cn[k]){cen[k*3]=sum[k*3]/cn[k];cen[k*3+1]=sum[k*3+1]/cn[k];cen[k*3+2]=sum[k*3+2]/cn[k];}}
  // 모든 점에 가장 가까운 색
  var lab2=new Uint8Array(N);for(i=0;i<N;i++)lab2[i]=near(lab,i*3,cen,K);
  await tick();step('칸을 나누는 중…');
  // 잡티 다듬기: 3x3 다수결 두 번
  for(var pass=0;pass<2;pass++){var nl=lab2.slice(),cnt=new Int32Array(K);
    for(var y=1;y<h-1;y++)for(var x=1;x<w-1;x++){var o=y*w+x;cnt.fill(0);var best=lab2[o],bc=0;
      for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){var v=lab2[o+dy*w+dx];if(++cnt[v]>bc){bc=cnt[v];best=v;}}
      if(bc>=5)nl[o]=best;}
    lab2=nl;}
  // 작은 덩어리(넓이가 작거나, 가늘어서 글자가 안 들어가는 것)는 가장 많이 맞닿은 옆 색으로(여러 번)
  var comp=new Int32Array(N),stack=new Int32Array(N),bd=new Uint16Array(N);
  for(pass=0;pass<14;pass++){
    var nc=label(lab2,comp,stack,w,h),area=new Int32Array(nc);for(i=0;i<N;i++)area[comp[i]]++;
    // 두께: 다른 덩어리와 맞닿은 점에서 가장 먼 거리
    for(i=0;i<N;i++){x=i%w;var cc0=comp[i];bd[i]=((x>0&&comp[i-1]!==cc0)||(x<w-1&&comp[i+1]!==cc0)||(i>=w&&comp[i-w]!==cc0)||(i+w<N&&comp[i+w]!==cc0))?0:1;}
    var dd0=distT(bd,w,h),thk=new Float32Array(nc);for(i=0;i<N;i++)if(dd0[i]>thk[comp[i]])thk[comp[i]]=dd0[i];
    var isSmall=new Uint8Array(nc);for(k=0;k<nc;k++)isSmall[k]=area[k]<P.minA||thk[k]<P.minR?1:0;
    var small=0,best2=new Int32Array(nc).fill(-1),tally={};
    for(i=0;i<N;i++){var ci=comp[i];if(!isSmall[ci])continue;x=i%w;
      var nb=[x>0?i-1:-1,x<w-1?i+1:-1,i>=w?i-w:-1,i+w<N?i+w:-1];
      for(var t=0;t<4;t++){var n2=nb[t];if(n2<0||comp[n2]===ci)continue;var key=ci*64+lab2[n2];tally[key]=(tally[key]||0)+1;}}
    var bestCnt={};for(var key2 in tally){var ci2=(key2/64)|0,col=key2%64;if(!(ci2 in bestCnt)||tally[key2]>bestCnt[ci2]){bestCnt[ci2]=tally[key2];best2[ci2]=col;}}
    for(i=0;i<N;i++){ci=comp[i];if(isSmall[ci]&&best2[ci]>=0){lab2[i]=best2[ci];small++;}}
    if(!small)break;
    if(pass%2===1)await tick();
  }
  nc=label(lab2,comp,stack,w,h);
  await tick();step('선을 긋는 중…');
  // 선: 오른쪽·아래가 다른 칸이면 선(두께 1~2점). 긴 변이 900 넘으면 두껍게
  var ids=new Uint16Array(N),thick=Math.max(w,h)>900?2:1;
  for(i=0;i<N;i++)ids[i]=comp[i]+1;
  for(y=0;y<h;y++)for(x=0;x<w;x++){o=y*w+x;var cc=comp[o];
    if((x<w-1&&comp[o+1]!==cc)||(y<h-1&&comp[o+w]!==cc)){ids[o]=0;if(thick>1){if(x<w-1)ids[o+1]=0;if(y<h-1)ids[o+w]=0;}}}
  // 바깥 테두리도 선
  for(x=0;x<w;x++){ids[x]=0;ids[N-w+x]=0;}for(y=0;y<h;y++){ids[y*w]=0;ids[y*w+w-1]=0;}
  // 칸 다시 번호(선만 남아 빈 칸은 뺌), 글자 자리 = 칸 안에서 선에서 가장 먼 점
  var map=new Int32Array(nc+2).fill(-1),n=0,n2c=0;
  var dt=distT(ids,w,h);
  var bestD=new Float32Array(nc+2),bestP=new Int32Array(nc+2).fill(-1);
  for(i=0;i<N;i++){var id=ids[i];if(!id)continue;if(dt[i]>bestD[id]){bestD[id]=dt[i];bestP[id]=i;}}
  // 선을 긋고도 너무 가는 칸은 미리 칠해 둔다(고정 칸: 번호 없음, 칠하지 않아도 됨)
  var r2=[];
  for(var old=1;old<=nc;old++){if(bestP[old]<0)continue;map[old]=++n;var pp=bestP[old],fix=bestD[old]<P.minR*0.7;
    var e=[lab2[pp],pp%w,(pp/w)|0,Math.round(Math.max(3,bestD[old]*0.9)*10)/10];if(fix){e.push(1);}else n2c++;r2.push(e);}
  for(i=0;i<N;i++)if(ids[i])ids[i]=map[ids[i]]>0?map[ids[i]]:0;
  // 실제로 쓰인 색만 팔레트로(밝기 순)
  var used={};r2.forEach(function(e){used[e[0]]=1;});
  var cols=Object.keys(used).map(Number).map(function(k){return {k:k,lab:[cen[k*3],cen[k*3+1],cen[k*3+2]]};}).sort(function(a,b){return b.lab[0]-a.lab[0];});
  var remap={},pal=cols.map(function(o,ix){remap[o.k]=ix;return hex(labToRgb(o.lab));});
  r2.forEach(function(e){e[0]=remap[e[0]];});
  return {J:{w:w,h:h,pal:pal,r:r2},ids:ids,n:n2c};
}
function sq(a,p,c,q){var x=a[p]-c[q],y=a[p+1]-c[q+1],z=a[p+2]-c[q+2];return x*x+y*y+z*z;}
function near(a,p,c,K){var b=0,bd=1e18;for(var k=0;k<K;k++){var x=a[p]-c[k*3],y=a[p+1]-c[k*3+1],z=a[p+2]-c[k*3+2],dd=x*x+y*y+z*z;if(dd<bd){bd=dd;b=k;}}return b;}
function label(lab,comp,stack,w,h){var N=w*h,nc=0;comp.fill(-1);
  for(var s=0;s<N;s++){if(comp[s]>=0)continue;var v=lab[s],sp=0;stack[sp++]=s;comp[s]=nc;
    while(sp){var i=stack[--sp],x=i%w;
      if(x>0&&comp[i-1]<0&&lab[i-1]===v){comp[i-1]=nc;stack[sp++]=i-1;}
      if(x<w-1&&comp[i+1]<0&&lab[i+1]===v){comp[i+1]=nc;stack[sp++]=i+1;}
      if(i>=w&&comp[i-w]<0&&lab[i-w]===v){comp[i-w]=nc;stack[sp++]=i-w;}
      if(i+w<N&&comp[i+w]<0&&lab[i+w]===v){comp[i+w]=nc;stack[sp++]=i+w;}}
    nc++;}
  return nc;}
// 선(0)·다른 칸까지 거리(체임퍼 3-4, 점 단위)
function distT(ids,w,h){var N=w*h,D=new Float32Array(N),INF=1e9,x,y,i;
  for(i=0;i<N;i++)D[i]=ids[i]?INF:0;
  for(y=0;y<h;y++)for(x=0;x<w;x++){i=y*w+x;if(!D[i])continue;var v=D[i];
    if(x>0)v=Math.min(v,D[i-1]+3);if(y>0){v=Math.min(v,D[i-w]+3);if(x>0)v=Math.min(v,D[i-w-1]+4);if(x<w-1)v=Math.min(v,D[i-w+1]+4);}D[i]=v;}
  for(y=h-1;y>=0;y--)for(x=w-1;x>=0;x--){i=y*w+x;if(!D[i])continue;v=D[i];
    if(x<w-1)v=Math.min(v,D[i+1]+3);if(y<h-1){v=Math.min(v,D[i+w]+3);if(x<w-1)v=Math.min(v,D[i+w+1]+4);if(x>0)v=Math.min(v,D[i+w-1]+4);}D[i]=v;}
  for(i=0;i<N;i++)D[i]/=3;return D;}
function labToRgb(l){var fy=(l[0]+16)/116,fx=fy+l[1]/500,fz=fy-l[2]/200;
  function f(t){return t>0.206893?t*t*t:(t-16/116)/7.787;}
  var x=f(fx)*0.95047,y=f(fy),z=f(fz)*1.08883;
  var r=x*3.2406-y*1.5372-z*0.4986,g=-x*0.9689+y*1.8758+z*0.0415,b=x*0.0557-y*0.2040+z*1.0570;
  function gm(c){c=c<=0.0031308?12.92*c:1.055*Math.pow(c,1/2.4)-0.055;return c*255;}
  return [gm(r),gm(g),gm(b)];}

// ---------- 이 폰에만 저장(IndexedDB) ----------
var DB='solsol-color-my',ST='pics';
function db(){return new Promise(function(res,rej){var q=indexedDB.open(DB,1);q.onupgradeneeded=function(){q.result.createObjectStore(ST,{keyPath:'id'});};q.onsuccess=function(){res(q.result);};q.onerror=function(){rej(q.error);};});}
function tx(mode,fn){return db().then(function(d){return new Promise(function(res,rej){var t=d.transaction(ST,mode),s=t.objectStore(ST),out=fn(s);t.oncomplete=function(){res(out&&out.result!==undefined?out.result:out);};t.onerror=function(){rej(t.error);};});});}
function all(){return tx('readonly',function(s){return s.getAll();});}
function put(rec){return tx('readwrite',function(s){s.put(rec);});}
function del(id){return tx('readwrite',function(s){s.delete(id);});}

window.COLOR_PHOTO={convert:convert,all:all,put:put,del:del,LV:LV};
})();

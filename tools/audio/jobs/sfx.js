// [이름, 파일, 시작, 끝, 음높이 잴지, 크기 목표 dB(RMS), 볼륨]
const CUT=[['xylo','s4.mp4',.44,1.0,1,-16],['bell','s4.mp4',2.48,3.75,1,-18],['sparkle','s4.mp4',4.48,5.75,0,-20],['fanfare','s4.mp4',6.10,7.80,0,-17],['cheer','s4.mp4',7.92,10.0,0,-20],
 ['whoosh','s3.mp4',.12,1.88,0,-20],['boom','s3.mp4',2.88,3.40,0,-14],['fall','s3.mp4',4.50,6.75,0,-19],['buzz','s3.mp4',7.04,7.95,0,-18],['coin','s3.mp4',8.58,9.95,1,-17]];
job(async()=>{const s=document.createElement('script');s.src='/spritejs';await new Promise(r=>{s.onload=r;document.head.append(s)});
 const src={},clips=[],info=[];for(const c of CUT){if(!src[c[1]])src[c[1]]=mono(await load(c[1]));const x0=src[c[1]];
  let x=x0.slice(Math.round(c[2]*SR),Math.round(c[3]*SR));const HP={xylo:300,bell:400,sparkle:400,coin:300,fanfare:150,buzz:60};if(HP[c[0]])x=highpass(x,HP[c[0]]);x=trim(x,.004,.008,.05);x=fade(x,.003,Math.min(.25,x.length/SR*.3));x=norm(x,-2,c[5]);
  let midi=null;if(c[4]){let k=0,mx=0;for(let i=0;i<x.length;i++)if(Math.abs(x[i])>mx){mx=Math.abs(x[i]);k=i}const N=8192,re=new Float64Array(N),im=new Float64Array(N);for(let i=0;i<N;i++)re[i]=(x[k+400+i]||0)*(.5-.5*Math.cos(2*Math.PI*i/N));fft(re,im);
   const mag=[];for(let i=0;i<N/2;i++)mag.push(Math.hypot(re[i],im[i]));let p=20;for(let i=20;i<N/2;i++)if(mag[i]>mag[p])p=i;const a=mag[p-1],b=mag[p],cc=mag[p+1],d=.5*(a-cc)/(a-2*b+cc),f=(p+d)*SR/N;
   // 가장 센 성분이 배음일 수 있어 1/2, 1/3 자리도 본다
   const peaks=[];for(let i=21;i<N/2-1;i++)if(mag[i]>mag[i-1]&&mag[i]>mag[i+1]&&mag[i]>b*.12)peaks.push((i*SR/N).toFixed(0)+':'+(mag[i]/b).toFixed(2));
   midi=+(69+12*Math.log2(f/440)).toFixed(2);info.push(c[0]+' '+f.toFixed(1)+'Hz midi '+midi+' peaks '+peaks.slice(0,8).join(' '));}
  clips.push({name:c[0],x,midi,vol:1});}
 const r=await sprite(clips,96);await save('sfx.aac',r.blob);await save('sfx-map.json',JSON.stringify(r.map));await log(info.join('\n'));await log((r.blob.size/1024|0)+'KB',JSON.stringify(r.map));
 const all=new Float32Array(clips.reduce((n,c)=>n+c.x.length+8820,0));let at=0;for(const c of clips){all.set(c.x,at);at+=c.x.length+8820}await save('sp-sfx.png',await spectro(all,0,all.length/SR,1400,260,'sfx cut'));});

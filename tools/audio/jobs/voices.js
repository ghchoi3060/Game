job(async()=>{const s=document.createElement('script');s.src='/spritejs';await new Promise(r=>{s.onload=r;document.head.append(s)});
 const V=await(await fetch('/src/voices.json')).json(),clips=[];
 for(const v of V){const b=Uint8Array.from(atob(v.data),c=>c.charCodeAt(0)),p=new Int16Array(b.buffer,0,b.length>>1),x=new Float32Array(p.length);for(let i=0;i<p.length;i++)x[i]=p[i]/32768;
  let y=resample(x,24000);y=trim(y,.015,.03,.12);y=fade(y,.005,.06);y=norm(y,-1.5,-13);clips.push({name:v.phrase,x:y});}
 const r=await sprite(clips,96);await save('voices.aac',r.blob);await save('voice-map.json',JSON.stringify(r.map));
 // 확인: 다시 디코드해서 첫 소리 자리 비교
 const d=await AC.decodeAudioData(await r.blob.arrayBuffer()),c=d.getChannelData(0);let i=0;while(i<c.length&&Math.abs(c[i])<.02)i++;
 await log('voices',(r.blob.size/1024|0)+'KB',d.duration.toFixed(2)+'s','first',r.map._first,'decoded',(i/SR).toFixed(5));});

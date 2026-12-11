// 솔솔학습(영어·일본어) 읽어 주기 음성 묶음. 원본 폴더에 <key>-voice.json (Canvas 앱: [{phrase, data(24kHz PCM base64)}], 천천히는 phrase 앞에 "~")
// 결과: <key>-voice.aac, <key>-voice-map.json → tools/lang/voice.js 가 영어/·일본어/ 에 voice.aac·voice-map.js 로 넣는다
job(async()=>{const s=document.createElement('script');s.src='/spritejs';await new Promise(r=>{s.onload=r;document.head.append(s)});
 for(const f of FILES.filter(n=>/-voice\.json$/.test(n))){const key=f.replace('-voice.json','');
  const V=await(await fetch('/src/'+f)).json(),clips=[];
  for(const v of V){if(!v.data)continue;const b=Uint8Array.from(atob(v.data),c=>c.charCodeAt(0)),p=new Int16Array(b.buffer,0,b.length>>1),x=new Float32Array(p.length);for(let i=0;i<p.length;i++)x[i]=p[i]/32768;
   let y=resample(x,24000);y=trim(y,.012,.04,.12);y=fade(y,.005,.05);y=norm(y,-1.5,-16);clips.push({name:v.phrase,x:y});}
  const r=await sprite(clips,96);await save(key+'-voice.aac',r.blob);await save(key+'-voice-map.json',JSON.stringify(r.map));
  await log(key,clips.length,'clips',(r.blob.size/1024|0)+'KB');}});

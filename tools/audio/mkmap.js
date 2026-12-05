const fs=require('fs'),d=process.argv[2],o=process.argv[3];const r=f=>JSON.parse(fs.readFileSync(d+'/'+f,'utf8'));
const mm=r('music-map.json'),music={};for(const k in mm)music['bgm-'+k]=mm[k].L/44100;
const txt='// 자동 생성(tools/audio): 소리 묶음 안의 자리. 직접 고치지 않는다\nwindow.SOLSOL_SFX_MAP='+JSON.stringify(r('sfx-map.json'))+';\nwindow.SOLSOL_VOICE_MAP='+JSON.stringify(r('voice-map.json'))+';\nwindow.SOLSOL_MUSIC_MAP='+JSON.stringify(music)+';\n';
fs.writeFileSync(o,txt);console.log(txt.length);

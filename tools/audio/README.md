# 게임 소리 만들기 (재미나이)

블록·계단·숨은그림·빙고의 배경음악·효과음·감탄 음성은 전부 재미나이(Gemini 앱)로 만든 소리다(2026-12-05).
게임은 `common/sound.js` 로 `common/sounds/*.aac` 를 튼다. **화면을 떠나거나 가려지면(pagehide·visibilitychange) sound.js 가 소리를 모두 멈추고(AudioContext suspend + speechSynthesis 취소) 돌아오면 다시 튼다**(2026-12-11 사용자: 영어 → 체스 → 게임 모음에서 영어 소리가 뒤에서 남). 게임이 일시정지로 멈춰 둔 소리는 `SolsolSound.hold=true` 로 두면 돌아와도 안 튼다(리듬). 소리 묶음 안의 자리는 `common/sound-map.js`(자동 생성).

## 파일

| 파일 | 내용 | 원본 |
|---|---|---|
| `bgm-block.aac` | 블록 배경음악 | 음악 만들기 "One Last Move" |
| `bgm-bunny/cat/bear/chick/puppy/panda.aac` | 계단 캐릭터별 곡 | 음악 만들기 (곡마다 프롬프트 아래) |
| `bgm-game/toon/movie.aac` | 숨은그림 장르별 곡 | 음악 만들기 |
| `bgm-color1~4.aac` | 색칠 배경음악(번갈아, 2026-12-13) | 음악 만들기, 원본 `tools/coloring/music-src/m-color*.mp3`(git 제외). `sound-map.js` 의 MUSIC_MAP 에는 손으로 더했다 — `mkmap.js` 를 다시 돌리면 결과 폴더의 music-map.json 에 color 곡도 있어야 한다 |
| `bgm-hide1~3.aac` | 숨은그림 배경음악(번갈아, 2026-12-13) | 음악 만들기, 원본 `tools/audio/music-src/m-hide*.mp3`(git 제외). MUSIC_MAP 에 손으로 더했다(color 와 같음) |
| `sfx.aac` | 효과음 10개 묶음: xylo bell sparkle fanfare cheer whoosh boom fall buzz coin | 동영상 만들기(Veo) 2편의 소리 |
| `voices.aac` | 감탄 음성 54개 묶음(Great!·Amazing!·Oh yeah! …) | Canvas 앱 + Gemini TTS(목소리 Puck) |

배경음악 파일은 `[앞 0.5초][반복 구간][뒤 0.5초]` 이고, 앞뒤 0.5초는 반복 구간의 끝/처음과 같은 소리다(파일 전체가 반복 구간 주기로 이어짐).
그래서 기기마다 AAC 디코더 지연이 달라도 이음새가 튀지 않는다. 반복 구간 길이는 `SOLSOL_MUSIC_MAP` (샘플 단위로 정확한 값, 반올림하면 이음새에서 몇 샘플 어긋난다).
묶음 파일(sfx, voices)은 기기에서 디코드한 뒤 첫 소리 자리를 재서 지연을 맞춘다(`_first`, `_th`).

## 재미나이에서 만드는 법

- **음악**: 도구 → 음악 만들기, 길이 "짧게"(약 60~70초 곡이 나온다. 2026-12-13 은 기본 길이로 약 3분 곡). 프롬프트가 길면("kids", "no vocals" 등을 더 넣으면) "Music generation could not complete" 가 자주 났다 — 아래 틀처럼 짧게. 보낼 땐 Enter 가 안 먹을 때가 있어 보내기 버튼을 누른다. 트랙 다운로드 → "오디오만 MP3".
  프롬프트 틀: `Create an instrumental track: <주제>, <장르> for a kids … game, <BPM> BPM, <조>. <악기들>. High energy from the first beat to the last, steady tempo, no fade out.`
  - 블록: upbeat joyful casual puzzle, 140 BPM C major, marimba·synth·claps
  - 계단: bunny bubblegum pop 136 / cat funk 122 Am / bear polka 140 F / chick 8-bit chiptune 150 G / puppy pop punk 144 G / panda disco 126 Am
  - 숨은그림: toy block town electro pop 138 F / cartoon school whistling 120 C / treasure adventure movie 126 Am→C
  - 숨은그림 2차(2026-12-13): magnifying glass detective sneaky jazz pop 112 F / sunny picnic treasure hunt bouncy ska pop 132 G / magical forest search whimsical celtic folk 124 D — 셋 다 한 번에 됨
  - 한 번에 효과음 여러 개를 요청하면 "limit for this turn" 으로 거절되거나 박자 있는 곡으로 엮여 나와서 효과음엔 못 썼다. 음성(노래 가사)도 노래처럼 이어져서 못 썼다.
- **효과음**: 도구 → 동영상 만들기. 소리가 같이 나오는 10초 영상에 "Second 0-2: … WHOOSH. Second 2.5-4: … BOOM …" 처럼 초마다 소리 하나씩, `Audio: no music, no voices, only clean loud isolated sound effects, each followed by silence` 를 적으면 요청한 시간대에 따로따로 깨끗하게 나왔다.
  1편: 슝·쿵·미끄럼 피리(떨어짐)·땡(틀림)·동전. 2편: 실로폰 한 음·종 딩·마법 반짝·트럼펫 팡파르·환호.
- **음성**: 도구 → Canvas 로 "Gemini API TTS(gemini-2.5-flash-preview-tts) 로 문구마다 음성을 만드는 앱" 을 만들게 하고, 앱 안에서 Generate all → Download JSON(문구별 24kHz PCM base64). 프롬프트: `Say as a super excited, energetic arcade game announcer, shouting with joy, fast and punchy: <문구>`, 목소리 Puck. 53개가 1분 안에 끝났다.
- 다운로드는 `.crdownload` 로 남는다(크기가 다 찼는지 확인 후 사용). 여러 개를 연달아 받다 보면 다운로드가 안 될 때가 있는데, 페이지를 새로고침하면 다시 된다.
- AI Studio(aistudio.google.com)는 브라우저 도구에서 열 수 없었다.

## 자르고 묶기 (이 PC: node·ffmpeg 없음 → headless Chrome)

```
ELECTRON_RUN_AS_NODE=1 Code.exe tools/audio/run.mjs tools/audio/jobs/<작업>.js <원본 폴더> <결과 폴더>
```

원본 폴더에 `m-<이름>.mp3`(음악), `voices.json`(Canvas 앱), `s3.mp4`·`s4.mp4`(효과음 영상 1·2편)를 둔다.

- `jobs/loops.js` (+ `loop.js`): 곡마다 반복 구간 찾기. 50ms 스펙트럼으로 모든 (시작, 끝) 쌍을 비교 → 상위 후보 중 박자(onset) 어긋남 10ms 이하·앞뒤 소리 크기 차 1.5dB 이하인 것 → 끝점을 파형 상관으로 샘플 단위 맞춤 → 60ms 겹치기 → -17dB 로 맞춰 AAC 96kbps. `music-map.json` 저장.
- `jobs/sfx.js` (+ `sprite.js`): 영상 소리에서 시간대별로 잘라 저역 웅웅거림을 걸러(high-pass) 크기 맞춤, 음 있는 소리(xylo bell coin)는 음높이(MIDI)를 재서 지도에 넣는다. 게임은 `sfx(name,{midi})` 로 재생 속도를 바꿔 원하는 음을 낸다.
- `jobs/voices.js`: 음성 앞뒤 무음 자르기·크기 맞춤 → 0.35초 쉼으로 이어 `voices.aac`.
- `mkmap.js <결과 폴더> common/sound-map.js`: 지도 파일 만들기.
- 이 PC의 AAC 인코더(WebCodecs)는 96kbps 아래를 지원하지 않는다.
- 확인: `tools/test/test-sound.mjs` (게임 4개에서 파일 받기·재생·음악, 감탄 문구가 음성 묶음에 다 있는지, 곡 길이).
  소리를 바꾸면 `common/sound.js` 의 `V` 와 게임 html 의 `sound-map.js?v=`·`sound.js?v=` 를 올린다.

## 리듬 곡 (리듬/songs)

리듬 게임은 곡 하나를 처음부터 끝까지 한 번 튼다(반복 없음). 곡마다 `<id>.aac`(128kbps) + `<id>.json`(채보).

```
ELECTRON_RUN_AS_NODE=1 Code.exe tools/audio/run.mjs tools/audio/jobs/rhythm.js <원본 폴더> <결과 폴더>   (#sunny,disco 처럼 주소 뒤에 붙이면 일부만 — 지금은 전체)
```

- 원본: 재미나이 곡 `g-<id>.mp3`, 무료 곡 `f-<id>.ogg|mp3`. 목록·예상 BPM·템포 찾는 범위는 `jobs/rhythm.js` 의 SONGS.
- `chart.js`: 1) FFT 1024/256 스펙트럼 변화량을 저(~200Hz)·중(~2.5kHz)·고 3대역으로 2) 접어 보기로 템포(예상 BPM ×범위 안에서 0.02 간격) → 동적 계획법 박 추적 → 앞뒤 8박 직선 맞춤으로 박마다 흔들림 제거. 시간은 분석 창 가운데(+11.6ms) 기준 3) 16분음표 칸마다 세기(±4초 상위 10% 로 나눠 조용한 구간도 고르게) 4) 난이도별 초당 노트 수(쉬움 1.5·보통 3·어려움 5.2)를 마디마다 할당량으로 — 마디 소리 크기에 따라 0.45~1.25배 5) 줄은 소리 높낮이(스펙트럼 무게중심 사분위) + 같은 줄 연타 간격 제한, 롱노트(소리가 이어지는 곳), 동시 노트(마디 첫 박 센 소리).
- 맞는지 확인: 게임이 쓰는 AAC 를 디코드해서 노트 시간을 ±40ms 밀어 보며 스펙트럼 변화량 합이 가장 큰 곳 → 2026-12-06 무료 곡 3개 ±20ms 안, 재미나이 곡 6개 -10~-25ms(분석 창 기준 차이 포함). PERFECT 창은 ±45ms.
- 무료 곡: OpenGameArt 의 **CC0** 곡만(2026-12-06): Shine Blitz(zesona/Chris Murphy), Hella Bumps(The Cynic Project / pixelsphere.org), Upbeat Chiptune Theme(nihilocrat). 출처 표시 의무는 없지만 설명서 곡 정보에 적었다.
- 재미나이 곡 프롬프트(음악 만들기, 길이 "표준"): `Create an instrumental track for a cute mobile rhythm game stage called "<이름>": <장르>, <BPM> BPM, <조>, 4/4. Crisp kick on every beat, clear clap on 2 and 4, <악기> with very clear rhythmic notes. Short drum intro, steady groove with a catchy hook, clean final hit at the end. Steady tempo, no fade out, no vocals.` 박자가 또렷한 악기를 적어야 채보가 잘 나온다.
- 재미나이는 요청 BPM 과 5~10% 다르게 만들기도 한다(150 → 160). 그래서 SONGS 의 템포 찾기 범위를 0.9~1.1 배로 둔다.
- 전래 민요 편곡 프롬프트: 위 틀에 `an upbeat ... arrangement of the traditional Korean folk song <곡> (public domain melody)` + `Play the well-known <곡> melody clearly on <국악기> and <신스/마림바>` (2026-12-06 아리랑·도라지타령·옹헤야).
- 다운로드: 재미나이 다운로드 버튼이 여러 번 누르면 저장을 안 할 때가 있다. 그때는 페이지가 받은 MP3(usercontent.google.com 응답)를 Blob 으로 a[download] 저장.

## 리듬 피버 타임 소리·그림 (리듬/fever.*)

- 소리: 동영상 만들기(Veo) 10초 한 편. 프롬프트 핵심: `Audio timeline, each sound clean, loud and isolated, followed by silence: Second 0-1.8: a fast rising synth riser WHOOSH. Second 2-3.5: a big exciting festive hit - punchy drum boom with bright brass stab and sparkly chimes. Second 4.5-6: an excited arcade game announcer shouts "FEVER TIME!" once. Second 7-8: a short happy crowd cheer "Yeah!". Second 8.8-9.8: a descending synth power-down sound. Audio: no music, no background noise ...` → 실제로 0~2 차오름, 2 쾅(4.5 까지 울림), 4.6~6 음성, 7~8.6 환호, 9~10 내려가는 소리로 나왔다(2026-12-06).
- `jobs/fever.js`: 원본 폴더에 `fever.mp4`(위 동영상), `fever-bg.png`(이미지). 구간마다 잘라 크기 맞춤 → `fever.aac` + `fever.json`, 그림은 가로 720 `fever.jpg`. 스펙트로그램 `fever-spec.png` 로 구간을 확인하고 PARTS 를 고친다.
- 그림: 이미지 만들기. `Vertical 9:16 background image for the FEVER TIME mode of a cute mobile rhythm game: ... neon rainbow light rays bursting outward from the lower center ... slightly darker in the center so game notes stay readable. Flat glossy cartoon style. No text, no letters, no characters, no logos.`
- 동영상 만들기를 고를 때 예시 카드(템플릿)가 같이 붙을 수 있다 → 입력창 위 카드의 close 를 눌러 떼고 보낸다.

## 둘째 효과음 묶음 (sfx2.aac, 2026-12-07)

- `tock clack alert pop fwip`(보드게임: 나무 말 딱, 잡기 딱딱, 딩동, 뽁, 깃발 휙) + `rise arp levelup crowd tada`(칭찬: 반짝 올라감, 딩딩딩, 레벨업, 아이들 환호, 짜잔).
- 동영상 만들기 2편, 앞의 효과음 프롬프트와 같은 틀(초마다 소리 하나, `Audio: no music, no voices…`). `jobs/sfx2.js` 로 잘라 `sfx2.aac` + `SOLSOL_SFX2_MAP`(sound-map.js 맨 아래에 붙임 — mkmap.js 로 다시 만들면 다시 붙인다).
- 동영상 다운로드가 Edge 에서 막힐 때: 페이지에서 소리를 24kHz 16비트로 PNG 픽셀에 담아 클립보드로 옮기고 PC 에서 그림으로 저장 → `jobs/sfx2.js` 가 `<이름>.png` 를 소리로 되돌린다.
- `sound.js`: 첫 묶음에 없는 이름은 둘째 묶음(`sfx2`, `voices2`)에서 찾는다. 음성 묶음에 아직 없는 문구(Check!, Bingo! 등)는 `VFALL` 의 비슷한 기존 음성으로 대신한다.
- 칭찬 효과음: 블록·숨은그림·계단 `sayPraise` 에서 세기에 따라 `rise` → `arp` → `levelup`+`crowd`, 리듬 콤보 이정표 `arp`/`levelup`, 빙고 줄 완성 `arp`+칭찬, 빙고 승리 `tada`+`crowd`+"Bingo!".
- 새 감탄 음성(Check!, Checkmate!, You win!, Bingo!, So close! 등): Canvas TTS 앱이 2026-12-07 에 HTTP 401 로 안 돼서, 동영상 만들기로 아나운서 목소리를 초마다 넣어 만들 예정(재미나이 동영상 하루 한도 때문에 대기).

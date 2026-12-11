# 솔솔학습(영어) · 솔솔학습(일본어)

폰에서 링크로 여는 외국어 학습(PWA). 게임 모음 **솔솔학습** 묶음(2026-12-10 사용자 요청: "학습 폴더에 영어랑 일본어를 듀오링고 형태처럼"). 빌드 단계 없음.
**다른 회사 서비스의 이름·캐릭터·화면은 쓰지 않는다**(저장소가 공개). 레슨·하트·XP 같은 학습 방식만 따르고, 캐릭터(초록 카멜레온)와 아이콘은 재미나이로 새로 그렸다. 2026-12-11 사용자: 캐릭터를 고슴도치에서 카멜레온으로(앱 아이콘도 카멜레온이 말풍선을 든 모양). 고슴도치 원본은 `tools/lang/src-hedgehog`(gitignore).
추가·수정은 사용자가 따로 말한다(2026-12-10). 이 문서는 `영어/` 와 `일본어/` 둘 다에 해당한다(`일본어/CLAUDE.md` 는 이 파일을 가리킴).

## 파일

| 파일 | 내용 |
|---|---|
| `../common/lang.js` | **두 앱이 함께 쓰는 화면·로직 전부**(CSS 포함). 코스 길, 레슨, 문제 6종, 결과, 설정 |
| `<폴더>/lessons.js` | `window.LANG_CFG`: key(저장 앞말 `eng`/`jpn`), game(cloud 이름), tts(읽어 주기 언어), 색, `units` |
| `<폴더>/index.html` | 스크립트만: sound → cloud(`data-game`) → lessons.js → lang.js → home.js |
| `<폴더>/art/happy.webp`, `oops.webp` | 카멜레온(맞힘·틀림·결과). 원본 프롬프트: 둥근 연두 카멜레온·노란 배·말린 꼬리·볼터치, 흰 바탕, 같은 대화에서 자세만 바꿈. 바꾸면 lang.js `ART`·sw SHELL 의 `?v=` 를 올린다. 원본 `tools/lang/src`(gitignore) → `node tools/audio/run.mjs tools/lang/art.js tools/lang/src <결과>` |
| `<폴더>/icon-512.png`, `logo-96.png` | 같은 스크립트가 `eng.png`·`jpn.png` 에서 만든다 |
| `<폴더>/voice.aac`, `voice-map.js` | 읽어 주기 음성 묶음(재미나이 TTS, 목소리 Kore). 아래 "읽어 주기" |
| `<폴더>/sw.js`, `manifest.webmanifest` | 오프라인 캐시(`solsol-eng-`·`solsol-jpn-`), 홈 화면 앱 |

## 코스(lessons.js)

- 단원: `t` 이름, `ic` 이모지, `words` = `[낱말, 뜻, 이모지, (로마자)]`, `sents` = `[문장, 뜻, (로마자)]`.
- 영어 문장 조각은 띄어쓰기, 일본어는 `|` 로 나눈다(`joiner:''` 이면 붙여서 보여 줌). 뜻 조각은 늘 띄어쓰기.
- 단원 하나 = 레슨 4개: 낱말 1(앞 절반) · 낱말 2(뒤 절반) · 문장(문장이 없으면 "낱말 모두") · 복습. 앞 레슨을 끝내야 다음이 열린다.
- 영어 6단원(인사·가족·음식·동물·숫자와 색·하루), 일본어 6단원(히라가나 1·인사·자기소개·음식·숫자·동물).

## 레슨

- 문제: pick(낱말 → 뜻), pickT(뜻 → 낱말), listen(듣고 낱말), match(짝 4쌍), build(뜻 → 낱말 조각으로 문장, 다른 문장 조각 섞음), buildK(문장 → 뜻 조각).
- 하트 3개. 틀리면 하나 줄고 그 문제가 끝에 다시 나온다. 0개면 "다시 하기". 짝 맞추기는 틀려도 하트가 줄지 않는다.
- 위 막대와 `맞힌 수/전체` 는 맞힌 문제만 센다(다시 나온 문제로 전체가 늘지 않음). 2026-12-11 사용자: 진행 상태와 남은 문제 수가 안 맞음 → 이렇게 고침.
- 배경 음악은 틀지 않는다(효과음·읽어 주기만). 2026-12-11 사용자 요청.
- 고른 보기는 앱 색(accent) 바탕에 흰 글자. 어두운 화면에서 연한 바탕에 흰 글자라 안 보이던 것을 고침(2026-12-11).
- 끝: XP 10(틀린 것 없으면 +5), 날짜별 XP 로 연속 학습일·오늘의 목표(30 XP).
- 읽어 주기: 미리 만든 음성 묶음(`voice.aac`)을 먼저 튼다. 묶음에 없는 문구만 브라우저 음성(`speechSynthesis`, en-US·ja-JP). 2026-12-11 사용자: 영어 스피커를 눌러도 소리가 안 남 → 폰 음성은 기기마다 없거나 막혀 있어 미리 만든 음성으로 바꿈. 🐢 는 천천히 따로 읽은 음성(`~낱말`).
- 음성 만들기: `node tools/lang/phrases.js`(문구 목록: 낱말·문장·문장 조각 + 낱말 천천히) → 재미나이 Canvas 로 TTS 앱(gemini-2.5-flash-preview-tts, Kore. 문구 목록이 길면 Canvas 가 거절해서 앱을 먼저 만들고 목록은 앱 상자에 붙여 넣음) → `lang-voices.json` 받기 → `tools/lang/src/<key>-voice.json` 으로 나눠 `node tools/audio/run.mjs tools/audio/jobs/lang-voice.js tools/lang/src <결과>` → `node tools/lang/voice.js <결과>`(앱 폴더에 넣고 `_v` 를 올림) → index.html·sw.js 의 `voice-map.js?v=`·`voice.aac?v=` 를 `_v` 로. **lessons.js 에 낱말·문장을 더하면 음성도 다시 만든다**(없는 문구는 폰 음성으로 읽힘).

## 저장

`<key>.done`(레슨별 끝낸 횟수), `<key>.xp`(날짜별 XP), `<key>.romaji`, `<key>.voice`, `<key>.seenManual`. 서버: `../common/cloud.js?v=8` 의 `english`·`japanese`.

## 시험

`node tools/test/test-lang.mjs` — 두 앱: 레슨 24개·잠금, 틀리면 하트·빨간 알림, 낱말·문장 레슨을 화면 누르기로 끝내기, 하트 0, XP·연속일·새로고침 유지, 콘솔 오류. 사진 `tools/test/lang-*.png`.

## 버전·광고·배포

`lang.js` 의 `VERSION`(코스 아래 표시). lang.js·lessons.js 의 `?v=` 를 바꾸면 sw.js SHELL·CACHE 도 맞춘다. 광고 없음. 주소 `https://ghchoi3060.github.io/Game/영어/`, `/일본어/`.

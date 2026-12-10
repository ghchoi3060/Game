# 솔솔학습(영어) · 솔솔학습(일본어)

폰에서 링크로 여는 외국어 학습(PWA). 게임 모음 **솔솔학습** 묶음(2026-12-10 사용자 요청: "학습 폴더에 영어랑 일본어를 듀오링고 형태처럼"). 빌드 단계 없음.
**다른 회사 서비스의 이름·캐릭터·화면은 쓰지 않는다**(저장소가 공개). 레슨·하트·XP 같은 학습 방식만 따르고, 캐릭터(초록 스카프 고슴도치)와 아이콘은 재미나이로 새로 그렸다.
추가·수정은 사용자가 따로 말한다(2026-12-10). 이 문서는 `영어/` 와 `일본어/` 둘 다에 해당한다(`일본어/CLAUDE.md` 는 이 파일을 가리킴).

## 파일

| 파일 | 내용 |
|---|---|
| `../common/lang.js` | **두 앱이 함께 쓰는 화면·로직 전부**(CSS 포함). 코스 길, 레슨, 문제 6종, 결과, 설정 |
| `<폴더>/lessons.js` | `window.LANG_CFG`: key(저장 앞말 `eng`/`jpn`), game(cloud 이름), tts(읽어 주기 언어), 색, `units` |
| `<폴더>/index.html` | 스크립트만: sound → cloud(`data-game`) → lessons.js → lang.js → home.js |
| `<폴더>/art/happy.webp`, `oops.webp` | 고슴도치(맞힘·틀림·결과). 원본 `tools/lang/src`(gitignore) → `node tools/audio/run.mjs tools/lang/art.js tools/lang/src <결과>` |
| `<폴더>/icon-512.png`, `logo-96.png` | 같은 스크립트가 `eng.png`·`jpn.png` 에서 만든다 |
| `<폴더>/sw.js`, `manifest.webmanifest` | 오프라인 캐시(`solsol-eng-`·`solsol-jpn-`), 홈 화면 앱 |

## 코스(lessons.js)

- 단원: `t` 이름, `ic` 이모지, `words` = `[낱말, 뜻, 이모지, (로마자)]`, `sents` = `[문장, 뜻, (로마자)]`.
- 영어 문장 조각은 띄어쓰기, 일본어는 `|` 로 나눈다(`joiner:''` 이면 붙여서 보여 줌). 뜻 조각은 늘 띄어쓰기.
- 단원 하나 = 레슨 4개: 낱말 1(앞 절반) · 낱말 2(뒤 절반) · 문장(문장이 없으면 "낱말 모두") · 복습. 앞 레슨을 끝내야 다음이 열린다.
- 영어 6단원(인사·가족·음식·동물·숫자와 색·하루), 일본어 6단원(히라가나 1·인사·자기소개·음식·숫자·동물).

## 레슨

- 문제: pick(낱말 → 뜻), pickT(뜻 → 낱말), listen(듣고 낱말), match(짝 4쌍), build(뜻 → 낱말 조각으로 문장, 다른 문장 조각 섞음), buildK(문장 → 뜻 조각).
- 하트 3개. 틀리면 하나 줄고 그 문제가 끝에 다시 나온다. 0개면 "다시 하기". 짝 맞추기는 틀려도 하트가 줄지 않는다.
- 끝: XP 10(틀린 것 없으면 +5), 날짜별 XP 로 연속 학습일·오늘의 목표(30 XP).
- 읽어 주기: 브라우저 음성(`speechSynthesis`, 영어 en-US·일본어 ja-JP). 기기에 그 언어 음성이 없으면 소리가 안 난다.

## 저장

`<key>.done`(레슨별 끝낸 횟수), `<key>.xp`(날짜별 XP), `<key>.romaji`, `<key>.voice`, `<key>.seenManual`. 서버: `../common/cloud.js?v=8` 의 `english`·`japanese`.

## 시험

`node tools/test/test-lang.mjs` — 두 앱: 레슨 24개·잠금, 틀리면 하트·빨간 알림, 낱말·문장 레슨을 화면 누르기로 끝내기, 하트 0, XP·연속일·새로고침 유지, 콘솔 오류. 사진 `tools/test/lang-*.png`.

## 버전·광고·배포

`lang.js` 의 `VERSION`(코스 아래 표시). lang.js·lessons.js 의 `?v=` 를 바꾸면 sw.js SHELL·CACHE 도 맞춘다. 광고 없음. 주소 `https://ghchoi3060.github.io/Game/영어/`, `/일본어/`.

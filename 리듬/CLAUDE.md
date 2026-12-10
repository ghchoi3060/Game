# 솔솔놀이(리듬) 메모

- 한 파일 앱: index.html(캔버스 2D) + sw.js + manifest + songs/. 그림은 전부 직접 그린 것(얼굴 달린 젤리 노트, 4색 줄). 다른 회사 게임(탭소닉 등)의 이름·곡·그림·효과음은 쓰지 않는다.
- 곡 목록은 index.html 의 `SONGS` (id, 한글 이름, 원제, 이모지, 색 2개, 탭 소리 기준음 key(MIDI), src 'ai'|'free', by 작곡가·출처, note 곡 정보에 덧붙일 말(예: 전래 민요 편곡)). 곡 파일 `songs/<id>.aac`(AAC 128k) + 채보 `songs/<id>.json` {bpm, dur, first, th, beat0, spb, charts:{easy,normal,hard: [[ms, 줄, 롱노트ms]]}}. 난이도는 화면에 초급·쉬움·보통·어려움 4개: **초급(`beginner`)은 JSON 에 없고 받을 때 `beginnerChart()` 가 쉬움 채보에서 만든다**(노트 사이 1초 이상, 긴 노트 없음). 2026-12-10 사용자 요청(초급이 없다)으로 추가, 처음 고른 값도 초급.
- 곡·채보 만들기: `tools/audio/jobs/rhythm.js` (분석은 `tools/audio/chart.js`). 원본 폴더에 g-<id>.mp3(재미나이)·f-<id>.ogg/mp3(무료 곡). 새 곡은 rhythm.js 의 SONGS 와 index.html 의 SONGS 양쪽에 넣는다. 방법은 `../tools/audio/README.md` "리듬 곡".
- 무료 곡은 CC0(공개 도메인) 만 쓴다. CC-BY 등 조건 있는 곡을 넣으면 설명서 곡 정보에 조건대로 표시해야 한다. 한국 가요 등 상업 곡은 쓰지 않는다. 한국 곡은 저작권이 끝난 전래 민요를 재미나이로 새로 편곡해서 쓴다.
- 시계: `songTime(perfMs)` = AudioContext 의 실제 출력 시각(getOutputTimestamp)과 performance.now 를 맞춘 곡 시간. 그리기와 누르기(pointer 이벤트 timeStamp) 모두 이것으로 잰다. AAC 디코더 지연은 곡을 디코드한 뒤 첫 소리 자리(`first`, `th`)로 재서 뺀다(`buf.shift`). 사용자 싱크 `set.offset`(ms, +면 노트가 늦게).
- 판정 창 `J`, 점수 `PTS`(P 1, G .7, O .35). 롱노트는 머리 + 꼬리 2번 판정(꼬리: 끝 0.15초 전 이후에 떼면 성공). 너무 이른 누름(135ms 넘게 빠름)은 무시(벌점 없음).
- 멈춤: AudioContext 를 suspend(곡 시간도 같이 멈춤). 화면을 떠나면 자동 멈춤.
- 피버 타임: 콤보 `FEVER_AT`(50) 에서 시작, MISS 에서 끝. 피버 중 맞춘 점수를 보너스로 한 번 더(`G.bonus`). `G.acc` = 정확도 점수(100만 만점, 등급 기준), `G.score` = acc + 보너스(화면·최고 기록·순위표). 콤보 46 에 차오르는 소리, 시작에 쾅 + "FEVER TIME!" 음성(음성 끄면 환호), 끝에 내려가는 소리. 배경은 fever.jpg + 무지개 빛·빛줄기·테두리, "FEVER TIME!" → "FEVER ×2" 글자.
- 피버 소리·그림(재미나이): `fever.aac` + `fever.json`(자리표) ← `tools/audio/jobs/fever.js` (Veo 동영상 소리에서 자름), `fever.jpg` ← 재미나이 이미지. 못 받아도 게임은 돈다(그림 없으면 그라데이션).
- 저장 키: `rhythm.set` {speed, offset, tap, voice}, `rhythm.sel` {song, diff}, `rhythm.best` {'<곡>-<난이도>': {s, r, fc, ap, c}}, `rhythm.stats`, `rhythm.seenManual`.
- 서버: cloud.js 게임 키 `rhythm`, 순위 레벨 `<곡>-<난이도>`, 점수를 time_sec 칸에. 높은 점수가 위로 가려면 supabase/schema.sql 맨 아래 "리듬 추가" 블록 실행 필요.
- 효과음·감탄 음성은 공통 재미나이 소리(`../common/sound.js`): 탭 = 실로폰(곡 key 기준 5음계), 콤보 50·100·200…에 음성 + sparkle, 결과에 음성·팡파르·환호.
- 자동 확인: `node tools/test/test-rhythm.mjs [곡] [난이도]` (headless Chrome 으로 자동 연주 → 100만 점·ALL PERFECT 확인). 주소에 `?test=1` 이면 `window.__R`.
- 버전: index.html 의 `VERSION`(곡·채보 주소의 ?v= 에도 쓰임). 바꾸면 sw.js 의 CACHE(`solsol-rhythm-vN`)도 올린다.

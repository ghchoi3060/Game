# 솔솔대국(오목)

폰에서 링크로 여는 오목 웹앱(PWA). 장기(`../장기/`)와 같은 구조·디자인(2026-12-11 사용자 요청: "솔솔대국에 오목 추가, 이미지는 재미나이, 카카오로 초대해서 1:1"). 빌드 단계 없음.
사용자 응답·문서·화면 문구는 한국어. 다른 회사 게임 이름·그림은 쓰지 않는다(저장소가 공개).

## 파일

| 파일 | 내용 |
|---|---|
| `index.html` | 화면·스타일·앱 로직 전부. 봇 대국, 친구 1:1, 전적, 이펙트 |
| `engine.js` | 규칙·봇(`OmokEngine()`). 화면과 Web Worker 양쪽에서 쓴다(함수 하나로 닫혀 있어야 `toString` 으로 Worker 에 넘어감) |
| `stones/black.webp`, `white.webp` | 재미나이로 그린 돌(초록 배경 시트 → `../tools/art/sprites.js` → `shrink.js` 160px) |
| `icon-512.png`, `logo-96.png` | 재미나이 앱 아이콘(나무판 위 대각선 흑돌 다섯) → `../tools/art/icons.js`. 원본 `../tools/omok/src`(gitignore) |
| `board-wood.jpg`, `art/bot1~10.png` | 장기에서 가져온 나무판 무늬·봇 얼굴(둘 다 재미나이 그림) |
| `sw.js`, `manifest.webmanifest` | 오프라인 캐시(`solsol-omok-`), 홈 화면 앱 |

## 규칙·구조

- 판 15×15, 칸 `i = 줄*15 + 칸`(0줄이 위), 돌 1 흑(먼저)·2 백. **같은 색 5개 이상**을 이으면 이긴다(자유룰, 금수 없음). 판이 다 차면 무승부. 기보 이름은 `A~P`(I 빼고) + 줄 번호(아래가 1).
- 두기: 처음 누르면 연한 돌(미리 보기), **같은 자리를 한 번 더 누르면** 둔다. 판이 작아 잘못 누르기 쉬워서.
- 봇 `LEVELS` 10단계: 1~5 는 탐색 없이 점수 상위 후보 중 무작위(`noise`)·막기 놓침(`miss`), 6~10 은 negamax 깊이 2~7(후보 `K` 개, 시간 제한 `time`). 어느 레벨이든 바로 이기는 수는 둔다.
  점수: 칸에 둔다고 치고 그 칸을 지나는 5칸 창마다(상대 돌이 없는 창) 내 돌 수 k → `W[k]`(1·8·60·1000·100만). 후보 점수 = 공격 + 방어×0.9. 판 전체 평가는 모든 5칸 창을 둘 차례/기다리는 쪽 가중치로.
- 친구 1:1: 장기와 같은 `../common/peer.js`(Supabase Realtime 중계, 서버 저장 없음). 방 id `solsolom-<코드>`. 메시지 `hello` → (방장) `state` → `move`(전체 수 목록) / `end`(기권) / `rematch`(흑백 바꿈). 방: `{id, gid, host, b, w, status(open/play/done/joining), moves, result(b/w/d), reason}`.
  **카카오톡 초대**: "카카오톡으로 초대 보내기" = 폰 공유 창(`navigator.share`)에서 카카오톡을 고른다. 공유 창이 없으면 글 복사. 링크 `…/오목/#join-<코드>` 를 열면 바로 방에 들어간다(이름이 없으면 이름부터).
- 저장: `omok.*`(`room`, `friends`, `recorded`, `botStats`, `botLog`, `botGame`, `prefs`). 기기 id `solsol.me`·이름 `solsol.name` 은 다른 대국 게임과 함께. 서버: `../common/cloud.js?v=9` `data-game="omok"`(`omok.room` 은 안 올림).
- 배경음악(2026-12-11 사용자 요청): 재미나이 곡 `bgm-toon`, 기본 켜짐, 첫 터치 때 시작. 이름 옆 🎵 로 끄고 켬(`omok.music`).
- 소리: 돌 놓기 `tock`, 이기면 `tada`+`crowd`+음성, 지면 `fall`. 미리 보기 돌은 작은 `tock`.
- 버전 `VERSION`(대국 화면 맨 아래). 파일을 바꾸면 `?v=` 와 `sw.js` 의 SHELL·CACHE 를 올린다.

## 시험

`node tools/test/test-omok.mjs` — 엔진(5목 판정·막기·이기기), 화면 두 번 눌러 두기, 봇 응답, 봇에게 지는/이기는 판 결과 창·전적, 친구 방 메시지(hello/state/move/end/rematch)를 가짜 연결로. 실제 두 폰 연결은 폰 두 대로 한 판 둬 봐야 확인된다.

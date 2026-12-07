# 솔솔대국(체스)

아이폰에서 링크로 여는 체스 웹앱(PWA). 빌드 단계 없음 — 파일을 고치면 그대로 배포된다.
사용자 응답·문서·화면 문구는 한국어.

## 파일

| 파일 | 내용 |
|---|---|
| `index.html` | 화면·스타일·앱 로직 전부. 봇 대국, 친구 대전, 전적, 이펙트 |
| `engine.js` | 체스 규칙·AI (`ChessEngine()`). 화면 쪽과 Web Worker 양쪽에서 쓴다 |
| `sw.js` | 오프라인 캐시. 캐시에 넣는 파일이 바뀌면 `CACHE` 버전을 올린다 |
| `manifest.webmanifest`, `icon-512.png`, `logo-96.png` | 홈 화면 앱 정보·아이콘, 이름 옆 로고. 둘 다 재미나이 그림(`../tools/art/icons.js` 로 512·96 크기) |

## 구조

- **봇 난이도**: `index.html` 의 `LEVELS` 10개. `depth`(수읽기 깊이)·`noise`(평가 흔들기)·`rnd`(무작위 수 확률)·`time`(ms).
- **친구 대전**: `../common/peer.js`(PeerJS 와 같은 모양의 `Peer`, 실제로는 Supabase Realtime 채널로 중계). 폰끼리 직접(WebRTC) 붙지 않아 LTE·5G·카카오톡 안 브라우저에서도 연결된다. 서버에 저장하지 않는다(2026-11-26, PeerJS 에서 바꿈).
  방 만든 쪽 id 는 `solsol-<방코드6자리>`. 초대 링크는 `<주소>#join-<코드>`.
  메시지: `hello` → (방장) `state` → `move`(전체 수 목록을 보냄) / `end`(기권) / `rematch`(색 바꿔 새 판).
- **저장**: 전부 그 폰의 localStorage. `solsol.room`(진행 중 방), `solsol.friends`(친구별 전적), `solsol.name`, `solsol.me`(기기 id), `chess.botStats`·`chess.botGame`.

## 검증

- 엔진을 바꾸면 perft 로 확인한다: 시작 국면 depth 4 = 197281, Kiwipete depth 3 = 97862.
  `node -e "const E=require('./engine.js')();console.log(E.perft(E.create(),4))"`
- 친구 대전은 폰 두 대(또는 폰 + PC 브라우저)로 실제로 한 판 둬 봐야 확인된다.

## 배포

GitHub 저장소 `ghchoi3060/Game`(이 폴더의 상위)을 Pages(main 브랜치 루트)로 공개한다. 체스 주소는 `https://ghchoi3060.github.io/Game/체스/`.
push 하면 1~2분 뒤 반영된다. 파일 경로는 전부 상대 경로라 폴더 이름이 바뀌어도 동작한다.

## 서버 저장

`../common/cloud.js` 를 게임 스크립트보다 먼저 불러온다(`data-game` 으로 게임 이름). localStorage 를 쓰던 대로 쓰면 그 게임 키가 서버로 올라간다. 기록(전적) 탭 끝에 `SolsolCloud.mount()` 로 순위표·기기 옮기기 화면을 붙인다. 설정·구조는 `../supabase/README.md`.

## 게임 모음으로

왼쪽 위 아이콘·게임 이름(`.brand`)을 누르면 "게임 모음으로 갈까요?" 팝업(`../common/home.js`, 모든 게임 공통). 친구와 실제로 연결돼 있을 때만(`SolsolPeer.openCount()>0`) 연결이 잠시 끊긴다고 함께 알려 준다.

## 파일 버전

`engine.js?v=N`, `../common/*.js?v=N` 처럼 주소에 버전을 붙여 불러온다. GitHub Pages 10분 캐시 때문에 새 화면과 옛 파일이 섞이지 않게, 파일을 바꾸면 그 번호를 올리고 `sw.js` 의 SHELL·CACHE 도 맞춘다.

## 소리 (12.07)
- 재미나이 효과음·감탄 음성(`../common/sound.js`): 말 놓기 `tock`, 잡기 `clack`, 장군/체크 `alert` + "Check!", 이기면 `tada`+`crowd` + "Checkmate!/You win!", 지면 `fall` + "So close!", 비기면 "Draw!". 내가 잡으면 가끔 칭찬. `applyMove` 안의 `moveSound`. 페이지 연 직후 1.5초(저장된 판 되살리기)는 조용히.
- 판 그리기 `render()`: 칸마다 기물 `<img>` 하나를 두고 바뀐 것(src·class)만 고친다(`setPiece`·`setCoord`). 둔 수는 그 `<img>` 를 출발 칸에서 도착 칸으로 옮긴 뒤 미끄러지게 한다. 64칸 innerHTML 을 매번 새로 쓰면 그림이 다시 만들어져 누를 때마다 깜빡인다(2026-12-07에 고침). 기물 그림 12장은 처음에 미리 받아 둔다(`PIECE_PRE`).
- 잡기 이펙트: 잡힌 기물 그림은 바로 지우지 않고 `.pc.ko` 로 그 칸에 남겼다가(`knockOut`), 잡는 기물이 닿는 순간 움직인 방향으로 빙글 돌며 날아간다. 닿을 때 불꽃(`burst`)·"콩!" 글자·판 살짝 쿵(`hitFx`). 기물을 찾는 querySelector 는 모두 `:not(.ko)` 로 날아가는 그림을 빼야 한다(2026-12-07).

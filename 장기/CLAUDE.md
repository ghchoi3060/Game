# 솔솔대국(장기)

아이폰에서 링크로 여는 장기 웹앱(PWA). 체스(`../체스/`)와 같은 구조·디자인. 빌드 단계 없음 — 파일을 고치면 그대로 배포된다.
사용자 응답·문서·화면 문구는 한국어.

## 파일

| 파일 | 내용 |
|---|---|
| `index.html` | 화면·스타일·앱 로직 전부. 봇 대국, 친구 대전, 전적, 이펙트 |
| `engine.js` | 장기 규칙·AI (`JanggiEngine()`). 화면 쪽과 Web Worker 양쪽에서 쓴다 |
| `sw.js` | 오프라인 캐시. 캐시에 넣는 파일이 바뀌면 `CACHE` 버전을 올린다 |
| `manifest.webmanifest`, `icon-512.png`, `logo-96.png` | 홈 화면 앱 정보·아이콘, 이름 옆 로고. 둘 다 재미나이 그림(`../tools/art/icons.js` 로 512·96 크기) |

## 구조

- **판**: 90 교차점, `sq = 줄*9 + 칸`. 0줄이 한(위), 9줄이 초(아래). 한으로 두면 화면에서 판을 180도 돌린다(`89 - sq`).
- **기물**: `색(초 8, 한 16) | 종류`. 졸 1, 포 2, 마 3, 상 4, 사 5, 차 6, 궁 7. 이동표(궁성 대각선 포함)는 엔진 시작 때 한 번 계산한다.
- **위치 문자열**(`E.pos`): 90글자(초 대문자, 한 소문자, 빈칸 `.`) + 차례(`c`/`h`) + 무잡기 수 + 전체 수. Worker 에 이 문자열을 넘긴다.
- **상차림**: `HEEH`(마상상마) 같은 4글자, 자기 쪽에서 본 왼쪽부터. `cur.setup = {cho, han}`. 수 목록과 함께 저장·전송해야 국면을 다시 만들 수 있다.
  판마다 처음에 판 위 선택 창(`#formPick`)에서 각자 고른다. 아직 안 고른 쪽은 `null` 이고, 둘 다 정해지기 전에는 둘 수 없다(`setupReady()`). 봇 쪽은 무작위.
- **말 모양**: 전통 장기판 그림(위키백과)처럼 흰 팔각 말(`--piece`)에 초는 파란(`--cho-ink`), 한은 빨간(`--han-ink`) 한자(`LABEL`). 초는 굵은 초서, 한은 붓글씨 해서.
  초 = Zhi Mang Xing, 한 = Yuji Syuku. 붓글씨 글꼴은 획이 가늘어 흰 테두리(stroke)로 굵게 한다. 둘 다 Google Fonts 에서 `text=` 로 쓰는 글자만 받는다. 글자를 바꾸면 그 링크의 `text=` 도 고친다.
  붓글씨 글꼴에 번체 車·馬 가 없어 초는 간체 车·马 를 쓴다(간체가 초서에서 온 모양이라 실제 초 말과 같다).
- **봇 난이도**: `index.html` 의 `LEVELS` 10개. `depth`·`noise`(졸 = 200 기준)·`rnd`·`time`(ms).
- **친구 대전**: 체스와 같은 `../common/peer.js` 방식(Supabase Realtime 중계). id 는 `solsoljg-<방코드>`(체스 `solsol-` 과 겹치지 않게).
  메시지: `hello` → (방장) `state` → `form`(내가 고른 상차림) / `move`(전체 수 목록) / `end`(기권) / `rematch`(진영 바꾸고 상차림 다시 고름).
  상차림은 `mergeSetup` 으로 합친다(먼저 정해진 값을 지킴). 끊긴 동안 고른 것은 다시 연결될 때 `hello`·`state` 뒤에 다시 보낸다.
- **저장**: localStorage. 체스와 같은 주소라 장기 것은 `janggi.*`(`room`, `friends`, `recorded`, `botStats`, `botLog`, `botGame`, `prefs`).
  기기 id `solsol.me` 와 이름 `solsol.name` 은 체스와 함께 쓴다.
- **캐시**: 체스와 캐시 저장소를 함께 쓰므로 `sw.js` 는 `solsol-janggi-` 로 시작하는 옛 캐시만 지운다.

## 검증

Node 가 없으면 headless Chrome 에서 엔진을 불러 확인한다.
- 시작 국면 초의 합법 수 = 31 (마상상마·상마마상 둘 다).
- 포는 포를 넘거나 잡지 못함, 마·상 다리 막힘, 궁성 대각선(차·포·졸·궁·사), 장군·외통 판정.
- 무작위 대국 수십 판에서 `make` → `unmake` 후 위치 문자열이 같아야 한다.
- 친구 대전은 폰 두 대(또는 폰 + PC 브라우저)로 실제로 한 판 둬 봐야 확인된다.

## 배포

GitHub 저장소 `ghchoi3060/Game`(이 폴더의 상위)을 Pages(main 브랜치 루트)로 공개한다. 장기 주소는 `https://ghchoi3060.github.io/Game/장기/`.
push 하면 1~2분 뒤 반영된다.

## 서버 저장

`../common/cloud.js` 를 게임 스크립트보다 먼저 불러온다(`data-game` 으로 게임 이름). localStorage 를 쓰던 대로 쓰면 그 게임 키가 서버로 올라간다. 기록(전적) 탭 끝에 `SolsolCloud.mount()` 로 순위표·기기 옮기기 화면을 붙인다. 설정·구조는 `../supabase/README.md`.

## 게임 모음으로

왼쪽 위 아이콘·게임 이름(`.brand`)을 누르면 "게임 모음으로 갈까요?" 팝업(`../common/home.js`, 모든 게임 공통). 친구와 실제로 연결돼 있을 때만(`SolsolPeer.openCount()>0`) 연결이 잠시 끊긴다고 함께 알려 준다.

## 파일 버전

`engine.js?v=N`, `../common/*.js?v=N` 처럼 주소에 버전을 붙여 불러온다. GitHub Pages 10분 캐시 때문에 새 화면과 옛 파일이 섞이지 않게, 파일을 바꾸면 그 번호를 올리고 `sw.js` 의 SHELL·CACHE 도 맞춘다.

## 소리 (12.07)
- 재미나이 효과음·감탄 음성(`../common/sound.js`): 말 놓기 `tock`, 잡기 `clack`, 장군/체크 `alert` + "Check!", 이기면 `tada`+`crowd` + "Checkmate!/You win!", 지면 `fall` + "So close!", 비기면 "Draw!". 내가 잡으면 가끔 칭찬. `applyMove` 안의 `moveSound`. 페이지 연 직후 1.5초(저장된 판 되살리기)는 조용히.
- 판 그리기 `render()`: 자리마다 말 `<svg>` 하나를 두고, 말이 바뀐 자리만 새로 쓰고 나머지는 class 만 고친다(`setPiece`, `data-k`=종류/편). 둔 수는 그 `<svg>` 를 도착 자리로 옮긴 뒤 미끄러지게 한다. 90자리 innerHTML 을 매번 새로 쓰면 누를 때마다 깜빡인다(2026-12-07에 고침).
- 잡기 이펙트: 잡힌 말 `<svg>` 는 `.pc.ko` 로 그 자리에 남겼다가(`knockOut`) 잡는 말이 닿는 순간 튕겨 날아간다. 불꽃(`burst`)·"콩!" 글자·판 쿵(`hitFx`). 말을 찾는 querySelector 는 `:not(.ko)` 를 붙인다(2026-12-07).

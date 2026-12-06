# 솔솔퍼즐(숨은그림)

아이폰에서 링크로 여는 숨은그림찾기 웹앱(PWA). 다른 게임과 같은 디자인. 빌드 단계 없음 — 파일을 고치면 그대로 배포된다.
사용자 응답·문서·화면 문구는 한국어. 다른 회사 게임·캐릭터 이름(블록 게임 플랫폼, 군중 속 사람 찾기 그림책 등)과 그 그림은 쓰지 않는다. 그림은 전부 직접 그린 캐릭터와 소품. "영화·만화 장르"도 실제 작품의 캐릭터·장면을 베끼지 않고, 그 장르 느낌의 장면을 새로 그린다(저장소가 공개라 누구나 볼 수 있다).

## 파일

| 파일 | 내용 |
|---|---|
| `index.html` | 화면·스타일·앱 로직 전부. 누르기 판정, 힌트, 시간·벌점, 확대, 이펙트·소리·음성, 기록 |
| `engine.js` | 씨앗 난수로 장면 만들기, SVG 문자열로 그리기, 친구 판정 (`HiddenEngine()`) |
| `sw.js` | 오프라인 캐시. 캐시에 넣는 파일이 바뀌면 `CACHE` 버전을 올린다 |
| `manifest.webmanifest`, `icon-512.png`, `logo-96.png` | 홈 화면 앱 정보·아이콘, 이름 옆 로고. 둘 다 재미나이 그림(`../tools/art/icons.js` 로 512·96 크기) |

## 구조

- **장르** `THEMES`(`THEME_KEYS` 순서, 12가지): 🎮 게임 `block` 블록 마을·`robot` 로봇 도시·`slime` 슬라임 모험, 📺 만화 `anime` 벚꽃 학교·`animal` 동물 마을·`magic` 마법 학교, 🎬 영화 `space` 우주 대모험·`sea` 바닷속 탐험·`dino` 공룡 섬·`snow` 겨울 동화 마을·`ghost` 유령 저택·`pirate` 해적섬. 장르 고르기 창은 🎲 아무거나 + 게임·만화·영화 묶음(3칸).
  장르마다 캐릭터 종류 `ch`, 하늘·땅 색 `pal`, 하늘/지평선/앞쪽/작은 소품 목록, 배경 꾸미기 `sky`·`ground`(씨앗으로 만들어 위·아래 그림이 같다), 고급 배경 `crowd`(땅·길·아무도 안 서는 곳 `feat`: pond·stage·crater·reef·lake·rink·pad·circle·swamp·lagoon, 꾸밈·보기 카드 색). 장르를 더할 때 기존 장르의 그림 만드는 법을 안 바꾸면 엔진 VERSION 은 그대로 둔다(하던 판이 이어진다).
  새 게임·난이도 버튼을 누르면 장르 고르기 창(`#pickBg`)이 먼저 뜬다. 🎲 아무거나는 지금과 다른 장르 하나. 이어 할 판이 없으면 시작할 때도 뜬다(닫기 없음). 마지막 장르 `hidden.lastTheme`.
- **캐릭터 종류** `CT`: `block`(블록 친구), `robot`(로봇), `slime`(슬라임), `kid`(큰 눈 만화 아이), `animal`(동물 친구: 고양이·강아지·곰·토끼·판다·여우), `wizard`(꼬마 마법사), `alien`(외계인), `fish`(물고기), `dino`(아기 공룡), `snow`(눈사람), `ghost`(유령), `pirate`(해적). 종류마다 `opt`(속성별 값), `keys`, `vis`(보이는 속성), `ez`(초급에서 바꿀 것), `nm`(중급), `confuse`(고급에서 보기와 맞춰 헷갈리게 할 속성 묶음), `box`, `draw`, `cs`(고급 크기).
  캐릭터 값은 `{k: 종류, 속성: 번호…}`. 새 종류를 넣을 때 박스 크기가 군중 간격(약 46×40, 고급 크기 곱한 뒤)을 크게 넘지 않게 한다.
- **난이도** `LEVELS`: 초급 `diff` 3곳, 중급 `diff` 6곳(장면 400×270), 고급 `crowd` 똑같은 친구 3명(장면 600×900).
- **캐릭터 그리기** `charSvg(c,x,y,s)`: 발 아래 가운데 기준. `charView(c)` 는 보기 카드용 viewBox.
  `sig(c)` 는 종류 + 보이는 속성만으로 만든 이름표(예: 블록 친구는 모자 없음·왕관이면 모자 색 무시). "똑같다"는 이름표가 같다는 뜻.
  `mutate` 는 보이는 차이가 나는 속성 하나만 바꾼다.
- **틀린 그림** `genDiff(seed, lv, theme)`: 하늘 소품 → 지평선 소품(y=170) → 캐릭터·앞쪽 큰 소품·작은 소품(땅) 을 겹치지 않게 놓는다.
  차이는 서로 겹치지 않는 물건에서 고른다. 순서: 캐릭터 → 큰 것(`cat:'big'`) → 하늘 것 → 작은 것. 소품은 `PROP[t].keys` 중 하나를 바꾸고(초급은 `ez` 가 있으면 그것만), `keep` 이면 없애지 않는다(해). 초급은 큰 것 위주·작은 것 0개·없애기 1개까지, 중급은 작은 것 2개·없애기 2개까지.
  `diffs[k] = {id, box, kind, side?}` — `remove` 는 `side` 쪽 그림에서 그 물건이 빠진다. 두 그림 어느 쪽을 눌러도 같은 차이로 친다.
- **군중** `genCrowd(seed, theme)`: 13열 × 21줄 자리에 흔들어 세우고(연못·무대·분화구·모래밭·호수·얼음판 자리 빼고) 약 240명. 보기와 똑같은 친구 3명(앞에 가리는 사람이 없는 자리), 한 군데만 다른 닮은꼴 40명, 나머지는 무작위(35% 는 `confuse` 첫 묶음을, 그중 절반은 둘째 묶음까지 보기와 맞춤). 무작위가 우연히 똑같으면 한 군데 바꾼다.
  `personAt(sc,x,y)` 는 앞(나중에 그려진) 친구부터 찾는다.
- **누르기 판정**: 틀린 그림은 차이 상자를 최소 30×30 으로 넓혀 판정, 밖이면 틀림(+3초). 군중은 친구를 눌렀을 때만 판정(빈 땅은 둘러보는 중일 수 있어 벌점 없음), 다른 친구면 +5초.
- **힌트** 한 판 3번: 남은 것 하나의 근처를 노란 점선 원으로 깜빡임(정확한 자리 아님). 틀린 그림 +10초, 군중 +15초(그쪽으로 화면 이동).
- **확대(군중)**: `.crowd` 는 스크롤 상자(`touch-action: pan-x pan-y` 로 한 손가락은 기본 스크롤), 두 손가락 벌리기는 직접 처리해 손가락 가운데를 기준으로 확대. 1~4.5배, ＋ － 버튼, PC 는 Ctrl+휠. 확대 배율은 `hidden.zoom`(서버에는 안 올림). 벌린 직후 0.35초는 누르기 무시.
- **이펙트·소리**: 찾으면 빨간 원·별가루·"띵동"(찾을수록 음이 올라감)·진동, 틀리면 빨간 X·흔들림·+초 표시·"부부". 다 찾으면 팡파르·색종이·결과 카드.
- **감탄 음성**: 재미나이 음성(블록 게임과 같은 묶음 `voices.aac`). 세기 3 이상이면 짧은 함성을 먼저. 찾을 때 Good~Amazing 단계, 끝나면 Perfect!(틀림·힌트 없이)·New Record!·Great!. 스피커 버튼, 기본 켜짐(`hidden.voice`).
- **상태** `G`: `lv, theme, ev(엔진 VERSION), seed, found[], time(벌점 포함), wrong, hints, over`. 장면은 씨앗·장르로 다시 만들어서 저장은 작다(`hidden.game`). `ev` 가 지금 엔진 VERSION 과 다르면(그림 만드는 법이 바뀜) 이어 하지 않고 장르 고르기부터. 시간은 화면을 떠나거나 기록 탭·설명서일 때 멈춘다.
- **화면 크기**: 틀린 그림 한 장 폭 = `min(100%, (100svh − 282px) × 0.74)`(두 장이 한 화면에 들어가게), 군중 높이 = `100svh − 336px`. 위·아래 요소 높이를 바꾸면 이 값도 맞춘다. `dvh` 는 아이폰 주소창 때문에 쓰지 않는다.
- **버전 표시**: `VERSION` 을 맨 아래 줄·기록 탭·새 게임 알림에 보여 준다. 고칠 때마다 올린다.
- **저장**: `hidden.game`, `hidden.stats`(난이도별 played, won, best, recent — recent 에 장르 `th`), `hidden.lastLv`, `hidden.lastTheme`, `hidden.voice`, `hidden.seenManual`(처음 한 번 설명서). 서버 순위표는 `scores(game='hidden', level=난이도, time_sec=초)`, 짧은 시간이 위.

## 검증

- 엔진: 장르 12개마다 씨앗 150개 × 초급·중급에서 차이 수가 정확한지, 차이 상자가 안 겹치는지, 같은 씨앗이면 같은 장면인지. 군중 60개에서 똑같은 친구가 정확히 3명인지, 그 3명을 누르면 그 친구가 잡히는지.
- 화면: headless Chrome 에서 가짜 클릭으로 틀린 곳(+3초)·힌트·차이 전부 → 결과·기록. 고급은 닮은꼴(+5초) → 3명. 장르 고르기 창 → 장르 선택 → 끝까지, 장르마다. 390px 폭은 iframe 으로 확인(headless 창은 500px 보다 좁아지지 않음).

## 배포

GitHub 저장소 `ghchoi3060/Game` 을 Pages 로 공개한다. 주소는 `https://ghchoi3060.github.io/Game/숨은그림/`.

## 서버 저장

`../common/cloud.js?v=4` 를 `data-game="hidden"` 으로 불러온다(`OWN` 에 `hidden` 항목). DB 는 게임 이름이 소문자 2~16자면 받아서 따로 바꿀 것이 없다.

## 게임 모음으로

왼쪽 위 아이콘·게임 이름(`.brand`)을 누르면 "게임 모음으로 갈까요?" 팝업(`../common/home.js`, 모든 게임 공통).

## 파일 버전

`engine.js?v=N`, `../common/*.js?v=N` 처럼 주소에 버전을 붙여 불러온다. 파일을 바꾸면 그 번호를 올리고 `sw.js` 의 SHELL·CACHE 도 맞춘다.

## 이펙트·소리 (11.16-1)
- 찾을 때: 누른 자리에서 `yay()`가 별 모양 폭발 + 글자별 색 튀어나오기 + 이모지가 날아가요. 칭찬 단계 `YAY[0..3]`(Good → Great → Excellent → Amazing)는 찾은 비율로 오르고, 4초 안에 연달아 찾으면 한 단계 더 올라가요. 다 찾으면 기존 `praise()`(가운데 큰 글씨)가 나와요.
- 배경음악: `TUNES`는 장르 묶음마다 재미나이 곡(게임 `bgm-game` 장난감 마을 일렉트로 팝 / 만화 `bgm-toon` 휘파람 곡 / 영화 `bgm-movie` 보물 찾기 모험). 기본은 켜짐이고 첫 터치 때 시작해요. 🎵 버튼으로 끄면 `hidden.music=false`로 저장돼요. 찾기 "띵동"은 종소리(`bell`)를 찾을수록 올리고, 틀리면 `buzz`, 다 찾으면 팡파르+환호. 소리는 전부 재미나이로 만든 파일(`../common/sounds`, 재생은 `../common/sound.js`, 만드는 법은 `../tools/audio/README.md`). Web Audio 합성음·speechSynthesis 는 2026-12-05 에 걷어냈다.
- 창(설명서·장르·결과)이 떠 있으면 뒤 화면이 스크롤되지 않아요. CSS(`:has`, overscroll-behavior)와 touchmove 차단을 함께 써요.

## 재미나이 그림 (12.06-1)
- 초급·중급 틀린 그림은 재미나이로 그린 장면(`scenes/<장르>-<번호>.jpg`, 960×648, 400:270)을 쓴다. 장르마다 1~3장, 지금 22장. 고급(군중)은 똑같은 친구가 정확히 같아야 해서 예전처럼 `engine.js` 그림.
- 틀린 곳은 게임이 그림 위에 만든다(`pics.js`): 후보 자리마다 **물건 한 덩어리의 색을 통째로** 바꾼다(같은 색으로 이어진 자리 = `m` 줄마다 길이, 색 `h ± tol`). 살색은 안 바꾼다. 판마다 씨앗으로 후보 중 3곳·6곳을 고르고(초급은 큰 것 위주), 위·아래 중 어느 쪽을 바꿀지도 씨앗으로.
- 그림 고르기: `G.pic`. 그 난이도 수만큼 후보가 있는 그림 중 지난번(`hidden.lastPic`)과 다른 것. 없거나 그림을 못 받으면(오프라인) 예전 `engine.js` 장면.
- 후보 만들기: `tools/hidden/scenes.js` (headless Chrome, `tools/audio/run.mjs` 로 실행). 원본 폴더에 재미나이 PNG `<장르>-<번호>.png` + `pics.js` 복사본 → `<id>.jpg`, `index.json`, 확인용 `check-<id>.png`(위 후보 상자, 아래 전부 적용). **check 그림을 눈으로 보고** 이상한 게 있으면 기준을 고친다.
  - 걸러내는 것: 너무 큰 면(1500점↑, 95×85↑), 밝은 파랑(하늘·물 — 조각나 보임), 살색, 가는 것, 작은 것(70점↓), 둘레 밖으로 비슷한 색이 이어지는 것(큰 면의 일부), 바뀐 정도가 약한 것.
  - 뒤집기·옮겨 붙이기도 만들어 봤는데 붓 질감 그림에서 번짐·이음새가 티 나서 껐다(`USE`).
  - 후보가 3개 안 되는 그림은 `index.json`·`scenes/` 에 넣지 않는다(animal-2, pirate-2, snow-1 은 뺐다).
- 재미나이 그림 프롬프트(이미지 만들기): `Wide landscape 3:2 illustration for a kids spot-the-difference puzzle game: <장면>. Style: polished, richly detailed, bright colorful cartoon illustration with clean outlines and soft shading ... Many distinct, separate, clearly drawn objects and characters ... All characters are original cute designs, not based on any existing brand ... No text ...`. 색이 연한 그림은 후보가 적게 나와서 `Use strong distinct solid colors for every object.` 를 붙이면 좋다(animal-3).
- 받기: 재미나이 다운로드 버튼이 Edge 에서 자주 안 돼서, 페이지가 받아 온 원본 PNG 를 클립보드로 복사하고 PC 에서 클립보드 그림을 저장했다(2026-12-06).
- 시험: `node tools/test/test-hidden-pics.mjs [장르]` — 초급·중급 그림 장면, 틀린 곳 +3초, 차이 전부 누르면 결과 창. 주소 `?test=1` 이면 `window.__H`.
- 그림이나 후보를 바꾸면 `index.html` 의 `PICV` 와 `sw.js` 의 `scenes/index.json?v=`·`CACHE` 를 올린다.

# 솔솔놀이(색칠)

폰에서 링크로 여는 숫자 색칠 웹앱(PWA). 다른 게임과 같은 디자인. 빌드 단계 없음 — 파일을 고치면 그대로 배포된다.
사용자 응답·문서·화면 문구는 한국어. 다른 회사 게임·캐릭터 이름과 그 그림은 쓰지 않는다(저장소가 공개). 그림은 전부 재미나이로 새로 그린 것.


**사용자에게 주는 파일 두는 곳(사용자 2026-12-21)**: SQL 은 `Desktop\색칠\SQL\`, 샘플·확인용 그림·모아보기·일러스트는 `Desktop\색칠\색칠-샘플\`(바탕화면에 바로 두지 않는다). 알려 줄 때도 이 경로로.

## 파일

| 파일 | 내용 |
|---|---|
| `index.html` | 화면·스타일·앱 로직 전부. 고르기, 색칠판(확대·이동·누르기), 팔레트, 완성, 갤러리 |
| `pics/index.json` | 그림 목록 `{v, pics:[{id, theme, lv, n(칠할 칸), c(색 수), added(추가 날짜)}]}`. `tools/coloring/index.mjs` 가 만든다 |
| `pics/<id>.png` | 칸 지도: 점마다 R + G×256 = 칸 번호(1부터), 0 = 테두리 |
| `pics/<id>.json` | `{w,h,pal:[색…],r:[[색번호,글자x,글자y,글자 반지름,고정?]…]}`. r 의 k번째 = 칸 번호 k+1. 고정 칸은 처음부터 칠해져 있고 번호 없음 |
| `pics/<id>-line.webp` | 매끈한 선 겹(흰 바탕 선, 곱하기로 얹음). 없으면 예전처럼 지도의 계단 선 |
| `pics/<id>.webp`, `pics/<id>-l.webp` | 완성 그림 / 빈 그림 썸네일(360px) |
| `sw.js` | 오프라인 캐시(네트워크 우선). 껍데기 파일이 바뀌면 `CACHE` 를 올린다 |
| `manifest.webmanifest`, `icon-512.png`, `logo-96.png` | 홈 화면 앱 정보·아이콘(재미나이 그림, `../tools/art/icons.js`) |

그림 id 는 `<테마>-<난이도>-<번호>` (예: `animal-easy-1`).

## 구조

- **난이도** `LEVELS`(2026-12-08 4단계로): 초급 easy(6~7살: 큰 대상 하나, 칸 20~45, 8색) · 중급 normal(10~12살: 배경 있는 장면, 칸 230~370, 16색) · 고급 adv(13살~: 자세한 장면, 칸 550~980, 22색) · 어른 hard(스테인드글라스처럼 촘촘, 칸 1100~2400, **약 150색** — 2026-12-17 사용자 "어른건 150색 정도": 칸 지도는 그대로 두고 `tools/coloring/recolor.js` 로 색만 다시 묶음, 칠한 기록 유지. 가장 가까운 두 색 ΔE 1.5~4.3 이라 번호로 구별). **예전 고급이 지금의 어른**이다(id 의 hard 는 그대로 — 저장·기록이 이어지게). 중급과 어른 사이가 너무 벌어져서 고급을 새로 넣었다. 난이도마다 최대 `MAX_PER_LV`(난이도별 객체, `maxOf(lv)`): 초급·중급·고급 40장 · 어른 30장(2026-12-10 20→30, 2026-12-13 사용자 "초급 10개 더" 요청으로 초급 40, 2026-12-14 사용자 "중급과 고급 40장까지 풀어주고" 로 중급·고급 40).
- **테마** `THEMES`: **xmas 🎄 크리스마스**(2026-12-25 사용자 "사진 변환 퀄리티로 단계별 2~3장, 크리스마스 음악", 맨 앞 칩) · animal 동물 · sea 바다 · dino 공룡 · space 우주 · car 탈것 · sweet 디저트 · flower 꽃·정원 · fairy 판타지 · mandala 만다라(고급·어른에서만 보임). 그림이 없는 테마는 "곧 추가돼요".
- **고르기**: 난이도 → 테마 칩 → 그림 카드. 카드 그림은 완성 = 완성 썸네일, 칠하는 중 = 그 폰의 미리보기(`colorsnap.<id>`), 새 그림 = 빈 그림. 추가된 지 2일 안이면 NEW.
- **색칠판**: 지도 PNG 를 캔버스로 읽어 `ids`(Uint16) → 칸마다 점 목록(`off`/`px`)·상자(`box`). 그림판 캔버스 `P.art`(지도 해상도)에 점 색을 쓰고, 칠할 때 그 칸 상자만 `putImageData`. 화면 = 그림 × z + (tx, ty).
  - **선 겹**(2026-12-17 사용자 "선 끝이 자글거려"): 지도는 점마다 선/칸 둘 중 하나라 확대하면 계단이 보였다. 재미나이 원본의 부드러운 선을 따서 `<id>-line.webp` 로 두고, 그림판·썸네일·사진 저장 모두 칸 색을 그린 뒤 선 겹을 곱하기로 얹는다. 선 자리 점은 가장 가까운 칸이 맡는다(`D.own`, 그리기만 — 누르기는 `D.ids`). 선 겹의 선 = 옆 칸 색보다 어두운 만큼(칸 색이 번지지 않게), 40점 미만 선 조각(잡티)은 뺀다.
  - 점 색: 테두리 = 진한 잉크(선 겹이 없을 때), 칠함·고정 = 제 색, 고른 색의 빈 칸 = 칠할 칸 표시, 나머지 빈 칸 = 흰색.
  - **칠할 칸 표시**(2026-12-10 사용자 요청): 🔍 옆 네모 버튼을 누를 때마다 회색(`SEL`) → 연한 제 색 → 줄무늬 → 체크무늬. 연한 색은 제 색 42%+흰색(밝은 색은 80%+회색이라 흰 칸과 구별), 무늬는 **파란색**(40,110,255)과 흰색, 무늬 간격 = 지도 폭/200(2026-12-17 사용자: 제 색 무늬 대신 파랑, 더 촘촘하게). 고른 값은 **그 기기에만** `colormark` 에 저장(이름이 `color.` 로 시작하지 않아 서버에 안 올라감).
  - 번호는 화면 좌표로 그린다. 글자 크기 = 칸 반지름 × 1.15 × z, 화면 8px 미만이면 안 그림(확대하면 보임), 최대 40px.
  - 누르기: 한 손가락 = 8px 넘게 움직이면 이동, 아니면 누르기. 두 손가락 = 확대·이동. 휠 확대. 테두리를 누르면 8px 안의 가까운 칸. **근처 누르기**(2026-12-17 사용자 "너무 타이트해"): 누른 칸이 고른 색의 빈 칸이 아니면 화면 24px 안에서 가장 가까운 고른 색 빈 칸을 칠한다(`nearTarget`). 그런 칸이 없을 때만 틀림. 번호가 다른 칸은 안 칠해지고 그 색 팔레트가 흔들린다(벌점 없음). **떼기를 놓친 손가락**(pointerup 이 안 옴)이 `ptrs` 에 남으면 다음 한 손가락이 두 손가락으로 잡혀 확대만 되고 칠이 안 됐다(2026-12-11 사용자, 어른 그림에서). 새 터치의 첫 손가락(`isPrimary`)·`lostpointercapture`·화면에 손가락 0개(`touchend`)일 때 비운다.
  - **길게 누르기**(2026-12-24 사용자 "번호를 길게 누르면 해당 번호를 칠할 수 있게"): 한 손가락으로 450ms(`LONG_MS`) 움직이지 않고 누르면 그 칸 번호의 색을 고른다(`longPress`, 팔레트 스크롤·진동·고리). 이때 뗄 때는 칠하지 않는다(`gest.mode='long'`). 이미 고른 색의 칸이면 아무것도 안 바꾸고 뗄 때 보통 누르기처럼 칠한다. 8px 넘게 끌거나 두 손가락이 되면 취소. 시험 `node tools/test/test-color-longpress.mjs`.
  - 확대 한도: 지도 폭 1200 넘으면 맞춤의 14배, 아니면 8배.
  - **페이지 확대 막기**(2026-12-10): 폰에서 그림판 밖 두 손가락이나 버튼 빠른 두 번 누르기로 페이지 전체가 확대되면, 그림판이 두 손가락을 가져가서 원래대로 못 돌아왔다. 뷰포트 `maximum-scale=1,user-scalable=no`, `touch-action:manipulation`, 문서 전체 `gesture*`·그림판 밖 두 손가락 `touchmove`·`dblclick` 막기. ⤢ 는 혹시 페이지가 확대돼 있으면 뷰포트 설정을 다시 넣어 1배로 되돌린다.
  - 🔍: 고른 색의 남은 칸 중 화면 가운데에서 가까운 칸으로 날아가 번호가 16px 이상 보이게 확대 + 주황 점선 원.
  - 한 색을 다 칠하면 칭찬 + 다음 남은 색 자동 선택. 화면 큰 글자는 익살 문구(`FUN`: "손이 안 보여요!"·"붓에 불나겠어요!"…, 같은 문구 연속 안 나옴) + "N번 색 끝! 😎", 음성은 영어 감탄(`PRAISE`) 그대로(2026-12-24 사용자 "더 익살스럽게"). 완성 창 제목도 `DONEFUN`("🎉 완성! 액자 주문 들어갑니다"…).
  - **아주 작은 칸 말풍선**(2026-12-24 사용자 "구석 조그만 거 칠하면 이게 보인다고·대박인데"): 칭찬 글자와 다른 모양(노란 말풍선·검은 테·꼬리, 누른 자리 위, 1.5초). 작은 칸 = 그 그림 칸 넓이 아래 6% 안이면서 그림 넓이의 0.06% 이하(120칸 미만 그림은 0.4%, 초급도 몇 칸 뜨게), 8초에 한 번까지(`isTiny`·`tinyPop`·`TINY`). 그 칸으로 한 색이 끝나면 말풍선 대신 칭찬. 그림별 작은 칸 수: 초급 4~7 · 중급 18~21 · 고급 27~44 · 어른 58~84. 음성 "Wow!".
  - **한국어 익살 음성**(2026-12-24, 사용자 "목소리는 다른 AI 로"·"억양은 그대로 음성만 입혀줘"): 사용자가 직접 녹음한 "이게 보인다고? / 대박인데"(억양 원본)를 **일레븐랩스 Voice Changer**(v2, Melody·Cadence 0%, 무료 계정 — 사용자 계정)로 목소리 **Sol - Sweet, Cute, and Lovable**(여자, 무료로 쓸 수 있음. Aria·Sena 는 유료)을 입힘 → 조용한 구간으로 둘로 잘라 `voice-ko.aac` + `voice-ko-map.js`(`window.COLOR_VOICE_KO`, 키 = TINY 문구 글자 그대로). `koSay(문구)` 가 있으면 그 목소리, 없으면 영어 "Wow!". 엣지 음성(SunHi)은 프로그램 접속이 403 이라 못 씀, Windows 에는 옛 음성 Heami 뿐. 일레븐랩스 다운로드는 Claude 쪽 크롬에서 파일이 안 생겨 사용자가 받아 올렸다. 문구를 더 넣으려면 사용자 녹음(문구 사이 1초) → 같은 방법 → 지도 키를 화면 문구와 똑같이.
- **완성**: `color.done[id] = 날짜`, 팡파르·색종이·"Perfect!", 결과 창(다음 그림 — 같은 테마 먼저 / 갤러리 / 사진으로 저장 / **닫기**(2026-12-24 사용자, 다 칠한 그림판으로 돌아감)).
- **완성본 미리보기**(2026-12-24 사용자): 다 칠하지 않은 그림 카드(내 사진 포함) 오른쪽 위 파란 네모 🖼️(처음엔 동그란 👁 — 사용자가 눈알이 무섭다며 네모난 걸로 해 달라고 해서 12.24-4 에 바꿈) → 창(`#peekBg`)에 완성 썸네일(`thumbOf(p,true)`) + 칠하러 가기·닫기. 다 칠한 카드엔 없음. 새 그림 파일은 안 씀(이미 있는 완성 썸네일).
- 시험: `node tools/test/test-color-fun.mjs [그림 id]`(미리보기·말풍선·익살 문구·완성 닫기). 사진 저장은 공유 시트(파일 공유가 되면) 아니면 PNG 다운로드.
- **갤러리** 탭: 액자처럼 보인다(나무 테·흰 매트·금색 이름표). 위에 **칠하는 중**(한 칸이라도 칠한 미완성, 은색 테, 칠한 비율·시간, 누르면 이어 칠하기), 아래에 **완성한 그림**(최근 순, 이름표에 완성 날짜·칠한 시간, 누르면 크게 보기·사진 저장·처음부터 다시). 맨 위 난이도별 수·칠한 칸·모두 걸린 시간. 아래에 기기 옮기기(`SolsolCloud.mount`, 순위표 없음).
- **칠한 시간** `color.time[그림]`(초): 1초마다, 색칠판이 열려 있고 화면이 보이고 다른 창(설명서·결과)이 없고 마지막 손대기(누르기·휠·팔레트)에서 60초 안일 때만 센다. 완성 창·액자에 보여 준다. 처음부터 다시 칠하면 0.
- **소리**: 칠할 때 실로폰 5음계, 틀리면 buzz, 감탄 음성(`color.voice`), 배경음악(기본 켜짐).
  - **감탄 음성**(2026-12-13 사용자: 신나는 여자 목소리로): 색칠 전용 묶음 `voice.aac` + `voice-map.js`(`window.COLOR_VOICE_MAP`, 문구 11개: Good·Nice·Great·Super·Cool·Awesome·Wonderful·Excellent·Wow·Perfect·Fantastic). 재미나이 Canvas TTS 앱(gemini-2.5-flash-preview-tts, 목소리 **Zephyr**, 지시문 `Say it in a super excited, cheerful, bright young woman's voice, like cheering for a little kid who just did great: <문구>`) → `tools/coloring/voice-src/color-voice.json`(git 제외) → `node tools/audio/run.mjs tools/audio/jobs/lang-voice.js tools/coloring/voice-src <결과>` → `color-voice.aac`·`color-voice-map.json` 을 `voice.aac`·`voice-map.js` 로(`_v` 올리고 index.html 의 `voice-map.js?v=` 도). 묶음을 아직 못 받았거나 없는 문구는 공통 음성(SND.say). 칭찬 문구(PRAISE)를 더하면 음성도 만든다.
  - **배경음악**(2026-12-13 사용자: 여러 곡을 번갈아): `bgm-color1~4`(재미나이 음악 만들기: 우쿨렐레 팝 100 · 기타 포크 92 · 피치카토 오케스트라 110 · 마림바 토이피아노 104 BPM) + `bgm-toon`. 그림을 열 때마다 다음 곡, 칠하는 동안 3분마다 다음 곡. 몇 번째 곡인지는 그 기기에만(`colormusic`).
  - **음악이 나오다가 끊김**(2026-12-14 사용자): 컴퓨터(headless)에서는 3분 넘게 끊기지 않았다 — 폰에서만 나는 문제. 폰은 다른 소리(알림·전화·다른 앱)가 끼어들면 AudioContext 를 iOS 는 `interrupted`, 안드로이드는 `suspended` 로 바꾸고 돌려놓지 않는데, `common/sound.js` 의 unlock 은 `suspended` 만 다시 켜서 iOS 에서는 끝까지 조용했다. 고침(sound.js `?v=4`, 모든 게임): 상태가 바뀌면(`onstatechange`) 화면이 보이는 동안 바로 다시 켜기, 터치 때 running 이 아니면 다시 켜기, 음악 소스가 멈추라는 말 없이 끝나면 다시 틀기, 곡을 바꿀 때 지난 곡 버퍼 놓기(곡당 10MB 넘음). 색칠은 칠하는 화면에서 음악이 켜져 있어야 하는데 멈춰 있으면 다음 터치 때 다시 튼다.
  - 시험: `node tools/test/test-color-sound.mjs`.
- **글자 색**: 화면 글씨에 `#fff` 를 직접 쓰지 않는다 — 밝은 화면(라이트 모드)에서 안 보인다(2026-12-24 사용자, '내 사진' 안내 굵은 글씨). 강조 글씨는 `.bluenote`(밝은 화면 #1F6FD0, 어두운 화면 #6AB4FF)나 CSS 변수를 쓴다.
- **버전 표시**: `VERSION` 을 고르기 아래·갤러리 아래에. 고칠 때마다 올린다. **같이** `changes.js` 맨 위에 쉬운 말로 한 줄, `index.html` `<head>` 의 `changes.js?v=` 도 같은 값(업데이트 팝업, ../README.md "업데이트 안내"). 버전 글자를 누르면 전체 기록.
- **📷 내 사진(2026-12-18, 가족용)**: 테마 칩 "내 사진"(전체 다음). 처음엔 폰 안에서 색 묶기로 바꿨으나 품질이 낮아(사용자 "퀄리티가 너무 떨어진다") **재미나이 일러스트로 바꿔 돌려주는 방식**으로 바꿈(사용자 결정, 가족이 주로 씀).
  - 흐름: 폰 "사진 보내기" → 긴 변 1600px JPEG 로 줄여 Supabase 비공개 보관함 `color-photos/<요청>/photo.jpg` + 요청 `color_photo_jobs`(lv=지금 난이도, wait) → 카드 "⏳ 바꾸는 중". 처리 도구가 결과(pic.json·map.png·line.webp·done.webp·blank.webp)를 올리고 done → 폰이 열 때·화면에 돌아올 때 받아 IndexedDB `solsol-color-my` 에 둠(그 뒤 인터넷 없이). 실패는 "😢 바꾸지 못했어요"+사유. ✕ 로 취소·지우기(서버 파일·요청도). 대기는 한 사람 5장까지, 가진 사진 그림(기다림·완성·실패, 모든 난이도 합쳐)은 30장까지(사용자 2026-12-18 "기계당 최대 30장", 기계=익명 계정, 그림 목록 아래 굵은 글씨 안내, RLS + 앱이 고르기 전에 막고 카드에 n/30장). 다 차면 ✕ 로 지워야 또 보낼 수 있다.
  - **아이패드 "Type error"(2026-12-26 사용자)**: 예전 아이패드 사파리는 `createImageBitmap(file,{imageOrientation:'from-image'})` 의 값을 몰라 `TypeError: Type error` 로 거절한다(WebKit 에서 모르는 값을 넣으면 같은 글자, 확인함). `shrink` 는 실패하면 `<img>` 로 읽고(사파리 img 는 회전 정보를 따름), toBlob 이 빈 값이면 toDataURL 로 만든다. 시험: WebKit 에서 from-image 를 거절하게 바꾼 뒤 `__C.shrink`.
  - 권한: `../supabase/color-photo.sql`. 요청·파일은 보낸 사람과 **관리 계정**(처리 도구의 익명 계정, `color_photo_admins`)만. service_role 키는 안 씀. 이어하기 코드로 계정이 바뀌면 요청도 따라감.
  - 처리(이 PC, `tools/coloring/photo-jobs.mjs`, 작업 폴더 `tools/coloring/photo-work/` 는 git 제외 — 가족 사진): `check`(대기 수, 토큰 안 씀) → `pull`(photo-work/<요청>/photo.jpg) → 재미나이 새 채팅에 사진 올리고 그 난이도 프롬프트 앞에 `Redraw the attached photo as` … `Keep the same subject, pose and composition as the photo.` 를 붙이고, "lifelike/three-dimensional" 대신 `storybook cartoon illustration with bold clean black outlines around every shape, not photorealistic` 로 그림(ChatGPT 는 사진처럼 그리며 선을 빼먹음) → 받은 그림을 photo-work/<요청>/gemini.png 로 → `build <요청>`(칸 나누기·어른 150색·선 겹, `check.png` 눈으로 확인) → `push <요청>`(완료, 서버 원본 사진 지움) → `clean <요청>`. 사람 얼굴이 이상하거나 재미나이가 거절하면 `fail <요청> <사유>`.
  - **한도 안내**(사용자 2026-12-18): 재미나이 한도에 걸리면 `photo-jobs.mjs lock`(기본 내일 9시까지, `color_photo_status.locked_until`) → 기다리는 카드·보낸 뒤 알림이 "오늘은 그림 그리기가 다 찼어요, 내일 완성돼요". 안 걸렸으면 "5분 뒤에 다시 확인해 주세요". 한도가 풀리면 `unlock`. 앱은 기다리는 사진이 있으면 화면이 켜진 동안 5분마다 다시 받는다.
  - **사진 그림 칸 정리**(사용자 2026-12-18 "자잘한 게 많다, 작으면 안 쪼개도 돼"): regions.js 는 id 가 `ph-` 로 시작하면 작은 칸 기준 넓이 ×3·두께 ×1.6, 작은 칸은 색이 달라도 옆 칸에 붙이고, 선으로 갇힌 작은 칸도 선(4점) 너머 칸에 합친다(미리 칠한 점이 거의 없어짐). 어른도 150색으로 다시 묶지 않는다. 김치 사진(ChatGPT 일러스트) 579칸·150색 → 367칸·79색. 다시 올리면(`push` 가 done_at 갱신) 폰이 새 그림으로 바꾸고 그 그림 칠한 기록은 지운다.
  - **선**(사용자 2026-12-18 "선이 너무 없다" → 완성본은 "그전게 낫다"): 사진풍 일러스트는 색으로만 나뉜 칸이 많아 경계가 안 보였다 → 게임이 내 사진(id `my-`)은 **빈 칸의 경계만 회색 선(EDGE)으로** 그리고 칠하면 사라진다(`buildD` 의 `D.edge`, `px()`). 완성본·완성 썸네일은 원래 선만이라 깔끔. lines.js 는 `ph-` 빈 그림 썸네일에만 경계선. 이미 다 칠한 내 사진 그림은 다시 올려도 바꾸지 않는다. 프롬프트도 사진처럼이 아니라 굵은 선 동화책 그림체로(아래 처리 순서의 문구 참고).
  - 결과 id 는 `my-<난이도>-<보낸 시각 ms>`. 그림 목록(`INDEX`)과 따로 `MY`(난이도 최대 장수·장수 표시에 안 셈, 갤러리엔 나옴, `allPics()`). 썸네일 `thumbOf(p)`. `loadPic` 은 내 사진이면 IndexedDB blob 으로 같은 지도·선 겹 처리(예전 폰 안 변환본은 칸 배열로 `buildD`).
  - **자동 변환(사용자 2026-12-19 "배치도 5분마다 돌아서 이미지 생성 체크")**: 작업 스케줄러 `SolsolColorPhotoCheck`(5분마다 `photo-check.ps1`)가 `tools/coloring/.gemini-key.json`(git 제외, `{"key":"…","model":"gemini-2.5-flash-image"}` — 키는 사용자가 직접 넣는다)이 있으면 `photo-jobs.mjs auto` 를 돌린다: 대기 사진 받기 → 재미나이 API 에 사진+난이도 프롬프트(`photo-prompts.mjs`) → build → push → clean. 429(한도)면 `lock`(앱 "내일 완성돼요"), 한 사진이 3번 실패하면 `fail`. 결과는 Windows 알림, 기록은 `photo-work/auto.log`. 키가 없으면 예전처럼 알림만(Claude 가 웹 재미나이로 처리). 시험: `AUTO=1 node tools/test/test-color-photo-e2e.mjs`(가짜 API `tools/test/fake-gemini.mjs`).
  - **API 키 받는 법(사용자에게 안내할 때)**: 엣지에서 aistudio.google.com 로그인 → "Get API key" → "Create API key"(프로젝트는 기존 것 또는 새로) → `AIza…` 키 복사. 메모장에 `{"key":"복사한 키"}` 한 줄을 적어 `Game\tools\coloring\.gemini-key.json` 으로 저장(파일 형식 "모든 파일" — `.txt` 가 붙지 않게). 키는 채팅에 붙여넣지 말라고 안내하고, Claude 는 키를 입력하지 않는다. 그림 모델(`gemini-2.5-flash-image`)은 무료 키로 안 될 수 있어 AI Studio 에서 결제를 켜야 할 수 있음(가격은 AI Studio Billing/Pricing 에서 사용자가 확인). 결제가 없으면 한도에 걸려 앱에 "내일 완성돼요". 사용자가 "키 넣었어" 하면 `photo-work/auto.log` 에 `auto done …` 이 찍히는지 확인한다(2026-12-21 안내함).
  - **사용자 결정(2026-12-21 "따로 결재를 하고싶진않아")**: 유료 API(재미나이·OpenAI·FLUX 등)는 쓰지 않는다 — 키 없이 그대로 둔다. 사진 변환은 배치 알림을 보고 사용자가 "사진 변환 처리해줘" 하면 Claude 가 웹 재미나이로 처리한다. `/loop` 로 웹 재미나이를 자동으로 돌리는 것도 사용자가 비효율적이라 해서 안 함. 다시 결제를 권하지 않는다.
  - **웹 재미나이 자동 처리(사용자 2026-12-21 "배치로 돌면서 대기중인 게 있으면 웹 제미나이로 돌려서 업데이트")**: 키가 없고 대기 사진이 있고 한도(locked)가 아니면 `photo-check.ps1` 이 VS Code 확장 안의 `claude.exe`(가장 높은 버전 폴더)를 `-p --chrome --allowedTools "Bash(node tools/coloring/photo-jobs.mjs:*),Read,ToolSearch,mcp__claude-in-chrome"` 로 몰래 실행해 `tools/coloring/photo-web.md` 절차를 시킨다: `webnext`(사진 하나 받고 프롬프트·저장 이름 JSON, 4번째 시도면 fail) → 엣지 재미나이 새 채팅에 사진+프롬프트 → `web-save.js` 버튼을 실제 클릭(받는 창 `receive.mjs` 가 src/ph-<lv>-<ms>.png 로 저장, 서버가 없으면 배치가 켬) → `webtake`(gemini.png·build) → check.png 눈으로 → push·clean. 마지막 줄 `RESULT done N left N ok|locked|error` → 알림·`auto.log`. 한 번에 하나(`photo-work/.web-last` running 40분), 실패 뒤 30분 쉼, 35분 넘으면 끊음. 출력 `photo-work/web-out.txt`. **엣지가 켜져 있고 Claude 확장이 연결돼 있어야** 하고, 도는 동안 대화 중인 Claude 의 브라우저 탭 연결이 끊길 수 있다(새 탭 그룹을 다시 만들면 됨). Claude 사용량(구독)을 쓴다. 시험: `WEB=1 node tools/test/test-color-photo-e2e.mjs`(공룡 그림을 실제 재미나이로 — 2026-12-21 통과, 약 2분, 287칸). 몰래 실행한 claude 가 "이 로그인은 2026-12-22 까지" 경고를 냈다 → 끊기면 사용자가 `claude auth login` 또는 `claude setup-token`(무인용 토큰, 사용자가 직접) 해야 한다.
  - **칠한 칸에 일러스트가 그대로(12.21-2, 사용자 2026-12-21 "완성된 그림이 이런 느낌이 되도록은 못해?" "실사 사진같고 좋은데")**: 색칠책 만화풍은 "큰애 느낌이 안 든다" → 처음 반실사 일러스트를 그대로 쓰고, 처리 도구가 지도 크기 일러스트 `art.webp`(lines.js 가 ph- 그림에 `<id>-art.webp`, 완성 썸네일 done.webp 도 일러스트)를 함께 올린다. 앱은 칠한 칸·고정 칸 점을 칸 색 대신 `D.photo`(일러스트) 점으로 그리고(`px`), 다 칠한 그림(`fullArt`)은 일러스트 그대로(칸 선 안 겹침). art 가 없는 예전 사진은 칸 색. 그래서 칸은 다시 합친다(regions.js `PHOTO = id.startsWith('ph-')`, 큰애 1081→635칸). 프롬프트는 12-19 그림체로 되돌리고 검은 옷 금지 문장을 빼고, 얼굴 명암은 부드럽게(사용자 "명암이 너무 깊다" → 재미나이로 얼굴만 고친 그림 통과, 이것으로 큰애 판 606칸 다시 올림, `Desktop\색칠\색칠-샘플\색칠-큰애-최종일러스트.png`). 다 칠한 그림도 `push <요청> replace [완성날짜]`(pic.json `replace`)면 폰이 바꿔 받는다(syncJobs 가 다 칠한 그림은 pic.json 만 먼저 받아 확인). 큰애 사진을 이것으로 바꿈(완성 표시 2026-12-21). 시험: test-color-photo 의 '칠한 칸에 일러스트가 그대로', `PHOTO_DIR=<작업 폴더> node tools/test/test-color-photo.mjs` 로 다른 결과도 미리보기(color-photo-half/done.png).
  - **색칠책 만화풍으로(사용자 2026-12-21 "일러스트는 괜찮은데 색칠로 변환했을 때 퀄리티가 너무 떨어져")**: 반실사 일러스트(가게 진열창·마네킹·사실적 얼굴·광택)는 색으로 칸을 나누면 얼룩덜룩한 부스러기(1081칸)와 검은 패딩 한 덩어리가 됐다. 같은 재미나이 대화에서 "색칠책 만화풍·굵은 선·단색 조각·배경 단순하게" → "패딩 중간 파랑·바지 회색·머리 갈색, 광택 없음"으로 다시 그리니 428칸·143색으로 깔끔(사용자 통과, 큰애 사진을 이것으로 바꿈). (→ 같은 날 12.21-2 에서 되돌림, 위 항목). 받은 결과 보기: `photo-jobs.mjs get <요청>`.
  - **색칠판 자세하게(사용자 2026-12-19 "색칠판이 너무 대충")**: 사진도 일반 그림 규칙(regions.js 의 `PHOTO = false && …`)과 어른 150색 다시 묶기로 → 428칸·68색 → 806칸·150색. **검은 옷·머리는 선과 섞여 큰 칸 하나로 뭉친다** → 프롬프트에 "어두운 옷·머리도 중간 톤 + 밝은 조각, 검게 칠하지 않음". 이미 검게 나온 그림은 같은 재미나이 대화에서 "검은 부분만 중간 톤으로 바꿔 줘"로 고친다.
  - 시험: `node tools/coloring/photo-jobs.mjs build test`(photo-work/test 에 gemini.png·job.json) 뒤 `node tools/test/test-color-photo.mjs`(가짜 서버).
  - 5분마다 확인(사용자 2026-12-18 질문): 작업 스케줄러로 `check` 만 돌리면 토큰 없음 → 대기가 있으면 알림, 사용자가 "사진 변환 처리해줘". 대화에서 /loop 로 5분마다 확인하면 매번 토큰이 들어 비추천.

## 저장

`color.prog`(그림별 칠한 칸 비트 base64), `color.done`, `color.time`(칠한 시간 초), `color.last`(난이도·테마), `color.stats`(칠한 칸 수), `color.voice`, `color.music`, `color.seenManual`. 기기에만: `colormark`(칠할 칸 표시 0~3), `colorsnap.*`.
서버: `../common/cloud.js?v=10` 을 `data-game="color"` 로 불러온다(`OWN` 의 `color: prefix 'color.'`). 미리보기 `colorsnap.*` 는 이름이 `color.` 로 시작하지 않아 서버에 안 올라간다(크기 때문). `color.reset`(다시 칠하기 시각), `color.dt`(완성 시각 ms, 12.21-1~).
- **사진 그림 완성이 또 사라짐(2026-12-22 아침, 가족 사진 c5386b56 471칸 — 다 칠한 직후 NEW·0% 로 돌아감)**. 원인: 앱이 켜지는 중 내 사진 목록(IndexedDB)을 다 읽기 전에 syncJobs 가 돌아 모든 사진 그림을 "없는 그림"으로 보고 다시 받았고, 받는 사이 목록이 채워져 fetchJob 이 "예전 판을 바꿈"으로 여겨 칠한 기록·완성 기록을 지웠다(added 가 오늘로 바뀌어 NEW). 고침(12.22-1): syncJobs 는 loadMy 끝난 뒤에만, fetchJob 은 서버 done_at 이 같으면(같은 판) 기록을 지우지 않음. 그 그림은 `push <요청> replace 2026-12-22` 로 완성 표시를 되살림.
- **저장 경로 전체 점검(2026-12-22, 용 fairy-hard-15 거의 다 칠한 기록도 사라짐 → 사용자 "저장하는 부분 전반적으로 확인")**. 12.22-2·3 에서 고침:
  1. 예전 화면(다른 탭·홈 화면 앱·잠든 화면)의 saveNow 가 자기 P.bits 로 새 기록을 덮음 → 저장소 것과 OR, 연 뒤 '처음부터 다시' 됐으면 안 씀. openPaint 는 latest 로 읽음.
  2. 화면을 떠날 때·완성 때 2.5초 뒤 올리기가 iOS 백그라운드에서 멈춰 서버에 안 올라감 → visibilitychange(hidden)·pagehide·complete 에서 바로 push.
  3. 사진 그림 다시 받기(fetchJob)는 pic.json 의 replace 가 있을 때만 기록을 지우고, 지울 땐 color.reset 을 남김(서버의 옛 칸이 새 판에 OR 되지 않게). done_at 없는 요청은 안 받음.
  4. cloud.js pull 에서 이 폰에 다 써지지 않으면(저장소 가득) 서버에 안 올림, push 는 합친 결과(M)를 올림(덜 든 이 폰 기록으로 서버를 덮지 않게). reloadOnce 를 건너뛰면 notify.
  5. '다시 칠하기' 한 그림은 칠한 칸 합치기가 영원히 꺼졌음 → color.pt(그림마다 마지막 저장 시각)가 reset 뒤인 쪽만 합침.
  6. reloadMem 은 저장소와 메모리를 합침(완성 합집합, 칠한 칸 OR), addMy·fetchJob·delMy 는 latest 기준으로 한 그림만 바꿈.
  7. 갤러리 맨 아래 "저장 상태" 줄: 저장소 크기·큰 키·저장 실패·서버 계정 앞 6자리·마지막 서버 저장 시각·전체 사용량. 저장 실패는 토스트로 알림.
  - 남은 의심: 아이폰 사파리 탭과 홈 화면 앱은 저장소·로그인이 따로라 서버 계정이 둘이 됨(서로 기록을 못 봄). 저장 상태 줄의 계정 앞 6자리로 확인. 서버 트리거는 아직 완성(done)만 지킴(칠한 칸은 push 합치기에 의존).
  - 시험: test-color-two-tabs(예전 화면 저장 OR), test-color-photo(같은 판·done_at 만 바뀜 → 완성 유지), test-cloud-merge(color.pt 4개).
- **저장 방식을 새로 짬(2026-12-22, 12.22-9 — 사용자 "기존 것에 덕지덕지 붙여서 버그가 계속 생긴다" → 단순하게)**. 아래 12-19~22 의 덧댄 규칙(OR 합치기·color.reset·dt·pt·replaced·reloadMem 합치기·사진 바꾸기)은 모두 없앰:
  - 그림마다 기록 하나 localStorage `color.p.<그림>` = {b 칠한 칸 비트, d 완성 날짜, t 칠한 초, at 저장 시각 ms, x 지운 그림}. prog·done·ptime 은 화면용 사본(loadRecs).
  - 저장 시점: 뒤로 나갈 때(closePaint)·앱을 내릴 때(visibilitychange hidden·pagehide)·완성·처음부터 다시, 칠하는 동안 30초마다(queueSave). 손대지 않은 화면은 저장하지 않음(P.unsaved — P.dirty 는 화면 다시 그리기 표시라 쓰면 안 됨).
  - 서버·다른 기기와는 그림마다 at 큰 쪽(cloud.js MERGE.color). at 같으면(예전 기록을 옮긴 at:1 끼리) 합침. 예전 키만 있는 그림은 at:1 기록으로 봄. color.stats 는 큰 쪽.
  - 예전 키는 처음 열 때 한 번 옮김(color.v2). 예전 '다시 칠하기' 한 그림의 옛 완성은 안 옮김.
  - 사진 그림: 받은 뒤엔 다시 받거나 바꾸지 않음. 처리 도구 '완성' 표시(J.done)는 기록이 없을 때만 at:1 로. 그림을 고쳐 올려야 하면 새 요청으로.
  - 서버 트리거: supabase/color-save-newest.sql(그림마다 at 작은 쪽으로 덮지 못하게, 예전 color_save_keep_done 지움). 사본 Desktop\색칠\SQL\색칠-저장-새방식.sql. 사용자 실행 2026-12-22, 관리 계정 줄로 시험 통과(오래된 기록으로 덮기·기록 빼고 올리기 모두 막힘, 시험 줄 지움).
  - 아이폰: 앱을 내렸다 돌아오면 저장소가 잠깐 빈 것처럼 읽힘 → 12.22-11 loadRecs·getRec 은 그림마다 메모리(REC)·저장소 중 나중 것. 그동안의 기록 날아감 대부분이 이것(예전 코드가 빈 기록을 통째로 다시 씀). 12.22-12 가족 사진 완성 한 번 되살림(color.fix1).
  - 시험: test-cloud-merge(14), test-color-migrate(8), test-color-two-tabs, test-color-photo-reload(사파리 뒤로 가기=새로 불러오기), test-cloud-account. 사파리 엔진은 scratchpad 의 Playwright WebKit 으로 확인(이 PC WebKit 은 IndexedDB 에 Blob 을 못 넣어 사진 저장소를 sessionStorage 로 바꿔 시험).
  - 같이 고친 내 버그: 미리보기 크기 줄이며 넣은 설명이 그 줄 뒤 코드를 주석으로 만들어 칠하던 그림 미리보기가 안 저장됐음(12.22-5~8).
- **같은 날 이어서 찾은 진짜 원인 두 가지(2026-12-22, 사용자가 보낸 저장 상태 캡처·"아래 뒤로가기하면 저장이 안 되고 이미 저장된 게 또 날아감")**:
  1. **서버 저장이 며칠째 전부 거절됨**: 저장 상태 줄에 "new row violates row-level security policy for table saves". 이 폰의 익명 계정이 바뀌었는데(사진 요청 주인 9d6fcb28 → 2ab5f070, cloud.js 는 109735… 를 들고 있음) cloud.js 가 처음 계정으로 계속 올렸다. → 12.22-5: 올리기·받기 전에 ensureUser()로 지금 로그인 계정 확인, 거쳐 간 계정은 localStorage solsol.uids 에. 색칠의 cloudC 는 두 번째 로그인 클라이언트를 만들지 않음. 시험 test-cloud-account(고치기 전 코드는 같은 RLS 오류로 실패).
  2. **사파리 아래 뒤로 가기 = 페이지 새로 불러오기** 때마다 사진 그림을 다시 받으며, 서버 pic.json 에 남은 replace 표시 때문에 완성·칠한 기록을 지우고 color.reset 까지 남겼고(서버 완성 지키기 트리거도 꺼짐), '처음부터 다시' 한 그림은 J.done 으로 다시 완성이 됨(완성이면 칠한 칸을 저장하지 않음). → 12.22-7: 다시 받아도 완성·시간은 안 지움, replace + done_at 바뀜일 때만 칠하던 칸을 그 판마다 한 번(color.replaced) 비움, reset 이 그 판 done_at 보다 뒤면 J.done 을 안 붙임. 시험 test-color-photo-reload(고치기 전 코드 3개 실패).
  - 서버 정리: 큰애·김치 pic.json 의 replace 지움(unreplace), 가족 c5386b56 은 push done 2026-12-22 로 완성 표시만 다시 올림. 앞으로 사진 판을 고쳐 올릴 땐 replace 는 판이 실제로 바뀔 때만, 완성만 되살릴 땐 push <요청> done <날짜>.
  - 남은 것: 저장 상태 줄의 "최근 저장" 기록으로 폰에서 저장/건너뜀을 볼 수 있음. 미리보기 colorsnap 은 160px·jpeg .7(한 장 145KB 였음). 난이도별 장수 상한 없앰(12.22-4, 사용자 결정).
- **완성 기록이 또 사라짐(2026-12-21, 하늘성·큰애 사진 — 낮 1시쯤 완성, 버전은 최신 12.20-1, 기기 옮기기는 모름)**. 그림마다 합치기(12.19-1)가 있어도 사라진 원인 후보와 고침(12.21-1):
  1. **앱이 두 개 열려 있음**(홈 화면 앱·브라우저 탭, 백그라운드에 잠든 예전 화면): 잠든 화면은 `storage` 알림을 놓치고 메모리의 옛 `done`/`prog` 를 통째로 저장해 다른 화면의 완성을 덮어썼다 → 저장할 때 저장소의 지금 기록을 읽어(`latest`) 자기 그림만 바꿔 쓴다(saveNow·complete·다시 칠하기·시간·칸 수), 화면에 돌아오면 메모리를 다시 읽는다(`reloadMem`, 시간·칸 수는 큰 쪽).
  2. **서버 기록은 앱을 켤 때만 합쳤다** → cloud.js 가 화면에 돌아올 때(20초에 한 번까지, 합치는 게임만) 다시 합치고 `solsolcloud` 알림 → `reloadMem`. 올리기 전 합치기로 바뀌어도 알림.
  3. **저장소가 꽉 참**(같은 주소의 다른 게임과 5MB 안팎을 나눔): 저장 실패가 조용히 묻혔다 → `store` 가 실패하면 `colorsnap.*` 를 지우고 다시 저장.
  4. 같은 날 '처음부터 다시' 하고 완성하면 날짜 비교(`<=`)로 서버 쪽 완성이 지워질 수 있었다 → `color.dt`(완성 시각)가 있으면 다시 칠하기 시각과 정확히 비교.
  5. 서버가 직접 지키기: `../supabase/color-save-keep-done.sql`(saves 의 색칠 줄이 바뀔 때 예전 완성이 빠지면 다시 넣음, 다시 칠하기 표시가 있는 그림은 앱에 맡김) — **사용자가 2026-12-21 실행함**(`Desktop\색칠\SQL\색칠-완성기록-지키기.sql`). 관리 계정 자기 기록으로 시험: 빠진 완성 되살림·다시 칠하기 표시면 안 되살림 통과.
  - 시험: `node tools/test/test-cloud-merge.mjs`(15개), `node tools/test/test-color-two-tabs.mjs`(잠든 화면이 완성해도 다른 완성 남음). 사라진 하늘성 완성은 그 계정 기록이라 되살리지 못함(관리 계정은 saves 를 못 봄). 큰애 사진은 새 색칠판으로 바꿔 올리며 `markdone 2026-12-21`.

## 그림 만들기

1. **재미나이 그림 받기**: Chrome 재미나이(gemini.google.com)에서 새 채팅마다 아래 프롬프트. 이 PC 의 Chrome 은 다운로드가 `.crdownload` 로 멈춰 새 다운로드가 막히는 일이 있어서, `node ../tools/coloring/receive.mjs` 로 받는 창(127.0.0.1:8765)을 켜고 재미나이 탭에 그 파일 끝의 SNIPPET 으로 저장 버튼을 만든 뒤 **버튼을 실제로 눌러** 넘긴다(누름이 없으면 창 열기가 막힘). 결과는 `../tools/coloring/src/<id>.png`.
   - 화면 배율 때문에 스크린샷 좌표 ≠ CSS 좌표일 수 있다(2026-12-08: 1502 폭 스크린샷 = 1912 CSS). 버튼은 CSS (300~520, 8~52).
   - 재미나이가 그림 대신 글로 답하면(유니콘·부엉이가 그랬다) 주제를 조금 바꿔 다시.
   - 색만 다시 묶기: 작업 폴더에 `<id>.png`(원본)·`m-<id>.png`(지금 지도)·`<id>.json` 을 넣고 `node tools/audio/run.mjs tools/coloring/recolor.js <작업> <결과>` (색 수는 파일 맨 위 K). 결과 json·webp 를 pics 에 넣고 index.mjs.
2. **칸 나누기**: `node tools/audio/run.mjs tools/coloring/regions.js tools/coloring/src <결과 폴더>` → `<id>.png/.json/.webp/-l.webp` + 확인용 `check-<id>.png`(왼쪽 번호 붙은 빈 그림, 오른쪽 완성). **check 를 눈으로 본다.** 칸 수가 난이도 범위를 크게 벗어나면 다시 그린다.
   - 어두운 점(밝기 < 92) = 테두리. 테두리 한가운데 깊이 중간값의 2.2배보다 두꺼운 어두운 곳은 칠할 면(남색 바다·밤하늘·눈동자). 둘레 흰 여백 + 검은 액자 줄은 잘라 낸다.
   - 난이도별 `LV`: 작업 폭, 최소 넓이·반지름(그보다 작으면 옆 칸에 붙이거나 고정), 색 수.
2-1. **선 겹**: 작업 폴더에 `<id>.png`(원본)·`m-<id>.png`(2의 지도)·`<id>.json` 을 넣고 `node tools/audio/run.mjs tools/coloring/lines.js <작업> <결과>` → `<id>-line.webp` 와 선이 매끈한 썸네일 `<id>.webp`·`-l.webp`(2의 썸네일을 덮어쓴다), 확인용 `zoom-<id>.png`(왼쪽 예전, 오른쪽 새 선).
3. 결과 폴더에서 `check-*` 를 뺀 파일을 `색칠/pics/` 에 넣고 `node tools/coloring/index.mjs` (새 그림에 오늘 날짜).
4. 시험: `node tools/test/test-coloring.mjs <id>` — 고르기 → 열기(지도 정확) → 틀린 색 → 화면 누르기로 전부 → 완성 → 갤러리.

### 프롬프트 (이 틀에 주제만 바꾼다)

- 초급: `Generate an image: square 1:1 color-by-number coloring page artwork for young children (age 6-7). Subject: <주제>. Style: flat vector cartoon, every area filled with ONE solid flat color, thick uniform pure black outlines (about 8px) around every shape so every area is a closed shape, NO gradients, NO shading, NO texture, NO highlights, NO noise. Big simple shapes only, about 35 areas in total, 7 distinct colors. Fill the whole square. All characters are original cute designs. No text, no numbers, no letters.`
- 중급: `... for kids age 10-12. Scene: <주제>. Style: flat vector cartoon illustration, ... clean uniform pure black outlines (about 4px) ... Medium detail: about 150 separate areas in total, 14 distinct colors. ...`
- 고급(adv): `... square 1:1 detailed color-by-number artwork for teenagers (age 13+). Scene: <주제>. Style: detailed flat vector illustration, ... clean uniform pure black outlines (about 3px) ... Detailed: about 400 separate areas in total, 20 distinct colors, some decorative patterns. ...` (만다라는 이 문장으로도 1300칸 넘게 나와서 어른으로 돌렸다)
- 어른(hard): `... square 1:1 intricate adult color-by-number artwork. Subject: <주제>. Style: highly detailed stained-glass style flat illustration, every small area filled with ONE solid flat color, thin crisp uniform pure black outlines (about 2px) ... Very dense: 600 or more small separate areas, 24 distinct harmonious colors, decorative patterns in the background too. ...`

## 날마다 그림 추가 (사용자 요청 2026-12-08)

**하루에 테마마다 1장씩**(만다라 포함 9장) 더해서 **난이도별 최대**(초급·중급·고급 40 · 어른 30)까지 채운다(2026-12-10 20→30, 2026-12-13 초급 40, 2026-12-14 중급·고급 40). 그날 추가한 뒤 위 1~4 를 하고, 게임 저장소에 커밋하고 **push 까지 자동으로 한다**(2026-12-08 사용자 허락: 날마다 그림 추가는 묻지 않고 push).
- 테마마다 난이도 고르기: 그 테마에서 그림이 가장 적은 난이도(이미 최대에 찬 난이도는 빼고). 같으면 전체 그림이 적은 난이도. 만다라는 고급만. 하루 9장이 초·중·고 3장씩 나뉘면 좋다.
- 번호는 그 테마·난이도의 다음 번호(예: animal-normal-2).
- 받는 법: 그리기(새 채팅 → 프롬프트 → 20초 대기)와 저장(그림 기다리기 → 버튼 만들기 → 버튼 누르기 → 6초 뒤 SAVED 확인)을 **따로 보낸다**. 한 번에 여러 장을 묶으면 도구 시간 초과가 난다. 재미나이가 오류·글로 답하면 새 채팅에서 문장을 줄여 다시.

2026-12-16 현재(150장): 초급 40 · 중급 40 · 고급 40 · 어른 30 — **네 난이도 모두 최대에 찼다.** 날마다 그림 추가 반복 작업은 이날 껐다. 더 넣으려면 사용자가 최대를 늘리거나 따로 요청할 때.
- **마법학교 그림**(2026-12-14 사용자: 해리포터 포스터 대신 판타지 테마로 마법학교 몇 장): 초급 꼬마 마법사 fairy-easy-5 · 마법학교 성 fairy-easy-6 · 물약 솥과 개구리 fairy-easy-7, 어른 마법학교 교실 fairy-hard-4. 다른 회사 작품의 이름·인물·학교·상징(부엉이 편지·이마 흉터·기숙사 문장 등)은 프롬프트에 넣지 않는다. 같은 날 중급·고급을 40장으로 풀고 3장씩 더(사용자 "3장씩 넣어줘"): 중 빗자루 비행 수업 fairy-normal-4(249칸) · 마법 동물 돌보기(아기 유니콘·날개 사자) fairy-normal-5(355칸) · 마법학교 도서관 fairy-normal-6(처음 609칸 → `Medium detail: about 150 areas … large simple shapes, plain walls and floor (no bricks, no tiles), books drawn as big simple blocks`·선 4px 로 다시 220칸, 조금 적음), 고 마법 약초 정원 수업 fairy-adv-6(693칸) · 탑 속 기숙사 방(사람 없이) fairy-adv-7(747칸) · 학교 안뜰 등불 축제 fairy-adv-8(669칸).
- **고급·어른끼리 같은 주제를 겹치지 않는다**(2026-12-14 사용자: "고급이랑 어른이랑 중복되는게 있는거같은데 다른 새그림으로"). 겹치던 4쌍에서 나중에 넣은 쪽을 새 그림으로 바꿨다(옛 id 는 지우고 새 번호로 — 옛 그림의 칠한 기록·완성 기록은 목록에서 빠진다): 열기구 car-hard-2 → 옛 거리와 트램 car-hard-4 · 온실 flower-hard-3 → 벚꽃 강가 flower-hard-5 · 버섯 마을 fairy-adv-4 → 하늘을 나는 배 fairy-adv-5 · 우주 원형 문양 space-hard-2 → 수정 외계 행성 space-hard-4. 새 그림을 그리기 전에 같은 테마의 다른 난이도(특히 고급↔어른) 썸네일을 보고 주제가 겹치지 않게 고른다. **같은 난이도 안에서도 겹치지 않게 한다**(2026-12-14 사용자 "같은 난이도안에 겹치는것도 수정해줘"): 초급 고래 sea-easy-5 → 게 sea-easy-6 · 초급 문어 sea-easy-3 → 해마 sea-easy-7(분홍 문어 sea-easy-2 는 둠) · 초급 해바라기 flower-easy-4 → 데이지 위 꿀벌 flower-easy-5 · 초급 컵케이크 sweet-easy-4 → 팬케이크 sweet-easy-5 · 중급 소방차·경찰차 거리 car-normal-4 → 공항 car-normal-5 · 고급 해파리 sea-adv-2 → 노을 돌고래 sea-adv-4 · 어른 바다거북 sea-hard-2 → 다시마 숲과 해달 sea-hard-4 · 어른 우주인 space-hard-3 → 천문대 space-hard-5. 칸이 모자라면(천문대 970칸, 공항 185칸) 프롬프트에 `Extremely dense: 1500 or more small separate areas, the sky and hills broken into many small stained-glass pieces` / `about 250 separate areas … the ground and sky also split into several areas` 를 넣어 다시 그렸다.
- **받는 법(2026-12-11)**: 이미지 복사가 클립보드에 안 들어오는 때가 있어(Chrome 창이 앞에 없을 때) ⋯ → **다운로드**로 받았다. JS 로 그림의 `옵션 더보기` 버튼 → 메뉴 "다운로드" 를 누르면 `Downloads/Gemini_Generated_Image_*.png(.crdownload)` 가 생기고, 크기가 멈추면 `tools/coloring/src/<id>.png` 로 옮긴다. 프롬프트는 클립보드(Set-Clipboard)로 붙여 넣었다(재미나이 페이지는 127.0.0.1 fetch 가 막힘).
- **받는 법(2026-12-10 바꿈)**: receive.mjs 대신 재미나이 응답 아래 ⋯(옵션 더보기) → "이미지 복사" → PowerShell `[Windows.Forms.Clipboard]::GetImage().Save(...)` 로 `tools/coloring/src/<id>.png` 에 저장했다(2048x2048 원본). 복사 직후 1~3초 기다려야 클립보드에 들어온다. 입력은 JS `document.execCommand('insertText', …)` 로 넣고 Enter. 9장 모두 이 방법으로 받았다.
- **칸 수가 난이도와 안 맞으면 난이도를 옮긴다**: 2026-12-10 어른용으로 그린 등대(834칸)·은하수(776칸)가 어른 범위보다 적어 고급(sea-adv-3, space-adv-3)으로 옮겨 다시 나눴다(파일 이름을 바꾸고 regions 를 다시 돌리면 고급 설정으로 나뉜다).
- 핑크보라 톤 그림(사용자 요청 2026-12-08): 초급·중급 테마마다 1장씩. 프롬프트에 `Color palette: mostly pink and purple tones (pastel pink, hot pink, lavender, lilac, violet) with small accents of mint and yellow.` 를 넣었다. 다른 톤이 필요하면 이 줄만 바꾼다.
- 재미나이 그림 만들기는 하루 사용량 한도가 있다(2026-12-08 오후 약 40장째에 걸림, 몇 시간 뒤 풀림). 걸리면 받은 것까지만 처리한다.
- 새 탭 첫 화면은 클릭으로는 입력창이 안 잡히는 일이 있어, 입력 전에 JS 로 `[role=textbox][contenteditable=true]` 에 focus 한다.

| 테마 | 남은 주제(쓰면 지운다) — 초급·중급은 다 찼다 |
|---|---|
| animal | (비었음) |
| sea | (비었음) |
| dino | (비었음) |
| space | (비었음) |
| car | (비었음) |
| sweet | (비었음) |
| flower | (비었음) |
| fairy | (비었음) |
| mandala | (비었음) |

초급·중급은 30장으로 늘면서 새 주제가 필요하다(아직 정하지 않음 — 초급은 큰 동물·탈것 하나, 중급은 배경 있는 장면으로 고른다).

2026-12-16 에 쓴 주제(새로 고름): 중 숲속 곰 가족 소풍(333칸), 공원 자전거·킥보드 길(283칸), 무지개 폭포 인어와 요정(286칸), 산호초 노란 잠수함과 거북(287칸), 부엌에서 큰 생일 케이크 꾸미기(322칸) · 초 웃는 트리케라톱스(22칸), 줄무늬 화분 튤립 세 송이(처음 15칸 → `about 40 areas`·해·나비·구름·언덕을 넣어 다시 25칸), 손 흔드는 외계인 비행접시(처음 10칸 → 같은 식으로 다시 52칸, 조금 많음). 초급 `about 30 areas ... Plain simple background` 는 대상이 단순하면 칸이 너무 적게 나온다.

2026-12-15 에 쓴 주제(새로 고름): 고 사바나 물웅덩이 노을(580칸), 공사장 크레인·굴착기(605칸), 바닷가 절벽 위 익룡(688칸), 파도·조개·물고기 만다라(573칸), 가라앉은 해적선 보물(549칸, 조금 적음), 우주 정거장 안 아이들(569칸), 초콜릿 공장(838칸) · 중 꽃 위 요정 티파티(349칸), 봄 정원 튤립 심기와 허수아비(287칸). 중급은 `about 250 separate areas ... the ground and sky also split into several areas`·선 3px 로 그리니 처음부터 범위에 들어왔다.

2026-12-14 에 쓴 주제(새로 고름): 중 동물원 기린·코끼리와 아이들(305칸), 해변 모래성 쌓기(처음 161칸 → `More detail: about 250 separate areas ... patterned beach towel, many shells and pebbles`·선 3px 로 다시 250칸), 엄마 공룡과 알에서 나오는 아기들(276칸), 외계인 꼬마 행성 놀이터(222칸, 조금 적음), 소방차·경찰차·택배차 마을 거리(314칸), 과자 집과 막대사탕 나무 정원(311칸) · 고 버섯 속 요정 마을(803칸), 나뭇잎과 작은 새 만다라(`Medium-large shapes: about 300 areas`·선 4px 로 그려 781칸 — 만다라 고급은 이렇게) · 어른 연꽃 연못 잉어와 나무다리(1807칸).

2026-12-13 사용자 요청으로 초급만 10장 더(그날 두 번째): 대나무 든 판다(처음 63칸 → 배경 단순하게 다시 25칸), 웃는 사자(47칸), 바다거북(37칸), 물 뿜는 고래(40칸), 스테고사우루스(47칸), 달 위 꼬마 우주인(47칸), 스쿨버스(40칸), 딸기 컵케이크(31칸), 웃는 해바라기(36칸), 아기 용(처음 69칸 → 다시 20칸). 초급이 45칸을 크게 넘으면 프롬프트를 `Very simple: big shapes only, about 25 areas in total ... Plain simple background (sky and ground only, no rays, no small plants).` 로 바꿔 다시 그리면 범위에 들어온다.

2026-12-13 에 쓴 주제(새로 고름): 초 별 요술봉 요정(52칸), 웃는 문어(41칸) · 중 농장 동물 먹이 주기(355칸) · 고 증기기관차 기차역(908칸), 화산 골짜기 공룡(642칸), 꽃시장 가판대(761칸), 아이스크림 가게(645칸) · 어른 우주를 떠다니는 우주인(1055칸, 조금 적음), 나비·꽃 만다라(고급으로 그렸으나 1113칸이라 어른으로 옮겨 1959칸, mandala-hard-4).

2026-12-12 에 쓴 주제: 중 로켓 발사대의 어린이 우주인(310칸) · 고 고래와 파도 무늬(487칸, 조금 적음), 눈꽃 만다라(982칸) · 어른 증기선과 등대 항구(1307칸), 공룡 정글과 폭포(1656칸), 나비 날개 요정 여왕 정원(1971칸), 펭귄과 빙하(1426칸), 케이크 진열장(2016칸), 온실 정원(2579칸, 조금 많음). 남은 주제가 다 떨어졌다 — 다음부터는 테마에 맞는 새 주제를 골라 그린다.

2026-12-11 에 쓴 주제: 초 소방차(33칸), 도넛(28칸) · 중 폭포 아기 공룡(269칸), 꽃밭에 물 주는 아이들(274칸) · 고 마법사 탑(630칸), 해·달 만다라(849칸) · 어른 산호초 물고기 떼(1667칸), 행성 궤도 시계(1471칸), 정글 호랑이(1627칸).

2026-12-10 에 쓴 주제: 고 화석 발굴 현장, 항구와 배, 사탕 가게, 인어 궁전, 별 원형 만다라(442칸), 등대와 파도(어른→고급), 은하수와 별자리(어른→고급) · 어른 숲속 부엉이(이번엔 그려졌다, 1808칸), 장미 덩굴 아치(2262칸).

2026-12-09 에 쓴 주제: 초 알에서 나온 아기 공룡 · 중 빵집 진열장 · 고 여우와 가을 숲, 해파리와 산호, 행성 만다라, 꽃잎 원형 만다라(988칸), 해바라기 밭 · 어른 열기구 축제, 용과 성.

## 그림 전부 새로 그리기 (2026-12-17 시작, 진행 중)

사용자: "전반적인 그림 퀄리티를 올려줘" → 150장 모두 **입체 조각(faceted 3D shading)** 방식으로 다시 그린다. 난이도마다 **샘플 1장 → 사용자 통과 → 나머지**.
- 도구·순서(사용자 2026-12-17): **어른과 아이들을 같이 진행**한다(어른만 먼저 끝내지 않는다). 기본은 **재미나이**, 재미나이가 한도에 걸리면 **챗GPT(무료, 하루 4장쯤 — 다음 초기화 시각이 안내에 나옴)로 보완**. 같은 난이도는 되도록 한 도구로 맞춘다. 브라우저는 **엣지**(크롬 아님).
- 받기: 엣지 다운로드는 막혀서 `node tools/coloring/receive.mjs`(받는 창 127.0.0.1:8765, 재미나이·chatgpt.com 허용) + 탭의 노란 SAVE 버튼(실제 클릭). 재미나이 탭 localStorage 에 `__gen3`(프롬프트+전송+그림 기다리기+버튼)·`__fin`(버튼만) 을 넣어 `await (0,eval)(localStorage.__gen3)(주제, '<id>.png')` 로 쓴다. 클릭 후 4초 기다린 뒤 다음 그림(바로 넘기면 저장이 끊긴다). JS 는 45초 넘으면 시간 초과라 `__gen3`(40초) 뒤 `__fin` 을 한 번 더.
- 처리: `bash tools/coloring/build.sh <id…>` (칸 나누기 → 어른 150색 → 선 겹 → pics). 색 수 regions.js: 초급 12 · 중급 32 · 고급 48 · 어른 150(입체 명암 조각이 한 색으로 합쳐지지 않게).
- 바꿀 때: 새 번호로 넣고 옛 그림(그 난이도의 예전 id 전부)은 지운다 → `node tools/coloring/index.mjs`. 칠하던 기록은 사라진다.
- **예전 그림 삭제 안내 창**(`renewBg`, `color.seenRenew`): index.html 에 만들어 두었지만 **아직 커밋하지 않음** — 새 그림을 올릴 때 같이 커밋한다(먼저 올리면 지우기 전에 안내가 뜬다). 예전에 칠한 사람에게만, 처음 한 번.
- 마법학교 그림: 사용자 "해리포터 느낌" → 고딕 성·떠 있는 촛불·망토·빗자루·물약 교실 같은 **장르 분위기만**. 이름·인물·문장·흉터 등 고유 요소는 넣지 않는다(공개 저장소).

어른(hard) 프롬프트(샘플 통과 2026-12-17, 부엉이 1802칸): `Generate an image: square 1:1 premium adult color-by-number artwork, beautiful and charming, like the cover of a best-selling coloring book. Subject: <주제>. Composition: one clear, lovely main subject, large and well-defined, with an elegant balanced background. Style: stained-glass illustration with FACETED 3D SHADING: every object is divided into separate facets for highlight, midtone and shadow (2 to 4 tones of the same hue), so the picture looks three-dimensional and lifelike. EVERY facet, even the smallest shading facet, is a closed shape fully enclosed by a crisp clean uniform pure black outline (about 2px). Each facet is ONE solid flat color. NO gradients, NO soft blending, NO texture, NO stippling, NO speckles, NO grain. Use only light and medium tones for every facet: no black or near-black fills, no very dark navy; shadows are medium tones. The MAIN SUBJECT has rich, detailed sculpted 3D shading: many small outlined facets in 3 to 4 tones (highlight, light, midtone, shadow) following its form, like a faceted gemstone or sculpted stained glass, so it looks strongly three-dimensional. Only the BACKGROUND (sky, moon, water, ground) is simplified into big clean outlined facets, with NO small spots, NO crater or cloud textures, and no dark corners. Rich harmonious palette with about 60 distinct shades. Dense but tidy: about 2000 separate areas, all shapes clean and readable. No text, no numbers, no letters.`
- 실패한 길: 평면 스테인드글라스(깔끔하지만 납작, 30장 그렸다가 버림) · 명화풍 posterized(명암 조각에 선이 없어 빈 그림이 지저분) · 진한 남색 밤하늘(잡티가 검은 얼룩으로).

- **입체감 더(사용자 2026-12-17 "입체감 더 살리는 쪽으로")**: 달·하늘 단순화 문장을 넣었더니 최종 부엉이(animal-hard-4, 845칸)가 깔끔해진 대신 몸 명암이 약해졌다 → 위 프롬프트처럼 "주인공은 3~4단계 자세한 조각, 단순화는 배경만"으로 바꿈. 이 프롬프트로 부엉이 샘플(animal-hard-92)을 다시 그려 통과하면, 아래 ✅ 15장(단순화 프롬프트로 받음)도 다시 그릴지 사용자와 정한다.

- **새 주제로 전부(사용자 2026-12-17 "모두 같은 주제로 하지 말고 새로운 내용으로")**: 예전 그림·다른 난이도와 겹치지 않는 150개 주제를 `tools/coloring/new-subjects.json`, 그리는 순서(어른→고급→중급→초급 번갈아)를 `tools/coloring/new-queue.json` 에 둔다. 새 id 는 번호 11부터(예 animal-easy-11). 재미나이 탭 localStorage `__q`(큐 앞 44개)·`__run(i)`(i번째 그리기)·`__fin2()`(버튼) 으로 진행. 프롬프트: 어른 = 샘플3(위 어른 프롬프트에서 "MAIN SUBJECT…" 문장 뺀 것, 사용자 "샘플3이 젤 나은 것 같아") · 고급 = 같은 틀에 3px·650칸·45색(여우2 통과) · 중급 = 같은 틀의 귀여운 스테인드글라스, 4px·약 160칸·30색(곰 소풍3, 424칸) · 초급 = 굵은 8px 2톤 명암·약 40칸·12색(코끼리 통과, 재미나이 토끼 102칸이라 50→40). 예전 주제로 받았던 것(부엉이·호랑이·공작·여우·사바나·평면판 15장)은 버림.
- 2026-12-17 밤 진행: 큐 0~41 받음(42장, 코끼리는 챗GPT 샘플을 animal-easy-11 로) → build 중. 큐 42(dino-normal-11)부터 남음. 재미나이 한도 걸림.
- 2026-12-18 상태: 42장 모두 build 해서 `색칠/pics` 에 넣음(**아직 커밋·게임 반영 안 함**). 모아보기 `Desktop\색칠\색칠-샘플\색칠-새그림-42장.png`(`node tools/coloring/sheet.js` 로 만듦, 순서 어른→고급→중급→초급).
  - 칸 수: 어른 11장 846~1661 · 고급 11장 424~883 · 중급 10장 285~462(예전 230~370보다 조금 많음) · 초급 10장 50~102.
  - 눈에 띈 점: 2층 버스 문 근처·판다에 작은 어두운 점 / 마법학교 대연회장(fairy-hard-11)에 부엉이(글자·해리포터 상징은 없음). 사용자가 다시 그릴 번호를 말하면 그것만 다시 그린다.
  - 2026-12-18 오전(집 PC, 엣지 대신 이 PC 브라우저 확장): 큐 42~106 **65장** 더 받아 build(합계 107장). `__q` 는 150개 전부로 바꿈. fairy-normal-17 "눈의 여왕 얼음성"은 재미나이가 저작권 사유로 거절 → "겨울 요정·눈토끼·펭귄이 있는 얼음 궁전"으로 바꿈(큐·주제 파일도). 재미나이가 1024px 로만 준 것 6장: fairy-normal-18 · sea-hard-13 · flower-normal-13 · flower-easy-14 · sea-adv-14 · space-hard-13(한도 가까울수록 잦음). 모아보기 `Desktop\색칠\색칠-샘플\색칠-새그림-65장.png`. 칸 수 벗어난 것: 어른 space-hard-12 389·space-hard-13 727(적음) / 고급 flower-adv-13 1153·fairy-adv-17 1009(많음), sea-adv-11·12·14 330~350(적음) / 초급 flower-easy-12 33(적음). fairy-normal-14(마법 양탄자 사막 도시)는 소년+원숭이 구도가 유명 애니를 닮아 사용자 결정(2026-12-18)으로 **다시 그린다**: 새 주제 "구름 위 동화 성, 날아다니는 고래를 타고 오는 아이들, 무지개 다리"(큐·주제 파일 바꿈, 탭 `__q[70]` 도). 재미나이 한도라 아직 못 그림 — 한도가 풀리면 `__run(70)` 부터.
  - 받기 주의(2026-12-18): `__run` 안의 버튼(`__fin`)은 **첫 번째** 큰 그림을 잡아서, 같은 채팅에서 이어 그리면 예전 그림을 새 이름으로 저장한다. `__run` 뒤 버튼을 그대로 누르지 말고, 탭 localStorage `__h`(도우미: `__mark` 로 기존 그림 표시 → `__wn()` 이 새 그림이 나오면 **마지막** 그림으로 버튼)를 `(0,eval)(localStorage.__h)` 로 넣어 쓴다. `await` 뒤의 `eval` 은 Trusted Types 로 막힌다(eval 은 코드 맨 앞에서만). 20장쯤마다 새 채팅(페이지가 무거워짐). 한 번에 여러 장 묶으면 확장 연결이 끊긴다 — 한 장씩.
  - 2026-12-18 저녁: 재미나이 한도 풀림 → fairy-normal-14(구름 성·고래)·animal-adv-15·16·animal-hard-14·15(사용자 "귀여운 강아지 고양이, 애들이 좋아해" → hard-15 는 "cute fluffy puppy … napping on a cushion" 으로 바꿔 그림)·fairy-hard-15(여의주 문 청룡) 6장 받아 올림(합계 112장). 탭 `__q` 항목은 `[id,lv,주제]` 배열이고 155개(청룡 넣음). 한 장마다 새 채팅이면 `__run` 버튼(첫 그림)을 그대로 눌러도 맞다. sea-easy-11(큐 112)은 받아만 둠.
  - 2026-12-19: 큐 112~154 **43장** 받아 올림 → 새 주제 150+5장 끝(그림 155장: 어른 33·고급 42·중급 40·초급 40). 이번 재미나이(새 화면)는 전부 1024px 로 줌 — build 가 키워서 문제없음. 모아보기 `Desktop\색칠\색칠-샘플\색칠-새그림-43장.png`.
  - 2026-12-20: 사용자 "사랑앵무 난이도별로 컬러풀하게" → 큐 155~158 사랑앵무 4장(animal-hard-16 1551칸·adv-17 603칸·normal-16 379칸·easy-16 72칸) 받아 올림(그림 159장). 탭 `__q` 159개.
  - **2026-12-18 게임 반영(사용자 "일단 기존거 지우고 새로 만든 걸로 올리고, 나중에 생성되면 추가 반영")**: 예전 그림·샘플·평면판 전부 지우고 새 그림 106장(초 26·중 26·고 27·어른 27, 원숭이 fairy-normal-14 는 뺌)만 올림. 그림이 없는 테마(초·중 우주·디저트, 초 바다, 고 디저트·만다라 등)는 "곧 추가돼요". 삭제 안내 창·VERSION 12.18-1·sw v13 같이 커밋. **이후 추가분**: 받으면 build.sh → `node tools/coloring/index.mjs` → 시험 → 커밋·push(안내 창은 이미 나감, 지울 예전 그림 없음).
  - (예전 계획) 게임 반영: 한 난이도(또는 전부)가 끝나면 그 난이도 예전 그림·샘플(*-90~93)·평면판 남은 것 지우기 → `node tools/coloring/index.mjs` → 테스트 → index.html 의 "예전 그림 지워졌어요" 팝업(이미 작성, 미커밋)과 VERSION·sw CACHE 올려 같이 커밋·push.

(아래 목록은 예전 계획 — 새 주제 목록으로 대체됨)
어른 30장 새 id·주제(받은 것 ✅, src 에 있음 / 처리·커밋 전):
✅ animal-hard-4 흰 부엉이·벚꽃·보름달 · ✅ animal-hard-5 열대 꽃 속 호랑이 · ✅ animal-hard-6 궁전 정원 공작 · ✅ car-hard-5 언덕길 빨간 트램 · ✅ car-hard-6 산골 돌다리 증기기관차 · ✅ car-hard-7 바닷가 카페 클래식 오픈카 · ✅ dino-hard-4 폭포 옆 브라키오사우루스 · ✅ dino-hard-5 꽃밭 트리케라톱스 가족 · ✅ dino-hard-6 해 뜨는 호수 파라사우롤로푸스 · ✅ fairy-hard-5 성탑을 감은 용 · ✅ fairy-hard-6 나비 날개 요정 여왕 · ✅ fairy-hard-7 마법학교 교실(→ 해리포터 분위기로 다시) · ✅ flower-hard-6 장미 아치 정원 문 · ✅ flower-hard-7 연꽃 연못 잉어·빨간 다리 · ✅ fairy-hard-8 마법 숲 유니콘
남은 15장(src 에 있는 같은 id 는 버린 평면판 — 새로 받아 덮어쓴다): flower-hard-8 벚꽃 강가 돌다리 · flower-hard-9 들꽃 초원 초가집 · mandala-hard-5 연꽃 · 6 나비·꽃 · 7 공작 깃털 · 8 벌새·히비스커스(Subject 에 `a perfectly symmetrical circular … mandala filling the square`) · sea-hard-5 산호초 물고기·거북 · 6 다시마 숲 해달 · 7 해마·불가사리 석호 · space-hard-6 행성 천구 시계 · 7 수정 외계 행성 · 8 별자리 하늘 천문대 · sweet-hard-4 파티세리 진열창 · 5 정원 티파티 · 6 눈 속 진저브레드 마을.
(pics 에 같은 id 의 평면판 파일이 커밋 안 된 채 남아 있다 — build.sh 가 덮어쓴다.)

아이들 샘플: 초급 **통과**(챗GPT 아기 코끼리 animal-easy-90 — 사용자 "칠할 곳 늘려줘"로 초급 작은 칸 기준 minA 1400→600·minR 11→7, 42→65칸(미리 칠한 조각 31→13). 새 초급은 약 50~80칸) · 중급 곰 가족 소풍(animal-normal-90): 32색으로 입체감은 살았으나 609칸·머리카락 잡티 → `(2 tones, shading facets are fairly large and simple) … about 180 separate areas. Hair is drawn as a few large outlined chunks. Background trees, bushes and flowers are simple big shapes … About 24 distinct colors` 로 다시 샘플(미완) · 고급 샘플 아직. 샘플 id 는 *-90/91(목록에 안 넣는다, pics 에서 지운다).

## 광고

넣지 않는다(2026-12-08 사용자 결정: 지인들만 쓰는 게임이라 광고 없이). 보상형·배너·전면 광고 모두 제안하지 않는다.

## 배포

GitHub 저장소 `ghchoi3060/Game` 을 Pages 로 공개한다. 주소는 `https://ghchoi3060.github.io/Game/색칠/`.

## 크리스마스 테마 (2026-12-25 사용자)

사용자: "그림 퀄리티가 사진을 변환했을 때 더 좋네, 그 정도로 단계별 2~3장 크리스마스 테마로, 크리스마스 테마는 크리스마스 음악". 사진 변환이 좋아 보인 까닭은 **칠한 칸에 일러스트가 그대로 보여서**(art.webp) 다 칠하면 원래 그림이 되는 것 → 크리스마스 그림도 같은 방식.
- 그림 10장(재미나이, 내 사진 프롬프트 `photo-prompts.mjs` 의 그림체에서 "Redraw the attached photo" 를 `Generate an image:` + `Subject/Scene: <주제>. Cozy festive Christmas mood. All characters are original cute designs.` 로): 초급 눈사람 45칸 · 트리와 선물 50 · 아기 사슴 51 / 중급 거실 트리 꾸미기 420 · 산타 썰매 355 · 공원 눈사람 326 / 고급 크리스마스 시장 696 · 산타 장난감 공방 838 / 어른 벽난로 앞 고양이 거실 1226 · 과자 집 마을 1054.
- 처리: id 가 `xmas-` 로 시작하면 regions.js 는 사진처럼 자잘한 칸을 합치고(`PHOTO`), lines.js 는 `<id>-art.webp`(지도 크기 일러스트)·빈 칸 경계·완성 썸네일=일러스트를 만든다. `build.sh` 가 art 도 pics 로 복사하고, `index.mjs` 는 art 파일이 있으면 목록에 `art:1`. 게임은 `art` 가 있으면 `pics/<id>-art.webp` 를 `D.photo` 로 읽고 빈 칸 경계(`D.edge`)를 그린다(내 사진과 같은 그리기). 다른 테마도 이 방식으로 하려면 regions.js·lines.js 의 `/^(ph|xmas)-/` 에 테마를 더한다.
- 음악: 크리스마스 그림(`P.meta.theme==='xmas'`)은 `XTRACKS`(`bgm-xmas1` 썰매방울·첼레스타·피치카토 112 BPM "Tiptoeing Through Tinsel" · `bgm-xmas2` 피아노 스윙 104 BPM)만 번갈아(`curTrack()`). 재미나이 음악 만들기(곡은 167초 mp4 로 나옴 → 페이지에서 받아 `tools/audio/jobs/loops.js` 로 반복 구간, SONGS 에 m-xmas1·2). MUSIC_MAP 값 = 반복 샘플 수 L / 44100.
- 시험: `node tools/test/test-coloring.mjs xmas-easy-1`.

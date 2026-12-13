# 솔솔놀이(계단) 메모

- 한 파일 앱: index.html(캔버스 2D) + sw.js + manifest. 그림은 전부 직접 그린 것(솔솔이: 토끼 귀 후드를 쓴 2등신 꼬마, 분홍 후드티, 큰 눈, ω 입, 동그란 꼬리. 뛸 때 귀가 펄럭이고 가끔 눈을 깜빡임). 다른 회사 게임의 이름·캐릭터·그림은 쓰지 않는다.
- 상태 `R`: `stairs[i]`는 i번째 계단의 칸. `p`는 지금 계단, `face`는 1이거나 -1. `act(turn)`은 turn이면 face를 뒤집고, 다음 계단 방향이 face와 다르면 `die('miss')`.
- 계단 생성 `ensure(n)`: 처음 5칸은 곧게. 그 뒤로는 꺾일 확률이 .3에서 .55로 오르고, 6칸 넘게 곧게 가지는 않는다. 코인은 10% 확률.
- 시간 막대 `drain()`은 .15 + p×.0011(최대 .65)/초이고, 한 칸에 +.075, 코인은 +.06을 더 채운다. `tickGauge()`는 그리기(rAF)와 setInterval(100ms) 양쪽에서 불러서 그리기가 느려도 정확하다.
- 배경음악 `TUNES`: 캐릭터마다 재미나이 곡이 달라요(깡총 팝 `bgm-bunny` / 냥냥 펑키 `bgm-cat` / 곰곰 폴카 `bgm-bear` / 삐약 칩튠 `bgm-chick` / 멍멍 록 `bgm-puppy` / 대나무 디스코 `bgm-panda`). 오르는 동안 층수에 따라 최대 1.25배 빨라지고(`bgmTick`), 캐릭터를 바꾸면 곡이 0.6초 겹치며 바뀌어요. 효과음: 오르기 실로폰, 질주 슝(`whoosh`), 코인, 떨어짐 미끄럼 피리(`fall`), 신기록 팡파르. 감탄 음성은 재미나이 음성. 소리는 전부 재미나이로 만든 파일(`../common/sounds`, 재생은 `../common/sound.js`, 만드는 법은 `../tools/audio/README.md`). Web Audio 합성음·speechSynthesis 는 2026-12-05 에 걷어냈다.
- 빠르게 오르기(질주) `rushStep()`·`rushTick()`: 0.23초(`RUSH_GAP`) 안에 계속 오르면 콤보. 8·20·40콤보에서 "빠르다!"·"슝슝!"·"질주!"(+슝 소리, 안드로이드 진동). 단계가 오를수록 속도선(`drawRushBack`)·몸 주위 빛·잔상·발밑 반짝이(`drawRushKid`)가 세지고, 화면 위쪽에 "N 콤보"(`drawRushText`). 0.32초 넘게 쉬면 끊김. 점수·시간 막대에는 영향 없음. 움직임 줄이기 설정이면 속도선·빛·잔상은 끔.
- 자동 확인용: 주소에 `?test=1` 을 붙이면 `window.__R` 로 상태를 볼 수 있다.
- 일시정지: 화면을 떠나거나 설명서·기록 탭을 열면 멈추고, 다음 누름은 다시 시작만 한다(움직이지 않음).
- 캐릭터 6종 `CHARS`(토끼·고양이·곰·병아리·강아지·판다): 후드 색, 귀(long/cat/round/flop/tuft), 꼬리(puff/curl/wag/feather), 배 무늬만 다르고 얼굴은 같다(그림을 못 받을 때 쓰는 예전 그리기 `drawKidOld`). 지금 그림은 재미나이 스프라이트 `art/<rabbit|cat|bear|chick|puppy|panda>.png`(큰 걸음)·`-2.png`(무릎 들기), 둘 다 오른쪽을 보는 옆모습이고 한 칸 오를 때마다 번갈아 그린다(`drawKid`, `o.step=R.p%2`). 두 프레임은 같은 배율이어야 해서 시트 두 장을 위아래로 붙여 `tools/art/sprites.js` 로 한 번에 자른다(2026-12-07). 고르기 창(`#charBg`)의 캔버스 미리보기는 `drawPicks()`가 매 프레임 그린다. 처음 들어오면 고르기 창 하나만 뜬다(설명서는 ? 버튼, 2026-12-14. 예전엔 설명서 → 고르기 두 번 닫아야 했다).
- 저장 키: `stairs.stats` {played, best, total, coins, recent[]}, `stairs.voice`, `stairs.music`, `stairs.char`, `stairs.swap`(버튼 자리), `stairs.seenManual`.
- 서버: cloud.js 게임 키는 `stairs`, 순위 레벨은 `normal`. 층수를 time_sec 칸에 넣는다. 높을수록 위로 가게 하려면 supabase/schema.sql 맨 아래 "계단 추가" 블록을 실행해야 한다.
- 버전: index.html의 `VERSION`. 바꾸면 sw.js의 CACHE(`solsol-stairs-vN`)도 올린다.
- 캐릭터 그림을 받는 중에는 아무것도 그리지 않는다(예전 그리기가 잠깐 보였다가 바뀌어 보였다, 2026-12-07). 못 받았을 때(`im.bad`)만 `drawKidOld`.

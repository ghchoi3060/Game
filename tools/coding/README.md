# 코딩 게임 그림 만들기 (재미나이)

게임(`코딩/art/*.webp`)이 쓰는 그림은 재미나이(gemini.google.com, 이미지 만들기)로 그렸다(2026-12-10). 원본·중간 결과는 `.gitignore` 로 올리지 않는다.

## 받기

Chrome 재미나이에서 새 채팅마다 프롬프트(JS `document.execCommand('insertText', …)` 로 넣고 보내기) → 그림 오른쪽 위 ⋯ → **복사** →
PowerShell `[Windows.Forms.Clipboard]::GetImage().Save('<경로>.png')`(복사 뒤 2~3초 기다림). 색칠과 같은 방법.

| 파일 | 프롬프트 요지 |
|---|---|
| `src/squirrel.png` | wide 16:9 sprite sheet, 귀여운 2등신 다람쥐(밝은 주황 털, 크림색 배, 파란 스카프, 초록 배낭) 한 줄 4번: 앞 · 뒤 · 왼쪽으로 걷는 옆모습 · 오른쪽으로 걷는 옆모습. 단색 **자홍(#FF00FF)** 배경 |
| `mood/mood.png` | 같은 채팅에서 "exact same squirrel" 로 2자세: 두 팔 들고 폴짝 기쁨 · 부딪혀 주저앉은 어지러움(소용돌이 눈, 혹) |
| `src/items.png` | 2줄×4 소품, 살짝 위에서 본 3/4 시점: 도토리 · 바위 · 덤불 · 나무집(빨간 둥근 문) / 버섯 · 꽃 무더기 · 빛나는 별 · 통나무. 자홍 배경 |
| `icon/coding.png` | 정사각 앱 아이콘: 다람쥐가 화살표 그려진 코딩 블록을 들고, 옆에 노랑·보라 블록과 도토리, 민트 배경 |

배경을 초록이 아니라 **자홍**으로 한 것은 덤불·꽃 같은 초록 소품이 지워지지 않게 하려고.

## 자르고 줄이기

```
node tools/audio/run.mjs tools/art/sprites.js tools/coding/src tools/coding/out     # squirrel-0~3, items-0~7 (+ check-*.png 로 눈 확인)
node tools/audio/run.mjs tools/art/sprites.js tools/coding/mood tools/coding/out    # mood-0~1
node tools/audio/run.mjs tools/art/icons.js tools/coding/icon tools/coding/iconout  # coding-512/96 → 코딩/icon-512.png, logo-96.png
```

고른 결과를 `tools/coding/sel/<게임 이름>.png` 로 복사한 뒤(아래 표) `node tools/audio/run.mjs tools/coding/webp256.js tools/coding/sel 코딩/art`(256px webp, 14장 173KB).

squirrel-0 sq-down · 1 sq-up · 2 sq-left · 3 sq-right · mood-0 sq-happy · 1 sq-dizzy · items-0 acorn · 1 rock · 2 bush · 3 house · 4 mushroom · 5 flower · 6 star · 7 log

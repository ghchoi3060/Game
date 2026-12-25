#!/bin/bash
# 새 그림 한꺼번에: 칸 나누기 → (어른은 150색으로 다시 묶기) → 선 겹 → 색칠/pics 에 넣기 → 목록
#   bash tools/coloring/build.sh <id> [<id>…]   (원본은 tools/coloring/src/<id>.png)
set -e; cd "$(dirname "$0")/../.."
W=$(mktemp -d); mkdir -p $W/src $W/rc $W/ln
for id in "$@"; do cp tools/coloring/src/$id.png $W/src/; done
node tools/audio/run.mjs tools/coloring/regions.js $W/src $W/reg | grep -v '^saved'
for id in "$@"; do
  if [[ $id == *-hard-* ]]; then cp $W/src/$id.png $W/rc/; cp $W/reg/$id.png $W/rc/m-$id.png; cp $W/reg/$id.json $W/rc/; fi
done
if ls $W/rc/*.json >/dev/null 2>&1; then node tools/audio/run.mjs tools/coloring/recolor.js $W/rc $W/rco | grep -v '^saved'; cp $W/rco/*.json $W/reg/; fi
for id in "$@"; do cp $W/src/$id.png $W/ln/; cp $W/reg/$id.png $W/ln/m-$id.png; cp $W/reg/$id.json $W/ln/; done
node tools/audio/run.mjs tools/coloring/lines.js $W/ln $W/lno | grep -v '^saved'
for id in "$@"; do cp $W/reg/$id.png $W/reg/$id.json 색칠/pics/; cp $W/lno/$id.webp $W/lno/$id-l.webp $W/lno/$id-line.webp 색칠/pics/; [ -f $W/lno/$id-art.webp ] && cp $W/lno/$id-art.webp 색칠/pics/; cp $W/reg/check-$id.png $W/lno/zoom-$id.png "${CHECK:-$W}/" 2>/dev/null || true; done
echo "확인용: ${CHECK:-$W}"

#!/bin/bash
# 미리보기(v145) 배포 — 운영 화면 파일은 그대로, 꽃·화분 지운 사진은 *145 폴더로 따로 올림
set -e
B=/home/claude/cheolgeo/select
N=/home/claude/hf/nfout
cd /tmp/wt
git fetch -q origin && git checkout -q --detach origin/main
S=select
# 1) 조명 변형(blt) — 브랜치 최신 + 꽃 지운 것
mkdir -p $S/tv/layers/blt145 && cp $B/tv/layers/blt/*.jpg $S/tv/layers/blt145/
[ -d $N/tv/layers/blt ] && cp $N/tv/layers/blt/*.jpg $S/tv/layers/blt145/ 2>/dev/null || true
# 2) 방 사진(room/ai) 4개 방 + 꽃 지운 것
mkdir -p $S/room/ai145
for k in l-84A r-bed1 r-bed2 r-kitB; do cp $B/room/ai/$k-*.jpg $S/room/ai145/; done
[ -d $N/room/ai ] && cp $N/room/ai/*.jpg $S/room/ai145/ 2>/dev/null || true
# 3) basic / bi / lt / 현관
for d in basic bi lt; do
  mkdir -p $S/tv/layers/${d}145 && cp -r $B/tv/layers/$d/. $S/tv/layers/${d}145/
  [ -d $N/tv/layers/$d ] && cp $N/tv/layers/$d/*.jpg $N/tv/layers/$d/*.webp $S/tv/layers/${d}145/ 2>/dev/null || true
done
cp $B/tv/layers/entry.jpg $S/tv/layers/entry145.jpg
[ -f $N/tv/layers/entry.jpg ] && cp $N/tv/layers/entry.jpg $S/tv/layers/entry145.jpg
[ -f /home/claude/hf/nfout/real/f-hero-ai.mp4 ] && cp /home/claude/hf/nfout/real/f-hero-ai.mp4 $S/real/f-hero-ai145.mp4 && HV=1
# 4) 미리보기 페이지 — 경로만 *145로
sed -e "s#\.\./index\.html?c=#../v145.html?c=#g" \
    -e 's#src="\.\./roomviz\.js"#src="../roomviz145.js"#' \
    -e "s#'layers/blt/'#'layers/blt145/'#g" -e 's#layers/blt/\${k}#layers/blt145/${k}#' \
    -e "s#\.\./room/ai/#../room/ai145/#g" \
    -e "s#layers/basic/#layers/basic145/#g" -e "s#layers/bi/#layers/bi145/#g" -e "s#layers/lt/#layers/lt145/#g" \
    -e "s#layers/entry\.jpg#layers/entry145.jpg#g" -e "s#+'lt/td-'#+(r.dir?'lt/td-':'lt145/td-')#g" \
    $B/tv/index.html > $S/tv/v145.html
[ -n "$HV" ] && sed -i "s#\.\./real/f-hero-ai\.mp4#../real/f-hero-ai145.mp4#g" $S/tv/v145.html
git add -A select/real/f-hero-ai145.mp4 2>/dev/null || true
git add -A select/tv/v145.html select/tv/layers/blt145 select/tv/layers/basic145 select/tv/layers/bi145 select/tv/layers/lt145 select/tv/layers/entry145.jpg select/room/ai145
git commit -qm "${1:-미리보기 v145 갱신}" || true
git push -q origin HEAD:main
git log --oneline -1

#!/bin/bash
# 미리보기(v145) 배포 — 운영 화면 파일은 그대로, 꽃·화분 지운 사진은 *145 폴더로 따로 올림
set -e
R=$(cd "$(dirname "$0")/../.." && pwd)   # 브랜치 저장소 위치(어느 환경이든)
B=$R/select
N=$R/tools/planner145/nfout
W=${W:-/tmp/wt}   # main 을 받아 둔 작업 폴더
cd $W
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
[ -f $N/real/f-hero-ai.mp4 ] && cp $N/real/f-hero-ai.mp4 $S/real/f-hero-ai145.mp4 && HV=1
# 3-0a) 12/19 A01 첫 화면 영상 1080p(큰 화면용, 대표 선택) — 1280px 넘는 화면만 씀
cp $B/real/f-hero-ba-1080.mp4 $S/real/f-hero-ba-1080.mp4
# 3-0) 첫 화면 카드 사진(화분 지운 것) — 새 이름이라 운영과 무관
cp $B/real/card-*145.jpg $B/real/mood-*145.jpg $S/real/ 2>/dev/null || true
# 3-1) 12/15 커튼·블라인드 체험관(E-모델하우스) 미리보기 사본 — 운영 select/ch 는 그대로, 미리보기만 ch145
rm -rf "${S:?}/ch145" && cp -r "$B/ch145" "$S/ch145"
# 3-2) 12/16 방 나누기 지도(seg) — 미리보기 사진(꽃·화분·러그 없는 것)에 맞춘 것만 seg145 로
mkdir -p $S/room/seg145 && cp $B/room/seg/*.png $S/room/seg145/
[ -d $N/room/seg ] && cp $N/room/seg/*.png $S/room/seg145/ 2>/dev/null || true
# 3-3) 12/16 선택 앱(제안서·견적 요청) 미리보기 사본 — select/v145.html 이 app145.js 를 씀(운영 app.js 그대로)
cp $B/app.js $S/app145.js
cp $B/roomviz.js $S/roomviz145.js   # 12/16 에어컨 천장 그리기 등
mkdir -p $S/window/m145 && cp $B/window/m145/*.png $S/window/m145/   # 12/17 창호 사진 창틀 영역(프레임 색 입히기)
cp $B/doorview.js $S/doorview145.js   # 12/17 방문 손잡이 합성(운영 doorview.js 그대로)
sed -i 's#src="doorview\.js"#src="doorview145.js"#' $S/v145.html
mkdir -p $S/bath145 && cp $B/bath145/*.jpg $S/bath145/   # 28 욕실 스타일 사진 화질 개선본
mkdir -p $S/door/h145 $S/door/p145 && cp $B/door/h145/* $S/door/h145/ && cp $B/door/p145/* $S/door/p145/   # 손잡이 사진(배경 지움)·손잡이 지운 문 사진
sed -i 's#src="roomviz\.js"#src="roomviz145.js"#' $S/v145.html   # 선택 앱 미리보기도 같은 합성(걸레받이 띠 수정 등)
# 3-4) 12/16 중문 앱 미리보기 사본(문 열기·닫기: 스윙·양개) — 운영 jungmun/index.html 그대로
cp $R/jungmun/v145.html jungmun/v145.html
# 4) 미리보기 페이지 — 경로만 *145로
sed -e "s#\.\./index\.html?c=#../v145.html?c=#g" \
    -e "s#'\.\./?c=#'../v145.html?c=#g" \
    -e "s#\.\./\.\./jungmun/index\.html#../../jungmun/v145.html#g" \
    -e 's#src="\.\./roomviz\.js"#src="../roomviz145.js"#' \
    -e "s#'layers/blt/'#'layers/blt145/'#g" -e 's#layers/blt/\${k}#layers/blt145/${k}#' \
    -e "s#\.\./room/ai/#../room/ai145/#g" -e "s#\.\./room/seg/#../room/seg145/#g" \
    -e "s#layers/basic/#layers/basic145/#g" -e "s#layers/bi/#layers/bi145/#g" -e "s#layers/lt/#layers/lt145/#g" \
    -e "s#layers/entry\.jpg#layers/entry145.jpg#g" -e "s#f.src='\.\./ch/index\.html'#f.src='../ch145/index.html'#" -e "s#+'lt/td-'#+(r.dir?'lt/td-':'lt145/td-')#g" \
    $B/tv/index.html > $S/tv/v145.html
[ -n "$HV" ] && sed -i "s#\.\./real/f-hero-ai\.mp4#../real/f-hero-ai145.mp4#g" $S/tv/v145.html
# 5) 12/16 캐시 방지 — 배포마다 미리보기 스크립트·스타일 주소에 ?v=브랜치커밋 (대표님 화면에 예전 파일이 남지 않게)
V=$(git -C "$R" rev-parse --short HEAD)
sed -i -E "s#src=\"(app145|roomviz145|doorview145)\.js[^\"]*\"#src=\"\1.js?v=$V\"#g" $S/v145.html
sed -i -E -e "s#src=\"\.\./roomviz145\.js[^\"]*\"#src=\"../roomviz145.js?v=$V\"#" -e "s#'\.\./ch145/index\.html'#'../ch145/index.html?v=$V'#" $S/tv/v145.html
sed -i -E "s#((src|data-src|href)=\"[^\":?\#]+\.(js|css))\"#\1?v=$V\"#g" $S/ch145/index.html
sed -i "s#DIR + 'core\.js'#DIR + 'core.js?v=$V'#" $S/ch145/ours/fb1201-before/before.js
# 7) 12/19 2차 5-2(대표 "적용해"): 미리보기 제안서·에어컨 고르기의 청록색을 상담 화면 금색으로 — 운영 app.css 는 그대로, 미리보기 app145.css·app145.js 만
CL='s/([^-a-z])color:#167a8c/\1color:#9a7038/g;s/#167a8c/#b8894d/g;s/#1b7a86/#9a7038/g;s/#1d8a93/#b8894d/g;s/#1d6f77/#9a7038/g;s/#[cC][fF][eE]1[eE]5/#e8d9c4/g;s/rgba\(22,122,140/rgba(184,137,77/g;s/rgba\(29,138,147/rgba(184,137,77/g'
sed -E "$CL" $B/app.css > $S/app145.css
sed -i -E "$CL" $S/app145.js
# 6) 12/18 휴대폰 미리보기 tv/m145.html — tv/v145.html 그대로에 휴대폰(세로 화면)용 스타일 m145.css 만 얹은 사본. TV 화면(v145)은 그대로
cp $B/tv/m145.css $S/tv/m145.css
sed "s#</head>#<link rel=\"stylesheet\" href=\"m145.css?v=$V\">\n</head>#" $S/tv/v145.html > $S/tv/m145.html
git add -A select/real/f-hero-ai145.mp4 2>/dev/null || true
git add -A select/real/f-hero-ba-1080.mp4
git add -A select/real/card-*145.jpg select/real/mood-*145.jpg 2>/dev/null || true
git add -A select/v145.html select/app145.css select/app145.js select/roomviz145.js select/room/seg145 select/ch145 select/tv/v145.html select/tv/m145.html select/tv/m145.css jungmun/v145.html select/tv/layers/blt145 select/tv/layers/basic145 select/tv/layers/bi145 select/tv/layers/lt145 select/tv/layers/entry145.jpg select/room/ai145 select/window/m145 select/doorview145.js select/door/h145 select/door/p145 select/bath145
git commit -qm "${1:-미리보기 v145 갱신}" || true
git push -q origin HEAD:main
git log --oneline -1

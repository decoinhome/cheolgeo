# 12/19 대표: 라인 사각 하나만 고르고 주광→주백 바꾸면 라인이 안쪽 네모로 옮겨 감(주백 AI 예시 사진 F3-N 만 라인 자리가 다름)
# → 주백 예시 층 F3-N-c 를 평천장 바탕(P-flat-N) + 주광 사진 라인을 주백 빛 색으로 바꾼 부분(P-LN-N, lt_parts.py)으로 다시 만듦. 낮·주광과 같은 자리(벽 따라)
import sys
from PIL import Image
L = sys.argv[1]; NF = sys.argv[2]
b = Image.open(L + '/P-flat-N-c.webp').convert('RGBA'); b.alpha_composite(Image.open(L + '/P-LN-N-c.webp').convert('RGBA'))
b.save(NF + '/F3-N-c.webp', 'WEBP', quality=92, method=6)

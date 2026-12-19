# 실링팬 위 감지기(연기 감지기처럼 보이는 둥근 것) 지우기
import sys, numpy as np, cv2
from PIL import Image
mode, src, dst = sys.argv[1:4]
P = np.asarray(Image.open(src).convert('RGBA')).astype(np.float32)
x0, y0, x1, y1 = 772, 222, 838, 276
if mode == 'cut':   # 실링팬 부분 층: 감지기 자리 투명하게(아래 천장 바탕이 보임)
    P[y0:y1, x0:x1, 3] = 0
else:               # 천장 바탕: 감지기 자리를 같은 높이 좌우 천장(70px 옆)으로 메움(우물 빛 띠 밝기 흐름 그대로)
    a, b = y0 - 6, y1 + 6; c, d = x0 - 6, x1 + 6
    src = (P[a:b, c - 80:d - 80, :3] + P[a:b, c + 80:d + 80, :3]) / 2
    yy, xx = np.mgrid[a:b, c:d]; e = np.minimum.reduce([yy - a, b - 1 - yy, xx - c, d - 1 - xx]).astype(np.float32)
    w = np.clip(e / 6, 0, 1)[..., None]
    P[a:b, c:d, :3] = P[a:b, c:d, :3] * (1 - w) + src * w
Image.fromarray(P.clip(0, 255).astype(np.uint8), 'RGBA').save(dst, 'WEBP', quality=90, method=6)

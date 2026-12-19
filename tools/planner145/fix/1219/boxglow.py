# 12/19 대표: 커튼박스 앞 천장이 밝게 빛남(켜지 않은 커튼박스 간접등처럼) → 바로 위 천장과 같은 밝기로(더 밝은 곳만 낮춤, 커튼박스 모서리 그림자는 그대로)
import sys, numpy as np, cv2
from PIL import Image
P = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32)
T = np.median(P[352:368, :, :3], 0); T = cv2.GaussianBlur(T[None], (0, 0), 8)[0]
y0, y1 = 368, 446
for y in range(y0, y1):
    k = min(1, (y - y0) / 8)
    lim = T * (1 - .0006 * (y - y0))                      # 창 쪽으로 아주 조금씩 어둡게
    row = P[y, :, :3]; P[y, :, :3] = row * (1 - k) + np.minimum(row, lim) * k
Image.fromarray(P.clip(0, 255).astype(np.uint8), 'RGBA').save(sys.argv[2], 'WEBP', quality=90, method=6)

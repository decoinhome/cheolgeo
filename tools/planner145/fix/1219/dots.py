import sys, numpy as np, cv2
from PIL import Image
P = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32); L = P[..., :3].mean(-1)
mk = np.zeros(L.shape, np.uint8)
for x0, x1 in ((360, 450), (1140, 1240)):
    sub = L[290:370, x0:x1] - cv2.GaussianBlur(L, (0, 0), 9)[290:370, x0:x1]
    y, x = np.unravel_index(np.argmax(sub), sub.shape)
    if sub[y, x] > 4: cv2.circle(mk, (x0 + x, 290 + y), 9, 1, -1); print('dot', x0 + x, 290 + y, round(float(sub[y, x]), 1))
P[..., :3] = cv2.inpaint(np.clip(P[..., :3], 0, 255).astype(np.uint8), mk, 9, cv2.INPAINT_TELEA)
Image.fromarray(P.clip(0, 255).astype(np.uint8), 'RGBA').save(sys.argv[2], 'WEBP', quality=90, method=6)

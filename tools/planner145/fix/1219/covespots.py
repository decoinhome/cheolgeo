import sys, numpy as np, cv2
from PIL import Image
P = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32); H, W = P.shape[:2]
L = P[..., :3].mean(-1); bg = cv2.GaussianBlur(L, (0, 0), 7)
m = ((L - bg) > 4) & (P[..., 3] > 200)
box = cv2.dilate(((L > 228) & (np.arange(H)[:, None] > 200)).astype(np.uint8), np.ones((15, 15), np.uint8)) > 0   # 우물 안·테두리 빛줄은 빼고 바깥 평천장만
yy = np.arange(H)[:, None]; m = m & ~box & (yy < 375)
n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8)); keep = np.zeros_like(m)
for i in range(1, n):
    if 4 < st[i, 4] < 900 and st[i, 2] < 60 and st[i, 3] < 40: keep[lab == i] = True   # 작은 둥근 점(다운라이트)만
mk = cv2.dilate(keep.astype(np.uint8), np.ones((11, 11), np.uint8))
rgb = cv2.inpaint(np.clip(P[..., :3], 0, 255).astype(np.uint8), mk, 11, cv2.INPAINT_TELEA).astype(np.float32)
P[..., :3] = rgb
Image.fromarray(P.clip(0, 255).astype(np.uint8), 'RGBA').save(sys.argv[2], 'WEBP', quality=90, method=6)
print(sys.argv[1], int(keep.sum()))

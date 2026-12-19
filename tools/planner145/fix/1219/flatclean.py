import sys, numpy as np, cv2
from PIL import Image
from scipy.ndimage import median_filter
src, dst = sys.argv[1], sys.argv[2]
P = np.asarray(Image.open(src).convert('RGBA')).astype(np.float32)
H, W = P.shape[:2]; A = P[..., 3] / 255
rgb = P[..., :3].copy()
from scipy.ndimage import grey_opening
sm = cv2.resize(rgb, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
sm = np.stack([grey_opening(median_filter(sm[..., c], size=5, mode='nearest'), size=(19, 19), mode='nearest') for c in range(3)], -1)  # 옆 다운라이트 빛 번짐(둥근 밝은 얼룩)까지 뺌
m = cv2.resize(sm, (W, H), interpolation=cv2.INTER_CUBIC)
w = (A > .9).astype(np.float32); w = cv2.erode(w, np.ones((9, 9), np.uint8))
num = cv2.GaussianBlur(m * w[..., None], (0, 0), 14); den = cv2.GaussianBlur(w, (0, 0), 14)[..., None]
S = num / np.maximum(den, 1e-3)
yy = np.arange(H)[:, None]; k = np.clip((372 - yy) / 12, 0, 1)            # 창가 띠(y372~)는 그대로
k = (k * (A > .02))[..., None]
out = rgb * (1 - k) + S * k
A2 = A.copy(); top = (yy < 380)[..., 0] if False else (np.arange(H) < 380)
er = cv2.erode((A > .5).astype(np.uint8), np.ones((7, 7), np.uint8)).astype(np.float32); er = cv2.GaussianBlur(er, (0, 0), 1.5)
A2[top] = np.minimum(A[top], er[top])                                    # 벽-천장 경계 3px 안으로(원래 사진의 깨끗한 경계가 보이게)
Image.fromarray(np.dstack([out, A2 * 255]).clip(0, 255).astype(np.uint8), 'RGBA').save(dst, 'WEBP', quality=90, method=6)

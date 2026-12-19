import sys, numpy as np, cv2
from PIL import Image
from scipy.ndimage import grey_opening, median_filter
P = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32); H, W = P.shape[:2]; A = P[..., 3] / 255
rgb = P[..., :3].copy()
ex = np.zeros((H, W), np.float32); ex[215:400, 390:1205] = 1                         # 우물(빛줄 포함)은 그대로
w = ((A > .9) * (1 - ex)).astype(np.float32); w = cv2.erode(w, np.ones((9, 9), np.uint8))
q = 4; sm = cv2.resize(rgb * w[..., None], (W // q, H // q), interpolation=cv2.INTER_AREA); ws = cv2.resize(w, (W // q, H // q), interpolation=cv2.INTER_AREA)
sm = sm / np.maximum(ws[..., None], 1e-3)
fill = np.where(ws[..., None] > .5, sm, np.nan)
for c in range(3):  # 빈 곳(우물 자리)은 가장 가까운 값으로 채운 뒤 열기
    ch = fill[..., c]; idx = cv2.distanceTransformWithLabels((np.isnan(ch)).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
sm2 = cv2.inpaint(np.clip(sm, 0, 255).astype(np.uint8), (ws < .5).astype(np.uint8), 5, cv2.INPAINT_TELEA).astype(np.float32)
op = np.stack([grey_opening(median_filter(sm2[..., c], size=5), size=(19, 19)) for c in range(3)], -1)
S = cv2.GaussianBlur(cv2.resize(op, (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 6)
k = cv2.GaussianBlur((1 - ex), (0, 0), 8) * (A > .02) * np.clip((372 - np.arange(H)[:, None]) / 12, 0, 1)
out = rgb * (1 - k[..., None]) + S * k[..., None]
A2 = A.copy(); er = cv2.GaussianBlur(cv2.erode((A > .5).astype(np.uint8), np.ones((7, 7), np.uint8)).astype(np.float32), (0, 0), 1.5)
A2[:380] = np.minimum(A[:380], er[:380])
Image.fromarray(np.dstack([out, A2 * 255]).clip(0, 255).astype(np.uint8), 'RGBA').save(sys.argv[2], 'WEBP', quality=90, method=6)

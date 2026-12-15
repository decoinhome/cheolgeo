"""꽃·화분 제거 합성: 원본(orig) 위에, 힉스필드로 지운 사진(clean)을 맞춰 붙이되
바뀐 영역(화분 자리)만 부드럽게 덮는다. 나머지 픽셀은 원본 그대로.
사용: python3 nf.py orig.jpg clean.webp out.jpg [box x0,y0,x1,y1 (0~1 비율)]
"""
import cv2, numpy as np, sys

orig, clean, out = sys.argv[1:4]
box = [float(v) for v in sys.argv[4].split(',')] if len(sys.argv) > 4 else None
o = cv2.imread(orig); g = cv2.imread(clean)
H0, W0 = o.shape[:2]
go = cv2.cvtColor(o, cv2.COLOR_BGR2GRAY); gg = cv2.cvtColor(g, cv2.COLOR_BGR2GRAY)
orb = cv2.ORB_create(8000)
k1, d1 = orb.detectAndCompute(go, None); k2, d2 = orb.detectAndCompute(gg, None)
ms = sorted(cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(d2, d1), key=lambda m: m.distance)[:1200]
A, inl = cv2.estimateAffinePartial2D(np.float32([k2[m.queryIdx].pt for m in ms]),
                                     np.float32([k1[m.trainIdx].pt for m in ms]), ransacReprojThreshold=3)
w = cv2.warpAffine(g, A, (W0, H0), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)

# 전체 밝기·색 맞춤 (화분 밖 영역 기준)
lo = cv2.cvtColor(o, cv2.COLOR_BGR2LAB).astype(np.float32)
lw = cv2.cvtColor(w, cv2.COLOR_BGR2LAB).astype(np.float32)
d = np.abs(cv2.GaussianBlur(lo, (0, 0), 3) - cv2.GaussianBlur(lw, (0, 0), 3))
dd = d[..., 0] * 1.0 + d[..., 1] * 1.6 + d[..., 2] * 1.6
roi = np.zeros((H0, W0), np.uint8)
if box:
    x0, y0, x1, y1 = box
    roi[int(y0 * H0):int(y1 * H0), int(x0 * W0):int(x1 * W0)] = 1
else:
    roi[:] = 1
m = ((dd > 22) & (roi > 0)).astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(m)
keep = np.zeros_like(m)
minA = H0 * W0 * 0.0015
for i in range(1, n):
    if st[i, cv2.CC_STAT_AREA] > minA:
        keep[lab == i] = 1
# 화분 실루엣 안쪽을 채우고 테두리를 넉넉히 + 부드럽게
cnts, _ = cv2.findContours(keep, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
fill = np.zeros_like(keep)
for c in cnts:
    cv2.drawContours(fill, [cv2.convexHull(c)], -1, 1, -1)
fill = cv2.dilate(fill, np.ones((21, 21), np.uint8))
outside = (fill == 0)
# 바깥 링 기준 색 보정
ring = (cv2.dilate(fill, np.ones((61, 61), np.uint8)) > 0) & outside
if ring.sum() > 500:
    for c in range(3):
        lw[..., c] += (lo[..., c][ring].mean() - lw[..., c][ring].mean())
    w = cv2.cvtColor(np.clip(lw, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
a = cv2.GaussianBlur(fill.astype(np.float32), (0, 0), 9)[..., None]
res = (o * (1 - a) + w * a).astype(np.uint8)
cv2.imwrite(out, res, [cv2.IMWRITE_JPEG_QUALITY, 90])
ys, xs = np.where(fill > 0)
print(out, 'inl', int(inl.sum()), 'scale', round(float(A[0, 0]), 4), 'area%', round(fill.mean() * 100, 2),
      'box', (xs.min(), ys.min(), xs.max(), ys.max()) if len(xs) else None)

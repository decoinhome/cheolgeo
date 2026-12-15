"""꽃·화분 제거 — 기준 사진(base)에서 지운 결과(clean)를 같은 구도의 다른 사진(target: 조명·분위기 변형, 썸네일)에 옮겨 붙임.
화분 자리(mask)는 base 기준으로 한 번 구하고, base→target 정렬로 옮긴다. 화분 밖 픽셀은 target 원본 그대로.
사용: python3 nf2.py base.jpg clean.webp target.jpg out.jpg
"""
import cv2, numpy as np, sys

def align(src, dst, n=8000):
    gs = cv2.cvtColor(src, cv2.COLOR_BGR2GRAY); gd = cv2.cvtColor(dst, cv2.COLOR_BGR2GRAY)
    orb = cv2.ORB_create(n)
    k1, d1 = orb.detectAndCompute(gd, None); k2, d2 = orb.detectAndCompute(gs, None)
    ms = sorted(cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(d2, d1), key=lambda m: m.distance)[:1500]
    A, inl = cv2.estimateAffinePartial2D(np.float32([k2[m.queryIdx].pt for m in ms]),
                                         np.float32([k1[m.trainIdx].pt for m in ms]), ransacReprojThreshold=3)
    return A, int(inl.sum())

def plant_mask(o, w):
    H0, W0 = o.shape[:2]
    lo = cv2.cvtColor(o, cv2.COLOR_BGR2LAB).astype(np.float32)
    lw = cv2.cvtColor(w, cv2.COLOR_BGR2LAB).astype(np.float32)
    d = np.abs(cv2.GaussianBlur(lo, (0, 0), 3) - cv2.GaussianBlur(lw, (0, 0), 3))
    dd = d[..., 0] + d[..., 1] * 1.6 + d[..., 2] * 1.6
    m = (dd > 22).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    fill = np.zeros_like(m)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] > H0 * W0 * 0.0015:
            c, _ = cv2.findContours((lab == i).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            cv2.drawContours(fill, [cv2.convexHull(c[0])], -1, 1, -1)
    return cv2.dilate(fill, np.ones((21, 21), np.uint8))

base, clean, target, out = sys.argv[1:5]
o = cv2.imread(base); g = cv2.imread(clean); t = cv2.imread(target)
H0, W0 = o.shape[:2]; Ht, Wt = t.shape[:2]
A1, i1 = align(g, o)
w = cv2.warpAffine(g, A1, (W0, H0), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
M = plant_mask(o, w)
if target == base:
    A2, i2 = np.float32([[1, 0, 0], [0, 1, 0]]), -1
else:
    A2, i2 = align(o, t)
wt = cv2.warpAffine(w, A2, (Wt, Ht), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
Mt = cv2.warpAffine(M.astype(np.float32), A2, (Wt, Ht), flags=cv2.INTER_LINEAR) > 0.5
Mt = Mt.astype(np.uint8)
# 조명이 다른 변형이면 화분 주변 링 기준으로 색·밝기 맞춤 (채널별 이득)
ring = (cv2.dilate(Mt, np.ones((71, 71), np.uint8)) > 0) & (Mt == 0)
lt = cv2.cvtColor(t, cv2.COLOR_BGR2LAB).astype(np.float32)
lw = cv2.cvtColor(wt, cv2.COLOR_BGR2LAB).astype(np.float32)
if ring.sum() > 300:
    s = lt[..., 0][ring].std() / max(lw[..., 0][ring].std(), 1e-3)
    s = float(np.clip(s, 0.6, 1.6))
    lw[..., 0] = (lw[..., 0] - lw[..., 0][ring].mean()) * s + lt[..., 0][ring].mean()
    for c in (1, 2):
        lw[..., c] += lt[..., c][ring].mean() - lw[..., c][ring].mean()
wt = cv2.cvtColor(np.clip(lw, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
# 화분이 남긴 그림자: 화분 자리 주변(넓은 범위)에서 원본이 깨끗한 사진보다 뚜렷이 어두운 곳을 함께 덮음
ys, xs = np.where(Mt > 0)
if len(xs):
    bw, bh = xs.max() - xs.min(), ys.max() - ys.min()
    box = np.zeros_like(Mt)
    box[max(0, ys.max() - int(bh * 0.3)):min(Ht, ys.max() + bh // 2), max(0, xs.min() - int(bw * 1.6)):min(Wt, xs.max())] = 1  # 바닥 쪽만
    dl = cv2.GaussianBlur(lw[..., 0], (0, 0), 4) - cv2.GaussianBlur(lt[..., 0], (0, 0), 4)
    sh = ((dl > 7) & (box > 0)).astype(np.uint8)
    sh = cv2.morphologyEx(sh, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    near = cv2.dilate(Mt, np.ones((61, 61), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(sh)
    for i in range(1, n):
        comp = lab == i
        if (comp & (near > 0)).any() and st[i, cv2.CC_STAT_AREA] > 200:
            Mt[cv2.dilate(comp.astype(np.uint8), np.ones((15, 15), np.uint8)) > 0] = 1
a = cv2.GaussianBlur(Mt.astype(np.float32), (0, 0), max(3, 9 * Wt / W0))[..., None]
res = (t * (1 - a) + wt * a).astype(np.uint8)
q = [cv2.IMWRITE_JPEG_QUALITY, 90]
cv2.imwrite(out, res, q)
print(out, 'i1', i1, 'i2', i2, 'area%', round(Mt.mean() * 100, 2))

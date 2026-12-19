import sys, numpy as np, cv2
from PIL import Image
src, seg, dst = sys.argv[1:4]
im = Image.open(src).convert('RGB'); W, H = im.size; X = np.asarray(im).astype(np.float32)
s = np.asarray(Image.open(seg).resize((W, H), Image.NEAREST)); wall = cv2.erode((s == 100).astype(np.uint8), np.ones((7, 7), np.uint8))
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); xn, yn = xx / W, yy / H
Xb = cv2.GaussianBlur(X, (0, 0), 2)
out = X.copy(); K = np.zeros((H, W), np.float32)
def feats(x, y): return np.stack([np.ones_like(x), x, y, x*x, x*y, y*y, x**3, x*x*y, x*y*y, y**3], -1)
for side in (xx < W * .325, xx > W * .67):
    m = (wall > 0) & side & (yy < .62 * H)
    if m.sum() < 1000: continue
    F = feats(xn[m], yn[m]); keep = np.ones(m.sum(), bool); fit = np.zeros((m.sum(), 3), np.float32)
    for it in range(8):  # 아래쪽 바탕(원뿔 빛 없는 벽)에 맞춤: 맞춘 면보다 밝은 곳(빛 원뿔)은 빼고 다시
        for c in range(3):
            co, *_ = np.linalg.lstsq(F[keep], Xb[..., c][m][keep], rcond=None); fit[:, c] = F @ co
        res = Xb[m].mean(-1) - fit.mean(-1); keep = (res < (3 if it > 2 else 10)) & (res > -12)
    full = np.zeros((H, W, 3), np.float32); Fa = feats(xn, yn).reshape(-1, 10)
    for c in range(3):
        co, *_ = np.linalg.lstsq(F[keep], Xb[..., c][m][keep], rcond=None); full[..., c] = (Fa @ co).reshape(H, W)
    r = np.clip((full + 1) / (Xb + 1), .55, 1)            # 밝은 곳만 낮춤(어두운 물건·패널은 그대로)
    k = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 4) * np.clip((.62 * H - yy) / (.05 * H), 0, 1)
    out = out * (1 + (r - 1) * k[..., None]) if False else out * (1 + (r - 1) * k[..., None])
Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(dst, quality=92)

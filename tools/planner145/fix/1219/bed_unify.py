# 12/19 v2: 밤 사진도 '하얗고 넓게' 낮 사진의 등 자리로(대표: 낮 밤 조명 갯수가 다르다). 불빛은 밝기 유지
# 12/19 대표 선택 '하얗고 넓게 사진 기준으로 통일': 안방·작은방 조명 사진(분위기 3 × 낮·밤)이 AI 사진마다 등 개수·자리가 달라
# → 같은 조명·같은 낮/밤의 '하얗고 넓게' 사진에서 천장(등 자리)과 벽에 비친 조명 무늬만 가져와 회색·나무색 사진에 옮김(창·커튼·바닥·가구·벽 색은 그 분위기 사진 그대로)
import sys, os, numpy as np, cv2
from PIL import Image
from scipy.ndimage import grey_opening
R = os.path.dirname(os.path.abspath(__file__)) + '/../../../..'
B = R + '/select/tv/layers/blt/'; NF = R + '/tools/planner145/nfout/tv/layers/blt/'; OUT = sys.argv[1] if len(sys.argv) > 1 else NF
def ld(n):
    p = NF + n if os.path.exists(NF + n) else B + n
    return np.asarray(Image.open(p).convert('RGB')).astype(np.float32)
def seg(r, m, W, H):
    p = R + f'/tools/planner145/nfout/room/seg/{r}-{m}.png'
    if not os.path.exists(p): p = R + f'/select/room/seg/{r}.png'
    return np.asarray(Image.open(p).resize((W, H), Image.NEAREST))
def feats(x, y): return np.stack([np.ones_like(x), x, y, x*x, x*y, y*y, x**3, x*x*y, x*y*y, y**3], -1)
def wallfit(X, m):   # 벽의 조명 무늬 없는 바탕 밝기(아래쪽 기준 매끈한 면)
    H, W = m.shape; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); F = feats(xx[m] / W, yy[m] / H)
    Xb = cv2.GaussianBlur(X, (0, 0), 2); keep = np.ones(m.sum(), bool); out = np.zeros_like(X)
    for it in range(8):
        fit = np.stack([F @ np.linalg.lstsq(F[keep], Xb[..., c][m][keep], rcond=None)[0] for c in range(3)], -1)
        res = Xb[m].mean(-1) - fit.mean(-1); keep = (res < (3 if it > 2 else 10)) & (res > -12)
    Fa = feats(xx / W, yy / H).reshape(-1, 10)
    for c in range(3): out[..., c] = (Fa @ np.linalg.lstsq(F[keep], Xb[..., c][m][keep], rcond=None)[0]).reshape(H, W)
    return out
def ceilmask(s, H):
    c = (s == 0).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(c)
    top = [i for i in range(1, n) if st[i, 1] == 0]; m = np.isin(lab, top).astype(np.uint8)
    m[int(.42 * H):] = 0; return m
for r in ('r-bed1', 'r-bed2'):
    for o in ('BC', 'BL', 'BM'):
        for n in ('', '-n'):
            Wr = ld(f'{r}-{o}-white.jpg'); H, W = Wr.shape[:2]; sw = seg(r, 'white', W, H)
            for mood in (('gray', 'wood') if not n else ('white', 'gray', 'wood')):
                T = ld(f'{r}-{o}-{mood}{n}.jpg'); st = seg(r, mood, W, H); out = T.copy()
                # 1) 천장: 하얀 사진 천장(등 자리)을 이 분위기 천장 밝기·색으로
                cm = ceilmask(st, H) & ceilmask(sw, H)
                def amb(X):
                    sm = cv2.resize(X, (W // 8, H // 8), interpolation=cv2.INTER_AREA)
                    sm = np.stack([grey_opening(sm[..., c], size=(9, 9)) for c in range(3)], -1)
                    return cv2.resize(cv2.GaussianBlur(sm, (0, 0), 4), (W, H), interpolation=cv2.INTER_CUBIC)
                g = np.clip((amb(T) + 1) / (amb(Wr) + 1), .2, 2)
                k = cv2.GaussianBlur(cv2.erode(cm, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 2)[..., None]
                aw = amb(Wr); det = Wr - aw
                dp = np.clip(det, 0, None); lm = np.clip((dp.mean(-1, keepdims=True) - 10) / 10, 0, 1)   # 등·라인만(천장 결·잡티 제외)
                lit = dp * (1 + (1.2 * lm if n else 0))   # 밤엔 등·라인이 더 밝게 빛나 보이도록
                if n: lit = lit + cv2.GaussianBlur(dp * lm, (0, 0), 6) * .8
                cw = aw * g + np.where(det > 0, lit, det * g)
                out = out * (1 - k) + cw * k
                # 2) 벽: 이 분위기 벽 바탕 × 하얀 사진 벽의 조명 무늬
                wall = (st == 100) & (sw == 100)
                yy, xx = np.mgrid[0:H, 0:W]
                for side in (xx < .3 * W, (xx >= .3 * W) & (xx <= .7 * W), xx > .7 * W):
                    m = wall & side & (yy < .75 * H)
                    if m.sum() < 2000: continue
                    ft, fw = wallfit(T, m), wallfit(Wr, m)
                    Tb, Wb = cv2.GaussianBlur(T, (0, 0), 3), cv2.GaussianBlur(Wr, (0, 0), 3)
                    pat = np.clip((Wb + 1) / (fw + 1), .6, 1.8); own = np.clip((ft + 1) / (Tb + 1), .55, 1.8)
                    kk = cv2.GaussianBlur(cv2.erode(m.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 3)[..., None]
                    out = out * (1 - kk) + out * own * pat * kk
                Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(OUT + f'{r}-{o}-{mood}{n}.jpg', quality=92)
                print(r, o, mood, n or '-d')

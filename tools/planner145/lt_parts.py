# 33 천장·조명 복수 선택: 기존 거실 천장 예시 층(F1~F4, C1·C2·C4)에서 바탕 천장과 조명 부분만 떼어 냄(새 사진 안 만듦)
# 바탕: flat = F4(벽 따라 다운)에서 작은 다운라이트만 지움, cove = C4(우물 + 벽 다운)에서 다운라이트만 지움
# 부분(바탕과 크게 다른 곳만, 조명 자리 상자 안): SQ 사각 방등(F1) · MG 마그네틱(F2, 우물이면 C2) · LN 라인 사각(F3)
#   WD 벽 따라 다운(F4 / C4 원래 점) · FN 실링팬(C1 가운데)
import os, sys, numpy as np, cv2
from PIL import Image
R = os.path.dirname(os.path.abspath(__file__)) + '/../..'
LT = R + '/select/tv/layers/lt'; NF = R + '/tools/planner145/nfout/tv/layers/lt'
OUT = sys.argv[1] if len(sys.argv) > 1 else LT
def load(o, t):
    for d in (NF, LT):
        p = f'{d}/{o}-{t}-c.webp'
        if os.path.exists(p): return np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)
def save(a, name):
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA').save(f'{OUT}/{name}.webp', quality=88, method=6)
def boxm(shape, boxes):
    H, W = shape; k = np.zeros((H, W), np.float32)
    for x0, y0, x1, y1 in boxes: k[int(y0*H):int(y1*H), int(x0*W):int(x1*W)] = 1
    return k
def lum(X): return X[..., 0]*.3 + X[..., 1]*.59 + X[..., 2]*.11
def spots(X):  # 밝은 작은 점(다운라이트): 주변보다 밝은 곳
    L = lum(X); bg = cv2.GaussianBlur(L, (0, 0), 9); m = ((L - bg) > 10) & (X[..., 3] > 200)
    m = cv2.dilate(m.astype(np.uint8), np.ones((7, 7), np.uint8)); return m
def inpaint(X, m):
    rgb = cv2.inpaint(np.clip(X[..., :3], 0, 255).astype(np.uint8), m, 9, cv2.INPAINT_TELEA).astype(np.float32)
    return np.dstack([rgb, X[..., 3]])
def amb(X):  # 주변 밝기(조명 기구는 지운 큰 흐름)
    H, W = X.shape[:2]; sm = cv2.resize(X[..., :3], (W//8, H//8), interpolation=cv2.INTER_AREA)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25)); sm = cv2.morphologyEx(cv2.morphologyEx(sm, cv2.MORPH_OPEN, k), cv2.MORPH_CLOSE, k)
    return cv2.resize(cv2.GaussianBlur(sm, (0, 0), 4), (W, H), interpolation=cv2.INTER_CUBIC)
def match(X, B):  # X 의 주변 밝기를 바탕 B 에 맞춤 → 부분만 붙여도 얼룩이 안 생김
    r = np.clip((amb(B) + 1) / (amb(X) + 1), .5, 2); out = X.copy(); out[..., :3] = X[..., :3] * r; return out
def part(X, B, boxes, th=26, grow=5, feather=2.5, raw=False, hp=False, cut=None):
    X0 = X; X = match(X, B)
    if hp:  # 실링팬: 바탕 밝기와 상관없이 날개·몸통 윤곽만
        hx = lum(X) - cv2.GaussianBlur(lum(X), (0, 0), 6); hb = lum(B) - cv2.GaussianBlur(lum(B), (0, 0), 6); d = np.abs(hx - hb)
    else: d = np.abs(X[..., :3] - B[..., :3]).max(-1)
    d = d * (X[..., 3] > 8) * boxm(X.shape[:2], boxes)
    if cut: d = d * (1 - boxm(X.shape[:2], cut))
    if hp: d = cv2.morphologyEx(((d > th)*255).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)).astype(np.float32)
    m = (d > th).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    m = cv2.dilate(m, np.ones((grow, grow), np.uint8)).astype(np.float32)
    m = cv2.GaussianBlur(m, (0, 0), feather) * 255
    out = (X0 if raw else X).copy(); out[..., 3] = np.minimum(X[..., 3], m); return out
CEN = [(.28, 0, .72, .5)]; SIDES = [(0, 0, .3, .6), (.7, 0, 1, .6)]; ALL = [(0, 0, 1, 1)]
os.makedirs(OUT, exist_ok=True)
for t in ['day', 'N', 'D', 'W']:
    F = {o: load(o, t) for o in ['F1', 'F2', 'F3', 'F4']}; C = {o: load(o, t) for o in ['C1', 'C2', 'C4']}
    f4, c4 = F['F4'], C['C4']
    flat = inpaint(f4, spots(f4) * (boxm(f4.shape[:2], ALL) > 0).astype(np.uint8))
    cove = inpaint(c4, (spots(c4) * (1 - boxm(c4.shape[:2], [(.25, .05, .75, .5)]))).astype(np.uint8))
    save(flat, f'P-flat-{t}-c'); save(cove, f'P-cove-{t}-c')
    save(part(f4, flat, ALL, th=14, grow=7, feather=3, raw=True), f'P-WD-{t}-c')
    save(part(c4, cove, ALL, th=14, grow=7, feather=3, raw=True), f'P-WDc-{t}-c')
    if F['F1'] is not None: save(part(F['F1'], flat, CEN, th=30, grow=9, raw=True), f'P-SQ-{t}-c')
    if F['F2'] is not None: save(part(F['F2'], flat, SIDES), f'P-MG-{t}-c')
    if C['C2'] is not None: save(part(C['C2'], cove, SIDES, cut=[(.25, .18, .75, .42)]), f'P-MGc-{t}-c')
    if F['F3'] is not None: save(part(F['F3'], flat, ALL, th=22, grow=13, feather=5, raw=True), f'P-LN-{t}-c')
    if C['C1'] is not None: save(part(C['C1'], cove, [(.40, .215, .60, .33)], th=9, grow=7, hp=True), f'P-FN-{t}-c')
    print(t, 'ok')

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
def part(X, B, boxes, th=26, grow=5, feather=2.5, raw=False, hp=False, cut=None, noline=False, hk=15):
    X0 = X; X = match(X, B)
    if hp:  # 실링팬: 바탕 밝기와 상관없이 날개·몸통 윤곽만
        hx = lum(X) - cv2.GaussianBlur(lum(X), (0, 0), 6); hb = lum(B) - cv2.GaussianBlur(lum(B), (0, 0), 6); d = np.abs(hx - hb)
    else: d = np.abs(X[..., :3] - B[..., :3]).max(-1)
    d = d * (X[..., 3] > 8) * boxm(X.shape[:2], boxes)
    if cut: d = d * (1 - boxm(X.shape[:2], cut))
    if hp: d = cv2.morphologyEx(((d > th)*255).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((hk, hk), np.uint8)).astype(np.float32)
    m = (d > th).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    if noline:  # 39: 우물 테두리 같은 긴 가로줄은 빼고(평천장에 붙이면 줄 잔상) 기구만
        ln = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((1, max(9, X.shape[1]//25)), np.uint8))
        m = m * (1 - cv2.dilate(ln, np.ones((7, 3), np.uint8)))
    m = cv2.dilate(m, np.ones((grow, grow), np.uint8)).astype(np.float32)
    m = cv2.GaussianBlur(m, (0, 0), feather) * 255
    out = (X0 if raw else X).copy(); out[..., 3] = np.minimum(X[..., 3], m); return out
TONE = {'day': (1, 1, 1), 'N': (1, .95, .87), 'W': (1, .85, .66), 'D': (.93, .97, 1)}  # 1묶음 3: 빛나는 면도 고른 빛 색(주백·전구·주광)으로
def tint(P, X, B, box, keep=False, tone=(1, 1, 1)):  # 39: 실링팬 둘레 천장색을 붙일 바탕 색에 맞춤(주광색에서 푸른 테두리 없앰)
    H, W = X.shape[:2]; x0, y0, x1, y1 = box; sl = (slice(int(y0*H), int(y1*H)), slice(int(x0*W), int(x1*W)))
    m = (P[..., 3][sl] < 20) & (X[..., 3][sl] > 200)
    r = (B[..., :3][sl][m].mean(0) + 1) / (X[..., :3][sl][m].mean(0) + 1); Q = P.copy(); Q[..., :3] = X[..., :3] * r
    if keep: w = np.clip((lum(X) - 215) / 25, 0, 1)[..., None]; Q[..., :3] = Q[..., :3] * (1 - w) + X[..., :3] * np.float32(tone) * w
    return Q
SOF = [(.26, .355, .74, .415)]  # 40: 창가 커튼박스 앞 천장 단 — 사진마다 그림자가 달라 조명 층에 딸려 오면 벽지가 안 입혀짐
def fit(P, c, h):  # 42: 가장 큰 덩어리(방등)를 높이 h, 가운데 c 로 옮김 — 우물 턱을 넘지 않게
    a = (P[..., 3] > 128).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(a, 8)
    i = 1 + int(np.argmax(st[1:, 4])); x, y, w, hh = st[i, :4]; H, W = a.shape
    keep = cv2.dilate((lab == i).astype(np.uint8), np.ones((25, 25), np.uint8)).astype(np.float32)
    Q = P.copy(); Q[..., 3] *= keep
    k = h * H / hh; cx, cy = x + w / 2, y + hh / 2
    M = np.float32([[k, 0, c[0]*W - k*cx], [0, k, c[1]*H - k*cy]])
    return cv2.warpAffine(Q, M, (W, H), flags=cv2.INTER_LINEAR, borderValue=0)
CEN = [(.28, 0, .72, .5)]; SIDES = [(0, 0, .3, .6), (.7, 0, 1, .6)]; ALL = [(0, 0, 1, 1)]
os.makedirs(OUT, exist_ok=True)
# 실링팬 모양(판)은 주백(N) 사진에서 한 번만 뜸 — 다른 톤 사진은 우물빛에 생긴 팬 그림자·네모 덩어리가 같이 잡혀 날개가 겹쳐 보였음(4톤 사진의 팬 자리·모양은 같음)
_c1, _c4 = load('C1', 'N'), load('C4', 'N'); _cv = inpaint(_c4, (spots(_c4) * (1 - boxm(_c4.shape[:2], [(.25, .05, .75, .5)]))).astype(np.uint8))
FUP = .026; BXF = (.36, .2235, .64, .375); Hh, Ww = _c1.shape[:2]; Xm = match(_c1, _cv)
dd = np.abs((lum(Xm) - cv2.GaussianBlur(lum(Xm), (0, 0), 6)) - (lum(_cv) - cv2.GaussianBlur(lum(_cv), (0, 0), 6))) * boxm((Hh, Ww), [BXF])
m0 = (dd > 8).astype(np.uint8); m0 = m0 * (1 - cv2.dilate(cv2.morphologyEx(m0, cv2.MORPH_OPEN, np.ones((1, 101), np.uint8)), np.ones((9, 5), np.uint8)))  # 우물 턱 빛줄(긴 가로줄)은 빼고
mm = cv2.morphologyEx(m0, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
ff = mm.copy(); cv2.floodFill(ff, np.zeros((Hh + 2, Ww + 2), np.uint8), (0, 0), 1); mm = mm | (1 - ff)
mm = cv2.morphologyEx(mm, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(mm, 8)
FKN = np.zeros_like(mm)
for i in range(1, n):
    if st[i, 4] > 400 and st[i, 0] + st[i, 2] < .62 * Ww: FKN[lab == i] = 1  # 오른쪽 끝 우물 모서리 조각은 뺌
for t in ['day', 'N', 'D', 'W']:
    F = {o: load(o, t) for o in ['F1', 'F2', 'F3', 'F4']}; C = {o: load(o, t) for o in ['C1', 'C2', 'C4']}
    f4, c4 = F['F4'], C['C4']
    flat = inpaint(f4, spots(f4) * (boxm(f4.shape[:2], ALL) > 0).astype(np.uint8))
    cove = inpaint(c4, (spots(c4) * (1 - boxm(c4.shape[:2], [(.25, .05, .75, .5)]))).astype(np.uint8))
    save(flat, f'P-flat-{t}-c'); save(cove, f'P-cove-{t}-c')
    save(part(f4, flat, ALL, th=14, grow=7, feather=3, raw=True, cut=SOF), f'P-WD-{t}-c')
    save(part(c4, cove, ALL, th=14, grow=7, feather=3, raw=True), f'P-WDc-{t}-c')
    if F['F1'] is not None:
        # 42: 톤마다 AI 사진 속 방등 크기·빛 번짐이 달라(전구색은 넓적, 주광색은 구름 테두리) 또렷한 낮 사진 방등 하나를 모든 톤에 씀 — 둘레 천장색만 톤 바탕에 맞추고 빛나는 면은 그대로
        if t == 'day': SQ0 = (part(F['F1'], flat, CEN, th=30, grow=9, raw=True, cut=SOF), F['F1'])
        sq, X1 = SQ0
        save(tint(sq, X1, flat, CEN[0], keep=True, tone=TONE[t]), f'P-SQ-{t}-c')
        save(fit(tint(sq, X1, cove, CEN[0], keep=True, tone=TONE[t]), (.503, .295), .102), f'P-SQc-{t}-c')  # 42: 우물 안에 들어가게 줄이고 가운데로
    # 1묶음 5: 톤마다 AI 사진의 레일 위치·헤드 개수가 달라 → 낮 사진 레일(헤드 4개)을 모든 톤에 쓰고 둘레색·빛 색만 맞춤 (39: hp 로 레일·등기구 윤곽만, 밤 흰 얼룩 없음)
    if t == 'day':
        MG0 = (part(F['F2'], flat, SIDES, th=10, grow=5, hp=True, hk=5), F['F2'])
        MGc0 = (part(C['C2'], cove, SIDES, th=10, grow=5, hp=True, hk=5, cut=[(.25, .18, .75, .42)]), C['C2'])
        # 1묶음 4: 레일 자리와 겹치는 벽 따라 다운은 뺌(실제로 레일 밑엔 다운라이트를 안 둠)
        RAIL = cv2.dilate(((MG0[0][..., 3] > 60) | (MGc0[0][..., 3] > 60)).astype(np.uint8), np.ones((45, 45), np.uint8)).astype(np.float32)
        RAIL = cv2.GaussianBlur(RAIL, (0, 0), 6)
    SB = (0, 0, 1, .6)
    save(tint(MG0[0], MG0[1], flat, SB, keep=True, tone=TONE[t]), f'P-MG-{t}-c')
    save(tint(MGc0[0], MGc0[1], cove, SB, keep=True, tone=TONE[t]), f'P-MGc-{t}-c')
    for nm, X, B, c in (('WDm', f4, flat, SOF), ('WDcm', c4, cove, None)):
        Pw = part(X, B, ALL, th=14, grow=7, feather=3, raw=True, cut=c); Pw[..., 3] *= (1 - RAIL); save(Pw, f'P-{nm}-{t}-c')
    if F['F3'] is not None: save(part(F['F3'], flat, ALL, th=22, grow=13, feather=5, raw=True), f'P-LN-{t}-c')
    # 실링팬(12/18 대표 재지적: 날개가 잘려 보임) — 윤곽(hp)만 따면 흐린 날개 속이 비어 잘려 보였음 → 낮 사진 팬을 통째(구멍 메움)로 떼어 모든 톤·평천장/우물에 씀, 둘레 천장색은 자리별로 맞추고 살짝 선명하게
    # 실링팬(12/18 대표 재지적: 날개가 잘려 보임) — 원인: 자르는 상자 아래끝(.345)이 앞쪽 날개 끝(.36)보다 위였고, 윤곽(hp)만 따서 날개 속이 비었음
    # → 톤별 원래 사진(우물+실링팬, 4톤 모두 같은 자리·같은 모양) 팬을 상자 넓혀 통째(구멍 메움)로 떼고, 둘레 천장색은 자리별로 맞춤
    c1 = C['C1']; Hh, Ww = c1.shape[:2]; fk = FKN
    a0 = cv2.GaussianBlur(fk.astype(np.float32), (0, 0), 1.2) * 255; Xin = inpaint(c1, cv2.dilate(fk, np.ones((15, 15), np.uint8)))
    for nm, B in (('FN', flat), ('FNc', cove)):
        r = (cv2.GaussianBlur(B[..., :3], (0, 0), 20) + 1) / (cv2.GaussianBlur(Xin[..., :3], (0, 0), 20) + 1)
        Q = c1.copy(); Q[..., :3] = c1[..., :3] * np.clip(r, .4, 1.6); Q[..., 3] = np.minimum(c1[..., 3], a0) * np.clip((np.abs(Q[..., :3] - B[..., :3]).max(-1) - 4) / 10, 0, 1)
        if nm == 'FNc':  # 12/18 대표: 우물 간접조명 빛줄과 앞 날개가 겹쳐 보임 → 팬(감지기는 그대로)만 위로 올려 빛줄과 띄움
            cut = int(.265 * Hh); fan = Q.copy(); fan[:cut, :, 3] = 0; Q[cut:, :, 3] = 0
            fan = cv2.warpAffine(fan, np.float32([[1, 0, 0], [0, 1, -FUP * Hh]]), (Ww, Hh), flags=cv2.INTER_LINEAR, borderValue=0)
            Q[..., :3] = np.where(fan[..., 3:] > 0, fan[..., :3], Q[..., :3]); Q[..., 3] = np.maximum(Q[..., 3], fan[..., 3])
        save(Q, f'P-{nm}-{t}-c')
    print(t, 'ok')

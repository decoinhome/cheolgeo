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
def rail_ext(P, Y=380):  # 12/18 대표: 마그네틱 레일이 창가 천장 중간에서 끊김 → 레일 끝 앞 32px 토막(조명 머리 없는 곳)을 같은 선 위로 이어 붙여 천장 끝(커튼박스 앞 단, y≈383)까지 연장. 소실점 쪽으로 갈수록 폭을 줄임
    H, W = P.shape[:2]; Q = P.copy(); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    A, Lm = P[..., 3], lum(P); ys, xs = np.where((A > 150) & (Lm < 120)); LN = []
    for k in (xs < W / 2, xs >= W / 2):
        vx, vy, x0, y0 = cv2.fitLine(np.stack([xs[k], ys[k]], 1).astype(np.float32), cv2.DIST_HUBER, 0, .01, .01).ravel()
        d = np.array([vx, vy]) * (1 if vy > 0 else -1); p = np.array([x0, y0]) - d * 400; LN.append((p, d, xs[k], ys[k]))
    (p1, d1, *_), (p2, d2, *_) = LN; tt = np.linalg.solve(np.stack([d1, -d2], 1), p2 - p1); V = p1 + tt[0] * d1
    for p, d, lx, ly in LN:
        n = np.array([-d[1], d[0]]); t = np.linalg.norm(V - p); st = (Y - p[1]) / d[1]
        sd = (lx - p[0]) * d[0] + (ly - p[1]) * d[1]; e = int(np.percentile(sd, 99.5))
        if st <= e + 4: continue
        S = (xx - p[0]) * d[0] + (yy - p[1]) * d[1]; O = (xx - p[0]) * n[0] + (yy - p[1]) * n[1]
        # 레일 단면(선에 수직인 한 줄)을 레일 끝 앞 140px 에서 중앙값으로 뽑음 → 조명 머리·빛 조각은 빠지고 레일 선만 남음
        sv = np.arange(e - 150, e - 10, dtype=np.float32); ov = np.arange(-8, 9, dtype=np.float32)
        mx = p[0] + sv[None, :] * d[0] + ov[:, None] * n[0]; my = p[1] + sv[None, :] * d[1] + ov[:, None] * n[1]
        prof = np.median(cv2.remap(P, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_LINEAR), axis=1)  # (17, 4)
        m = (S > e - 2) & (S <= st) & (np.abs(O) < 9); k = (t - S) / (t - (e - 80)); oi = np.clip(O / k + 8, 0, 16)
        i0 = np.floor(oi).astype(int); i1 = np.minimum(i0 + 1, 16); f = (oi - i0)[..., None]
        smp = prof[i0] * (1 - f) + prof[i1] * f; s0 = e - 80
        a = smp[..., 3] * np.clip((st - S) / 2, 0, 1) * m
        Q[..., :3] = np.where((a > Q[..., 3])[..., None], smp[..., :3], Q[..., :3]); Q[..., 3] = np.maximum(Q[..., 3], a)
        print('  rail', t, 'end', e, (p + d * e).round(), '->', round(st), (p + d * st).round(), 'src', s0, int((a > 0).sum()))
    return Q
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
# 12/18 대표 세 번째 지적(실링팬 깨져 보임): AI 조명 사진(C1) 팬은 날개가 흐리고 그림자·뭉개짐이 섞여 있음 → 원래 앱 거실 사진(room/l-84A.jpg, 같은 화각·같은 자리)의
# 또렷한 실링팬을 원래 앱 팬 자리 표시(room/fan/l-84A.png·-b.png)로 시작해 GrabCut 으로 날개 윤곽대로 떼어 모든 톤·평천장/우물에 씀(감지기는 그대로 C1)
_X = np.asarray(Image.open(R + '/select/room/l-84A.jpg').convert('RGB').resize((Ww, Hh), Image.LANCZOS))
_m = np.asarray(Image.open(R + '/select/room/fan/l-84A.png').resize((Ww, Hh), Image.BILINEAR)) > 100
_m = (_m | (np.asarray(Image.open(R + '/select/room/fan/l-84A-b.png').resize((Ww, Hh), Image.BILINEAR)) > 100)).astype(np.uint8)
_b = (np.asarray(Image.open(R + '/select/room/fan/l-84A-b.png').resize((Ww, Hh), Image.BILINEAR)) > 100).astype(np.uint8)
_g = np.full(_m.shape, cv2.GC_BGD, np.uint8); _g[cv2.dilate(_m, np.ones((25, 25), np.uint8)) > 0] = cv2.GC_PR_BGD; _g[_m > 0] = cv2.GC_PR_FGD; _g[cv2.erode(_m, np.ones((7, 7), np.uint8)) > 0] = cv2.GC_FGD
cv2.setRNGSeed(1); cv2.grabCut(np.ascontiguousarray(_X[..., ::-1]), _g, None, np.zeros((1, 65)), np.zeros((1, 65)), 8, cv2.GC_INIT_WITH_MASK)
_gc = cv2.dilate(((_g == cv2.GC_FGD) | (_g == cv2.GC_PR_FGD)).astype(np.uint8), np.ones((3, 3), np.uint8))
# 날개는 흰색(R≈B), 천장·그림자는 따뜻한 색(R-B 13~22) → 색으로 날개만, 몸통은 원래 몸통 표시 안의 베이지
_wb = cv2.GaussianBlur(_X[..., 0].astype(np.float32) - _X[..., 2], (0, 0), .8); _reg = cv2.dilate(_m, np.ones((21, 21), np.uint8))
_neu = cv2.morphologyEx(((_wb < 6.5) & (_reg > 0)).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
_hub = ((cv2.dilate(_b, np.ones((7, 7), np.uint8)) > 0) & (_wb > 28)).astype(np.uint8)
_k = (_neu | _hub) & _gc; _k = cv2.morphologyEx(_k, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); _k = cv2.morphologyEx(_k, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
_ff = _k.copy(); cv2.floodFill(_ff, np.zeros((Hh + 2, Ww + 2), np.uint8), (0, 0), 1); _k = _k | (1 - _ff)
_n, _lab, _st, _ = cv2.connectedComponentsWithStats(_k, 8); _kk = np.zeros_like(_k)
for i in range(1, _n):
    if _st[i, 4] > 200: _kk[_lab == i] = 1
_k = cv2.morphologyEx(_kk, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))  # 날개 윤곽의 잔 홈(사진 잡티)을 메움 · 테두리는 매끈하게(사진 잡티로 울퉁불퉁한 윤곽을 둥글게)
FANX = np.dstack([_X.astype(np.float32), np.full((Hh, Ww), 255, np.float32)]); FANA = cv2.GaussianBlur((cv2.GaussianBlur(_k.astype(np.float32), (0, 0), 3.2) > .5).astype(np.float32), (0, 0), .8) * 255
FANEDGE = np.clip(FANA / 255 - cv2.erode(FANA / 255, np.ones((3, 3), np.uint8)), 0, 1)
FANRING = (cv2.dilate(_k, np.ones((31, 31), np.uint8)) - cv2.dilate(_k, np.ones((11, 11), np.uint8))) > 0
FANBG = inpaint(FANX, cv2.dilate(_k, np.ones((9, 9), np.uint8)))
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
    save(rail_ext(tint(MG0[0], MG0[1], flat, SB, keep=True, tone=TONE[t])), f'P-MG-{t}-c')
    save(rail_ext(tint(MGc0[0], MGc0[1], cove, SB, keep=True, tone=TONE[t])), f'P-MGc-{t}-c')
    for nm, X, B, c in (('WDm', f4, flat, SOF), ('WDcm', c4, cove, None)):
        Pw = part(X, B, ALL, th=14, grow=7, feather=3, raw=True, cut=c); Pw[..., 3] *= (1 - RAIL); save(Pw, f'P-{nm}-{t}-c')
    # 12/19 대표: 라인 사각 주광↔주백 바꾸면 라인 위치까지 바뀜(주백 AI 사진만 라인이 안쪽 네모) → 주백은 주광 사진 라인(벽 따라, 낮·주광과 같은 자리)을 쓰고 빛 색만 주백으로
    if F['F3'] is not None and t != 'N': save(part(F['F3'], flat, ALL, th=22, grow=13, feather=5, raw=True), f'P-LN-{t}-c')
    if t == 'N': FLN = flat
    if t == 'D':
        ln = part(F['F3'], flat, ALL, th=22, grow=13, feather=5, raw=True)
        r = np.clip((cv2.GaussianBlur(FLN[..., :3], (0, 0), 20) + 1) / (cv2.GaussianBlur(flat[..., :3], (0, 0), 20) + 1), .5, 2)  # 둘레 천장 밝기·색은 주백 바탕에 맞춤
        wv = np.clip((lum(ln) - 200) / 40, 0, 1)[..., None]; tn = np.float32(TONE['N']) / np.float32(TONE['D'])                # 빛나는 줄은 주백 빛 색
        q = ln.copy(); q[..., :3] = ln[..., :3] * r * (1 - wv) + ln[..., :3] * tn * wv; save(q, 'P-LN-N-c')
    # 실링팬(12/18 대표 재지적: 날개가 잘려 보임) — 윤곽(hp)만 따면 흐린 날개 속이 비어 잘려 보였음 → 낮 사진 팬을 통째(구멍 메움)로 떼어 모든 톤·평천장/우물에 씀, 둘레 천장색은 자리별로 맞추고 살짝 선명하게
    # 실링팬(12/18 대표 재지적: 날개가 잘려 보임) — 원인: 자르는 상자 아래끝(.345)이 앞쪽 날개 끝(.36)보다 위였고, 윤곽(hp)만 따서 날개 속이 비었음
    # → 톤별 원래 사진(우물+실링팬, 4톤 모두 같은 자리·같은 모양) 팬을 상자 넓혀 통째(구멍 메움)로 떼고, 둘레 천장색은 자리별로 맞춤
    c1 = C['C1']; Hh, Ww = c1.shape[:2]; fk = FKN
    a0 = cv2.GaussianBlur(fk.astype(np.float32), (0, 0), 1.2) * 255; Xin = inpaint(c1, cv2.dilate(fk, np.ones((15, 15), np.uint8)))
    for nm, B in (('FN', flat), ('FNc', cove)):
        r = (cv2.GaussianBlur(B[..., :3], (0, 0), 20) + 1) / (cv2.GaussianBlur(Xin[..., :3], (0, 0), 20) + 1)
        Q = c1.copy(); Q[..., :3] = c1[..., :3] * np.clip(r, .4, 1.6); Q[..., 3] = np.minimum(c1[..., 3], a0) * np.clip((np.abs(Q[..., :3] - B[..., :3]).max(-1) - 4) / 10, 0, 1)
        cut = int(.265 * Hh); Q[cut:, :, 3] = 0  # 감지기만 C1 에서, 팬은 원래 사진 팬
        bm, xm = B[..., :3][FANRING].mean(0), FANBG[..., :3][FANRING].mean(0); gn = (bm / lum(bm)) * (lum(bm) / lum(xm)) * (.95 if t == 'day' else .92)  # 밝기는 둘레 천장 비율, 빛 색은 그 자리 천장 색(흰 날개가 푸르게 뜨지 않게)  # 팬 자체 색·명암은 그대로, 둘레 천장 밝기·빛 색만 한 번에 맞춤
        fan = FANX.copy(); fan[..., :3] = FANX[..., :3] * gn * (1 - .16 * FANEDGE)[..., None]; fan[..., 3] = FANA; fan[:cut, :, 3] = 0  # 날개 테두리를 살짝 어둡게(흰 천장에 묻히지 않게, 원래 사진의 회색 테두리처럼)
        if nm == 'FNc':  # 12/18 대표: 우물 간접조명 빛줄과 앞 날개가 겹쳐 보임 → 팬만 위로 올려 빛줄과 띄움
            fan = cv2.warpAffine(fan, np.float32([[1, 0, 0], [0, 1, -FUP * Hh]]), (Ww, Hh), flags=cv2.INTER_LINEAR, borderValue=0)
        Q[..., :3] = np.where(fan[..., 3:] > 0, fan[..., :3], Q[..., :3]); Q[..., 3] = np.maximum(Q[..., 3], fan[..., 3])
        save(Q, f'P-{nm}-{t}-c')
    print(t, 'ok')

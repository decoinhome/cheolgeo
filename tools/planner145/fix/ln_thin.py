# 12/19 대표: 라인 사각 조명이 너무 굵음(AI 사진의 넓은 빛 띠) — 실제 사각 라인조명은 평천장에 폭 2~3cm 매입 라인을 사각으로 두른 것
# → AI 사진 라인 대신, 천장 원근(벽-천장 경계선 두 줄의 소실점)에 맞춰 얇은 사각 라인을 그림. 벽·창에서 0.8m 안쪽(천장 배치도 그림처럼 안쪽 네모)
#   모든 빛 색(낮·주광·주백)이 같은 자리, 빛 색만 다름. 바탕은 평천장 P-flat-<톤>(라인 없음)
# 사용: python3 ln_thin.py <lt 폴더(P-flat 읽고 P-LN 씀)> <nfout lt 폴더(F3 예시 층 씀)>
import sys, numpy as np, cv2
from PIL import Image
L, NF = sys.argv[1], sys.argv[2]
W, H, S = 1600, 1064, 4                              # 4배로 그려 줄임(계단 없음)
xl = lambda y: 72 + 1.646 * (y - 160); xr = lambda y: 1538 - 1.72 * (y - 160)   # 평천장 층 투명도에서 잰 벽-천장 경계
yv = 160 + (1538 - 72) / (1.646 + 1.72); xv = xl(yv)                             # 소실점
F = 800.; YW = 432; ZW = F * 4.4 / (xr(YW) - xl(YW))                             # 창 쪽 끝 깊이(거실 폭 4.4m 가정)
XL, XR = (xl(YW) - xv) * ZW / F, (xr(YW) - xv) * ZW / F
IN = .8; Z0, Z1 = 2.0, ZW - IN; X0, X1 = XL + IN, XR - IN                        # 사각 라인: 벽·창에서 0.8m 안쪽, 앞쪽 끝 2m
P = lambda X, Z: (xv + X * F / Z, yv - (yv - YW) * ZW / Z)                       # 천장 위 점 → 사진 좌표
def draw():
    core = np.zeros((H * S, W * S), np.float32)
    edges = [((X0, Z0), (X1, Z0)), ((X1, Z0), (X1, Z1)), ((X1, Z1), (X0, Z1)), ((X0, Z1), (X0, Z0))]
    for (a, b) in edges:
        for k in range(400):                         # 깊이에 따라 굵기(폭 2.5cm)가 줄도록 짧은 토막으로
            t0, t1 = k / 400, (k + 1) / 400
            pa = (a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0); pb = (a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1)
            z = (pa[1] + pb[1]) / 2; w = max(1.5, F * .025 / z)
            p0, p1 = P(*pa), P(*pb)
            cv2.line(core, (int(p0[0] * S), int(p0[1] * S)), (int(p1[0] * S), int(p1[1] * S)), 1., max(1, int(round(w * S))), cv2.LINE_AA)
    return cv2.resize(core, (W, H), interpolation=cv2.INTER_AREA)
core = draw()
TONE = {'day': ((255, 252, 246), .25), 'N': ((255, 244, 226), .55), 'D': ((242, 247, 255), .55)}   # 라인 색, 둘레 은은한 빛 세기
for t, (col, gl) in TONE.items():
    B = np.asarray(Image.open(f'{L}/P-flat-{t}-c.webp').convert('RGBA')).astype(np.float32)
    glow = cv2.GaussianBlur(core, (0, 0), 7) * 2.2 * gl; glow = np.clip(glow, 0, 1)
    c = np.float32(col)
    lit = B[..., :3] + (c - B[..., :3]) * glow[..., None] * .5                   # 라인 둘레 천장이 살짝 밝아짐
    a = np.clip(core * 1.2, 0, 1)[..., None]; rgb = lit * (1 - a) + c * a
    A = np.clip(np.maximum(core * 1.2, glow * .9), 0, 1) * 255 * (B[..., 3] > 0)
    Image.fromarray(np.dstack([rgb, A]).clip(0, 255).astype(np.uint8), 'RGBA').save(f'{L}/P-LN-{t}-c.webp', 'WEBP', quality=92, method=6)
    full = B.copy(); full[..., :3] = rgb * (A[..., None] / 255) + B[..., :3] * (1 - A[..., None] / 255)
    Image.fromarray(full.clip(0, 255).astype(np.uint8), 'RGBA').save(f'{NF}/F3-{t}-c.webp', 'WEBP', quality=92, method=6)
    print(t, 'ok')
print('Z', ZW, 'corners', [tuple(np.round(P(x, z))) for x, z in ((X0, Z0), (X1, Z0), (X1, Z1), (X0, Z1))])

# 12/19 대표 재지적(거실 밤 창가 '체크한 곳' 화질 깨짐): 12/16 lt_band.py 가 창가 커튼박스 띠(y383~439)를 행마다 가로로 평평하게 펴면서
# 띠 위 천장(벽 쪽이 밝은 자연스러운 밝기 흐름)까지 가운데 색으로 덮어 → 천장 끝에 회색 판(턱)이 생김.
# → 띠 바로 위 천장(y376~382, 손대지 않은 원래 사진)의 가로 밝기 흐름을 띠 안 천장 부분에 이어 붙임. 빛줄(가운데 세로 밝기로 찾음)은 12/16 고친 그대로(양끝 네모 없음).
# 원래 사진 조각은 다시 쓰지 않음(원래 사진 띠에는 네모 덩어리·커튼이 있었음). 투명도(벽 밖 잘라냄)는 그대로.
# 사용: python3 lt_band2.py <nfout lt 폴더>   (평천장 F1~F4 만, 우물 C* 는 12/17 cove_fix 로 따로 고침)
import sys, glob, os, numpy as np, cv2
from PIL import Image
cur = sys.argv[1]
YT, YB = 383, 440; X0, X1 = 420, 1180
for f in sorted(glob.glob(cur + '/F[1-4]-*-c.webp')):
    n = os.path.basename(f); C = np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)
    L = C[..., :3].mean(-1)[:, 760:840].mean(1)
    base = L[YT + 1:YT + 7].mean(); yl = next((y for y in range(YT + 7, YB) if L[y] > base + 12), YB)
    from scipy.ndimage import median_filter
    up = cv2.GaussianBlur(median_filter(np.median(C[370:383, :, :3], 0), size=(81, 1), mode='nearest')[None], (0, 0), 6)[0]  # 띠 위 천장 가로 밝기(레일·조명 머리는 큰 중앙값으로 뺌)
    bd = cv2.GaussianBlur(median_filter(np.median(C[YT + 1:YT + 7, :, :3], 0), size=(81, 1), mode='nearest')[None], (0, 0), 6)[0]  # 펴진 띠 윗부분
    g = np.clip((up + 1) / (bd + 1), .7, 1.4)[X0:X1]
    w = np.clip((yl - np.arange(YT, YB)) / 6, 0, 1)[:, None, None]             # 빛줄 6줄 위까지 이어 붙이고 빛줄은 그대로
    Q = C.copy(); Q[YT:YB, X0:X1, :3] = C[YT:YB, X0:X1, :3] * (1 + (g[None] - 1) * w)
    for y in range(YT, YT + 5):  # 12/16 띠 맨 윗줄의 밝은 실선(턱처럼 보임)은 위·아래 천장 사이로 이음
        a = (y - (YT - 1)) / 6; Q[y, X0:X1, :3] = Q[YT - 1, X0:X1, :3] * (1 - a) + Q[YT + 5, X0:X1, :3] * a
    Image.fromarray(np.clip(Q, 0, 255).astype(np.uint8), 'RGBA').save(f, 'WEBP', quality=92, method=6)
    print(n, 'line from y', yl)

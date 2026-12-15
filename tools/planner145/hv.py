"""첫 화면 영상 화분 지우기: 첫 장면을 힉스필드로 지운 결과(clean)를 매 장면에 정렬해 화분 자리만 덮음.
사용: python3 hv.py in.mp4 clean.webp out.mp4"""
import cv2, numpy as np, sys, subprocess, os, glob
sys.path.insert(0, '/home/claude/hf')
src, clean, out = sys.argv[1:4]
d = '/tmp/hvf'; os.makedirs(d, exist_ok=True)
for f in glob.glob(d + '/*.png'): os.remove(f)
fps = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout.strip()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, d + '/f%04d.png'], check=True)
fs = sorted(glob.glob(d + '/f*.png'))
f0 = cv2.imread(fs[0]); H0, W0 = f0.shape[:2]
g = cv2.imread(clean)

def align(s, t):
    orb = cv2.ORB_create(6000)
    a, da = orb.detectAndCompute(cv2.cvtColor(t, cv2.COLOR_BGR2GRAY), None)
    b, db = orb.detectAndCompute(cv2.cvtColor(s, cv2.COLOR_BGR2GRAY), None)
    ms = sorted(cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(db, da), key=lambda m: m.distance)[:1500]
    A, inl = cv2.estimateAffinePartial2D(np.float32([b[m.queryIdx].pt for m in ms]), np.float32([a[m.trainIdx].pt for m in ms]), ransacReprojThreshold=2)
    return A

A1 = align(g, f0)
w0 = cv2.warpAffine(g, A1, (W0, H0), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
lo = cv2.cvtColor(f0, cv2.COLOR_BGR2LAB).astype(np.float32); lw = cv2.cvtColor(w0, cv2.COLOR_BGR2LAB).astype(np.float32)
box = np.zeros((H0, W0), np.uint8); box[int(H0*0.45):int(H0*0.68), int(W0*0.57):int(W0*0.72)] = 1
ring0 = (cv2.dilate(box, np.ones((61, 61), np.uint8)) > 0) & (box == 0)
for c in range(3):
    lw[..., c] += lo[..., c][ring0].mean() - lw[..., c][ring0].mean()
w0 = cv2.cvtColor(np.clip(lw, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
dd = np.abs(cv2.GaussianBlur(lo, (0, 0), 2) - cv2.GaussianBlur(lw, (0, 0), 2))
dd = dd[..., 0] + 1.6 * dd[..., 1] + 1.6 * dd[..., 2]
m = ((dd > 22) & (box > 0)).astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(m)
M = np.zeros_like(m)
for i in range(1, n):
    if st[i, cv2.CC_STAT_AREA] > H0 * W0 * 0.0006:
        c, _ = cv2.findContours((lab == i).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        cv2.drawContours(M, [cv2.convexHull(c[0])], -1, 1, -1)
M = cv2.dilate(M, np.ones((15, 15), np.uint8))
ys, xs = np.where(M > 0); print('mask box', xs.min(), ys.min(), xs.max(), ys.max(), 'area%', round(M.mean() * 100, 2))
cv2.imwrite('/tmp/hv/mask.png', M * 255)
prev = np.float32([[1, 0, 0], [0, 1, 0]])
for i, f in enumerate(fs):
    t = cv2.imread(f)
    A = prev if i == 0 else align(f0, t)
    if A is None: A = prev
    prev = A
    wt = cv2.warpAffine(w0, A, (W0, H0), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
    Mt = cv2.warpAffine(M.astype(np.float32), A, (W0, H0)) > 0.5
    ring = (cv2.dilate(Mt.astype(np.uint8), np.ones((41, 41), np.uint8)) > 0) & ~Mt
    lt = cv2.cvtColor(t, cv2.COLOR_BGR2LAB).astype(np.float32); lw = cv2.cvtColor(wt, cv2.COLOR_BGR2LAB).astype(np.float32)
    for c in range(3):
        lw[..., c] += lt[..., c][ring].mean() - lw[..., c][ring].mean()
    wt = cv2.cvtColor(np.clip(lw, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    a = cv2.GaussianBlur(Mt.astype(np.float32), (0, 0), 5)[..., None]
    cv2.imwrite(f, (t * (1 - a) + wt * a).astype(np.uint8))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', fps, '-i', d + '/f%04d.png', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], check=True)
print('done', out, len(fs), 'frames')

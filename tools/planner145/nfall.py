"""꽃·화분 제거 일괄 적용 — 방마다 힉스필드로 지운 기준 사진 1장을 같은 구도의 모든 변형 사진에 옮김.
결과는 /home/claude/hf/nfout/<원래 경로> 에 저장 (원본 저장소는 건드리지 않음)."""
import glob, os, subprocess, sys
R = '/home/claude/cheolgeo/select/'
DL = '/mnt/user-data/uploads/Downloads/'
OUT = '/home/claude/hf/nfout/'
BASE = {  # 방: (기준 원본, 힉스필드 결과, 대상 목록)
    'kit': ('room/ai/r-kitB-white.jpg', 'nf_r-kitB-white.webp', ['room/ai/r-kitB-*.jpg']),
    'liv': ('room/ai/l-84A-white.jpg', 'nf_l-84A-white.webp', ['room/ai/l-84A-*.jpg', 'tv/layers/lt/th2-*.jpg']),
    'bed1': ('room/ai/r-bed1-white.jpg', 'nf_r-bed1-white.webp', ['room/ai/r-bed1-*.jpg', 'tv/layers/basic/r-bed1-*.jpg', 'tv/layers/blt/r-bed1-*.jpg', 'tv/layers/bi/r-bed1*.jpg']),
    'bed2': ('room/ai/r-bed2-white.jpg', 'nf_r-bed2-white.webp', ['room/ai/r-bed2-*.jpg', 'tv/layers/basic/r-bed2-*.jpg', 'tv/layers/blt/r-bed2-*.jpg', 'tv/layers/bi/r-bed2*.jpg']),
    'ent': ('tv/layers/entry.jpg', 'nf_entry.webp', ['tv/layers/entry.jpg']),
}
only = sys.argv[1:] or list(BASE)
for k in only:
    base0, clean0, pats = BASE[k]
    ts = sorted({f for p in pats for f in glob.glob(R + p)})
    for t in ts:
        nm = os.path.basename(t)
        mood = 'wood' if '-wood' in nm else 'gray' if '-gray' in nm else 'white'
        base, clean = base0, clean0
        if '/bi/r-bed2' in t:  # 붙박이장 작은방은 화분 위치가 달라 자기 기준 사진으로
            sfx = mood + ('-n' if nm.endswith('-n.jpg') else '')
            base = 'tv/layers/bi/r-bed2-%s.jpg' % sfx; clean = 'nf_bi-r-bed2-%s.webp' % sfx
        elif mood != 'white' and base0.startswith('room/ai/'):
            base = base0.replace('-white.jpg', '-%s.jpg' % mood); clean = clean0.replace('-white.webp', '-%s.webp' % mood)
        if not os.path.exists(DL + clean):
            print('skip', nm, '(no clean', clean, ')'); continue
        rel = t[len(R):]
        o = OUT + rel
        os.makedirs(os.path.dirname(o), exist_ok=True)
        r = subprocess.run(['python3', '/home/claude/hf/nf2.py', R + base, DL + clean, t, o], capture_output=True, text=True)
        print((r.stdout or r.stderr).strip().replace(OUT, ''))

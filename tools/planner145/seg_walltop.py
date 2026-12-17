import cv2,numpy as np,sys
# 벽(100)과 천장(0) 경계를 사진의 실제 천장선(가장 센 가로 경계)으로 올림 — 좌우 벽 윗선
img=cv2.imread(sys.argv[1],0).astype(np.float32);seg=cv2.imread(sys.argv[2],0)
H,W=img.shape;sg=cv2.resize(seg,(W,H),interpolation=cv2.INTER_NEAREST)
wall=(np.abs(sg.astype(int)-100)<25)
gy=np.abs(cv2.Sobel(cv2.GaussianBlur(img,(3,3),0),cv2.CV_32F,0,1,ksize=3))
out=sg.copy();rep=[]
for side in ('L','R'):
    xs=range(0,int(W*.45)) if side=='L' else range(int(W*.55),W)
    pts=[]
    for x in xs:
        col=np.where(wall[:,x])[0]
        if not len(col) or col[0]<3 or col[0]>H*.6: continue
        y0=col[0];a=max(0,y0-int(H*.05));b=min(H,y0+4)
        y=a+int(np.argmax(gy[a:b,x]));pts.append((x,y,y0))
    if len(pts)<50: continue
    P=np.array(pts,float)
    # 직선 맞춤(로버스트)
    best=None
    for _ in range(300):
        i,j=np.random.choice(len(P),2,replace=False)
        if P[i,0]==P[j,0]:continue
        m=(P[j,1]-P[i,1])/(P[j,0]-P[i,0]);c=P[i,1]-m*P[i,0]
        inl=np.abs(P[:,1]-(m*P[:,0]+c))<2.5
        if best is None or inl.sum()>best[0]:best=(inl.sum(),m,c,inl)
    n,m,c,inl=best;m,c=np.polyfit(P[inl,0],P[inl,1],1)
    # 몰딩(두 줄)이면 위쪽 줄까지: 맞춘 선에서 위로 3~16px 사이 평행선 세기 확인
    prof=[]
    for o in range(0,18):
        v=[gy[int(round(m*x+c))-o,x] for x in P[inl,0].astype(int) if int(round(m*x+c))-o>=0]
        prof.append(np.median(v) if v else 0)
    prof=np.array(prof);k=3+int(np.argmax(prof[3:]))
    if prof[k]>prof[0]*.45: c-=k+1
    sh=np.median(P[:,2]-(m*P[:,0]+c))
    rep.append((side,int(n),len(P),round(float(sh),1),int(k),round(float(prof[k]/max(prof[0],1e-3)),2)))
    if n<len(P)*.4 or sh<1 or sh>H*.05: continue
    for x,_,y0 in pts:
        yl=int(np.ceil(m*x+c))+1
        if yl<y0: out[yl:y0,x][out[yl:y0,x]<25]=100
print(sys.argv[2].split('/')[-1],rep)
cv2.imwrite(sys.argv[3],cv2.resize(out,(seg.shape[1],seg.shape[0]),interpolation=cv2.INTER_NEAREST))

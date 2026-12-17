# 창호 제품 사진의 창틀(프레임) 마스크 — 손으로 찍은 대략 사각형을 가까운 경계선에 맞춰 붙임
# 사용: python3 win_mask.py spec.json outdir [preview_dir]
import json,sys,os,numpy as np,cv2
def snap(g,q,R=3):
    q=np.array(q,float);L=[]
    for i in range(4):
        a,b=q[i],q[(i+1)%4];v=b-a;n=np.array([-v[1],v[0]])/np.linalg.norm(v)
        ts=np.linspace(.08,.92,40);best=(-1,0)
        for d in range(-R,R+1):
            pts=a+np.outer(ts,v)+d*n;xs=np.clip(pts[:,0].astype(int),0,g.shape[1]-1);ys=np.clip(pts[:,1].astype(int),0,g.shape[0]-1)
            s=np.median(g[ys,xs])-0.02*abs(d)
            if s>best[0]:best=(s,d)
        L.append((a+best[1]*n,v))
    out=[]
    for i in range(4):
        (p1,v1),(p2,v2)=L[i-1],L[i]
        A=np.array([v1,-v2]).T
        t=np.linalg.solve(A,p2-p1);out.append(p1+t[0]*v1)
    return np.array(out)
spec=json.load(open(sys.argv[1]));od=sys.argv[2];pv=sys.argv[3] if len(sys.argv)>3 else None
os.makedirs(od,exist_ok=True)
for name,s in spec.items():
    im=cv2.imread(s['img']);H,W=im.shape[:2]
    gr=cv2.GaussianBlur(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(float),(3,3),0)
    g=np.hypot(cv2.Sobel(gr,cv2.CV_64F,1,0),cv2.Sobel(gr,cv2.CV_64F,0,1))
    m=np.zeros((H,W),np.uint8)
    for b in s.get('bars',[]):cv2.line(m,(int(b[0]),int(b[1])),(int(b[2]),int(b[3])),255,int(b[4]))
    for q in s.get('outer',[]):cv2.fillPoly(m,[np.round((snap(g,q) if s.get('snap',1) else np.array(q))*1).astype(np.int32)],255)
    for q in s.get('glass',[]):cv2.fillPoly(m,[np.round(snap(g,q) if s.get('snap',1) else np.array(q)).astype(np.int32)],0)
    for q in s.get('add',[]):cv2.fillPoly(m,[np.array(q,np.int32)],255)
    for q in s.get('cut',[]):cv2.fillPoly(m,[np.array(q,np.int32)],0)
    if 'hsv' in s:
        h0,h1,s0,v0=s['hsv'];hv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
        c=((hv[...,0]>=h0)&(hv[...,0]<=h1)&(hv[...,1]>=s0)&(hv[...,2]>=v0)).astype(np.uint8)*255
        m=cv2.bitwise_and(m,c);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
        n,lab,st,_=cv2.connectedComponentsWithStats(m)
        for i in range(1,n):
            if st[i,4]<40:m[lab==i]=0
        s['gc']=0
    if s.get('gc',1):
        k=lambda r:np.ones((2*r+1,2*r+1),np.uint8)
        e=cv2.erode(m,k(s.get('er',2)));d=cv2.dilate(m,k(s.get('di',5)))
        gm=np.full((H,W),cv2.GC_BGD,np.uint8);gm[d>0]=cv2.GC_PR_BGD;gm[m>0]=cv2.GC_PR_FGD;gm[e>0]=cv2.GC_FGD
        bg=np.zeros((1,65));fg=np.zeros((1,65))
        cv2.grabCut(im,gm,None,bg,fg,4,cv2.GC_INIT_WITH_MASK)
        m=np.where((gm==1)|(gm==3),255,0).astype(np.uint8)
        n,lab,st,_=cv2.connectedComponentsWithStats(m)
        for i in range(1,n):
            if st[i,4]<60:m[lab==i]=0
    m=cv2.GaussianBlur(m,(3,3),0)
    cv2.imwrite(os.path.join(od,name+'.png'),m)
    if pv:
        o=im.copy();o[m>128]=(o[m>128]*.3+np.array([0,0,255])*.7).astype(np.uint8)
        cv2.imwrite(os.path.join(pv,name+'.jpg'),o)
    print(name,int((m>128).mean()*1000)/10,'%')

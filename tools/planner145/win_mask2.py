# 12/19 창호 창틀 영역 다시 그리기(대표 '15개 전부 수정') — grabCut·자동 붙임 없이 손으로 찍은 다각형만, 4배로 그려 줄여 가장자리 매끈
# 사용: python3 win_mask2.py win_mask2_spec.json select/window/m145 [제품 ...]
#  fill: 칠할 다각형, hole: 뺄 다각형(유리·벽), 순서대로 그림(나중 것이 위). color: [기준(yellow), 문턱] 이면 fill 안에서 색으로 가름
import json,sys,os,numpy as np,cv2
def snap(g,q,R):  # 네 변을 각각 ±R 안의 가장 센 경계선으로 옮김(win_mask.py 와 같은 방식, 대신 grabCut 안 씀)
    q=np.array(q,float);L=[]
    for i in range(4):
        a,b=q[i],q[(i+1)%4];v=b-a;n=np.array([-v[1],v[0]])/np.linalg.norm(v)
        ts=np.linspace(.1,.9,40);best=(-1,0)
        for d in range(-R,R+1):
            pts=a+np.outer(ts,v)+d*n;xs=np.clip(pts[:,0].astype(int),0,g.shape[1]-1);ys=np.clip(pts[:,1].astype(int),0,g.shape[0]-1)
            sc=np.median(g[ys,xs])-0.5*abs(d)
            if sc>best[0]:best=(sc,d)
        L.append((a+best[1]*n,v))
    out=[]
    for i in range(4):
        (p1,v1),(p2,v2)=L[i-1],L[i];t=np.linalg.solve(np.array([v1,-v2]).T,p2-p1);out.append(p1+t[0]*v1)
    return out
spec=json.load(open(sys.argv[1]));od=sys.argv[2];only=sys.argv[3:]
for name,s in spec.items():
    if only and name not in only:continue
    im=cv2.imread(s['img']);H,W=im.shape[:2];S=4
    m=np.zeros((H*S,W*S),np.uint8)
    g=None
    if s.get('snap'):
        gr=cv2.GaussianBlur(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(float),(3,3),0);g=np.hypot(cv2.Sobel(gr,cv2.CV_64F,1,0),cv2.Sobel(gr,cv2.CV_64F,0,1))
    for op,q in s['ops']:
        if g is not None and len(q)==4 and op=='hole':q=snap(g,q,s['snap'])
        cv2.fillPoly(m,[np.round(np.array(q,float)*S).astype(np.int32)],255 if op=='fill' else 0,lineType=cv2.LINE_8)  # cut = 가리는 물건(스냅 안 함)
    m=cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA)
    for b in s.get('keep',[]):  # 손잡이 등 금속 부품: 상자 안에서 밝은(또는 어두운) 화소는 원래 사진 그대로
        x0,y0,x1,y1,t=b;L=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)[y0:y1,x0:x1].astype(int)
        sel=(L>t) if t>0 else (L<-t);sel=cv2.dilate(sel.astype(np.uint8),np.ones((3,3),np.uint8))>0
        m[y0:y1,x0:x1][sel]=0
    if 'color' in s:
        t=s['color'];b=im.astype(int);yl=(b[...,2]+b[...,1])/2-b[...,0];yl=cv2.medianBlur(np.clip(yl,0,255).astype(np.uint8),s.get('med',5)).astype(int)
        c=(yl>t).astype(np.uint8)*255
        n,lab,st,_=cv2.connectedComponentsWithStats(c)
        for i in range(1,n):
            if st[i,4]<s.get('minblob',80):c[lab==i]=0
        inv=255-c;n,lab,st,_=cv2.connectedComponentsWithStats(inv)
        for i in range(1,n):
            if st[i,4]<s.get('hole',60):c[lab==i]=255
        if s.get('solid'):  # 바깥 윤곽만 색으로, 안쪽 구멍(유리)은 다각형으로
            ff=c.copy();h_,w_=c.shape;mk=np.zeros((h_+2,w_+2),np.uint8);cv2.floodFill(ff,mk,(0,0),128);c=np.where(ff==128,0,255).astype(np.uint8)
            c=cv2.morphologyEx(c,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
        c=cv2.GaussianBlur(c,(3,3),0)
        m=(m.astype(float)*c/255).astype(np.uint8)
        for op,q in s.get('after',[]):
            t2=np.zeros((H*S,W*S),np.uint8);cv2.fillPoly(t2,[np.round(np.array(q,float)*S).astype(np.int32)],255);t2=cv2.resize(t2,(W,H),interpolation=cv2.INTER_AREA)
            m=np.maximum(m,t2) if op=='fill' else np.minimum(m,255-t2)
    cv2.imwrite(os.path.join(od,name+'.png'),m)
    print(name,round((m>128).mean()*100,1),'%')

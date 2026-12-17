import sys,numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt,gaussian_filter
src,dst=sys.argv[1],sys.argv[2]
im=np.array(Image.open(src).convert('RGBA')).astype(float);H,W=im.shape[:2]
rgb=im[...,:3];A=im[...,3];L=rgb.mean(2)
# 옆 띠(간접등/모서리) 위치: 행마다 왼쪽·오른쪽 최대 밝기, 낮 사진(불 끔)은 가장 어두운 선
day=False
import re
gsrc=re.sub(r'-(day|D|W|N)-c',r'-N-c',src)
G=np.array(Image.open(gsrc).convert('RGBA')).astype(float);GL=G[...,:3].mean(2)
def peak(y,lo,hi):
    seg=gaussian_filter(GL[y,lo:hi],2)
    return lo+(seg.argmin() if day else seg.argmax())
ys=np.arange(318,374,2)
lx=np.array([peak(y,440,640) for y in ys]);rx=np.array([peak(y,960,1160) for y in ys])
al=np.polyfit(ys,lx,1);ar=np.polyfit(ys,rx,1)
Yh=float(sys.argv[3]) if len(sys.argv)>3 else 381.0
r=24.0
def xl(y):return al[0]*y+al[1]
def xr(y):return ar[0]*y+ar[1]
# 옆 띠 단면(안쪽=+) — 왼쪽 띠, 여러 행 평균
R=16
prof=np.zeros((2*R+1,3));n=0
for y in range(340,372,2):
    c=xl(y);
    for d in range(-R,R+1):
        x=c+d;x0=int(np.floor(x));f=x-x0
        prof[d+R]+=rgb[y,x0]*(1-f)+rgb[y,x0+1]*f
    n+=1
prof/=n
# 평천장 색: 옆 띠 바깥(벽 쪽) 평천장
def flat(y0,y1,side):
    v=[]
    for y in range(y0,y1):
        xs=np.where(A[y]>250)[0];
        if side<0: a,b=xs.min()+8,int(xl(y))-R-4
        else: a,b=int(xr(y))+R+4,xs.max()-8
        if b>a: v.append(np.median(rgb[y,a:b],axis=0))
    return np.median(v,axis=0)
FL=flat(350,378,-1);FR=flat(350,378,1)
# 경로: 왼쪽 사선 → 둥근 모서리 → 가로 → 둥근 모서리 → 오른쪽 사선
def bez(p0,p1,p2,n=60):
    t=np.linspace(0,1,n)[:,None];return (1-t)**2*p0+2*(1-t)*t*p1+t**2*p2
cl=np.array([xl(Yh),Yh]);cr=np.array([xr(Yh),Yh])
sl=np.array([xl(Yh-r),Yh-r]);el=np.array([cl[0]+r*1.15,Yh])
sr=np.array([xr(Yh-r),Yh-r]);er=np.array([cr[0]-r*1.15,Yh])
Y0=330
pts=[(xl(Y0),Y0)]+[tuple(p) for p in bez(sl,cl,el)]+[tuple(p) for p in bez(er,cr,sr)]+[(xr(Y0),Y0)]
# 안쪽 다각형 마스크
mk=Image.new('L',(W,H),0);ImageDraw.Draw(mk).polygon(pts+[(xr(Y0),0),(xl(Y0),0)],fill=255);inside=np.array(mk)>0
ln=Image.new('L',(W,H),0);ImageDraw.Draw(ln).line(pts,fill=255,width=1);line=np.array(ln)>0
dist=distance_transform_edt(~line);sd=np.where(inside,dist,-dist)
yy,xx=np.mgrid[0:H,0:W]
reg=(yy>=Yh-r-6)&(A>0)
t=np.clip((xx-xl(Yh))/max(1,xr(Yh)-xl(Yh)),0,1)[...,None]
flatc=FL*(1-t)+FR*t
# 평천장: 창 쪽으로 갈수록 아주 약간 어둡게(벽·커튼박스와 구분)
yy3=yy[...,None]
flatc=flatc*(1-np.clip((yy3-Yh-R)/60,0,1)*0.06)
out=rgb.copy()
K=float(__import__('os').environ.get('K','1.5'))
fv=np.clip((yy-(Yh-12))/8,0,1)[...,None]
o=reg&(sd< -R/K)&(yy>=Yh-12);out[o]=(flatc*fv+rgb*(1-fv))[o]
p=reg&(np.abs(sd)<=R/K)
idx=np.clip(np.round(sd[p]*K).astype(int)+R,0,2*R)
# 안쪽 끝(+R)은 원래 그림과 섞어 이음매 없게
w=np.clip((sd[p]*K-R*0.4)/(R*0.6),0,1)[:,None]
w=np.maximum(w,np.clip(((Yh-r)-yy[p])/6,0,1)[:,None])
pv=prof[idx]
# 바깥 끝(-R)은 평천장과 섞음
w2=np.clip((-sd[p]*K-R*0.4)/(R*0.6),0,1)[:,None]
w2=w2*np.clip((yy[p]-(Yh-12))/8,0,1)[:,None]
pv=pv*(1-w2)+flatc[p]*w2
out[p]=pv*(1-w)+rgb[p]*w
# 경계 살짝 흐리게
sm=np.stack([gaussian_filter(out[...,k],0.6) for k in range(3)],-1)
m=(reg&(np.abs(sd)<R/K+2))[...,None]
out=np.where(m,sm,out)
res=np.dstack([np.clip(out,0,255),A]).astype(np.uint8)
Image.fromarray(res,'RGBA').save(dst,'WEBP',quality=92,method=6)
print(src.split('/')[-1],'L',np.round(al,3),'R',np.round(ar,3),'xl',round(xl(Yh)),'xr',round(xr(Yh)),'FL',FL.astype(int),'FR',FR.astype(int))

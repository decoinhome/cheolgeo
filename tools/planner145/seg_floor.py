import cv2,numpy as np,sys,json
# 사용: gen.py 사진 기존seg 출력 '물건 다각형(1000x666 비율 → 1000 기준)' 
img=cv2.imread(sys.argv[1]);H,W=img.shape[:2]
seg=cv2.imread(sys.argv[2],0);seg=cv2.resize(seg,(W,H),interpolation=cv2.INTER_NEAREST)
polys=json.loads(sys.argv[4]);S=lambda p:np.array([[x*W/1000,y*H/666] for x,y in p],np.int32)
yb=int(float(sys.argv[5])*H/666) if len(sys.argv)>5 else int(H*0.66)
yy=np.arange(H)[:,None]*np.ones((1,W))
keep=int(sys.argv[6]) if len(sys.argv)>6 else 1
cand=((np.abs(seg.astype(int)-50)<25)|((seg<25)&(yy>yb))).astype(np.uint8)
obj=np.zeros((H,W),np.uint8)
for p in polys:cv2.fillPoly(obj,[S(p)],1)
if keep: obj|=((seg<25)&(yy>yb)).astype(np.uint8)
gm=np.full((H,W),cv2.GC_BGD,np.uint8)
dl=cv2.dilate(obj,np.ones((25,25),np.uint8));er=cv2.erode(obj,np.ones((25,25),np.uint8))
gm[(dl>0)]=cv2.GC_PR_BGD
gm[(obj>0)]=cv2.GC_PR_FGD
gm[(er>0)]=cv2.GC_FGD
gm[cand==0]=cv2.GC_BGD
bg=np.zeros((1,65),np.float64);fg=np.zeros((1,65),np.float64)
cv2.grabCut(img,gm,None,bg,fg,6,cv2.GC_INIT_WITH_MASK) if (gm==cv2.GC_PR_FGD).any() else None
fgm=((gm==cv2.GC_FGD)|(gm==cv2.GC_PR_FGD)).astype(np.uint8)
fgm=cv2.morphologyEx(fgm,cv2.MORPH_OPEN,np.ones((5,5),np.uint8));fgm=cv2.morphologyEx(fgm,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
floor=((cand>0)&(fgm==0)).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(floor,8)
for i in range(1,n):
    if st[i,4]<H*W*0.004: floor[lab==i]=0
floor=floor>0
out=seg.copy()
out[(cand>0)]=0
out[floor]=50
cv2.imwrite(sys.argv[3],cv2.resize(out,(800,533),interpolation=cv2.INTER_NEAREST))
vis=img.copy();vis[~floor]=(vis[~floor]*0.45).astype(np.uint8);cv2.imwrite(sys.argv[3]+'.vis.jpg',cv2.resize(vis,(800,533)))

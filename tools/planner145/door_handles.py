# 31: 손잡이 사진(door/hd_*.jpg)의 배경을 지워 투명 PNG(door/h145/hd_*.png) + 기준점(장미·판 가운데) 표
import cv2,numpy as np,json,glob,os
R='select/door/';out={}
for f in sorted(glob.glob(R+'hd_*.jpg'),key=lambda s:int(s.split('_')[1].split('.')[0])):
    im=cv2.imread(f);H,W=im.shape[:2]
    # 배경: 가장자리에서 비슷한 색으로 이어진 곳(흰 상자·회색 배경 모두)
    for tol in (7,4,2):
        bgm=np.zeros((H+2,W+2),np.uint8);tmp=im.copy()
        for (x,y) in [(0,0),(W-1,0),(0,H-1),(W-1,H-1),(W//2,0),(W//2,H-1),(0,H//2),(W-1,H//2)]+[(x,0) for x in range(0,W,7)]+[(x,H-1) for x in range(0,W,7)]+[(0,y) for y in range(0,H,7)]+[(W-1,y) for y in range(0,H,7)]:
            if bgm[y+1,x+1]==0:cv2.floodFill(tmp,bgm,(x,y),(0,0,0),(tol,)*3,(tol,)*3,4|(255<<8)|cv2.FLOODFILL_MASK_ONLY|cv2.FLOODFILL_FIXED_RANGE)
        m=(bgm[1:-1,1:-1]==0).astype(np.uint8)*255;m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
        if (m>0).mean()>.12:break
    n,lab,st,cen=cv2.connectedComponentsWithStats(m)
    idx=[i for i in range(1,n) if st[i,4]>H*W*.01]
    # 위쪽 큰 덩어리(레버) — 아래 자물쇠 몸통(따로 떨어진 것)은 뺌
    top=min(idx,key=lambda i:st[i,1]);keep=[i for i in idx if st[i,1]<st[top,1]+st[top,3]*.6 and st[i,4]>st[top,4]*.15] if len(idx)>1 else idx
    # 가장 큰 것과 같은 줄에 있는 것만
    big=max(keep,key=lambda i:st[i,4]);keep=[i for i in keep if abs(cen[i][1]-cen[big][1])<st[big,3]*.6]
    M=np.isin(lab,keep).astype(np.uint8)*255
    M=cv2.GaussianBlur(cv2.erode(M,np.ones((2,2),np.uint8)),(3,3),0)
    ys,xs=np.where(M>128);x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
    rgba=np.dstack([im,M])[y0:y1+1,x0:x1+1]
    k=os.path.basename(f)[:-4];cv2.imwrite(R+'h145/'+k+'.png',rgba)
    mm=M[y0:y1+1,x0:x1+1]>128;hh,ww=mm.shape
    ext=[(np.where(r)[0].max() if r.any() else 0) for r in mm];ay=int(np.argmax(ext))
    lx=np.where(mm[:, :max(2,int(ww*.3))]);ax=lx[1].mean() if len(lx[1]) else ww*.15;ay=int(lx[0].mean()) if len(lx[0]) else ay
    tall=hh>ww*.8
    if tall: ay=int(np.where(mm.sum(1)>0)[0].min()+hh*.28)
    out[k]={'w':int(ww),'h':int(hh),'ax':round(float(ax)/ww,3),'ay':round(ay/hh,3),'tall':bool(tall)}
    print(k,out[k])
json.dump(out,open(R+'h145/hd.json','w'))

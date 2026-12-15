import cv2,numpy as np,sys
src,key,mood,out=sys.argv[1:5]
o=cv2.imread('/home/claude/cheolgeo/select/room/ai/%s-%s.jpg'%(key,mood));g=cv2.imread(src);H0,W0=o.shape[:2]
orb=cv2.ORB_create(6000);go=cv2.cvtColor(o,cv2.COLOR_BGR2GRAY);gg=cv2.cvtColor(g,cv2.COLOR_BGR2GRAY)
m1=np.zeros_like(go);m1[int(H0*.3):,:]=255;m2=np.zeros_like(gg);m2[int(gg.shape[0]*.3):,:]=255
k1,d1=orb.detectAndCompute(go,m1);k2,d2=orb.detectAndCompute(gg,m2)
ms=sorted(cv2.BFMatcher(cv2.NORM_HAMMING,crossCheck=True).match(d2,d1),key=lambda m:m.distance)[:900]
A,inl=cv2.estimateAffinePartial2D(np.float32([k2[m.queryIdx].pt for m in ms]),np.float32([k1[m.trainIdx].pt for m in ms]),ransacReprojThreshold=3)
w=cv2.warpAffine(g,A,(W0,H0),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
d=cv2.absdiff(cv2.GaussianBlur(w,(9,9),0),cv2.GaussianBlur(o,(9,9),0)).max(2)
print(key,'scale',round(A[0,0],4),'inl',int(inl.sum()),'diff',round(float(d[int(H0*.5):].mean()),2))
cv2.imwrite(out,w,[cv2.IMWRITE_JPEG_QUALITY,88])
cv2.imwrite('chkb_'+key+'.jpg',cv2.resize(np.hstack([o,w]),(1600,533)))

import cv2,numpy as np,sys
f,ref=sys.argv[1:3]
a=cv2.imread(f);b=cv2.imread(ref);b=cv2.resize(b,(a.shape[1],a.shape[0]))
la=cv2.cvtColor(a,cv2.COLOR_BGR2LAB).astype(np.float32);lb=cv2.cvtColor(b,cv2.COLOR_BGR2LAB).astype(np.float32)
m=np.zeros(a.shape[:2],bool);m[int(a.shape[0]*.35):]=True  # lower area (walls/floor) as reference
for c in range(3):
  sa,sb=la[...,c][m],lb[...,c][m]
  la[...,c]=(la[...,c]-sa.mean())*(sb.std()/max(sa.std(),1e-3))+sb.mean()
o=cv2.cvtColor(np.clip(la,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
cv2.imwrite(f,o,[cv2.IMWRITE_JPEG_QUALITY,90]);print('diff',cv2.absdiff(o,b).mean())

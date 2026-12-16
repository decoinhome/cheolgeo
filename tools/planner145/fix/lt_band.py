import sys,glob,os,numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import median_filter,uniform_filter1d
src='/tmp/s/ltbak';dst=sys.argv[1]
seg=np.array(Image.open('/home/user/cheolgeo/select/room/seg/l-84A.png').resize((1600,1064),Image.NEAREST)).astype(int)
ceil=(np.abs(seg-0)<25).astype(np.uint8)*255
cm=np.array(Image.fromarray(ceil).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2))).astype(float)/255
YT,YB=384,440;xs=slice(420,1180)
for f in sorted(glob.glob(src+'/*-c.webp')):
  n=os.path.basename(f);o=np.array(Image.open(f).convert('RGBA')).astype(float)
  rgb=o[...,:3]
  for y in range(YT-1,YB):
    for c in range(3):
      r=median_filter(rgb[y,xs,c],size=int(sys.argv[2]),mode='nearest');rgb[y,xs,c]=uniform_filter1d(r,31,mode='nearest')
  out=np.dstack([rgb,o[...,3]*cm]).clip(0,255).astype(np.uint8)
  Image.fromarray(out,'RGBA').save(os.path.join(dst,n),'WEBP',quality=92,method=6)

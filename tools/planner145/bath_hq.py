# 28: 욕실 스타일 사진(640px, 강한 jpeg 압축) → 블록 노이즈 줄이고 2배 크기·선명하게(select/bath145/<같은 이름>.jpg)
import cv2,json,numpy as np,os
s=open('select/data/bath.js').read();D=json.loads(s[s.index('{'):s.rindex('}')+1])
for p in D['products']:
    src='select/'+p['img'];im=cv2.imread(src)
    dn=cv2.fastNlMeansDenoisingColored(im,None,3,3,5,15)          # 압축 블록·잡티만 살짝
    up=cv2.resize(dn,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4)
    bl=cv2.GaussianBlur(up,(0,0),1.4);up=cv2.addWeighted(up,1.55,bl,-.55,0)   # 타일 줄눈·도기 윤곽 선명
    bl2=cv2.GaussianBlur(up,(0,0),6);up=cv2.addWeighted(up,1.12,bl2,-.12,0)    # 국소 대비 살짝
    cv2.imwrite('select/bath145/'+os.path.basename(p['img']),up,[cv2.IMWRITE_JPEG_QUALITY,90])
print(len(D['products']))

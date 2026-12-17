# 31: 방문 제품 사진에서 원래 손잡이를 찾아 지운 사진(door/p145/<id>.jpg, 2배·선명) + 손잡이 자리표(door/p145/pos.json)
# 찾기: 둥근 로즈(받침)를 원 검출로 찾고 오른쪽 레버 끝까지 이어 붙임. 자동으로 안 잡히는 제품은 OVR(원본 px 상자), 손잡이 없는 제품은 NONE.
# pos = [x,y,w,h, flag]  flag 0 찾음 / 1 손잡이 없음(그리기 위치만 기본값)
import cv2,numpy as np,json
s=open('select/data/door.js').read();P=json.loads(s[s.index('{'):s.rindex('}')+1])['products']
OVR={'YA-830':(9,239,54,311),'YA-340A':(8,286,52,306),'YA-1440ML':(9,246,42,316),'YT-23':(4,234,52,272),
 'YW-906':(3,233,48,258),'YW-921':(2,229,42,257),'YW-06':(2,232,49,258),'YA-1940C':(5,117,30,143),
 'YA-1320C':(3,108,31,122),'YA-1780C':(4,112,26,125),'YD-1240BC':(3,108,27,123),'H-EZ01평판도어':(9,268,59,299),
 'H-스텝도어일체형':(12,309,53,337),'H-스텝도어헤더형':(7,309,54,337),'H-안전도어HSD001':(17,303,59,324),
 'YA-1940MS':(11,256,61,306),'YA-1930M':(10,254,60,308),'YFA-137':(4,162,36,179),'YA-760':(10,246,53,285)}
NONE={'YW-02','YW-04','YW-05','YW-910','YD-610','YT-80','H-유로3내추럴도어','H-히든도어푸시형','H-히든도어일반형'}
def rose(im):
    H,W=im.shape[:2];g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
    ya,yb=int(H*.36),int(H*.75);xb=int(W*.42);sub=cv2.GaussianBlur(g[ya:yb,:xb],(3,3),0);best=None
    for p2 in (22,18,14,11):
        c=cv2.HoughCircles(sub,cv2.HOUGH_GRADIENT,1,8,param1=60,param2=p2,minRadius=int(W*.025),maxRadius=int(W*.075))
        if c is None:continue
        for x,y,r in c[0]:
            m=np.zeros_like(sub);cv2.circle(m,(int(x),int(y)),int(r*.8),255,-1)
            ring=np.zeros_like(sub);cv2.circle(ring,(int(x),int(y)),int(r*1.6),255,-1);ring[m>0]=0
            ins=im[ya:yb,:xb][m>0].astype(float);out=im[ya:yb,:xb][ring>0].astype(float)
            con=np.linalg.norm(ins.mean(0)-out.mean(0))+ins.std();sc=con*np.exp(-abs((y+ya)/H-.51)/.06)
            if not best or sc>best[0]:best=(sc,x,y+ya,r,con)
        if best and best[4]>25:break
    return best
def lever(im,x,y,r):
    H,W=im.shape[:2];lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(float)
    ra,rb=int(max(0,y-2.4*r)),int(min(H-1,y+2.6*r));bg=(lab[ra]+lab[rb])/2
    rows=range(int(y-.9*r),int(y+1.4*r)+1);end=int(x+r);gap=0;ys=[]
    for c in range(int(x+r),min(W-1,int(x+r+W*.2))):
        d=[np.linalg.norm(lab[k,c]-bg[c]) for k in rows];k=int(np.argmax(d))
        if d[k]>16:end=c;gap=0;ys.append(rows[k])
        else:
            gap+=1
            if gap>5:break
    y0=min([y-r]+ys);y1=max([y+r]+ys)
    return (x-r*1.12,y0-r*.15,end+1.5,y1+r*.2)
out={};boxes={}
for p in P:
    pid=p['id'];im=cv2.imread('select/'+p['img']);H,W=im.shape[:2]
    if pid in NONE:b=None
    elif pid in OVR:b=OVR[pid]
    else:
        rr=rose(im);b=lever(im,rr[1],rr[2],rr[3]) if rr else None
    boxes[pid]=b
    if b:
        x0,y0,x1,y1=[int(round(v)) for v in b];out[pid]=[round(x0/W,4),round(y0/H,4),round((x1-x0)/W,4),round((y1-y0)/H,4),0]
        mk=np.zeros((H,W),np.uint8);cv2.rectangle(mk,(max(0,x0-2),max(0,y0-2)),(min(W-1,x1+2),min(H-1,y1+2)),255,-1)
        clean=cv2.inpaint(im,mk,5,cv2.INPAINT_TELEA)
    else:
        out[pid]=None;clean=im
    up=cv2.resize(clean,(W*2,H*2),interpolation=cv2.INTER_LANCZOS4)
    bl=cv2.GaussianBlur(up,(0,0),1.6);up=cv2.addWeighted(up,1.45,bl,-.45,0)
    cv2.imwrite('select/door/p145/'+pid+'.jpg',up,[cv2.IMWRITE_JPEG_QUALITY,88])
# 손잡이 없는 제품: 다른 제품 가운데값 자리에 새 손잡이를 그림
F=[v for v in out.values() if v];med=[float(np.median([v[i] for v in F])) for i in range(4)]
for k,v in out.items():
    if v is None:out[k]=[round(m,4) for m in med]+[1]
json.dump(out,open('select/door/p145/pos.json','w'),ensure_ascii=False)
print(len(out),'none',sum(1 for v in out.values() if v[4]),'median',med)

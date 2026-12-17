/* v145 방문 달아 보기: 힉스필드로 만든 '방 입구 벽' 사진의 문짝 자리에 고른 방문 제품 사진을 넣고,
   도어 색상을 고르면 제품 무늬(패널·홈)는 살린 채 색만 바꾸고, 원래 사진의 빛(그늘)을 다시 입힌다. */
(function(){
const ld=s=>new Promise(r=>{if(!s)return r(null);const i=new Image();i.crossOrigin='anonymous';i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s});
/* 장면: 문짝(leaf) 네모 = 사진 1600 기준 좌표 [왼,위,오른,아래] */
const SCENES=window.DV_SCENES||[];
function avg(im){const c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d');x.drawImage(im,0,0,24,24);const d=x.getImageData(0,0,24,24).data;let r=0,g=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2]}const n=d.length/4;return [r/n,g/n,b/n]}
async function render(cv,sc,opt){const [base,prod0,col,hdI]=await Promise.all([ld(sc.img),ld(opt.hd&&opt.clean||opt.prod),ld(opt.col),ld(opt.hd&&opt.hd.src)]);if(!base)return false;let prod=prod0;if(!prod&&opt.hd){prod=await ld(opt.prod)}
 /* 문이 크게 보이게 문 둘레만 잘라 보여 줌 (crop = 1600 기준 [왼,위,폭,높이]) */const sr=base.naturalWidth/1600,C=sc.crop||[0,0,1600,base.naturalHeight/sr];
 const W=Math.min(opt.maxW||1600,Math.round(C[2]*sr)),k=W/C[2],H=Math.round(C[3]*k);cv.width=W;cv.height=H;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(base,C[0]*sr,C[1]*sr,C[2]*sr,C[3]*sr,0,0,W,H);
 if(!prod)return true;const l=Math.round((sc.leaf[0]-C[0])*k),t=Math.round((sc.leaf[1]-C[1])*k),r=Math.round((sc.leaf[2]-C[0])*k),b=Math.round((sc.leaf[3]-C[1])*k),w=r-l,h=b-t;
 /* 원래 문짝 그늘(위아래·옆 빛 차이)만 뽑아 둠 */
 const B=x.getImageData(l,t,w,h),bd=B.data;let bs=0;for(let i=0;i<bd.length;i+=4)bs+=bd[i]*.3+bd[i+1]*.59+bd[i+2]*.11;const bm=bs/(bd.length/4)||200;
 const sh=document.createElement('canvas');sh.width=w;sh.height=h;const sx=sh.getContext('2d');sx.putImageData(B,0,0);sx.filter='blur('+Math.max(6,Math.round(w/14))+'px)';sx.drawImage(sh,0,0);const S=sx.getImageData(0,0,w,h).data;
 /* 제품 사진: 테두리 흰 여백 조금 잘라 문짝에 맞춤 */
 const pc=document.createElement('canvas');pc.width=w;pc.height=h;const px=pc.getContext('2d',{willReadFrequently:true});px.imageSmoothingEnabled=true;px.imageSmoothingQuality='high';const pw=prod.naturalWidth,ph=prod.naturalHeight,cut=.03;px.drawImage(prod,pw*cut,ph*cut,pw*(1-2*cut),ph*(1-2*cut),0,0,w,h);
 const P=px.getImageData(0,0,w,h),pd=P.data;
 let cr=null;if(col){const tc=document.createElement('canvas');tc.width=w;tc.height=h;const tx=tc.getContext('2d');/* 색상 견본은 가장자리 흰 여백·테두리가 있어 가운데만 잘라 씀 */const cw=col.naturalWidth,ch=col.naturalHeight;const sw=cw*.6,shh=ch*.5;const tile=w;for(let yy=0;yy<h;yy+=tile*shh/sw)for(let xx=0;xx<w;xx+=tile)tx.drawImage(col,cw*.2,ch*.25,sw,shh,xx,yy,tile,tile*shh/sw);cr=tx.getImageData(0,0,w,h).data}
 let pm=0;for(let i=0;i<pd.length;i+=4)pm+=pd[i]*.3+pd[i+1]*.59+pd[i+2]*.11;pm=pm/(pd.length/4)||200;
 for(let i=0;i<pd.length;i+=4){let R=pd[i],G=pd[i+1],Bv=pd[i+2];
  if(cr){/* 색 바꾸기: 제품의 밝기 변화(무늬·손잡이)만 살리고 색은 고른 색상 */const L=(R*.3+G*.59+Bv*.11)/pm;const q=Math.min(1.06,Math.max(.6,L));R=cr[i]*q;G=cr[i+1]*q;Bv=cr[i+2]*q;
   /* 손잡이(어둡거나 금속) 쪽은 원래 색 유지 */if(L<.55&&!hdI){const a=(.55-L)/.55;R=R*(1-a)+pd[i]*a;G=G*(1-a)+pd[i+1]*a;Bv=Bv*(1-a)+pd[i+2]*a}}
  const sl=(S[i]*.3+S[i+1]*.59+S[i+2]*.11)/bm;const f=Math.min(1.15,Math.max(.6,.35+.65*sl));
  pd[i]=Math.min(255,R*f);pd[i+1]=Math.min(255,G*f);pd[i+2]=Math.min(255,Bv*f)}
 px.putImageData(P,0,0);
 /* 문틀도 문과 같은 색(같은 필름)으로: 문 색상을 골랐으면 그 견본, 아니면 제품 문짝 가운데 색 */
 if(sc.frame){const F=sc.frame,fl=Math.round((F[0]-C[0])*k),ft=Math.round((F[1]-C[1])*k),fr=Math.round((F[2]-C[0])*k),fb=Math.round((F[3]-C[1])*k),fw=fr-fl,fh=fb-ft;
  let fc;if(cr){let a=[0,0,0],n=0;for(let i=0;i<cr.length;i+=16){a[0]+=cr[i];a[1]+=cr[i+1];a[2]+=cr[i+2];n++}fc=a.map(v=>v/n)}else{const c=px.getImageData(Math.round(w*.3),Math.round(h*.15),Math.round(w*.4),Math.round(h*.25)).data;let a=[0,0,0],n=0;for(let i=0;i<c.length;i+=4){a[0]+=c[i];a[1]+=c[i+1];a[2]+=c[i+2];n++}fc=a.map(v=>v/n)}
  const FD=x.getImageData(fl,ft,fw,fh),fd=FD.data;let fm=0,fn=0;for(let yy=0;yy<fh;yy++)for(let xx=0;xx<fw;xx++){const gx=fl+xx,gy=ft+yy;if(gx>=l&&gx<r&&gy>=t)continue;const i=(yy*fw+xx)*4;fm+=fd[i]*.3+fd[i+1]*.59+fd[i+2]*.11;fn++}fm=fm/(fn||1)||220;
  for(let yy=0;yy<fh;yy++)for(let xx=0;xx<fw;xx++){const gx=fl+xx,gy=ft+yy;if(gx>=l&&gx<r&&gy>=t)continue;const i=(yy*fw+xx)*4;const L=(fd[i]*.3+fd[i+1]*.59+fd[i+2]*.11)/fm,q=Math.min(1.12,Math.max(.55,L));fd[i]=Math.min(255,fc[0]*q);fd[i+1]=Math.min(255,fc[1]*q);fd[i+2]=Math.min(255,fc[2]*q)}
  x.putImageData(FD,fl,ft)}
 x.drawImage(pc,l,t);
 /* 12/17 피드백 31: 고른 손잡이를 원래 손잡이 자리에(모양·마감 그대로, 문 크기에 맞춰), 살짝 그림자 */
 if(hdI&&opt.hd&&opt.pos){const M=opt.hd,Q=opt.pos,cutf=.03,fx=v=>(v-cutf)/(1-2*cutf);const bx=l+fx(Q[0])*w,by=t+fx(Q[1])*h,bw=Q[2]/(1-2*cutf)*w,bh=Q[3]/(1-2*cutf)*h;
  const sc2=bw*1.02/M.w;const dw=M.w*sc2,dh=M.h*sc2;const axp=bx+Math.min(bh,bw*.3)/2,ayp=by+bh/2;const dx=axp-M.ax*dw,dy=ayp-M.ay*dh;
  x.save();x.imageSmoothingQuality='high';x.shadowColor='rgba(0,0,0,.28)';x.shadowBlur=Math.max(2,dw*.04);x.shadowOffsetX=Math.max(1,dw*.015);x.shadowOffsetY=Math.max(1,dw*.03);x.drawImage(hdI,dx,dy,dw,dh);x.restore()}
 /* 문틀과 만나는 가장자리에 얇은 그림자 */x.save();x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=Math.max(1,W/800);x.strokeRect(l+.5,t+.5,w-1,h-1);x.restore();return true}
window.DOORVIEW={render,SCENES,ld,avg};
})();

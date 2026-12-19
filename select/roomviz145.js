/* 사진에 입혀보기 — 빈 집 사진(데코인홈 제공)에 고른 바닥·벽지·커튼·주방색을 원근 맞춰 입힘 */
(function(){
// 좌표: 사진 가로·세로를 0~1000으로 본 값
const SC={
 'l-59A':{back:[331,400,656,657],fb:[28,973],ct:[150,150],win:[385,422,610,642]},
 'l-59B':{back:[319,300,700,666],fb:[41,1009],ct:[22,22],win:[362,338,635,647]},
 'l-72': {back:[328,385,660,625],fb:[-5,1038],ct:[131,131],win:[388,403,606,600]},
 'l-84A':{cb:416,back:[338,394,650,629],fb:[-158,1138],ct:[124,133],win:[375,416,613,597]},
 'l-84B':{back:[300,385,700,647],fb:[-76,1212],ct:[160,160],win:[347,403,606,619]},
 'l-114':{back:[300,403,706,647],fb:[-144,1365],ct:[160,160],win:[310,416,690,619]},
 'l-161':{back:[290,400,700,625],fb:[-377,1480],ct:[234,234],win:[348,413,610,610]},
 'r-bed1':{back:[290,310,700,653],fb:[-74,1137],ct:[28,28],win:[344,341,540,647],door:1},
 'r-bed2':{back:[300,343,660,657],fb:[-5,971],ct:[10,10],win:[390,366,605,619]},
 'r-bed3':{back:[323,347,675,685],fb:[55,946],ct:[0,0],win:[381,366,619,666]},
 'r-kitA':{floor:[[100,835],[900,835],[1060,1000],[-60,1000]],walls:[[[0,0],[100,90],[100,835],[-60,1000],[0,1000]],[[900,90],[1000,0],[1000,1000],[1060,1000],[900,835]]],
   cab:[[[119,221],[885,221],[885,447],[119,447]],[[98,615],[903,615],[903,826],[98,826]]],skip:[[[290,580],[400,580],[400,820],[290,820]]],
   /* 12/16 대표 피드백 13: 상판 자리·손잡이 자리 (사진 room/r-kitA.jpg 기준) */top:[[[94,589],[909,589],[909,619],[94,619]]],topSkip:[[[418,587],[574,587],[574,606],[418,606]]],hd:[[143.5,634,39.1,0],[241.0,634,42.8,0],[447.0,634,42.0,0],[547.0,634,42.0,0],[652.5,634,46.6,0],[757.0,634,41.2,0],[854.5,634,40.7,0],[165.5,433,31.3,0],[252.0,433,31.0,0],[336.5,433,29.9,0],[420.0,433,30.2,0],[504.0,433,30.2,0],[587.5,433,29.9,0],[670.0,433,29.5,0],[754.5,433,31.3,0],[840.0,433,30.2,0]]},
 'r-kitB':{floor:[[240,769],[700,769],[1003,1000],[28,1000]],walls:[[[0,0],[265,281],[265,769],[240,769],[28,1000],[0,1000]]],
   cab:[[[240,591],[698,591],[698,769],[240,769]],[[698,591],[1000,657],[1000,957],[831,938],[698,769]],[[700,291],[938,53],[1000,53],[1000,432],[750,460],[700,450]]],skip:[[[288,591],[378,591],[378,755],[288,755]]],
   top:[[[236,567],[699,567],[699,591],[236,591]],[[699,567],[746,566.5],[993,648],[993,653],[833,660],[699,585]]],topQ:[[[699,567],[236,567],[236,591],[699,591]],[[674,538],[1025,654],[850,670],[660,563]]],/* 12/19 대표: ㄱ자 상판 오른쪽 끝 마감 — 상판을 사진 속 실제 상판(뒤 벽선·끝 마감선)까지만 입힘. 예전엔 벽(뒷벽 타일)까지 덮고 끝선을 넘어 무늬가 화면 끝까지 이어졌음 */cook:[[[757,603.5],[893,603.5],[915.5,624.3],[799,624.8]]],/* 12/17 피드백 23: ㄱ자 코너에서 무늬가 같은 자리에서 시작해 이어지게(topQ), 날개 쪽은 화면 밖 끝점까지 넓혀 검게 비던 곳 없앰, 쿡탑은 다각형으로 원래 사진 유지 */topSkip:[[[438,566],[565,566],[565,582],[438,582]]],hd:[[263.0,605,20.2,0],[404.5,605,22.3,0],[465.5,605,29.0,0],[536.0,605,30.2,0],[604.0,605,26.9,0],[664.0,605,23.5,0],[720.0,611.6,13.8,20.9],[760.6,634.1,16.2,20.9],[806.2,660.4,20.0,20.9],[725.5,446.2,13.5,-4.3],[764.1,441.8,13.5,-4.3],[802.6,437.5,13.5,-4.3],[841.1,433.1,13.5,-4.3],[879.7,428.7,13.5,-4.3],[918.2,424.3,13.5,-4.3]]},
 'r-dress':{},'r-util':{}
};
const LIV={'59A':'l-59A','59B':'l-59B','59C':'l-59B','72':'l-72','72B':'l-72','84A':'l-84A','84B':'l-84B','114':'l-114','161':'l-161'};
function geom(s){if(s.floor)return s;const [x1,y1,x2,y2]=s.back,[fl,fr]=s.fb,[cl,cr]=s.ct;
  const L=[[0,cl],[x1,y1],[x1,y2],[fl,1000],[0,1000]],R=[[x2,y1],[1000,cr],[1000,1000],[fr,1000],[x2,y2]];
  const B=[[x1,y1],[x2,y1],[x2,y2],[x1,y2]];return {...s,floor:[[x1,y2],[x2,y2],[fr,1000],[fl,1000]],walls:[L,R,B],backQ:B}}
const ld=src=>new Promise(r=>{if(!src)return r(null);const i=new Image();i.crossOrigin='anonymous';i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
// 텍스처 타일 캔버스 (n×m 반복)
function tileCanvas(img,n,m,px,rot){const c=document.createElement('canvas');c.width=px*n;c.height=px*m;const x=c.getContext('2d');
  const s=Math.min(img.width,img.height)*.66,sx=(img.width-s)/2,sy=(img.height-s)/2;
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){x.save();x.translate(i*px+px/2,j*px+px/2);if(rot)x.rotate(Math.PI/2);if((i+j)%2)x.scale(-1,1);x.drawImage(img,sx,sy,s,s,-px/2-1,-px/2-1,px+2,px+2);x.restore()}return c}
// 사각형(q: 4점, 좌상·우상·우하·좌하)에 텍스처를 원근으로 매핑
function H(src,dst){const A=[],b=[];for(let i=0;i<4;i++){const [x,y]=src[i],[u,v]=dst[i];A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v)}
  for(let i=0;i<8;i++){let p=i;for(let k=i+1;k<8;k++)if(Math.abs(A[k][i])>Math.abs(A[p][i]))p=k;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];
    for(let k=i+1;k<8;k++){const f=A[k][i]/A[i][i];for(let j=i;j<8;j++)A[k][j]-=f*A[i][j];b[k]-=f*b[i]}}
  const h=Array(8);for(let i=7;i>=0;i--){let s=b[i];for(let j=i+1;j<8;j++)s-=A[i][j]*h[j];h[i]=s/A[i][i]}return [...h,1]}
function warp(ctx,tex,q,N){const w=tex.width,h=tex.height;const M=H([[0,0],[1,0],[1,1],[0,1]],q);
  const P=(u,v)=>{const d=M[6]*u+M[7]*v+1;return [(M[0]*u+M[1]*v+M[2])/d,(M[3]*u+M[4]*v+M[5])/d]};
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const u0=i/N,u1=(i+1)/N,v0=j/N,v1=(j+1)/N;const p00=P(u0,v0),p10=P(u1,v0),p11=P(u1,v1),p01=P(u0,v1);
    tri(ctx,tex,[u0*w,v0*h],[u1*w,v0*h],[u0*w,v1*h],p00,p10,p01);tri(ctx,tex,[u1*w,v0*h],[u1*w,v1*h],[u0*w,v1*h],p10,p11,p01)}}
function tri(ctx,img,s0,s1,s2,d0,d1,d2){ctx.save();ctx.beginPath();const cx=(d0[0]+d1[0]+d2[0])/3,cy=(d0[1]+d1[1]+d2[1])/3;const g=p=>[p[0]+(p[0]-cx)*.02,p[1]+(p[1]-cy)*.02];
  const a=g(d0),b=g(d1),c=g(d2);ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.closePath();ctx.clip();
  const [x0,y0]=s0,[x1,y1]=s1,[x2,y2]=s2,[u0,v0]=d0,[u1,v1]=d1,[u2,v2]=d2;const den=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(!den){ctx.restore();return}
  const a11=((u1-u0)*(y2-y0)-(u2-u0)*(y1-y0))/den,a12=((u2-u0)*(x1-x0)-(u1-u0)*(x2-x0))/den,a21=((v1-v0)*(y2-y0)-(v2-v0)*(y1-y0))/den,a22=((v2-v0)*(x1-x0)-(v1-v0)*(x2-x0))/den;
  ctx.transform(a11,a21,a12,a22,u0-a11*x0-a12*y0,v0-a21*x0-a22*y0);ctx.drawImage(img,0,0);ctx.restore()}
function poly(ctx,pts,W,Hh){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x*W/1000,y*Hh/1000):ctx.moveTo(x*W/1000,y*Hh/1000));ctx.closePath()}
// 사진의 밝기(그림자·반사)를 살려서 텍스처를 합성
let NIGHT=false;
function shade(base,layer,mask,mix,W,Hh){const B=base.getImageData(0,0,W,Hh),L=layer.getImageData(0,0,W,Hh).data,Mk=mask.getImageData(0,0,W,Hh).data,d=B.data;
  let s=0,n=0,cr=0,cg=0,cb=0;for(let i=0;i<d.length;i+=16){if(Mk[i+3]>128){s+=d[i]*.3+d[i+1]*.59+d[i+2]*.11;cr+=d[i];cg+=d[i+1];cb+=d[i+2];n++}}const mean=n?s/n:200;
  let T=[1,1,1];if(NIGHT&&n){const m=[cr/n,cg/n,cb/n],mx=Math.max(...m),br=Math.max(.55,Math.min(1,mean/190));T=m.map(v=>v/mx*br)}
  for(let i=0;i<d.length;i+=4){const a=Mk[i+3]/255;if(!a)continue;const lum=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/mean;const k=a*mix;
    for(let c=0;c<3;c++){const v=Math.min(255,L[i+c]*Math.pow(lum,1.1)*T[c]);d[i+c]=d[i+c]*(1-k)+v*k}}
  base.putImageData(B,0,0)}
function avg(img){const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');x.drawImage(img,0,0,16,16);const d=x.getImageData(0,0,16,16).data;let r=0,g=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2]}const n=d.length/4;return [r/n,g/n,b/n]}
function curtain(ctx,s,W,Hh,cur){if(!cur||!s.win)return;const [x1,y1,x2,y2]=s.back,[wx1,wy1,wx2,wy2]=s.win;const col=cur.col||[236,232,224];
  const X=v=>v*W/1000,Y=v=>v*Hh/1000;
  if(cur.kind==='blind'){const top=Y(wy1)-Y(8),bot=Y(wy1)+(Y(wy2)-Y(wy1))*.62;ctx.save();for(let y=top;y<bot;y+=Math.max(4,Hh*.012)){const g=ctx.createLinearGradient(0,y,0,y+Hh*.012);g.addColorStop(0,`rgba(${col.map(v=>v*1.04|0)},.97)`);g.addColorStop(1,`rgba(${col.map(v=>v*.82|0)},.97)`);ctx.fillStyle=g;ctx.fillRect(X(wx1)-W*.006,y,X(wx2)-X(wx1)+W*.012,Hh*.011)}ctx.restore();return}
  const sheer=cur.kind==='sheer',pad=(wx2-wx1)*.16;const L=Math.max(x1+4,wx1-pad),R=Math.min(x2-4,wx2+pad);
  const top=Y(y1)+2,bot=Y(y2);const panels=sheer?[[L,R]]:[[L,wx1+(wx2-wx1)*.08],[wx2-(wx2-wx1)*.08,R]];
  panels.forEach(([a,b])=>{const xa=X(a),xb=X(b),pw=xb-xa,folds=Math.max(6,Math.round(pw/(W*.012)));
    for(let f=0;f<folds;f++){const fx=xa+pw*f/folds,fw=pw/folds+1;const g=ctx.createLinearGradient(fx,0,fx+fw,0);const al=sheer?.55:.96;
      g.addColorStop(0,`rgba(${col.map(v=>v*.78|0)},${al})`);g.addColorStop(.5,`rgba(${col.map(v=>Math.min(255,v*1.06)|0)},${al})`);g.addColorStop(1,`rgba(${col.map(v=>v*.86|0)},${al})`);
      ctx.fillStyle=g;ctx.fillRect(fx,top,fw,bot-top)}
    const sh=ctx.createLinearGradient(0,bot-Hh*.04,0,bot);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.08)');ctx.fillStyle=sh;ctx.fillRect(xa,bot-Hh*.04,pw,Hh*.04)});
  const cb=ctx.createLinearGradient(0,top,0,top+Hh*.03);cb.addColorStop(0,'rgba(255,214,150,.55)');cb.addColorStop(1,'rgba(255,214,150,0)');ctx.fillStyle=cb;ctx.fillRect(X(L),top,X(R)-X(L),Hh*.03)}

function trim(img){const c=document.createElement('canvas');const w=c.width=Math.min(400,img.width),h=c.height=Math.round(w*img.height/img.width);const x=c.getContext('2d');x.drawImage(img,0,0,w,h);const d=x.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=0,y1=0;
  for(let j=0;j<h;j+=2)for(let i=0;i<w;i+=2){const k=(j*w+i)*4;if(d[k]+d[k+1]+d[k+2]<705){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}}
  if(x1-x0<20||y1-y0<20)return c;const o=document.createElement('canvas');o.width=x1-x0;o.height=y1-y0;o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);return o}
// v141 피드백8-4: 고른 도어 색상(견본)으로 문 사진을 물들임 — 명암은 원래 사진에서 가져옴
function tintTo(c,col){const x=c.getContext('2d');const im=x.getImageData(0,0,c.width,c.height),d=im.data;let mx=1;for(let i=0;i<d.length;i+=4){const L=.3*d[i]+.59*d[i+1]+.11*d[i+2];if(L>mx)mx=L}
  for(let i=0;i<d.length;i+=4){const L=.3*d[i]+.59*d[i+1]+.11*d[i+2],f=Math.min(1.08,.35+.73*L/mx);d[i]=Math.min(255,col[0]*f);d[i+1]=Math.min(255,col[1]*f);d[i+2]=Math.min(255,col[2]*f)}x.putImageData(im,0,0);return c}
function doorOnLeft(ctx,s,W,Hh,img,colImg){if(!s.back||!s.fb)return;const [x1,y1,,y2]=s.back,cl=s.ct[0],fl=s.fb[0];
  const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];const top=t=>lerp([0,cl],[x1,y1],t),bot=t=>lerp([fl,1000],[x1,y2],t);
  const at=(t,h)=>{const b=bot(t),u=top(t);return [(b[0]+(u[0]-b[0])*h)*W/1000,(b[1]+(u[1]-b[1])*h)*Hh/1000]};
  const t0=.16,t1=.4,hh=.76;const fr=[at(t0-.025,hh+.03),at(t1+.02,hh+.03),at(t1+.02,0),at(t0-.025,0)];
  ctx.save();ctx.beginPath();fr.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle='#f4f1ec';ctx.fill();ctx.strokeStyle='rgba(0,0,0,.18)';ctx.lineWidth=1.5;ctx.stroke();ctx.restore();
  const q=[at(t0,hh),at(t1,hh),at(t1,0),at(t0,0)];let t=trim(img);if(colImg)t=tintTo(t,avg(colImg));warp(ctx,t,q,8);
  ctx.save();ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=1.2;ctx.beginPath();q.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.stroke();ctx.restore()}
// 위치 지도(클래스 PNG: 1 바닥 2 벽 3 커튼 4 문짝·수납)로 마스크를 거름
function segCanvas(img,W,Hh){const c=document.createElement('canvas');c.width=W;c.height=Hh;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=false;x.drawImage(img,0,0,W,Hh);return x.getImageData(0,0,W,Hh).data}
function segMask(mx,seg,id,W,Hh,usePoly){const ids=[].concat(id);const M=mx.getImageData(0,0,W,Hh),d=M.data;for(let i=0;i<d.length;i+=4){const v=seg[i];const on=ids.some(k=>Math.abs(v-k*50)<25);d[i+3]=on?(usePoly?d[i+3]:255):0}mx.putImageData(M,0,0);mx.filter='blur(1.2px)';const t=document.createElement('canvas');t.width=W;t.height=Hh;t.getContext('2d').drawImage(mx.canvas,0,0);mx.clearRect(0,0,W,Hh);mx.drawImage(t,0,0);mx.filter='none'}
/* opt: {floor:src, wall:src, cab:src, curtain:{col:[r,g,b],kind:'sheer'|'solid'|'blind'}} */
// v141 피드백8-7: 고른 빛 색깔(색온도 K)을 방 그림 전체 빛에 반영 — 전구색은 노랗게, 주광색은 푸르게
/* 12/16 대표님: 시스템 에어컨(천장형) 고르면 방 천장에 바로 보이게 — 방 원근(뒷벽·천장선)으로 천장 위 자리를 잡아 판넬을 그림 */
function drawAC(x,s0,W,Hh,ac){if(!ac||!s0||!s0.back)return;const [x1,y1,x2]=s0.back,[cl,cr]=s0.ct||[0,0];
  const dl=[-x1,cl-y1],dr=[1000-x2,cr-y1];const den=dl[0]*dr[1]-dl[1]*dr[0];if(Math.abs(den)<1e-6)return;
  const t=((x2-x1)*dr[1]-0*dr[0])/den;const xh=x1+dl[0]*t,yh=y1+dl[1]*t;const k=yh-y1;if(k<=5)return;
  const Wm=ac.wm||4.6,zbm=ac.zb||7.5,h=Wm/((x2-x1)/k),cx=(x1+x2)/2,Xc=(cx-xh)*h/k;
  const XO=ac.xo||0;const P=(X,Z)=>{const z=Z/zbm;return [(xh+(k/h)*(X+Xc+XO)/z)*W/1000,(yh-k/z)*Hh/1000]};
  const Zc=ac.z||zbm*.62,ty=ac.t,dark=!!ac.dark;
  const poly=(pts,fill,stroke,lw)=>{x.beginPath();pts.forEach(([X,Z],i)=>{const q=P(X,Zc+Z);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.closePath();if(fill){x.fillStyle=fill;x.fill()}if(stroke){x.strokeStyle=stroke;x.lineWidth=lw||1;x.stroke()}};
  const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
  const ring=(r,n)=>Array.from({length:n||56},(_,i)=>{const t=i/(n||56)*Math.PI*2;return [r*Math.cos(t),r*Math.sin(t)]});
  // 판넬 크기(m): 4Way .95, 2Way 1.1×.55, 1Way 1.0×.4, 원형 지름 .95, 덕트 그릴 1.0×.15
  const S={'4way':[.475,.475],'2way':[.55,.28],'1way':[.5,.2],'round':[.475,.475],'duct':[.5,.075],'ceil':[.6,.3]}[ty]||[.475,.475];
  const box=rect(-S[0],-S[1],S[0],S[1]);const bb=box.map(([X,Z])=>P(X,Zc+Z));const bx0=Math.max(0,Math.min(...bb.map(q=>q[0]))|0),by0=Math.max(0,Math.min(...bb.map(q=>q[1]))|0),bx1=Math.min(W,Math.max(...bb.map(q=>q[0]))|0),by1=Math.min(Hh,Math.max(...bb.map(q=>q[1]))|0);if(bx1-bx0<3||by1-by0<2)return;
  // 주변 천장 밝기에 맞춤(밤이면 어둡게)
  const pad=Math.max(6,(bx1-bx0)*.3|0);const sx=Math.max(0,bx0-pad),sy=Math.max(0,by0-pad),sw=Math.min(W,bx1+pad)-sx,sh=Math.min(Hh,by1+pad)-sy;const D=x.getImageData(sx,sy,sw,sh).data;let r=0,g=0,b=0,n=0;for(let i=0;i<D.length;i+=16){r+=D[i];g+=D[i+1];b+=D[i+2];n++}r/=n;g/=n;b/=n;const L=(.3*r+.59*g+.11*b)/255;
  const tint=(v)=>{const m=Math.min(1.12,Math.max(.45,L*1.06+.04));return `rgb(${Math.min(255,v*m*(r/Math.max(1,(r+g+b)/3))**.35|0)},${Math.min(255,v*m*(g/Math.max(1,(r+g+b)/3))**.35|0)},${Math.min(255,v*m*(b/Math.max(1,(r+g+b)/3))**.35|0)})`};
  const body=dark?tint(58):tint(250),edge=dark?tint(30):tint(214),vent=dark?tint(18):tint(150),grill=dark?tint(70):tint(232),gl=dark?tint(40):tint(200);
  x.save();x.shadowColor='rgba(0,0,0,.18)';x.shadowBlur=Math.max(1,(bx1-bx0)*.03);
  if(ty==='round'){poly(ring(S[0]),body,edge,1);x.shadowBlur=0;poly(ring(S[0]*.86),null,vent,Math.max(1,(bx1-bx0)*.018));poly(ring(S[0]*.6),grill,gl,1);for(let i=-3;i<=3;i++){const a=S[0]*.55,yy=i*a/4,ww=Math.sqrt(Math.max(0,a*a-yy*yy));poly([[-ww,yy],[ww,yy]],null,gl,.7)}}
  else if(ty==='duct'){poly(box,body,edge,1);x.shadowBlur=0;for(let i=0;i<9;i++){const xx=-S[0]*.9+i*S[0]*1.8/8;poly([[xx,-S[1]*.6],[xx,S[1]*.6]],null,vent,1)}}
  else{poly(box,body,edge,1);x.shadowBlur=0;const v=Math.min(S[0],S[1])*.16,m=Math.min(S[0],S[1])*.12;
    const vs=ty==='4way'||ty==='ceil'?[[-S[0]+m,-S[1]+m,S[0]-m,-S[1]+m+v],[-S[0]+m,S[1]-m-v,S[0]-m,S[1]-m],[-S[0]+m,-S[1]+m+v*1.6,-S[0]+m+v,S[1]-m-v*1.6],[S[0]-m-v,-S[1]+m+v*1.6,S[0]-m,S[1]-m-v*1.6]]:ty==='2way'?[[-S[0]+m,-S[1]+m,S[0]-m,-S[1]+m+v],[-S[0]+m,S[1]-m-v,S[0]-m,S[1]-m]]:[[-S[0]+m,S[1]-m-v*1.3,S[0]-m,S[1]-m]];
    vs.forEach(([a,b,c,d])=>poly(rect(a,b,c,d),vent));
    const gi=ty==='1way'?[-S[0]+m*2,-S[1]+m,S[0]-m*2,S[1]-m-v*2]:[-S[0]+m+v*1.9,-S[1]+m+v*1.9,S[0]-m-v*1.9,S[1]-m-v*1.9];poly(rect(...gi),grill,gl,.8);
    const nL=6;for(let i=1;i<nL;i++){const zz=gi[1]+(gi[3]-gi[1])*i/nL;poly([[gi[0],zz],[gi[2],zz]],null,gl,.6)}}
  x.restore()}
function applyCT(x,W,Hh,k,day){if(!k)return;const T=day?(k<=3500?[[255,222,180],.35,[255,240,214],0]:[[220,235,255],.3,[242,247,255],0]):k<=3500?[[255,226,186],.22,[255,240,214],.05]:k<=5000?[[255,248,236],.12,[255,252,246],.03]:[[236,244,255],.1,[242,247,255],.04];/* 12/17 피드백 22: 방 전체에 빛 색을 칠하던 세기를 낮춤 */x.save();x.globalCompositeOperation='multiply';x.globalAlpha=T[1];x.fillStyle=`rgb(${T[0]})`;x.fillRect(0,0,W,Hh);x.globalCompositeOperation='screen';x.globalAlpha=T[3];x.fillStyle=`rgb(${T[2]})`;x.fillRect(0,0,W,Hh);x.restore();if(day)return/* 12/19: 낮(안방·작은방)은 낮 사진 = 주백 기준, 전구·주광만 방 전체 색을 살짝 */
 /* 1묶음 3(12/18): 조명 사진마다 원래 빛 색이 달라(같은 전구색인데 어떤 조합은 흰빛) 밝은 곳(방등·간접등·다운라이트 빛)의 색 비율을 고른 빛 색에 맞춤. 어두운 곳은 그대로 */
 try{const TG=k<=3500?[.86,.70]:k<=5000?[.94,.86]:[1,1.03];const im=x.getImageData(0,0,W,Hh),d=im.data;let R=0,G=0,B=0,n=0;for(let i=0;i<d.length;i+=16){const l=d[i]*.3+d[i+1]*.59+d[i+2]*.11;if(l>150){R+=d[i];G+=d[i+1];B+=d[i+2];n++}}if(n<50)return;const cl=(v,a,b)=>Math.min(b,Math.max(a,v));const gG=cl(TG[0]/(G/R),.88,1.12),gB=cl(TG[1]/(B/R),.8,1.2);
  for(let i=0;i<d.length;i+=4){const l=d[i]*.3+d[i+1]*.59+d[i+2]*.11;const w=cl((l-110)/110,0,1);if(!w)continue;d[i+1]=d[i+1]*(1+(gG-1)*w);d[i+2]=d[i+2]*(1+(gB-1)*w)}x.putImageData(im,0,0)}catch(e){}}
async function applyFan(x,W,Hh,opt){if(!opt.fan||!opt.fanMask)return;const [fmI,fbI]=await Promise.all([ld(opt.fanMask),ld(opt.fanBody)]);if(!fmI)return;let bd=null;if(fbI){const bc=document.createElement('canvas');bc.width=W;bc.height=Hh;const b=bc.getContext('2d',{willReadFrequently:true});b.filter='blur(0.6px)';b.drawImage(fbI,0,0,W,Hh);bd=b.getImageData(0,0,W,Hh).data}const KB=opt.bladeK||'';const mc=document.createElement('canvas');mc.width=W;mc.height=Hh;const m=mc.getContext('2d',{willReadFrequently:true});m.filter='blur(0.8px)';m.drawImage(fmI,0,0,W,Hh);const md=m.getImageData(0,0,W,Hh).data;const id=x.getImageData(0,0,W,Hh),d=id.data,t=opt.fan;
  /* v143 피드백: 색만 덮지 않고 원래 팬의 명암 위에 우드 결·골드 광택·블랙 무광을 입힘 */
  let sx=0,sy=0,sn=0;const Ls=[];for(let y=0;y<Hh;y+=2)for(let xx=0;xx<W;xx+=2){const i=(y*W+xx)*4;if(md[i]>128){sx+=xx;sy+=y;sn++;Ls.push(d[i]*.3+d[i+1]*.59+d[i+2]*.11)}}
  if(!sn)return;const cx=sx/sn,cy=sy/sn;Ls.sort((a,b)=>a-b);const lo=Ls[Math.floor(Ls.length*.03)]/255,hi=Math.max(lo+.05,Ls[Math.floor(Ls.length*.97)]/255);const R=Math.sqrt(sn*4/Math.PI)||40;
  const hs=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};const vn=(a,b)=>{const ia=Math.floor(a),ib=Math.floor(b),fa=a-ia,fb=b-ib,u=fa*fa*(3-2*fa),w=fb*fb*(3-2*fb);return (hs(ia,ib)*(1-u)+hs(ia+1,ib)*u)*(1-w)+(hs(ia,ib+1)*(1-u)+hs(ia+1,ib+1)*u)*w};
  const mix=(A,B,k)=>[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k,A[2]+(B[2]-A[2])*k];
  for(let i=0;i<d.length;i+=4){const a=md[i]/255;if(a<.04)continue;const p=i/4,px=p%W,py=(p-px)/W;/* 본체(위 통·가운데 허브)와 날개를 따로 칠함 — 본체 마스크 없으면 예전처럼 전체 한 색 */const isB=bd?bd[i]>110:true;const K=isB?(opt.fanK||''):(bd?KB:(opt.fanK||KB));if(!K)continue;const l=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255;const s=Math.max(0,Math.min(1,(l-lo)/(hi-lo)));let c;
   if(K==='wood'||K==='walnut'||K==='teak'||K==='cocoa'||K==='whiteoak'){const WD={walnut:[[60,38,24],[128,88,58],[176,140,108]],cocoa:[[62,38,28],[124,82,60],[172,134,112]],teak:[[150,110,68],[220,184,136],[244,228,200]],whiteoak:[[186,164,134],[230,214,190],[250,244,232]]}[K]||[[118,78,46],[205,160,112],[236,214,184]];const dx=px-cx,dy=(py-cy)*2.2,r=Math.hypot(dx,dy)/R,th=Math.atan2(dy,dx);const across=th*R*.9+vn(r*3,th*2)*3.2;const g=.5+.5*Math.sin(across*1.15+vn(across*.3,r*6)*2.4);const knot=Math.pow(vn(r*7,th*5),3)*.5;
     c=mix(WD[0],WD[1],Math.min(1,.25+g*.55-knot*.4));const sh=.62+s*.55;c=c.map(v=>v*sh);if(s>.9)c=mix(c,WD[2],(s-.9)*2.2)}
   else if(K==='chrome'){/* 크롬: 명암 대비 크게, 살짝 차가운 회색 + 위아래 반사 띠 */const q=Math.pow(s,.8);c=mix([104,106,110],[246,247,249],q);const dy=py-cy,dx=px-cx;const band=Math.max(0,Math.cos((dy*1.6+dx*.15)*.09))**10;c=mix(c,[255,255,255],band*.55);const dk=Math.max(0,Math.cos((dy*1.6+dx*.15)*.09+1.9))**8;c=mix(c,[40,44,50],dk*.35)}
   else if(K==='white'){c=mix([196,194,190],[252,251,248],Math.min(1,.2+s*.85))}
   else if(K==='gold'){const sp=Math.pow(s,2.2);c=mix([122,84,30],[236,196,112],Math.min(1,s*1.05));c=mix(c,[255,244,206],sp*.75);const dx=px-cx,dy=py-cy;const band=Math.max(0,Math.cos((dx*.7-dy)*.045))**12;c=mix(c,[255,248,222],band*.35)}
   else if(K==='bronze'){/* 브론즈: 짙은 갈색 금속, 은은한 반사 */const q=Math.pow(s,1.2);c=mix([46,32,24],[150,116,88],q);const dy=py-cy,dx=px-cx;const band=Math.max(0,Math.cos((dy*1.6+dx*.15)*.09))**10;c=mix(c,[210,184,156],band*.3)}else if(K==='gray'){c=mix([108,106,103],[196,195,192],Math.min(1,.15+s*.9))}else if(K==='black'){c=mix([24,23,22],[96,94,91],Math.pow(s,1.6));if(s>.88)c=mix(c,[150,148,145],(s-.88)*3)}
   else{const k=Math.min(1.12,.3+l*.85);c=[t[0]*k,t[1]*k,t[2]*k]}
   for(let j=0;j<3;j++)d[i+j]=d[i+j]*(1-a)+Math.min(255,Math.max(0,c[j]))*a}x.putImageData(id,0,0)}
/* 손잡이 사진에서 손잡이 색(흰 배경 뺀 평균) */
function inkCol(im){const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,48,48);const d=x.getImageData(0,0,48,48).data;let r=0,g=0,b=0,n=0;for(let i=0;i<d.length;i+=4){const l=.3*d[i]+.59*d[i+1]+.11*d[i+2];const sat=Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2]);if(l<228||sat>28){r+=d[i];g+=d[i+1];b+=d[i+2];n++}}return n>20?[r/n,g/n,b/n]:[200,200,200]}
function drawHd(x,H,W,Hh,col,knob){const sx=W/1000,sy=Hh/1000,cs=v=>`rgb(${v.map(t=>Math.max(0,Math.min(255,t))|0)})`,hi=col.map(v=>v+(255-v)*.55),lo=col.map(v=>v*.55);
  H.forEach(([cx,cy,len,ang])=>{x.save();x.translate(cx*sx,cy*sy);x.rotate(ang*Math.PI/180);const L=len*sx,t=Math.max(2.2,W/520);
    if(knob){const r=Math.max(2.6,W/420);x.fillStyle='rgba(0,0,0,.22)';x.beginPath();x.arc(r*.35,r*.6,r,0,7);x.fill();const g=x.createRadialGradient(-r*.35,-r*.35,r*.1,0,0,r);g.addColorStop(0,cs(hi));g.addColorStop(1,cs(col));x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,7);x.fill()}
    else{x.fillStyle='rgba(0,0,0,.20)';x.fillRect(-L/2+t*.3,t*.7,L,t);const g=x.createLinearGradient(0,-t/2,0,t/2);g.addColorStop(0,cs(hi));g.addColorStop(.5,cs(col));g.addColorStop(1,cs(lo));x.fillStyle=g;x.fillRect(-L/2,-t/2,L,t)}
    x.restore()})}
/* 앞쪽 가구(식탁·의자·꽃병) 자리는 원래 사진으로 되살림: fg = [['e',cx,cy,rx,ry] | ['p',[[x,y]..]]] (0~1000) */
function restoreFg(x,orig,fg,W,Hh){const m=document.createElement('canvas');m.width=W;m.height=Hh;const g=m.getContext('2d');g.fillStyle='#000';
  for(const f of fg){g.beginPath();if(f[0]==='e')g.ellipse(f[1]*W/1000,f[2]*Hh/1000,f[3]*W/1000,f[4]*Hh/1000,0,0,Math.PI*2);else f[1].forEach((p,i)=>i?g.lineTo(p[0]*W/1000,p[1]*Hh/1000):g.moveTo(p[0]*W/1000,p[1]*Hh/1000));g.closePath();g.fill()}
  const t=document.createElement('canvas');t.width=W;t.height=Hh;const tg=t.getContext('2d');tg.filter='blur('+Math.max(1,W/900)+'px)';tg.drawImage(m,0,0);tg.filter='none';tg.globalCompositeOperation='source-in';tg.drawImage(orig,0,0);
  const ks=fg.filter(f=>f[2]==='k');if(ks.length){/* 12/16 피드백 13: 꽃가지 자리는 잎·열매 색만 되살림(뒤 상판·도어는 새로 입힌 색 유지) */const id=tg.getImageData(0,0,W,Hh),d=id.data,km=document.createElement('canvas');km.width=W;km.height=Hh;const kg=km.getContext('2d');kg.fillStyle='#000';for(const f of ks){kg.beginPath();f[1].forEach((p,i)=>i?kg.lineTo(p[0]*W/1000,p[1]*Hh/1000):kg.moveTo(p[0]*W/1000,p[1]*Hh/1000));kg.closePath();kg.fill()}const kd=kg.getImageData(0,0,W,Hh).data,nk=fg.filter(f=>f[2]!=='k');const um=document.createElement('canvas');um.width=W;um.height=Hh;const ug=um.getContext('2d');ug.fillStyle='#000';for(const f of nk){ug.beginPath();if(f[0]==='e')ug.ellipse(f[1]*W/1000,f[2]*Hh/1000,f[3]*W/1000,f[4]*Hh/1000,0,0,Math.PI*2);else f[1].forEach((p,i)=>i?ug.lineTo(p[0]*W/1000,p[1]*Hh/1000):ug.moveTo(p[0]*W/1000,p[1]*Hh/1000));ug.closePath();ug.fill()}const ud=ug.getImageData(0,0,W,Hh).data;
   for(let i=0;i<d.length;i+=4){if(!kd[i+3]||ud[i+3]>200)continue;const r=d[i],g=d[i+1],b=d[i+2],l=.299*r+.587*g+.114*b,leaf=(g>=r-4&&g-b>=12)||l<80;if(!leaf)d[i+3]=0;else{const q=Math.min(1,Math.max(0,(g-r+10)/10));if(l>=80)d[i+3]=d[i+3]*q|0}}tg.putImageData(id,0,0)}
  x.drawImage(t,0,0)}
async function render(cv,key,opt){NIGHT=!!(arguments[2]&&arguments[2].night)||/-n\.jpg/.test(String((arguments[2]||{}).base||''));const s0=(opt&&opt.sc)||SC[key];if(!s0)return false;const s=geom(s0);const base=await ld((opt&&opt.base)||('room/'+key+'.jpg'));if(!base)return false;
  const W=Math.min((opt&&opt.maxW)||1400,base.width),Hh=Math.round(W*base.height/base.width);cv.width=W;cv.height=Hh;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(base,0,0,W,Hh);
  const mStat=(d,f)=>{let r=0,g=0,b=0,n=0;for(let i=0;i<d.length;i+=32){if(f&&!f(i))continue;const l=d[i]*.3+d[i+1]*.59+d[i+2]*.11;if(l>60&&l<245){r+=d[i];g+=d[i+1];b+=d[i+2];n++}}return n?[r/n,g/n,b/n]:null};
  if(NIGHT&&!(opt&&opt.keepWarm)){/* 12/17 대표 피드백 22: 밤 사진이 통째로 누런 것 — 전체 색 치우침을 걷어 흰 벽은 흰색에 가깝게(빛 색 차이는 간접등·빛 배율·약한 색온도로) */const B=x.getImageData(0,0,W,Hh),d=B.data,m=mStat(d);
    if(m){const L=m[0]*.3+m[1]*.59+m[2]*.11,G=m.map(v=>Math.pow(L/v,.9)*1.06);for(let i=0;i<d.length;i+=4){d[i]=Math.min(255,d[i]*G[0]);d[i+1]=Math.min(255,d[i+1]*G[1]);d[i+2]=Math.min(255,d[i+2]*G[2])}x.putImageData(B,0,0)}}
  /* v145 천장 조명 예시(층): rb=빛 배율(흐리게), over=천장 부분 */
  if(opt&&opt.rb){const rb=await ld(opt.rb);if(rb){const t=document.createElement('canvas');t.width=W;t.height=Hh;const tx=t.getContext('2d');tx.drawImage(rb,0,0,W,Hh);const R=tx.getImageData(0,0,W,Hh).data,B=x.getImageData(0,0,W,Hh),d=B.data;const k=opt.rbk||.5;for(let i=0;i<d.length;i+=4){for(let c=0;c<3;c++){const f=1+(R[i+c]/127.5-1)*k;d[i+c]=Math.min(255,d[i+c]*f)}}x.putImageData(B,0,0)}}
  if(opt&&opt.over){const ov=await ld(opt.over);if(ov){/* 12/17 피드백 22: 천장 예시 층의 누런 기운을 바탕 사진 색에 맞춤(간접등 빛은 상대 색으로 남음) */const t=document.createElement('canvas');t.width=W;t.height=Hh;const tx=t.getContext('2d',{willReadFrequently:true});tx.drawImage(ov,0,0,W,Hh);const O=tx.getImageData(0,0,W,Hh),od=O.data;const bm=mStat(x.getImageData(0,0,W,Hh).data),om=mStat(od,i=>od[i+3]>200&&(od[i]*.3+od[i+1]*.59+od[i+2]*.11)<205);
    if(bm&&om&&om[0]/om[2]>bm[0]/bm[2]*1.02){const lb=bm[0]*.3+bm[1]*.59+bm[2]*.11,lo=om[0]*.3+om[1]*.59+om[2]*.11,G=[0,1,2].map(c=>(bm[c]/lb)/(om[c]/lo));for(let i=0;i<od.length;i+=4){if(!od[i+3])continue;const l=od[i]*.3+od[i+1]*.59+od[i+2]*.11,w=Math.max(0,Math.min(1,(232-l)/38));for(let c=0;c<3;c++)od[i+c]=Math.min(255,od[i+c]*(1+(G[c]-1)*w))}tx.putImageData(O,0,0)}x.drawImage(t,0,0)}}
  const ORIG=(()=>{const c=document.createElement('canvas');c.width=W;c.height=Hh;c.getContext('2d',{willReadFrequently:true}).drawImage(x.canvas,0,0);return c})();
  /* v145 붙박이장(힉스필드 렌더): 마스크(빨강 위·파랑 아래) 안만 붙박이 사진으로, 벽지는 이 칸 빼고 */
  let biM=null;if(opt&&opt.bi&&opt.bi.mask){const [bm,bimg]=await Promise.all([ld(opt.bi.mask),ld(opt.bi.img)]);if(bm){const t=document.createElement('canvas');t.width=W;t.height=Hh;const tx=t.getContext('2d',{willReadFrequently:true});tx.drawImage(bm,0,0,W,Hh);const D=tx.getImageData(0,0,W,Hh).data;biM={U:new Uint8Array(W*Hh),L:new Uint8Array(W*Hh)};
    const mc=document.createElement('canvas');mc.width=W;mc.height=Hh;const mcx=mc.getContext('2d');const MI=mcx.createImageData(W,Hh);for(let i=0,j=0;i<D.length;i+=4,j++){const r=D[i],g=D[i+1],b=D[i+2];if(r>150&&g<110&&b<110)biM.U[j]=1;else if(b>150&&r<110&&g<140)biM.L[j]=1;if(biM.U[j]||biM.L[j])MI.data[i+3]=255;else if(g>150&&r<110&&b<110){MI.data[i+1]=255;MI.data[i+3]=254}}mcx.putImageData(MI,0,0);biM.c=mc;
    if(bimg){const t2=document.createElement('canvas');t2.width=W;t2.height=Hh;const t2x=t2.getContext('2d');t2x.drawImage(bimg,0,0,W,Hh);/* 붙박이 칸은 또렷하게, 화분 옮긴 칸(초록)은 넓게 흐려 경계 안 보이게 */const mk=document.createElement('canvas');mk.width=W;mk.height=Hh;const mkx=mk.getContext('2d',{willReadFrequently:true});{const I=mcx.getImageData(0,0,W,Hh),A2=mkx.createImageData(W,Hh),B2=mkx.createImageData(W,Hh);for(let i=0;i<I.data.length;i+=4){if(I.data[i+3]==255)A2.data[i+3]=255;else if(I.data[i+3]==254)B2.data[i+3]=255}const c1=document.createElement('canvas');c1.width=W;c1.height=Hh;c1.getContext('2d').putImageData(B2,0,0);mkx.putImageData(A2,0,0);const c0=document.createElement('canvas');c0.width=W;c0.height=Hh;const c0x=c0.getContext('2d');c0x.filter='blur(1px)';c0x.drawImage(mk,0,0);c0x.filter='blur('+Math.round(W/60)+'px)';c0x.drawImage(c1,0,0);mkx.clearRect(0,0,W,Hh);mkx.drawImage(c0,0,0)}
      t2x.globalCompositeOperation='destination-in';t2x.drawImage(mk,0,0);
      const av=d=>{let r=0,g=0,b=0,n=0;for(let j=0;j<biM.U.length;j+=7)if(biM.U[j]||biM.L[j]){const i=j*4;r+=d[i];g+=d[i+1];b+=d[i+2];n++}return n?[r/n,g/n,b/n]:[200,200,200]};const A0=av(x.getImageData(0,0,W,Hh).data),A1=av(t2x.getImageData(0,0,W,Hh).data);const kk=A0.map((v,c)=>Math.min(1,v/Math.max(1,A1[c])));
      if(Math.min(...kk)<.97){t2x.globalCompositeOperation='multiply';t2x.fillStyle=`rgb(${kk.map(v=>Math.round(v*255))})`;t2x.fillRect(0,0,W,Hh);t2x.globalCompositeOperation='destination-in';t2x.drawImage(mk,0,0)}x.drawImage(t2,0,0)}}}
  const [fl,wl,cb,sg,fm]=await Promise.all([ld(opt.floor),ld(opt.wall),ld(opt.cab),ld(opt.seg),ld(opt.film)]);const seg=sg?segCanvas(sg,W,Hh):null;
  const layer=document.createElement('canvas');layer.width=W;layer.height=Hh;const lx=layer.getContext('2d');
  const mask=document.createElement('canvas');mask.width=W;mask.height=Hh;const mx=mask.getContext('2d',{willReadFrequently:true});
  const pt=p=>[p[0]*W/1000,p[1]*Hh/1000];
  if(fl&&s.floor){lx.clearRect(0,0,W,Hh);mx.clearRect(0,0,W,Hh);const t=tileCanvas(fl,8,12,200,1);const q=s.floor.map(pt);warp(lx,t,[q[0],q[1],q[2],q[3]],14);
    poly(mx,s.floor,W,Hh);mx.fillStyle='#000';mx.fill();if(seg)segMask(mx,seg,1,W,Hh,1);(seg?[]:s.skip||[]).forEach(p=>{mx.globalCompositeOperation='destination-out';poly(mx,p,W,Hh);mx.fill();mx.globalCompositeOperation='source-over'});
    shade(x,lx,mx,.9,W,Hh)}
  if(wl&&s.walls){lx.clearRect(0,0,W,Hh);mx.clearRect(0,0,W,Hh);
    /* 1묶음 7(12/18): 벽마다 3×3 장만 펴서 무늬가 너무 컸음 → 벽 높이(약 2.3m)에 무늬 5단(한 장 약 46cm), 가로는 벽 길이만큼(뒷벽 폭·옆벽 원근 비율로 어림) 반복, 원근 매핑은 그대로 */
    const TM=5,AR=W/Hh,bk=s.back||[0,0,1000,1000],wb=Math.max(.8,((bk[2]-bk[0])*AR)/Math.max(1,bk[3]-bk[1])),TC={};const tOf=n=>TC[n]||(TC[n]=tileCanvas(wl,n,TM,160));
    const nOf=(q,back)=>{if(back)return Math.max(3,Math.round(TM*wb));const hl=Math.abs(q[3][1]-q[0][1]),hr=Math.abs(q[2][1]-q[1][1]);const r=Math.max(hl,hr)/Math.max(1,Math.min(hl,hr));return Math.max(3,Math.min(16,Math.round(TM*Math.min(3,Math.max(.8,(r-1)*.5*wb)))))};
    /* 12/17 대표 피드백 24: 벽 다각형이 실제 천장선보다 조금 아래서 끝나 원래 벽색이 띠로 남던 것 — 분할맵이 있으면 다각형을 살짝 넓히고 실제 경계는 분할맵으로 자름 */const grow=p0=>{if(!seg)return p0;const cx=p0.reduce((a,v)=>a+v[0],0)/p0.length,cy=p0.reduce((a,v)=>a+v[1],0)/p0.length;return p0.map(v=>[cx+(v[0]-cx)*1.07,cy+(v[1]-cy)*1.07])};
    s.walls.forEach(p1=>{const p=grow(p1);const q=p.map(pt);const qq=q.length===4?q:[q[0],q[1],q[2],q[q.length-1]];if(q.length===5){const [a,b,c,d,e]=q;const q4=p1===s.walls[0]?[a,b,c,[a[0],e[1]]]:[a,b,[b[0],c[1]],e];warp(lx,tOf(nOf(q4)),q4,10)}else warp(lx,tOf(nOf(qq,p1===s.backQ||s.walls.length>2&&p1===s.walls[2])),qq,10);poly(mx,p,W,Hh);mx.fillStyle='#000';mx.fill()});
    if(s.win){mx.globalCompositeOperation='destination-out';const [a,b,c,d]=s.win;poly(mx,[[a-6,b-6],[c+6,b-6],[c+6,d+6],[a-6,d+6]],W,Hh);mx.fill();mx.globalCompositeOperation='source-over'}
    (s.cab||[]).forEach(p=>{mx.globalCompositeOperation='destination-out';poly(mx,p,W,Hh);mx.fill();mx.globalCompositeOperation='source-over'});
    if(seg){const c=avg(wl);lx.save();lx.globalCompositeOperation='source-atop';lx.globalAlpha=.68;lx.fillStyle=`rgb(${c.map(v=>v|0)})`;lx.fillRect(0,0,W,Hh);lx.restore();segMask(mx,seg,[2,5],W,Hh,1)}if(biM){mx.globalCompositeOperation='destination-out';mx.drawImage(biM.c,0,0);mx.globalCompositeOperation='source-over'}/* 12/16 피드백 9: 벽지 그림(warp)이 안 덮인 칸(작은방 오른쪽 걸레받이 띠)이 검게 칠해지던 것 → 그림 있는 곳만 */mx.globalCompositeOperation='destination-in';mx.drawImage(lx.canvas,0,0);mx.globalCompositeOperation='source-over';shade(x,lx,mx,seg?.7:.55,W,Hh)}
  /* v145 벽+천장: 천장에도 같은 벽지 (천장 = 뒷벽 위 다각형 ∩ 분할 0번) */
  const cwl=opt&&opt.ceilImg?await ld(opt.ceilImg):wl;/* v145 천장 벽지 따로 고르기 */
  if(cwl&&opt.ceil&&seg&&s0.back){const [x1,y1,x2,y2]=s0.back,[cl,cr]=s0.ct||[0,0];lx.clearRect(0,0,W,Hh);mx.clearRect(0,0,W,Hh);const c=avg(cwl);/* 1묶음 7(12/18): 천장 벽지도 원근대로 — 뒷벽 윗선에서 화면 위끝까지 천장 면을 사다리꼴로 보고 무늬를 깔아 안쪽일수록 작게 */let cq=null;if(cl<y1-5&&cr<y1-5){const xa=x1-y1*x1/(y1-cl),xb=x2+y1*(1000-x2)/(y1-cr);const AR=W/Hh,wb=Math.max(.8,((x2-x1)*AR)/Math.max(1,y2-y1)),r=(xb-xa)/Math.max(1,x2-x1);const nx=Math.max(3,Math.round(5*wb)),ny=Math.max(3,Math.min(18,Math.round(5*Math.min(3.5,Math.max(.8,(r-1)*.5*wb)))));cq={t:tileCanvas(cwl,nx,ny,160),q:[[xa,0],[xb,0],[x2+40*(x2-xb)/y1,y1+40],[x1+40*(x1-xa)/y1,y1+40]].map(pt)}}
  {const tc=tileCanvas(cwl,24,16,Math.round(W/24));lx.drawImage(tc,0,0,W,Math.round(W*7/10))}if(cq)warp(lx,cq.t,cq.q,12);/* 사다리꼴 밖 모서리 틈은 아래 평면 무늬가 메움 */lx.save();lx.globalCompositeOperation='source-atop';lx.globalAlpha=.6;lx.fillStyle=`rgb(${c.map(v=>v|0)})`;lx.fillRect(0,0,W,Hh);lx.restore();/* 40(12/18) 창가 커튼박스 앞 천장 단까지(cb: 천장과 뒷벽이 실제로 만나는 높이) 천장 벽지를 입힘 */const yc=s0.cb||y1;poly(mx,[[0,0],[1000,0],[1000,Math.max(cr,1)],[x2,yc],[x1,yc],[0,Math.max(cl,1)]],W,Hh);mx.fillStyle='#000';mx.fill();segMask(mx,seg,0,W,Hh,1);/* 34(12/18) 천장 조명·레일·다운라이트·실링팬 등 설치물은 벽지를 안 입힘: 플래너가 넘긴 설치물 층(ceilKeep) + 빛이 나는 심(아주 밝은 곳)·레일(주변보다 어두운 곳)은 부드럽게 빼고, 벽과 만나는 모서리(안쪽 8px 밖)는 빈틈없이 칠함 */{const g=document.createElement('canvas');g.width=W;g.height=Hh;const gx=g.getContext('2d',{willReadFrequently:true});gx.drawImage(ORIG,0,0);const A=gx.getImageData(0,0,W,Hh).data;gx.filter='blur(10px)';gx.drawImage(ORIG,0,0);gx.filter='none';const Bl=gx.getImageData(0,0,W,Hh).data;const ec=document.createElement('canvas');ec.width=W;ec.height=Hh;const ex=ec.getContext('2d',{willReadFrequently:true});ex.filter='blur(6px)';ex.drawImage(mx.canvas,0,0);const E=ex.getImageData(0,0,W,Hh).data;const kc=document.createElement('canvas');kc.width=W;kc.height=Hh;const kx=kc.getContext('2d',{willReadFrequently:true});const K=kx.createImageData(W,Hh),kd=K.data;for(let i=0;i<A.length;i+=4){if(E[i+3]<250)continue;const l=A[i]*.3+A[i+1]*.59+A[i+2]*.11,b=Bl[i]*.3+Bl[i+1]*.59+Bl[i+2]*.11;const w=Math.max(Math.min(1,Math.max(0,(l-234)/12)),Math.min(1,Math.max(0,(b-l-14)/14)));kd[i+3]=w*255}kx.putImageData(K,0,0);/* 12/18 대표 '수정해': 안방·작은방 방등 면이 아주 밝은 경계(밝기 240 안팎)라 밝은 곳만 듬성듬성 빠져 어두운 벽지가 방등에 얼룩처럼 묻음 → 방 사진(r-bed)일 때만 밝은 곳을 메워(닫기) 통째로 빼고 테두리까지 조금 넓힘 */if(/r-bed/.test(opt.seg||'')){const th=(src,bl,t)=>{const c=document.createElement('canvas');c.width=W;c.height=Hh;const cx=c.getContext('2d',{willReadFrequently:true});cx.filter=bl?`blur(${bl}px)`:'none';cx.drawImage(src,0,0);const I=cx.getImageData(0,0,W,Hh),d=I.data;for(let i=0;i<d.length;i+=4){d[i]=d[i+1]=d[i+2]=0;d[i+3]=d[i+3]>t?255:0}cx.filter='none';cx.putImageData(I,0,0);return c};const f=th(th(th(kc,0,64),5,40),5,215);{/* 큰 밝은 덩어리(방등)는 줄·칸마다 끝에서 끝까지 채워 네모 모양 그대로 빼고(테두리 들쭉날쭉 없게), 작은 빛(다운라이트)은 그대로 */const fx=f.getContext('2d',{willReadFrequently:true}),I=fx.getImageData(0,0,W,Hh),d=I.data,N=W*Hh,lab=new Int32Array(N),out=new Uint8Array(N),st=new Int32Array(N);let nl=0;for(let i=0;i<N;i++){if(lab[i]||d[i*4+3]<128)continue;nl++;let sp=0,n=0;st[sp++]=i;lab[i]=nl;const px=[];while(sp){const j=st[--sp];px.push(j);n++;const x=j%W,y=(j/W)|0;for(const k of [x>0?j-1:-1,x<W-1?j+1:-1,y>0?j-W:-1,y<Hh-1?j+W:-1])if(k>=0&&!lab[k]&&d[k*4+3]>=128){lab[k]=nl;st[sp++]=k}}if(n<.004*N){for(const j of px)out[j]=1;continue}const rx0={},rx1={},cy0={},cy1={};for(const j of px){const x=j%W,y=(j/W)|0;if(!(y in rx0)||x<rx0[y])rx0[y]=x;if(!(y in rx1)||x>rx1[y])rx1[y]=x;if(!(x in cy0)||y<cy0[x])cy0[x]=y;if(!(x in cy1)||y>cy1[x])cy1[x]=y}for(const y in rx0)for(let x=rx0[y];x<=rx1[y];x++)out[y*W+x]=1;for(const x in cy0)for(let y=cy0[x];y<=cy1[x];y++)out[y*W+(+x)]=1}for(let i=0;i<N;i++){d[i*4+3]=out[i]?255:0}fx.putImageData(I,0,0)}kx.drawImage(th(f,4,30),0,0)}const kp=opt.ceilKeep?await ld(opt.ceilKeep):null;if(kp)kx.drawImage(kp,0,0,W,Hh);const k2=document.createElement('canvas');k2.width=W;k2.height=Hh;const k2x=k2.getContext('2d',{willReadFrequently:true});k2x.filter='blur(1.5px)';k2x.drawImage(kc,0,0);const KD=k2x.getImageData(0,0,W,Hh).data;const M=mx.getImageData(0,0,W,Hh),md=M.data;for(let i=0;i<md.length;i+=4)if(KD[i+3])md[i+3]=md[i+3]*(1-Math.min(1,KD[i+3]/255*1.15));mx.putImageData(M,0,0)}const fx0=opt.fanEx||opt.fanMask;for(const fe of fx0?await Promise.all([ld(fx0),ld(fx0.replace(/\.png$/,'-b.png'))]):[])if(fe){const t=document.createElement('canvas');t.width=W;t.height=Hh;const tx=t.getContext('2d',{willReadFrequently:true});tx.drawImage(fe,0,0,W,Hh);const I=tx.getImageData(0,0,W,Hh),d=I.data;for(let i=0;i<d.length;i+=4){d[i+3]=d[i];d[i]=d[i+1]=d[i+2]=0}tx.putImageData(I,0,0);mx.globalCompositeOperation='destination-out';mx.filter='blur(2px)';mx.drawImage(t,0,0);mx.drawImage(t,0,0);mx.filter='none';mx.globalCompositeOperation='source-over'}shade(x,lx,mx,.85,W,Hh)}
  const pn=await ld(opt.panel);if(pn&&s.walls&&s.back){lx.clearRect(0,0,W,Hh);mx.clearRect(0,0,W,Hh);const t=tileCanvas(pn,2,3,300);const p=s.walls[0];const q=p.map(pt);warp(lx,t,[q[0],q[1],q[2],[q[0][0],q[4][1]]],10);poly(mx,p,W,Hh);mx.fillStyle='#000';mx.fill();shade(x,lx,mx,.9,W,Hh)}
  if(cb&&s.cab&&!seg){lx.clearRect(0,0,W,Hh);mx.clearRect(0,0,W,Hh);const c=avg(cb);lx.fillStyle=`rgb(${c.map(v=>v|0)})`;lx.fillRect(0,0,W,Hh);
    s.cab.forEach(p=>{poly(mx,p,W,Hh);mx.fillStyle='#000';mx.fill()});(s.skip||[]).forEach(p=>{mx.globalCompositeOperation='destination-out';poly(mx,p,W,Hh);mx.fill();mx.globalCompositeOperation='source-over'});shade(x,lx,mx,.8,W,Hh)}
  /* 12/16 대표 피드백 13: 주방 상판(고른 상판 사진 결로) + 손잡이(고른 손잡이 색·모양) */
  /* 12/16 대표 피드백(주방 경계): 상판은 상판 면 원근대로(평면 결을 사다리꼴로 펴서) 입히고, 쿡탑·싱크볼처럼 어두운 곳은 또렷하게 빼고, AI 사진은 앞쪽 식탁·의자·꽃병을 원래 사진으로 되살림 */
  const kitTop=async()=>{if(/kit/.test(key)&&opt&&opt.top&&s0.top){const ti=await ld(opt.top);if(ti){lx.clearRect(0,0,W,Hh);mx.clearRect(0,0,W,Hh);
    for(const [ti0,p0] of s0.top.entries()){const p=(s0.topQ&&s0.topQ[ti0])||p0;const q=(p.length===4?p:[p[0],p[1],p[2],p[p.length-1]]).map(pt);const len=Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1])/W*1000;const n=Math.max(2,Math.round(len/130));const tc=tileCanvas(ti,n,1,160);warp(lx,tc,q,16)}
    s0.top.forEach(p=>{poly(mx,p,W,Hh);mx.fillStyle='#000';mx.fill()});(s0.topSkip||[]).forEach(p=>{mx.globalCompositeOperation='destination-out';poly(mx,p,W,Hh);mx.fill();mx.globalCompositeOperation='source-over'});
    {const M=mx.getImageData(0,0,W,Hh),md=M.data,B=(ORIG||x.canvas).getContext('2d').getImageData(0,0,W,Hh).data;const ls=[];for(let i=0;i<md.length;i+=16)if(md[i+3]>200)ls.push(.3*B[i]+.59*B[i+1]+.11*B[i+2]);ls.sort((a,b)=>a-b);const ref=ls.length?ls[Math.floor(ls.length*.6)]:220;
      if(!s0.cook)for(let i=0;i<md.length;i+=4)if(md[i+3]){const l=.3*B[i]+.59*B[i+1]+.11*B[i+2];if(l<ref*.74)md[i+3]=0}mx.putImageData(M,0,0);if(s0.cook){mx.globalCompositeOperation='destination-out';s0.cook.forEach(p=>{poly(mx,p,W,Hh);mx.fill()});mx.globalCompositeOperation='source-over'}}
    shade(x,lx,mx,.88,W,Hh);
    /* 상판 앞 모서리 선 */x.save();x.strokeStyle='rgba(0,0,0,.16)';x.lineWidth=Math.max(1,W/900);for(const p of s0.top){const q=(p.length===4?p:[p[0],p[1],p[2],p[p.length-1]]).map(pt);x.beginPath();x.moveTo(q[3][0],q[3][1]);if(p.length>=5){const r=p.map(pt),L=r.length;x.lineTo(r[L-2][0],r[L-2][1]);x.lineTo(r[L-3][0],r[L-3][1])}else x.lineTo(q[2][0],q[2][1]);x.stroke()}x.restore()}}
  if(/kit/.test(key)&&opt&&opt.hd&&s0.hd){let col=opt.hd.col;if(!col&&opt.hd.img){const hi=await ld(opt.hd.img);if(hi)col=inkCol(hi)}col=col||[150,150,150];drawHd(x,s0.hd,W,Hh,col,opt.hd.knob)}};
  if(!seg)await kitTop();
  if(seg){const fillCol=async(src,id,mix)=>{const im=await ld(src);if(!im)return;lx.clearRect(0,0,W,Hh);const c=avg(im);lx.fillStyle=`rgb(${c.map(v=>v|0)})`;lx.fillRect(0,0,W,Hh);mx.fillStyle='#000';mx.fillRect(0,0,W,Hh);segMask(mx,seg,id,W,Hh,0);shade(x,lx,mx,mix,W,Hh)};
    /* v145 상하 투톤 필름: 부엌=분할4 ∩ 상부장 다각형(cab[2]) / 나머지 하부장, 붙박이=색칠 마스크(빨강 위·파랑 아래) */
    const texFill=async(src,mix,gain)=>{const im=await ld(src);if(!im)return false;lx.clearRect(0,0,W,Hh);const c=avg(im);const tc=tileCanvas(im,8,6,Math.round(W/8));lx.drawImage(tc,0,0,W,Math.round(W*6/8));lx.drawImage(tc,0,Math.round(W*6/8),W,Math.round(W*6/8));lx.save();lx.globalCompositeOperation='source-atop';lx.globalAlpha=.45;lx.fillStyle=`rgb(${c.map(v=>v|0)})`;lx.fillRect(0,0,W,Hh);lx.restore();if(gain&&gain!==1){lx.save();lx.globalCompositeOperation='source-atop';lx.fillStyle=`rgba(0,0,0,${1-gain})`;lx.fillRect(0,0,W,Hh);lx.restore()}shade(x,lx,mx,mix,W,Hh);return true};
    const regKit=async(src,up)=>{if(!src)return;mx.clearRect(0,0,W,Hh);mx.fillStyle='#000';mx.fillRect(0,0,W,Hh);segMask(mx,seg,4,W,Hh,0);const u=(s0.cab||[])[2];if(u){mx.globalCompositeOperation=up?'destination-in':'destination-out';poly(mx,u,W,Hh);mx.fillStyle='#000';mx.fill();mx.globalCompositeOperation='source-over'}await texFill(src,.82)};
    if(/kit/.test(key)&&(opt.cabU||opt.cabL)){await regKit(opt.cabL||opt.cab,false);await regKit(opt.cabU||opt.cab,true)}
    else if(/kit/.test(key)&&opt.cab&&opt.fg&&s.cab){/* AI 주방 사진: 분할맵이 예전 가구 자리를 비워 둬 문짝에 얼룩이 남던 것 — 문짝 다각형으로 칠하고 앞 가구는 아래에서 되살림 */const ci=await ld(opt.cab);if(ci){lx.clearRect(0,0,W,Hh);mx.clearRect(0,0,W,Hh);const c=avg(ci);lx.fillStyle=`rgb(${c.map(v=>v|0)})`;lx.fillRect(0,0,W,Hh);s.cab.forEach(p=>{poly(mx,p,W,Hh);mx.fillStyle='#000';mx.fill()});(opt.noSkip?[]:(s.skip||[])).forEach(p=>{mx.globalCompositeOperation='destination-out';poly(mx,p,W,Hh);mx.fill();mx.globalCompositeOperation='source-over'});shade(x,lx,mx,.8,W,Hh)}}
    else if(/kit/.test(key)&&opt.cab)await fillCol(opt.cab,4,.8);else if(fm)await fillCol(opt.film,4,.75);
    if(/kit/.test(key))await kitTop();if(opt.fg&&opt.fg.length)restoreFg(x,ORIG,opt.fg,W,Hh);
    if(biM){/* 12/16 대표님: 안방 붙박이장 화질 — 칸 경계는 부드럽게(계단 없앰), 흰 필름은 하이라이트가 날아가 문짝 선이 묻히지 않게 살짝 낮추고, 원래 사진의 문짝 사이 선(어두운 줄)을 다시 살림 */
      const B0=x.getImageData(0,0,W,Hh).data;const bl=document.createElement('canvas');bl.width=W;bl.height=Hh;const blx=bl.getContext('2d',{willReadFrequently:true});blx.filter='blur('+Math.max(2,Math.round(W/400))+'px)';blx.drawImage(x.canvas,0,0);const B1=blx.getImageData(0,0,W,Hh).data;
      for(const [src,A] of [[opt.bi.lo,biM.L],[opt.bi.up,biM.U]]){if(!src)continue;const M=mx.createImageData(W,Hh),md=M.data;for(let j=0;j<A.length;j++)if(A[j])md[j*4+3]=255;mx.clearRect(0,0,W,Hh);mx.putImageData(M,0,0);{const t=document.createElement('canvas');t.width=W;t.height=Hh;const tx=t.getContext('2d');tx.filter='blur(.8px)';tx.drawImage(mask,0,0);mx.clearRect(0,0,W,Hh);mx.drawImage(t,0,0)}
        const im=await ld(src);const a=im?avg(im):[200,200,200];const la=.3*a[0]+.59*a[1]+.11*a[2];await texFill(src,.8,la>200?Math.max(.86,1-(la-200)/300):1)}
      const O=x.getImageData(0,0,W,Hh),d=O.data;for(let j=0;j<biM.U.length;j++){if(!biM.U[j]&&!biM.L[j])continue;const i=j*4;const l0=.3*B0[i]+.59*B0[i+1]+.11*B0[i+2],l1=.3*B1[i]+.59*B1[i+1]+.11*B1[i+2];const r=l0/Math.max(1,l1);if(r<.985){const f=Math.max(.55,Math.pow(r,1.6));d[i]*=f;d[i+1]*=f;d[i+2]*=f}}x.putImageData(O,0,0)}
    if(opt.curtain&&opt.curtain.col){lx.clearRect(0,0,W,Hh);const cc=opt.curtain.col,cm=(cc[0]+cc[1]+cc[2])/3;lx.fillStyle=`rgb(${cc.map(v=>Math.max(0,Math.min(255,cm+(v-cm)*1.9))|0)})`;lx.fillRect(0,0,W,Hh);mx.fillStyle='#000';mx.fillRect(0,0,W,Hh);segMask(mx,seg,3,W,Hh,0);shade(x,lx,mx,.8,W,Hh)}
    await applyFan(x,W,Hh,opt);if(opt.ac)drawAC(x,s0,W,Hh,opt.ac);applyCT(x,W,Hh,opt.ct,opt.ctDay);return true}
  if(opt.door&&/^r-bed/.test(key)){const di=await ld(opt.door);const dc=opt.doorCol?await ld(opt.doorCol):null;if(di)doorOnLeft(x,s,W,Hh,di,dc)}
  if(opt.curtain)curtain(x,s,W,Hh,opt.curtain);
  await applyFan(x,W,Hh,opt);if(opt.ac)drawAC(x,s0,W,Hh,opt.ac);applyCT(x,W,Hh,opt.ct,opt.ctDay);return true}
// 고객 사진의 사각형(4점, 0~1000)마다 자재를 입힘: shade=사진 명암 살려 텍스처, paste=제품 사진 그대로 붙이기
async function renderQuads(cv,src,jobs){const base=await ld(src);if(!base)return false;const W=Math.min(1400,base.width),Hh=Math.round(W*base.height/base.width);cv.width=W;cv.height=Hh;
  const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(base,0,0,W,Hh);
  for(const j of jobs){const im=await ld(j.img);if(!im)continue;const q=j.q.map(([a,b])=>[a*W/1000,b*Hh/1000]);
    if(j.mode==='paste'){const sw=im.width,sh=im.height,cw=Math.min(sw,sh*j.ar),ch=cw/j.ar,c=document.createElement('canvas');c.width=Math.round(cw);c.height=Math.round(ch);c.getContext('2d').drawImage(im,(sw-cw)/2,(sh-ch)/2,cw,ch,0,0,c.width,c.height);warp(x,c,q,8);continue}
    const wq=Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]),hq=Math.hypot(q[3][0]-q[0][0],q[3][1]-q[0][1]);const n=Math.max(1,Math.round(wq/(j.px||220))),m=Math.max(1,Math.round(hq/(j.px||220)));
    const t=tileCanvas(im,n,m,128,false);const layer=document.createElement('canvas');layer.width=W;layer.height=Hh;const lx=layer.getContext('2d',{willReadFrequently:true});warp(lx,t,q,10);
    const mask=document.createElement('canvas');mask.width=W;mask.height=Hh;const mx=mask.getContext('2d',{willReadFrequently:true});mx.fillStyle='#000';poly(mx,j.q,W,Hh);mx.fill();shade(x,lx,mx,j.mix||.85,W,Hh)}
  return true}
function fromBack(b,w){const [x1,y1,x2,y2]=b,vx=(x1+x2)/2,vy=(y1+y2)/2;const ex=(x,y,ty)=>vx+(x-vx)*(ty-vy)/((y-vy)||1),ey=(x,y,tx)=>vy+(y-vy)*(tx-vx)/((x-vx)||1);
  return {back:b,fb:[Math.round(ex(x1,y2,1000)),Math.round(ex(x2,y2,1000))],ct:[Math.round(ey(x1,y1,0)),Math.round(ey(x2,y1,1000))],win:w||null}}
window.ROOMVIZ={render,renderQuads,SC,LIV,avg,ld,fromBack,warp,tileCanvas};
})();

/* 평면도에 입혀보기 — 고른 공사를 평면도 방마다 표시 (데코인홈 토탈 플래너) */
(function(){
const WET=/욕실|화장실/, DRY_SKIP=/욕실|화장실|현관|다용도|팬트리|수납|창고/;
const BED=/안방|침실|서재|알파룸/;
const ROOMMAP={living:/거실/,master:/안방/,small:/침실 2|침실 3|서재/,entry:/침실 3|침실 2/,kitchen:/주방/,all:/거실|안방|침실|서재|알파룸|주방/};
function load(src){return new Promise(r=>{if(!src)return r(null);const i=new Image();i.crossOrigin='anonymous';i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
function rowImg(it,re){const r=(it.rows||[]).find(x=>x.img&&re.test(x.l));return r?r.img:''}
function rects(room,W,H){return room.r.map(([x,y,w,h])=>[x*W/100,y*H/100,w*W/100,h*H/100])}
function fillPat(x,img,R,alpha,scale){const p=x.createPattern(scaled(img,scale),'repeat');x.save();x.globalAlpha=alpha;x.globalCompositeOperation='multiply';x.fillStyle=p;R.forEach(([a,b,c,d])=>x.fillRect(a,b,c,d));x.restore()}
function scaled(img,s){const c=document.createElement('canvas');const k=s/Math.max(img.width,img.height);c.width=Math.max(8,img.width*k);c.height=Math.max(8,img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c}
function border(x,img,R,t){const p=x.createPattern(scaled(img,120),'repeat');x.save();x.fillStyle=p;x.globalAlpha=.95;R.forEach(([a,b,c,d])=>{x.fillRect(a,b,c,t);x.fillRect(a,b+d-t,c,t);x.fillRect(a,b,t,d);x.fillRect(a+c-t,b,t,d)});x.restore()}
function badge(x,img,cx,cy,r,label,col){x.save();x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=r*.35;x.beginPath();x.arc(cx,cy,r,0,7);x.fillStyle='#fff';x.fill();x.restore();
  if(img){x.save();x.beginPath();x.arc(cx,cy,r*.86,0,7);x.clip();const s=Math.max(r*1.72/img.width,r*1.72/img.height);x.drawImage(img,cx-img.width*s/2,cy-img.height*s/2,img.width*s,img.height*s);x.restore()}
  x.beginPath();x.arc(cx,cy,r,0,7);x.lineWidth=r*.14;x.strokeStyle=col||'#6b5440';x.stroke();
  if(label){x.font=`800 ${Math.round(r*.5)}px "Pretendard","Malgun Gothic",sans-serif`;const w=x.measureText(label).width+r*.5;x.fillStyle=col||'#6b5440';x.beginPath();x.roundRect(cx-w/2,cy+r*.78,w,r*.72,r*.36);x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(label,cx,cy+r*1.15)}}
function center(R){let a=0,cx=0,cy=0;R.forEach(([x,y,w,h])=>{const s=w*h;a+=s;cx+=(x+w/2)*s;cy+=(y+h/2)*s});return [cx/a,cy/a]}
window.PLANVIEW={
  async draw(cv,planId,P){const plan=(window.PLANS||[]).find(p=>p.id===planId);if(!plan)return [];
    const bg=await load(plan.img);if(!bg)return [];const W=bg.width,H=bg.height;cv.width=W;cv.height=H;const x=cv.getContext('2d');x.drawImage(bg,0,0);
    const items=P.items||{},used=[];const rooms=plan.rooms;const R=re=>rooms.filter(r=>re.test(r.n));
    const slots={};const put=(room,img,label,col)=>{(slots[room.n]=slots[room.n]||[]).push([img,label,col])};
    // 바닥
    if(items.floor){const img=await load(rowImg(items.floor,/색상|패턴/)||items.floor.img);if(img){rooms.filter(r=>!DRY_SKIP.test(r.n)).forEach(r=>fillPat(x,img,rects(r,W,H),.6,W*.07));used.push('바닥')}}
    // 욕실 타일
    if(items.bath){const img=await load(rowImg(items.bath,/타일/)||items.bath.img);if(img){R(WET).forEach(r=>fillPat(x,img,rects(r,W,H),.75,W*.04));used.push('욕실')}}
    // 도배: 방 테두리를 벽지로
    if(items.wall){const img=await load(rowImg(items.wall,/컬러/)||items.wall.img);if(img){rooms.filter(r=>!WET.test(r.n)).forEach(r=>border(x,img,rects(r,W,H),W*.014));used.push('도배')}}
    const thumb=async it=>it?await load(it.img):null;
    if(items.door){const t=await thumb(items.door);R(BED).forEach(r=>put(r,t,'방문','#222222'));used.push('방문')}
    if(items.jungmun){const t=await thumb(items.jungmun);R(/현관$/).forEach(r=>put(r,t,'중문','#222222'));used.push('중문')}
    if(items.kitchen){const t=await thumb(items.kitchen);R(/주방/).forEach(r=>put(r,t,'주방','#222222'));used.push('주방')}
    if(items.storage){const t=await thumb(items.storage);(R(/드레스룸/).length?R(/드레스룸/):R(/안방/)).forEach(r=>put(r,t,'수납','#222222'));used.push('수납')}
    if(items.curtain){const t=await thumb(items.curtain);const ans=(items.curtain.ans||{}).room;const keys=Array.isArray(ans)&&ans.length?ans:['living'];const seen=new Set();keys.forEach(k=>{const re=ROOMMAP[k]||(k==='kitchen'?/주방/:null);if(!re)return;R(re).forEach(r=>{if(!seen.has(r.n)){seen.add(r.n);put(r,t,'커튼','#be185d')}})});used.push('커튼')}
    if(items.window){const t=await thumb(items.window);R(/거실/).forEach(r=>put(r,t,'창호','#2563eb'));used.push('창호')}
    if(items.light){const lay=items.light.layout;if(lay&&lay.plan===planId&&window.ELEC&&lay.items.length){ELEC.drawOn(x,W,H,lay.items);used.push('천장 배치')}else{const t=await thumb(items.light);R(/거실/).forEach(r=>put(r,t,'조명','#ca8a04'));used.push('조명')}}
    if(items.aircon){const t=await thumb(items.aircon);const ans=(items.aircon.ans||{}).room;const keys=Array.isArray(ans)&&ans.length?ans:['living'];const seen=new Set();
      keys.forEach(k=>{const re=ROOMMAP[k];if(!re)return;let rs=R(re);if(k==='small'||k==='entry')rs=rs.filter(r=>!seen.has(r.n)).slice(0,1);rs.forEach(r=>{if(!seen.has(r.n)){seen.add(r.n);put(r,t,'에어컨','#0891b2')}})});used.push('에어컨')}
    // 배지 그리기
    rooms.forEach(room=>{const s=slots[room.n];if(!s)return;const RR=rects(room,W,H);const [cx,cy]=center(RR);const bw=Math.max(...RR.map(r=>r[2]));let rr=W*.04;let per=Math.max(1,Math.floor(bw*.92/(rr*2.4)));if(s.length>per*2){rr=W*.03;per=Math.max(1,Math.floor(bw*.92/(rr*2.4)))}const gap=rr*2.4,rows=Math.ceil(s.length/per),vg=rr*3.1;s.forEach(([img,l,c],i)=>{const row=Math.floor(i/per),n=Math.min(per,s.length-row*per),col=i-row*per;badge(x,img,cx+(col-(n-1)/2)*gap,cy-rr*.6+(row-(rows-1)/2)*vg,rr,l,c)})});
    if(items.cheolgeo){x.save();x.font=`900 ${Math.round(W*.022)}px "Pretendard","Malgun Gothic",sans-serif`;const t='철거 포함';const w=x.measureText(t).width+W*.03;x.fillStyle='#c2410c';x.beginPath();x.roundRect(W*.82-w,H*.035,w,W*.04,W*.02);x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(t,W*.82-w/2,H*.035+W*.02);x.restore();used.push('철거')}
    return used}
};
})();

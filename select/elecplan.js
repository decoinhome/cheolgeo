/* 천장 배치도 꾸미기 — 다운라이트·실링팬·우물·커튼박스 (데코인홈 조명·실링팬) */
(function(){
const T=[
 {k:'down',n:'다운라이트'},{k:'fan',n:'실링팬'},{k:'well',n:'우물'},{k:'cbox',n:'커튼박스'},{k:'erase',n:'지우기'}];
const ICO={
 down:'<span class="ep-i" style="width:14px;height:14px;border-radius:50%;background:#f5b301;box-shadow:0 0 0 3px rgba(245,179,1,.3)"></span>',
 fan:'<span class="ep-i" style="width:20px;height:20px">'+"<svg viewBox='-50 -50 100 100' width='20' height='20'><g fill='#6b5440'><ellipse cx='0' cy='-25' rx='9' ry='24'/><ellipse cx='0' cy='-25' rx='9' ry='24' transform='rotate(120)'/><ellipse cx='0' cy='-25' rx='9' ry='24' transform='rotate(240)'/></g><circle r='11' fill='#fff' stroke='#6b5440' stroke-width='5'/></svg>"+'</span>',
 well:'<span class="ep-i" style="width:22px;height:14px;border:2px dashed #b45309;border-radius:4px"></span>',
 cbox:'<span class="ep-i" style="width:24px;height:5px;border-radius:3px;background:#be185d"></span>',
 erase:'<svg class="ep-i" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5b6370" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>'};
const FANSVG="<svg viewBox='-50 -50 100 100' width='100%' height='100%'><g fill='#6b5440'><ellipse cx='0' cy='-25' rx='9' ry='24'/><ellipse cx='0' cy='-25' rx='9' ry='24' transform='rotate(120)'/><ellipse cx='0' cy='-25' rx='9' ry='24' transform='rotate(240)'/></g><circle r='11' fill='#fff' stroke='#6b5440' stroke-width='5'/></svg>";
const NM={down:'다운라이트',fan:'실링팬',well:'우물',cbox:'커튼박스'};
const CSS=`.ep{margin:0 0 16px}.ep .q{margin-bottom:4px}.ep-plans{display:flex;gap:6px;overflow-x:auto;padding:8px 0 2px}.ep-plans button{flex:none;height:34px;padding:0 12px;border-radius:999px;border:1px solid #dfe3e8;background:#fff;font:inherit;font-size:13px}.ep-plans button.on{background:#6b5440;border-color:#6b5440;color:#fff;font-weight:700}
.ep-tools{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin-top:10px}.ep-tools button{height:58px;border-radius:12px;border:1px solid #e3e6ea;background:#fff;font:inherit;font-size:11.5px;font-weight:700;color:#3b414b;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:0}.ep-tools button.on{border:1.5px solid #6b5440;background:#eef2f7;color:#6b5440}.ep-i{display:block;box-sizing:border-box;flex:none}
.ep-wrap{margin-top:10px;border-radius:12px;overflow:auto;-webkit-overflow-scrolling:touch;background:#fff}.ep-wrap.z{max-height:400px}.ep-wrap.z .ep-map{width:230%}.ep-map{position:relative;border-radius:12px;overflow:hidden;background:#fff;cursor:crosshair;touch-action:manipulation}.ep-map img{width:100%;display:block;opacity:.92}.ep-map .it{position:absolute;box-sizing:border-box}.ep-map .it svg{display:block}
.ep-cnt{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:10px}.ep-cnt div{background:#fff;border:1px solid #eef0f3;border-radius:12px;padding:8px 4px;text-align:center;font-size:11.5px;color:#3b414b}.ep-cnt b{display:block;font-size:19px;color:#6b5440}
.ep-row{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}.ep-row button:disabled{opacity:.4}.ep-row button{flex:1;height:42px;border-radius:10px;border:1px solid #dfe3e8;background:#fff;font:inherit;font-size:13.5px;font-weight:700}.ep-row button.p{background:#6b5440;border-color:#6b5440;color:#fff}
.ep-lx{width:100%;height:46px;margin-top:10px;border-radius:12px;border:1.5px solid #6b5440;background:#f7f2ea;color:#6b5440;font:inherit;font-weight:800;font-size:14px}.ep-lx.on{background:#6b5440;color:#fff}
.ep-lxi{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.ep-lxi>div{background:#16181d;color:#fff;border-radius:12px;padding:10px;text-align:center}.ep-lxi b{display:block;font-size:26px;font-weight:800}.ep-lxi span{font-size:11.5px;opacity:.8}.ep-lxi p{grid-column:1/-1;margin:0;font-size:13px;color:#6b5440;font-weight:700;line-height:1.5}.ep-lxi small{font-weight:500;color:#6b7280;font-size:11.5px}
.ep-lg{grid-column:1/-1;display:flex!important;align-items:center;gap:6px;background:none!important;color:#6b7280!important;padding:0!important;font-size:11px}.ep-lg i{order:2;flex:1;height:8px;border-radius:6px;background:linear-gradient(90deg,rgb(30,60,180),rgb(40,170,200),rgb(120,200,90),rgb(250,210,60),rgb(240,90,40))}.ep-lg span:first-of-type{order:1}.ep-lg span:last-of-type{order:3}`;
const ST={down:'width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:#f5b301;border:1.5px solid #fff;box-shadow:0 0 6px rgba(245,179,1,.9)',
 fan:'width:5.5%;aspect-ratio:1;transform:translate(-50%,-50%);filter:drop-shadow(0 1px 2px rgba(0,0,0,.35))',
 well:'transform:translate(-50%,-50%);border:2.5px dashed #b45309;border-radius:10px;background:rgba(245,179,1,.10);box-shadow:inset 0 0 18px rgba(245,179,1,.45)',
 cbox:'height:6px;transform:translate(-50%,-50%);border-radius:3px;background:#be185d;box-shadow:0 0 10px rgba(190,24,93,.45)'};
function room(plan,re){return (plan.rooms||[]).find(r=>re.test(r.n))}
function box(r){const xs=r.r.map(a=>a[0]),ys=r.r.map(a=>a[1]),x2=r.r.map(a=>a[0]+a[2]),y2=r.r.map(a=>a[1]+a[3]);const x=Math.min(...xs),y=Math.min(...ys);return {x,y,w:Math.max(...x2)-x,h:Math.max(...y2)-y}}
// 패키지별 추천 배치
function suggest(plan,pkgId){const L=[];const lv=room(plan,/거실/);if(!lv)return L;const b=box(lv);const cx=b.x+b.w/2,cy=b.y+b.h/2;
  const well=!/^e-each$/.test(pkgId||'');const fan=/e-set|e-trend|e-fan|e-full|e-vip/.test(pkgId||'');const ww=b.w*.62,wh=b.h*.56;
  if(well)L.push({t:'well',x:cx,y:cy,w:ww,h:wh});
  const id=pkgId||'',n=/e-set/.test(id)?6:/e-trend/.test(id)?8:/e-well|e-each/.test(id)?0:6,per=n/2;
  const dw=b.w*.84;for(let i=0;i<per;i++){const x=cx-dw/2+dw*(i+.5)/per;L.push({t:'down',x,y:b.y+b.h*.09});L.push({t:'down',x,y:b.y+b.h*.82})}
  const wd=/e-well|e-indirect/.test(id)?8:/e-fan|e-full|e-vip/.test(id)?12:0;if(wd){const hw=ww*.42,hh=wh*.36;for(let i=0;i<wd;i++){const a=i/wd*Math.PI*2;L.push({t:'down',x:cx+Math.cos(a)*hw,y:cy+Math.sin(a)*hh})}}
  if(fan)L.push({t:'fan',x:cx,y:cy});
  if(/e-set|e-trend|e-indirect|e-fan|e-full|e-vip/.test(pkgId||''))L.push({t:'cbox',x:cx,y:b.y+b.h-2,w:b.w*.86});
  if(/e-vip/.test(pkgId||''))[/안방/,/침실 2/,/침실 3/].forEach(re=>{const r=room(plan,re);if(r){const c=box(r);L.push({t:'cbox',x:c.x+c.w/2,y:c.y+c.h-2,w:c.w*.8})}});
  return L.map(o=>({...o,x:+o.x.toFixed(1),y:+o.y.toFixed(1),w:o.w&&+o.w.toFixed(1),h:o.h&&+o.h.toFixed(1)}))}
// 밝기(조도) 미리보기 — 참고용 추정. 다운라이트 800lm(빔 60°), 실링팬 등 2,000lm, 우물 간접 1m당 500lm, 천장 높이 2.3m, 반사광 일부 포함
const MX=923*.0185/100,MY=676*.0185/100,HH=2.3;
function luxAt(L,px,py,area){const x=px*MX,y=py*MY;let E=0,lm=0;(L||[]).forEach(it=>{const ix=it.x*MX,iy=it.y*MY;const d2=(x-ix)**2+(y-iy)**2+HH*HH,c=HH/Math.sqrt(d2);
  if(it.t==='down'){lm+=800;const th=Math.acos(c);E+=th<.6?950*c*c*c/(HH*HH)*(th<.45?1:Math.max(0,(.6-th)/.15)):0}
  else if(it.t==='fan'){lm+=1500;E+=1500/Math.PI*c*c*c*c/(HH*HH)}
  else if(it.t==='well'){const w=(it.w||14)*MX,h=(it.h||18)*MY;const l=2*(w+h)*300;lm+=l;const dx=Math.max(0,Math.abs(x-ix)-w/2),dy=Math.max(0,Math.abs(y-iy)-h/2);E+=l*.35/(w*h+1)*Math.exp(-(dx*dx+dy*dy)/1.2)}});
  return E+lm*.25/Math.max(8,area)}
function luxMap(plan,L){const lv=room(plan,/거실/);if(!lv)return null;const b=box(lv);const area=b.w*MX*b.h*MY;const N=36,M=Math.round(N*b.h*MY/(b.w*MX))||20;const g=[];let s=0,mx=0;
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const px=b.x+b.w*(i+.5)/N,py=b.y+b.h*(j+.5)/M;const e=luxAt(L,px,py,area);g.push(e);s+=e}
  // 전체 광속법으로 평균을 맞춤: 평균 = 거실 안 광원 총광속 × 이용률 0.4 ÷ 면적
  let lm=0;(L||[]).forEach(it=>{if(it.x<b.x||it.x>b.x+b.w||it.y<b.y||it.y>b.y+b.h)return;lm+=it.t==='down'?800:it.t==='fan'?1500:it.t==='well'?2*((it.w||14)*MX+(it.h||18)*MY)*300:0});
  const tgt=lm*.4/area,avg0=s/g.length,k=avg0>0?tgt/avg0:0;const G=g.map(v=>v*k);G.forEach(v=>mx=Math.max(mx,v));return {b,N,M,g:G,avg:tgt,max:mx}}
function heat(v){const t=Math.max(0,Math.min(1,v/450));const st=[[30,60,180],[40,170,200],[120,200,90],[250,210,60],[240,90,40]];const k=t*(st.length-1),i=Math.min(st.length-2,Math.floor(k)),f=k-i;return st[i].map((c,n)=>Math.round(c+(st[i+1][n]-c)*f))}
function counts(L){const c={down:0,fan:0,well:0,cbox:0};(L||[]).forEach(i=>c[i.t]++);return c}
function text(L){const c=counts(L);return Object.keys(NM).filter(k=>c[k]).map(k=>`${NM[k]} ${c[k]}${k==='cbox'?'곳':k==='well'?'곳':k==='fan'?'대':'개'}`).join(' · ')}
function itemStyle(it,plan){const s=ST[it.t];if(it.t==='well')return `left:${it.x}%;top:${it.y}%;width:${it.w||14}%;height:${it.h||18}%;${s}`;if(it.t==='cbox')return `left:${it.x}%;top:${it.y}%;width:${it.w||18}%;${s}`;return `left:${it.x}%;top:${it.y}%;${s}`}
// 캔버스(평면도 입혀보기·이미지 저장)에 그리기
function drawOn(x,W,H,L){(L||[]).forEach(it=>{const X=it.x*W/100,Y=it.y*H/100;x.save();
  if(it.t==='well'){const w=(it.w||14)*W/100,h=(it.h||18)*H/100;x.fillStyle='rgba(245,179,1,.14)';x.strokeStyle='#b45309';x.lineWidth=W*.004;x.setLineDash([W*.01,W*.007]);x.beginPath();x.roundRect(X-w/2,Y-h/2,w,h,W*.01);x.fill();x.stroke()}
  else if(it.t==='cbox'){const w=(it.w||18)*W/100;x.shadowColor='rgba(190,24,93,.5)';x.shadowBlur=W*.01;x.fillStyle='#be185d';x.beginPath();x.roundRect(X-w/2,Y-W*.004,w,W*.008,W*.004);x.fill()}
  else if(it.t==='fan'){const r=W*.026;x.fillStyle='#6b5440';for(let a=0;a<3;a++){x.save();x.translate(X,Y);x.rotate(a*2.094);x.beginPath();x.ellipse(0,-r*.5,r*.18,r*.48,0,0,7);x.fill();x.restore()}x.fillStyle='#fff';x.strokeStyle='#6b5440';x.lineWidth=W*.004;x.beginPath();x.arc(X,Y,r*.22,0,7);x.fill();x.stroke()}
  else{const r=W*.008;x.shadowColor='rgba(245,179,1,.9)';x.shadowBlur=W*.015;x.fillStyle='#f5b301';x.beginPath();x.arc(X,Y,r,0,7);x.fill()}
  x.restore()})}
function mount(host,opt){
  if(!document.getElementById('epCss')){const s=document.createElement('style');s.id='epCss';s.textContent=CSS;document.head.appendChild(s)}
  const plans=window.PLANS||[];let st=opt.state||{};if(!st.plan)st.plan=(plans.find(p=>p.id===opt.plan)||plans.find(p=>p.id==='84A')||plans[0]||{}).id;
  if(!st.items)st.items=suggest(plans.find(p=>p.id===st.plan),opt.pkg);let tool='down',zoom=false,lx=false;const hist=[];const snap=()=>{hist.push(JSON.stringify(st.items));if(hist.length>50)hist.shift()};
  const ch=()=>opt.onChange&&opt.onChange(st);
  function draw(){const plan=plans.find(p=>p.id===st.plan);if(!plan){host.innerHTML='';return}const c=counts(st.items);
    host.innerHTML=`<div class="ep"><div class="q">천장 배치도 꾸미기</div><p class="hint">아래에서 고르고 평면도를 누르면 그 자리에 놓여요. 지우기를 고르고 누르면 빠져요.</p>
     <div class="ep-plans">${plans.map(p=>`<button type="button" data-pl="${p.id}" class="${p.id===st.plan?'on':''}">${p.g}</button>`).join('')}</div>
     <div class="ep-tools">${T.map(t=>`<button type="button" data-t="${t.k}" class="${t.k===tool?'on':''}">${ICO[t.k]}<span>${t.n}</span></button>`).join('')}</div>
     <div class="ep-wrap${zoom?' z':''}" id="epWrap"><div class="ep-map" id="epMap"><img src="${plan.img}" alt="${plan.g} 평면도">${st.items.map((it,i)=>`<span class="it" data-i="${i}" style="${itemStyle(it)}">${it.t==='fan'?FANSVG:''}</span>`).join('')}</div></div>
     <div class="ep-cnt">${Object.keys(NM).map(k=>`<div><b>${c[k]}</b>${NM[k]}</div>`).join('')}</div>
     <div class="ep-row"><button type="button" id="epZoom">${zoom?'전체 보기':'크게 보기'}</button><button type="button" id="epUndo"${hist.length?'':' disabled'}>↶ 되돌리기</button><button type="button" id="epSug">추천 배치로</button><button type="button" id="epClr">모두 비우기</button></div><button type="button" class="ep-lx${lx?' on':''}" id="epLx">${lx?'밝기 보기 끄기':'💡 밝기 미리보기 (거실 조도)'}</button>${lx?`<div class="ep-lxi" id="epLxi"></div>`:''}</div>`;
    host.querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>{st.plan=b.dataset.pl;st.items=suggest(plans.find(p=>p.id===st.plan),opt.pkg);draw();ch()});
    host.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tool=b.dataset.t;draw()});
    host.querySelector('#epZoom').onclick=()=>{zoom=!zoom;draw();if(zoom){const w=host.querySelector('#epWrap');const lv=room(plan,/거실/);const go=()=>{if(!lv)return;const bx=box(lv);w.scrollLeft=w.scrollWidth*(bx.x+bx.w/2)/100-w.clientWidth/2;w.scrollTop=w.scrollHeight*(bx.y+bx.h/2)/100-w.clientHeight/2};const im=w.querySelector('img');im.complete?requestAnimationFrame(go):im.onload=go}};
    host.querySelector('#epLx').onclick=()=>{lx=!lx;draw()};
    if(lx){const R=luxMap(plan,st.items);const mp=host.querySelector('#epMap');if(R){const cv=document.createElement('canvas');cv.width=R.N;cv.height=R.M;const g=cv.getContext('2d');const im=g.createImageData(R.N,R.M);R.g.forEach((v,k)=>{const c=heat(v);im.data.set([...c,150],k*4)});g.putImageData(im,0,0);
      cv.style.cssText=`position:absolute;left:${R.b.x}%;top:${R.b.y}%;width:${R.b.w}%;height:${R.b.h}%;pointer-events:none;filter:blur(5px);opacity:.62`;mp.appendChild(cv);
      const a=Math.round(R.avg/5)*5,m=Math.round(R.max/10)*10;const ok=a>=150&&a<=400?'거실에 알맞은 밝기예요':a<150?'조금 어두워요 — 다운라이트를 더해 보세요':'꽤 밝아요 — 디밍(밝기 조절)을 추천해요';
      host.querySelector('#epLxi').innerHTML=`<div><b>${a}</b><span>평균 조도 (lux)</span></div><div><b>${m}</b><span>가장 밝은 곳 (lux)</span></div><p>${ok} · 거실 권장 150~300 lux · 책 읽는 자리 300 lux 이상<br><small>제품 광량·천장 높이 2.3m 기준의 참고용 추정이에요. 정확한 값은 실측·시공 상담 때 확인해요.</small></p><div class="ep-lg"><i></i><span>어두움</span><span>밝음</span></div>`}}
    host.querySelector('#epUndo').onclick=()=>{if(!hist.length)return;st.items=JSON.parse(hist.pop());draw();ch()};
    host.querySelector('#epSug').onclick=()=>{snap();st.items=suggest(plan,opt.pkg);draw();ch()};
    host.querySelector('#epClr').onclick=()=>{snap();st.items=[];draw();ch()};
    const m=host.querySelector('#epMap');
    m.onclick=e=>{const it=e.target.closest('.it');if(tool==='erase'){if(it){snap();st.items.splice(+it.dataset.i,1);draw();ch()}return}
      const r=m.getBoundingClientRect();const x=Math.round((e.clientX-r.left)/r.width*1000)/10,y=Math.round((e.clientY-r.top)/r.height*1000)/10;
      const o={t:tool,x,y};if(tool==='well'){o.w=14;o.h=18}if(tool==='cbox')o.w=18;snap();st.items.push(o);draw();ch()}}
  draw();ch();return st}
async function snapshot(st){const plan=(window.PLANS||[]).find(p=>p.id===st.plan);if(!plan)return '';const img=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=plan.img});if(!img)return '';
  const W=1100,H=Math.round(W*img.height/img.width);const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(img,0,0,W,H);drawOn(x,W,H,st.items);return c.toDataURL('image/jpeg',.85)}
window.ELEC={mount,drawOn,suggest,counts,text,snapshot};
})();

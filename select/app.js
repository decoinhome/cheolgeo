/* 데코인홈 인테리어 셀렉터 공용 엔진 */
const $=id=>document.getElementById(id);
const fmt=n=>(+n).toLocaleString('ko-KR');
const PHONE='01095822143',KAKAO='https://qr.kakao.com/talk/_aykN_NMcUx10JWBM3V1O8VlkbY-';
const PY=[['20','20평대 이하'],['30','30평대'],['40','40평대 이상'],['x','잘 모름']];
let C=null;const S={step:0,b:'전체',t:'전체',p:null,pick:{},home:{},py:null,show:30,q:'',photo:null};
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1700)}

/* ---------- 보내기 공용 ---------- */
function sendHTML(){return `<button class="btn kakao" id="bKakao">카카오톡으로 보내기 (사진 + 내용)</button>
   <p class="hint" style="text-align:center;margin-top:6px">선택 이미지가 내 폰에도 저장되고, 공유 창에서 <b>카카오톡 → 데코인홈</b>을 고르면 바로 전송돼요.</p>
   <div class="acts"><a class="btn p" id="bSms" href="#">문자 상담</a><a class="btn call2" href="tel:${PHONE}">전화하기</a></div>
   <a class="kfriend" href="${KAKAO}" target="_blank" rel="noopener">데코인홈 카카오톡 친구 추가하기 ›</a>
   <div class="acts"><button class="btn s" id="bCopy">내용 복사</button><button class="btn s" id="bSave">이미지 저장</button></div>
   <div class="note">최종 사이즈와 가격은 실측 후 안내됩니다. 상담 010-9582-2143</div>`}
function bindSend(getText,fname){
  const make=()=>html2canvas($('board'),{scale:2,backgroundColor:'#fff',useCORS:true});
  const dl=cv=>{const a=document.createElement('a');a.download=fname;a.href=cv.toDataURL('image/png');document.body.appendChild(a);a.click();a.remove()};
  $('bCopy').onclick=()=>{const s=getText();navigator.clipboard.writeText(s).then(()=>toast('복사했습니다'),()=>prompt('아래 글을 복사하세요',s))};
  $('bSave').onclick=()=>{toast('이미지 만드는 중…');make().then(cv=>{dl(cv);toast('저장했습니다')}).catch(()=>toast('저장 실패 — 화면을 캡처해 주세요'))};
  $('bSms').onclick=e=>{e.preventDefault();const ios=/iPhone|iPad|iPod/i.test(navigator.userAgent);location.href=`sms:${PHONE}${ios?'&':'?'}body=${encodeURIComponent(getText())}`};
  let prepared=null,ready=null;const btn=$('bKakao'),label=btn.textContent;
  const prep=()=>{prepared=null;const imgs=[...$('board').querySelectorAll('img')];ready=Promise.all(imgs.map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r})))
    .then(make).then(cv=>new Promise(r=>cv.toBlob(b=>r({cv,file:new File([b],fname,{type:'image/png'})}),'image/png'))).then(x=>{prepared=x;btn.textContent=label;return x});ready.catch(()=>{})};
  const fallback=cv=>{if(cv)dl(cv);toast('사진 저장·내용 복사 완료 — 카톡 채널에서 사진 첨부 + 붙여넣기 해 주세요');setTimeout(()=>window.open(KAKAO,'_blank'),1300)};
  setTimeout(prep,500);try{new MutationObserver(()=>{prepared=null;ready=null}).observe($('board'),{childList:true,subtree:true,characterData:true})}catch(e){}
  btn.onclick=()=>{const txt=getText();try{navigator.clipboard.writeText(txt).catch(()=>{})}catch(e){}
    if(!prepared){toast('사진 준비 중이에요… 잠시 후 한 번 더 눌러 주세요');btn.textContent='사진 준비 중…';if(!ready)prep();ready.then(()=>{btn.textContent='준비 완료 — 눌러서 카카오톡 보내기'}).catch(()=>{btn.textContent=label;fallback(null)});return}
    const f=prepared.file;
    if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],text:txt,title:'데코인홈 선택'}).then(()=>toast('보냈어요')).catch(e=>{if(e&&e.name==='AbortError')return;fallback(prepared.cv)})}
    else fallback(prepared.cv)};
}
/* ---------- 전체 모아보기 ---------- */
function renderCart(){
  document.title='데코인홈 전체 선택';$('tt').textContent='나의 전체 선택';$('ts').textContent='고른 공사를 한 장으로 모았어요';$('hub').style.display='none';$('app').style.display='none';
  const P=PLAN.get();const L=P?P.list.filter(k=>P.items[k]):[];const R=P?P.list.filter(k=>!P.items[k]):[];const w=$('cart');w.style.display='';
  if(!L.length){w.innerHTML='<div class="note">아직 저장된 선택이 없어요. 첫 화면에서 공사를 체크해 시작해 주세요.</div><a class="btn p" style="margin-top:12px" href="./">첫 화면으로</a>';return}
  const t=new Date(),dt=`${t.getFullYear()}.${String(t.getMonth()+1).padStart(2,'0')}.${String(t.getDate()).padStart(2,'0')}`;
  const sec=k=>{const it=P.items[k];return `<div class="c-sec"><div class="c-h"><b>${PLAN.NAMES[k]}</b><a href="${PLAN.href(k)}" data-html2canvas-ignore>다시 고르기</a></div>
    <div class="c-row"><img src="${it.img}"><div><div class="c-n">${it.n}</div><div class="c-s">${it.sub||''}</div>
    ${(it.rows||[]).map(r=>`<div class="c-r"><span>${r.l}</span>${r.v}</div>`).join('')}
    <div class="b-chips" style="margin-top:6px">${(it.rows||[]).filter(r=>r.img).map(r=>`<img src="${r.img}">`).join('')}</div></div></div></div>`};
  const home=[...new Set(L.map(k=>P.items[k].home).filter(Boolean))].join(' / ');
  w.innerHTML=`<div id="board"><div class="b-top"><div><div class="br">DECO IN HOME</div><b>우리 집 인테리어 선택 (${L.length}개 공사${R.length?` · ${R.length}개 남음`:''})</b></div><small>${dt}</small></div>
   ${home?`<div class="c-home">우리 집 · ${home}</div>`:''}<div class="c-sec pv"><div class="c-h"><b>우리 집 평면도에 입혀보기</b><small id="pvUsed"></small></div><div class="plpick sm" data-html2canvas-ignore>${(window.PLANS||[]).map(p=>`<button class="plb${P.plan===p.id?' on':''}" data-pl="${p.id}"><b>${p.g}</b></button>`).join('')}</div>${P.plan?'<canvas id="pvCv" style="width:100%;display:block;border-radius:10px;margin-top:8px"></canvas>':'<div class="note" style="margin:8px 0 0" data-html2canvas-ignore>위에서 우리 집과 비슷한 평면을 고르면, 고른 바닥·벽지·욕실 타일·문·에어컨 등을 평면도 위에 입혀 보여드려요.</div>'}</div>${L.map(sec).join('')}${R.map(k=>`<div class="c-sec" data-html2canvas-ignore><div class="c-h"><b>${PLAN.NAMES[k]}</b><a href="${PLAN.href(k)}">고르러 가기 →</a></div><div class="note" style="margin:6px 0 0">아직 안 골랐어요. 안 하실 거면 비워 두셔도 돼요.</div></div>`).join('')}
   <div class="b-foot">각 브랜드 정품 · 화면 색상은 실제와 다를 수 있어 실물 샘플로 확인합니다.<br>데코인홈 상담 010-9582-2143</div></div>
   <textarea class="txt" id="memo" rows="2" placeholder="메모 (원하는 공사 시기, 궁금한 점)"></textarea>${sendHTML()}
   <button class="skip" id="cartReset">처음부터 다시 하기</button>`;
  const text=()=>{let s=`[데코인홈 전체 선택 · ${L.length}개 공사]\n`;L.forEach(k=>{s+=`\n■ ${PLAN.NAMES[k]}\n`+P.items[k].text.split('\n').filter(x=>x.startsWith('·')).join('\n')+'\n'});const m=$('memo').value.trim();if(m)s+=`\n· 메모: ${m}\n`;return s+'\n※ 최종 사이즈·가격은 실측 후 안내'};
  w.querySelectorAll('.plb').forEach(b=>b.onclick=()=>{PLAN.setPlan(P.plan===b.dataset.pl?'':b.dataset.pl);renderCart()});
  if(P.plan&&$('pvCv'))PLANVIEW.draw($('pvCv'),P.plan,P).then(u=>{$('pvUsed').textContent=u.length?u.join(' · ')+' 입힘':''});
  bindSend(text,'데코인홈_전체선택.png');
  $('cartReset').onclick=()=>{if(confirm('저장한 선택을 모두 지울까요?')){PLAN.clear();location.href='./'}};
}
/* ---------- 대보기 ---------- */
const TR={r:{x:.1,y:.1,w:.8,h:.7}};
function tryOn(p){const g=C.groups.find(g=>g.k===C.tryon);const it=g&&pickOf(g);const src=it?it.img:p.img;
  const bg=new Image(),tx=new Image();let n=0;const done=()=>{if(++n<2)return;draw();bind()};bg.onload=done;tx.onload=done;bg.src=S.photo;tx.src=src;
  const cv=$('cv');
  function draw(hide){const sc=Math.min(1,1200/bg.width);cv.width=bg.width*sc;cv.height=bg.height*sc;const x=cv.getContext('2d');
    x.drawImage(bg,0,0,cv.width,cv.height);const R={x:TR.r.x*cv.width,y:TR.r.y*cv.height,w:TR.r.w*cv.width,h:TR.r.h*cv.height};
    x.save();x.beginPath();x.rect(R.x,R.y,R.w,R.h);x.clip();const tile=Math.max(60,cv.width/9);
    for(let yy=R.y;yy<R.y+R.h;yy+=tile)for(let xx=R.x;xx<R.x+R.w;xx+=tile)x.drawImage(tx,xx,yy,tile,tile);
    x.globalCompositeOperation='multiply';x.globalAlpha=.45;x.drawImage(bg,0,0,cv.width,cv.height);x.restore();
    if(!hide){x.strokeStyle='rgba(255,255,255,.9)';x.setLineDash([8,6]);x.lineWidth=2;x.strokeRect(R.x,R.y,R.w,R.h);x.setLineDash([]);
      [[R.x,R.y],[R.x+R.w,R.y],[R.x,R.y+R.h],[R.x+R.w,R.y+R.h]].forEach(([a,b])=>{x.beginPath();x.arc(a,b,Math.max(10,cv.width*.018),0,7);x.fillStyle='#3a3d44';x.fill();x.lineWidth=3;x.strokeStyle='#fff';x.stroke()})}}
  function snap(){draw(true);const u=cv.toDataURL('image/jpeg',.88);draw();const bi=document.querySelector('#board .b-photo img');if(bi)bi.src=u}
  function bind(){let mode=null,st=null;const pos=e=>{const b=cv.getBoundingClientRect();return{x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height}};
    cv.onpointerdown=e=>{const q=pos(e),r=TR.r,t=.06;const c=[['tl',r.x,r.y],['tr',r.x+r.w,r.y],['bl',r.x,r.y+r.h],['br',r.x+r.w,r.y+r.h]].find(([k,a,b])=>Math.abs(q.x-a)<t&&Math.abs(q.y-b)<t*cv.width/cv.height);
      mode=c?c[0]:(q.x>r.x&&q.x<r.x+r.w&&q.y>r.y&&q.y<r.y+r.h?'mv':null);st={q,r:{...r}};if(mode){cv.setPointerCapture(e.pointerId);e.preventDefault()}};
    cv.onpointermove=e=>{if(!mode)return;const q=pos(e),dx=q.x-st.q.x,dy=q.y-st.q.y,o=st.r,r=TR.r;
      if(mode==='mv'){r.x=o.x+dx;r.y=o.y+dy}if(mode[1]==='l'){r.x=Math.min(o.x+dx,o.x+o.w-.05);r.w=o.w-(r.x-o.x)}if(mode[1]==='r')r.w=Math.max(.05,o.w+dx);
      if(mode[0]==='t'){r.y=Math.min(o.y+dy,o.y+o.h-.05);r.h=o.h-(r.y-o.y)}if(mode[0]==='b')r.h=Math.max(.05,o.h+dy);draw()};
    cv.onpointerup=cv.onpointercancel=()=>{if(mode){mode=null;snap()}};snap()}
}
/* ---------- 허브 ---------- */
let hubPlan=(PLAN.get()||{}).plan||'';
function hub(){
  document.title='데코인홈 토탈 플래너';const sel=new Set();const P=PLAN.get();
  const draw=()=>{
  const PL=window.PLANS||[];
  $('hub').innerHTML=(P&&Object.keys(P.items||{}).length?`<a class="resume" href="?c=cart">저장한 선택 ${Object.keys(P.items).length}개 보기 ›</a>`:'')+`<div class="hubq">어떤 공사를 알아보세요?</div><p class="hint" style="margin:-6px 0 12px">여러 공사를 하시면 <b>✓ 체크</b>해서 한 번에 차례로 골라 보세요. 마지막에 한 장으로 모아 보낼 수 있어요.</p><div class="hub">${CATS.map(c=>`<div class="hc${c.soon?' soon':''}${sel.has(c.k)?' sel':''}"><a href="${c.href||'?c='+c.k}"><div class="ph"><img src="${c.img}" alt=""></div><div class="bd"><b>${c.n}</b><small>${c.d}</small><div class="bn">${c.br.map(x=>`<span>${x}</span>`).join('')}</div></div></a><button class="hchk" data-k="${c.k}" aria-label="체크">${sel.has(c.k)?'✓':'+'}</button></div>`).join('')}</div>
  ${sel.size&&PL.length?`<div class="hubq" style="margin-top:22px">우리 집 평면은? <small style="font-weight:500;color:#6b7280;font-size:13px">(선택 · 마지막에 평면도에 입혀 보여드려요)</small></div><div class="plpick">${PL.map(p=>`<button class="plb${hubPlan===p.id?' on':''}" data-pl="${p.id}"><img src="${p.img}" alt=""><b>${p.g}</b></button>`).join('')}</div>`:''}<div class="hubbar${sel.size?' on':''}"><div class="hubbar-in"><span>${sel.size?[...CATS].filter(c=>sel.has(c.k)).map(c=>c.n.replace(/ \(.+\)/,'')).join(' · '):''}</span><button class="btn p" id="planGo">체크한 ${sel.size}개 차례로 고르기 →</button></div></div>`;
  $('hub').querySelectorAll('.hchk').forEach(b=>b.onclick=e=>{e.preventDefault();const k=b.dataset.k;sel.has(k)?sel.delete(k):sel.add(k);draw()});
  $('hub').querySelectorAll('.plb').forEach(b=>b.onclick=()=>{hubPlan=hubPlan===b.dataset.pl?'':b.dataset.pl;draw()});
  if($('planGo'))$('planGo').onclick=()=>{const list=CATS.filter(c=>sel.has(c.k)).map(c=>c.k);if(!list.length)return;PLAN.start(list,hubPlan)};};
  draw();
  $('src').innerHTML='제품 사진·정보 출처: 영림·한샘 2026 카탈로그, 벽지 각 사 제품 이미지<br>데코인홈 · 상담 010-9582-2143';
}

/* ---------- 셀렉터 ---------- */
const STEPS=()=>['home','prod',...C.groups.map(g=>'g:'+g.k),'done'];
const SN=k=>k==='home'?'우리 집':k==='prod'?C.prodLabel||'제품':k==='done'?'확인':C.groups.find(g=>'g:'+g.k===k).t;
function W(){return +($('w')?.value||0)}function H(){return +($('h')?.value||0)}
const qOn=q=>!q||!q.when||(q.when.not?!q.when.not.includes(S.home[q.when.k]):(q.when.v||[]).includes(S.home[q.when.k]));
const pyOn=()=>C&&C.home&&C.home.py!==false&&qOn(C.home.pyWhen?{when:C.home.pyWhen}:null);
const selOpts=q=>{const v=S.home[q.k];if(!v)return[];const a=Array.isArray(v)?v:[v];return q.opts.filter(o=>a.includes(o[0]))};
const isOn=(q,v)=>{const x=S.home[q.k];return Array.isArray(x)?x.includes(v):x===v};
function homeTags(){const rec=[],avoid=[],why={};(C.home.qs||[]).forEach(q=>{if(!qOn(q))return;selOpts(q).forEach(o=>{const m=o[3]||{};(m.rec||[]).forEach(t=>{rec.push(t);why[t]=m.why||o[1]});(m.avoid||[]).forEach(t=>{avoid.push(t);why['!'+t]=m.whyNo||m.why||o[1]})})});return{rec,avoid,why}}
function judge(p){
  const w=W(),h=H();
  if(w&&p.w&&(w<p.w[0]||w>p.w[1]))return['d',`폭 ${fmt(w)}은 제작 범위(${p.w[0]?fmt(p.w[0]):''}~${fmt(p.w[1])}) 밖`];
  if(h&&p.h&&(h<p.h[0]||h>p.h[1]))return['d',`높이 ${fmt(h)}은 제작 범위(${p.h[0]?fmt(p.h[0]):''}~${fmt(p.h[1])}) 밖`];
  const {rec,avoid,why}=homeTags(),tg=p.tags||[];
  const bad=tg.find(t=>avoid.includes(t));if(bad)return['c',why['!'+bad]];
  const good=tg.find(t=>rec.includes(t));if(good)return['a',why[good]];
  if(rec.length||avoid.length||w)return['b',w&&p.w?'제작 범위 안':''];
  return[null,''];
}
const LV={a:'✓ 추천',b:'가능',c:'✕ 비추천',d:'어려움'};
function items(g,p){if(!p)return[];const sel=p.g&&p.g[g.k];if(sel===null||sel===false)return[];
  return g.items.filter(it=>(!it.b||it.b===p.b)&&(!Array.isArray(sel)||sel.includes(it.id))&&(!it.only||it.only.includes(p.t)||it.only.includes(p.id)))}

function boot(key){
  const s=document.createElement('script');s.src=`data/${key}.js?v=${Date.now()}`;s.onload=()=>{C=window.CFG;start()};s.onerror=()=>{toast('자료를 불러오지 못했어요');hub()};document.body.appendChild(s);
}
function start(){document.body.classList.toggle('fit',!!C.contain);
  document.title=`데코인홈 ${C.title}`;$('tt').textContent=C.title;$('ts').textContent=C.sub;$('hub').style.display='none';$('app').style.display='';
  $('src').innerHTML=(C.src||'')+'<br>데코인홈 · 상담 010-9582-2143';
  $('planTop').innerHTML=PLAN.strip(C.key);
  const st=STEPS();
  $('steps').innerHTML=`<button class="back" id="topBack" hidden>‹</button>`+st.map((k,i)=>`<button data-s="${i}"><b>${i+1}</b>${SN(k)}</button>`).join('');
  $('panes').innerHTML=st.map((k,i)=>`<section class="pane" id="pn${i}"></section>`).join('');
  document.querySelectorAll('#steps button[data-s]').forEach(b=>b.onclick=()=>go(+b.dataset.s));
  $('topBack').onclick=()=>history.back();$('prev').onclick=()=>history.back();
  $('next').onclick=()=>{if(S.step===st.length-1){S.p=null;S.pick={};go(0)}else go(S.step+1)};
  history.replaceState({step:0},'',location.search+'#1');
  window.onpopstate=e=>go((e.state&&e.state.step)||0,true);
  renderHome();go(0,true);
}
function pyHTML(){return `<div class="q" style="margin-top:18px">우리 집 평형은?</div><div class="opts" id="py">${PY.map(([v,t])=>`<button class="opt${S.py===v?' on':''}" data-v="${v}">${t}</button>`).join('')}</div>`}
function renderHome(){
  const pn=$('pn0'),hm=C.home||{};
  pn.innerHTML=`${hm.photo!==false?`<label class="upbtn"><input type="file" accept="image/*" id="photo" hidden><span id="upTxt">${hm.photoLabel||'우리 집 사진 올리기 (선택)'}</span></label><p class="hint" style="text-align:center;margin-top:6px">사진은 이 기기 안에서만 쓰이고 서버에 올라가지 않아요. 마지막 보드에 같이 담겨요.</p><img id="phPrev" style="display:${S.photo?'':'none'}" src="${S.photo||''}">`:''}
  ${pyOn()&&!hm.pyAfter?pyHTML():''}
  ${hm.size?`<div class="q" style="margin-top:18px">${hm.size.q||'사이즈 (알면 입력)'}</div><p class="hint">${hm.size.hint||''}</p><div class="wbox"><label><small>${hm.size.w||'가로 (mm)'}</small><input id="w" inputmode="numeric" placeholder="예) 900"></label>${hm.size.h!==false?`<label><small>${hm.size.h||'높이 (mm)'}</small><input id="h" inputmode="numeric" placeholder="예) 2100"></label>`:''}</div>`:''}
  ${(hm.qs||[]).filter(qOn).map(q=>`<div class="q" style="margin-top:20px">${q.q}</div>${q.hint?`<p class="hint">${q.hint}</p>`:''}<div class="opts" data-q="${q.k}">${q.opts.map(([v,t,sm])=>`<button class="opt${isOn(q,v)?' on':''}" data-v="${v}">${t}${sm?`<small>${sm}</small>`:''}</button>`).join('')}</div>${selOpts(q).filter(o=>o[3]&&o[3].input).map(o=>`<input class="optin" data-k="${q.k}_${o[0]}" placeholder="${o[3].input}" value="${(S.home[q.k+'_'+o[0]]||'').replace(/"/g,'&quot;')}">`).join('')}${hm.pyAfter===q.k&&pyOn()?pyHTML():''}`).join('')}
  <div class="rec" id="recBox"></div>`;
  pn.querySelectorAll('.optin').forEach(i=>i.oninput=()=>{S.home[i.dataset.k]=i.value;upd()});
  pn.querySelectorAll('#py .opt').forEach(b=>b.onclick=()=>{S.py=b.dataset.v;renderHome()});
  pn.querySelectorAll('.opts[data-q] .opt').forEach(b=>b.onclick=()=>{const k=b.parentNode.dataset.q,v=b.dataset.v,q=hm.qs.find(x=>x.k===k);if(q.multi){let a=Array.isArray(S.home[k])?[...S.home[k]]:[];if(a.includes(v))a=a.filter(x=>x!==v);else if(v===q.all)a=[v];else{a=a.filter(x=>x!==q.all);a.push(v)}S.home[k]=a.length?a:null}else S.home[k]=S.home[k]===v?null:v;renderHome()});
  ['w','h'].forEach(k=>{const el=$(k);if(!el)return;el.value=S[k]||'';el.oninput=()=>{el.value=el.value.replace(/\D/g,'');S[k]=el.value;recBox()}});
  if($('photo'))$('photo').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=ev=>{const im=new Image();im.onload=()=>{const cv=document.createElement('canvas'),sc=Math.min(1,1400/im.width);cv.width=im.width*sc;cv.height=im.height*sc;cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);S.photo=cv.toDataURL('image/jpeg',.85);renderHome();toast('사진을 넣었어요')};im.src=ev.target.result};r.readAsDataURL(f)};
  recBox();upd();
}
function recBox(){const el=$('recBox');if(!el)return;const L=C.products.map(p=>[p,judge(p)]);const a=L.filter(x=>x[1][0]==='a'),d=L.filter(x=>x[1][0]==='d');
  const {rec}=homeTags();if(!rec.length&&!W()){el.innerHTML='';return}
  const tips=(C.home.qs||[]).filter(qOn).flatMap(q=>selOpts(q).map(o=>o[3]&&o[3].tip)).filter(Boolean);
  el.innerHTML=`<b class="t">우리 집 추천</b>${tips.map(t=>`· ${t}`).join('<br>')}<div style="margin-top:6px;font-weight:700"><span style="color:#15803d">추천 ${a.length}개</span>${d.length?` · <span style="color:#b91c1c">사이즈 밖 ${d.length}개</span>`:''}</div>`}
const nq=v=>(v||'').toString().toLowerCase().replace(/[\s·()\/_]/g,'');
let HAY=null;function hay(p){if(!HAY){HAY={};C.products.forEach(x=>HAY[x.id]=[x.n,x.b,x.t,x.d,x.code,x.spec,...(x.tags||[]).map(t=>({white:'화이트흰색',warm:'베이지',gray:'그레이회색',dark:'다크',color:'컬러',pattern:'패턴',plain:'무지'}[t]||t))].join(' '));
  C.groups.forEach(g=>g.items.forEach(it=>(it.only||[]).forEach(o=>{if(HAY[o]!=null)HAY[o]+=' '+it.n+' '+(it.s||'')})));for(const k in HAY)HAY[k]=nq(HAY[k])}return HAY[p.id]||''}
function renderProd(){
  const pn=$('pn1');const brands=['전체',...new Set(C.products.map(p=>p.b))];
  const types=['전체',...new Set(C.products.filter(p=>S.b==='전체'||p.b===S.b).map(p=>p.t))];if(!types.includes(S.t))S.t='전체';
  const rank={a:0,b:1,null:2,c:3,d:4};
  const RT=homeTags().rec;const sc=p=>(p.tags||[]).filter(t=>RT.includes(t)).length;
  const BIG=C.products.length>20,q=BIG?nq(S.q):'';
  let L=C.products.filter(p=>(S.b==='전체'||p.b===S.b)&&(S.t==='전체'||p.t===S.t)&&(!q||hay(p).includes(q))).map((p,i)=>({p,i,j:judge(p),m:sc(p)})).sort((x,y)=>(rank[x.j[0]]-rank[y.j[0]])||(y.m-x.m)||x.i-y.i);
  const tot=L.length;L=L.slice(0,S.show);
  pn.innerHTML=`<div class="q">${C.prodQ||'어떤 제품이 좋으세요?'}</div><p class="hint">${C.prodHint||'사진을 눌러 고르세요.'} (${tot}개)</p>
  ${BIG?`<div class="srch"><input id="pq" type="search" inputmode="search" placeholder="품번·이름·색으로 찾기 (예: ${C.products[C.products.length-1].n})" value="${(S.q||'').replace(/"/g,'&quot;')}">${S.q?'<button id="pqx" aria-label="지우기">✕</button>':''}</div>`:''}
  ${brands.length>2?`<div class="brands">${brands.map(b=>`<button class="cat${S.b===b?' on':''}" data-b="${b}">${b}</button>`).join('')}</div>`:''}
  <div class="cats">${types.map(t=>`<button class="cat${S.t===t?' on':''}" data-t="${t}">${t}</button>`).join('')}</div>
  <div class="grid${C.tall?' tall':''}${C.wide?' wide':''}">${L.map(({p,j})=>`<button class="card${S.p===p?' on':''}${j[0]==='d'?' dim':''}${j[0]?' j-'+j[0]:''}" data-id="${p.id}">${j[0]?`<span class="st ${j[0]}">${LV[j[0]]}</span>`:''}<span class="chk">✓</span>
   <div class="ph${C.contain?' ct':''}"><img loading="lazy" src="${p.img}" alt=""></div><div class="bd"><div class="ct">${p.b} · ${p.t}</div><h3>${p.n}</h3>${p.d?`<div class="rg">${p.d}</div>`:''}${j[1]?`<div class="why">${j[1]}</div>`:''}</div></button>`).join('')}</div>
  ${!tot?`<div class="note">${q?`'${S.q}'에 맞는 제품이 없어요. 품번 일부만 넣어 보거나 브랜드를 '전체'로 바꿔 보세요.`:'조건에 맞는 제품이 없어요.'}</div>`:''}
  ${tot>S.show?`<button class="more" id="more">더 보기 (${tot-S.show}개 남음)</button>`:''}`;
  pn.querySelectorAll('.brands .cat').forEach(b=>b.onclick=()=>{S.b=b.dataset.b;S.show=30;renderProd()});
  pn.querySelectorAll('.cats .cat').forEach(b=>b.onclick=()=>{S.t=b.dataset.t;S.show=30;renderProd()});
  if($('more'))$('more').onclick=()=>{S.show+=30;renderProd()};
  if($('pq')){const el=$('pq');let tm;el.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>{S.q=el.value;S.show=30;renderProd();const e=$('pq');e.focus();e.setSelectionRange(e.value.length,e.value.length)},250)};
    el.onkeydown=e=>{if(e.key==='Enter')el.blur()};if($('pqx'))$('pqx').onclick=()=>{S.q='';S.show=30;renderProd()}}
  pn.querySelectorAll('.card').forEach(b=>b.onclick=()=>{const p=C.products.find(x=>x.id===b.dataset.id);
    if(judge(p)[0]==='d')toast('사이즈가 맞지 않을 수 있어요 — 상담 때 확인');
    if(S.p!==p){S.p=p;S.pick={};C.groups.forEach(g=>{const it=items(g,p);const dv=p.def&&p.def[g.k];if(dv&&it.find(x=>x.id===dv))S.pick[g.k]=dv;else if(it.length===1)S.pick[g.k]=it[0].id})}
    renderProd();upd();setTimeout(()=>go(2),200)});
}
function hero(){const p=S.p;return `<div class="sel-hero"><img src="${p.img}"><div><b>${p.n}</b><small>${p.b} · ${p.t}${p.d?' · '+p.d:''}</small>${p.spec?`<small>${p.spec}</small>`:''}</div></div>`}
function renderGroup(i){
  const g=C.groups[i-2],pn=$('pn'+i),p=S.p;if(!p){pn.innerHTML='';return}
  const L=items(g,p);
  if(!L.length){pn.innerHTML=hero()+`<div class="q">${g.t}</div><p class="hint">이 제품은 ${g.t}을(를) 따로 고르지 않아요. 다음으로 넘어가세요.</p>`;return}
  const cats=[...new Set(L.map(x=>x.cat||''))],GB=L.length>24;
  pn.innerHTML=hero()+`<div class="q">${g.t}</div><p class="hint">${g.hint||''}</p>`+(GB?`<div class="srch"><input id="gq${i}" type="search" placeholder="${g.t} ${L.length}개 중 이름·품번으로 찾기"></div><div class="note" id="gn${i}" hidden>맞는 ${g.t}이(가) 없어요.</div>`:'')+cats.map(c=>`${c?`<div class="gcat">${c}</div>`:''}<div class="sw">${L.filter(x=>(x.cat||'')===c).map(x=>`<button class="swb ${g.shape||''}${S.pick[g.k]===x.id?' on':''}" data-id="${x.id}"><img loading="lazy" src="${x.img}"><b>${x.n}</b>${x.s?`<small>${x.s}</small>`:''}</button>`).join('')}</div>`).join('')
   +(g.note?`<div class="note">${g.note}</div>`:'')+`<button class="skip" id="sk${i}">상담 때 정할게요 (건너뛰기)</button>`;
  pn.querySelectorAll('.swb').forEach(b=>b.onclick=()=>{S.pick[g.k]=b.dataset.id;renderGroup(i);upd();setTimeout(()=>go(i+1),180)});
  $('sk'+i).onclick=()=>{S.pick[g.k]='__skip';go(i+1)};
  if(GB)$('gq'+i).oninput=e=>{const q=nq(e.target.value);let n=0;
    pn.querySelectorAll('.swb').forEach(b=>{const it=L.find(x=>x.id===b.dataset.id);const ok=!q||nq([it.n,it.s,it.cat,it.id].join(' ')).includes(q);b.hidden=!ok;if(ok)n++});
    pn.querySelectorAll('.sw').forEach(w=>{const any=[...w.children].some(c=>!c.hidden);w.hidden=!any;const h=w.previousElementSibling;if(h&&h.classList.contains('gcat'))h.hidden=!any});
    $('gn'+i).hidden=n>0};
}
function pickOf(g){const id=S.pick[g.k];if(!id||id==='__skip')return null;return g.items.find(x=>x.id===id)}
function homeTxt(){return [pyOn()&&S.py&&PY.find(x=>x[0]===S.py)[1],...(C.home.qs||[]).filter(qOn).map(q=>selOpts(q).map(o=>{const t=(S.home[q.k+'_'+o[0]]||'').trim();return o[3]&&o[3].input&&t?`${o[1]}(${t})`:o[1]}).join('+'))].filter(Boolean).join(' · ')}
function selText(){const p=S.p,j=judge(p);let s=`[데코인홈 ${C.title.replace(' 셀렉터','')} 선택]\n`;
  const h=homeTxt();if(h)s+=`· 우리 집: ${h}\n`;if(W()||H())s+=`· 사이즈: ${W()||'-'} × ${H()||'-'} mm\n`;
  s+=`· ${C.prodLabel||'제품'}: ${p.b} ${p.n} (${p.t})${j[0]?' — '+LV[j[0]]:''}\n`;
  C.groups.forEach(g=>{const it=pickOf(g);if(items(g,p).length)s+=`· ${g.t}: ${it?it.n+(it.s?' / '+it.s:''):'상담 때 결정'}\n`});
  const m=$('memo')?.value.trim();if(m)s+=`· 메모: ${m}\n`;return s+`\n※ 최종 사이즈·가격은 실측 후 안내`}
function renderDone(i){const pn=$('pn'+i),p=S.p;if(!p){pn.innerHTML='';return}const j=judge(p);
  const t=new Date(),dt=`${t.getFullYear()}.${String(t.getMonth()+1).padStart(2,'0')}.${String(t.getDate()).padStart(2,'0')}`;
  const rows=C.groups.filter(g=>items(g,p).length).map(g=>{const it=pickOf(g);return `<div class="b-row"><div class="l">${g.t}</div><div class="v">${it?`${it.n}${it.s?`<small>${it.s}</small>`:''}`:'<small>상담 때 결정</small>'}</div></div>`}).join('');
  const chips=C.groups.map(pickOf).filter(Boolean).map(it=>`<img src="${it.img}">`).join('');
  const TRY=C.tryon&&S.photo;
  pn.innerHTML=(TRY?`<div class="q">우리 집에 대보기</div><p class="hint">네모의 <b>모서리 동그라미</b>를 끌어 벽 위치에 맞춰 주세요. 가운데를 끌면 통째로 움직여요.</p><div style="background:#111;border-radius:14px;overflow:hidden;margin:10px 0 16px;touch-action:none"><canvas id="cv" style="width:100%;display:block;touch-action:none"></canvas></div>`:(C.tryon?`<div class="note" style="margin:0 0 14px">첫 단계에서 <b>우리 집 벽 사진</b>을 올리면 고른 ${C.tryLabel||'제품'}을 사진 위에 대볼 수 있어요.</div>`:''))+`<div id="board"><div class="b-top"><div><div class="br">DECO IN HOME</div><b>나의 ${C.title.replace(' 셀렉터','')} 선택</b></div><small>${dt}</small></div>
   <div class="b-main${C.wide?' wide':''}"><img src="${p.img}"><div class="b-info"><div class="b-row"><div class="l">${C.prodLabel||'제품'}</div><div class="v">${p.n}<small>${p.b} · ${p.t}${p.d?' · '+p.d:''}</small></div></div>${rows}
   ${chips?`<div class="b-row"><div class="b-chips">${chips}</div></div>`:''}
   ${homeTxt()||W()?`<div class="b-row"><div class="l">우리 집</div><div class="v">${homeTxt()||''}${W()||H()?`<small>사이즈 ${W()||'-'} × ${H()||'-'} mm</small>`:''}${j[0]?`<small>${LV[j[0]]}${j[1]?' · '+j[1]:''}</small>`:''}</div></div>`:''}</div></div>
   ${S.photo?`<div class="b-photo"><div class="b-row"><div class="l">우리 집 사진</div></div><img src="${S.photo}"></div>`:''}
   <div class="b-foot">${p.b} 정품 · 화면 색상은 실제와 다를 수 있어 실물 샘플로 확인합니다.<br>데코인홈 상담 010-9582-2143</div></div>
   <textarea class="txt" id="memo" rows="2" placeholder="메모 (원하는 점, 궁금한 점)"></textarea>${PLAN.nextBtn(C.key)}${sendHTML()}`;
  if(TRY)tryOn(p);
  bindSend(selText,`데코인홈_${C.key}_${p.n.replace(/[^\w가-힣-]/g,'')}.png`);
  PLAN.bindNext(C.key,()=>({n:p.n,sub:`${p.b} · ${p.t}`,img:p.img,home:homeTxt(),text:selText(),ans:JSON.parse(JSON.stringify(S.home)),
    rows:C.groups.filter(g=>items(g,p).length).map(g=>{const it=pickOf(g);return {l:g.t,v:it?it.n+(it.s?' · '+it.s:''):'상담 때 결정',img:it?it.img:''}})}));
}
function upd(){const st=STEPS(),last=st.length-1;
  document.querySelectorAll('#steps button[data-s]').forEach((b,i)=>{b.classList.toggle('on',i===S.step);const k=st[i];const done=k==='home'?!!(S.py||W()||Object.values(S.home).some(Boolean)):k==='prod'?!!S.p:k.startsWith('g:')?!!S.pick[k.slice(2)]:false;b.classList.toggle('done',i!==S.step&&done);b.classList.toggle('na',naStep(k))});
  const parts=[S.p&&S.p.n,...C.groups.map(pickOf).filter(Boolean).map(x=>x.n)].filter(Boolean);
  $('mini').innerHTML=`<b>${parts.length?parts.join(' · '):S.step===0?(homeTxt()||'우리 집 정보를 알려주세요'):'제품을 골라 주세요'}</b>${S.step+1}단계 / ${st.length}`;
  $('prev').style.display=S.step?'':'none';$('topBack').hidden=!S.step;
  $('next').textContent=S.step===last?'처음으로':S.step===0&&!homeTxt()&&!W()?'건너뛰기':'다음';
  $('next').disabled=S.step===1&&!S.p;
}
const naStep=k=>!!(S.p&&k&&k.startsWith('g:')&&!items(C.groups.find(g=>'g:'+g.k===k),S.p).length);
function go(i,fromPop){const st=STEPS();if(i>1&&!S.p){toast('먼저 제품을 골라 주세요');i=1}
  {const dir=i>=S.step?1:-1;while(i>1&&i<st.length-1&&naStep(st[i]))i+=dir;}
  if(!fromPop&&i!==S.step)history.pushState({step:i},'',`${location.search}#${i+1}`);
  S.step=i;st.forEach((k,n)=>$('pn'+n).classList.toggle('on',n===i));
  const k=st[i];if(k==='home')renderHome();else if(k==='prod')renderProd();else if(k==='done')renderDone(i);else renderGroup(i);
  upd();window.scrollTo({top:0,behavior:'smooth'})}

const key=new URLSearchParams(location.search).get('c');
if(key==='cart')renderCart();else if(key)boot(key);else hub();

(()=>{try{localStorage.removeItem('dih_staff')}catch(e){}})(); /* 직원 모드 없앰(2026-12-07) */
/* 데코인홈 인테리어 셀렉터 공용 엔진 */
const $=id=>document.getElementById(id);
const fmt=n=>(+n).toLocaleString('ko-KR');
const IS_MOB=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
function goSMS(t){window.__lastSms=t;const mob=IS_MOB;if(!mob){try{navigator.clipboard.writeText(t)}catch(e){}toast('요청 내용을 복사했어요 — 열리는 카카오톡 1:1 채팅에 붙여넣기만 해 주세요');openKakao();return}const ios=/iPhone|iPad|iPod/i.test(navigator.userAgent);location.href=`sms:${PHONE}${ios?'&':'?'}body=${encodeURIComponent(t)}`}
const PHONE='01095822143',KAKAO='https://qr.kakao.com/talk/_aykN_NMcUx10JWBM3V1O8VlkbY-';
/* KAKAO = 데코인홈 카카오톡 1:1 채팅(대표님 확인 2026-12-11: 채널 대신 1:1 채팅으로 연결) */
function openKakao(){let w=null;try{w=window.open(KAKAO,'_blank')}catch(e){}if(w)return;if(IS_MOB){location.href=KAKAO;return}let b=document.getElementById('kkBar');if(!b){b=document.createElement('div');b.id='kkBar';b.style.cssText='position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:9999;background:#fff8d6;border:2px solid #f2d14b;border-radius:16px;padding:14px 18px;box-shadow:0 6px 24px rgba(0,0,0,.12);display:flex;gap:12px;align-items:center;font-size:17px;color:#333;max-width:92vw';document.body.appendChild(b)}b.innerHTML='<span>새 창이 막혔어요</span><a href="'+KAKAO+'" target="_blank" rel="noopener" style="background:#fee500;color:#191919;font-weight:700;border-radius:12px;padding:14px 20px;min-height:52px;display:inline-flex;align-items:center;text-decoration:none">카카오톡 1:1 채팅 열기</a><button type="button" aria-label="닫기" style="min-width:52px;min-height:52px;border:0;background:#f1f1f1;border-radius:12px;font-size:20px">✕</button>';b.querySelector('a').onclick=()=>b.remove();b.querySelector('button').onclick=()=>b.remove()}
const PY=[['20','20평대 이하'],['30','30평대'],['40','40평대 이상'],['x','잘 모름']];
let C=null;const S={step:0,b:'전체',t:'전체',p:null,pick:{},home:{},py:null,show:30,q:'',photo:null};
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1700)}

/* ---------- 보내기 공용 ---------- */
function sendHTML(){return `<div class="acts"><button class="btn kakao" id="bKakao" style="flex:2">카카오톡으로 보내기</button><a class="btn call2" href="tel:${PHONE}" style="flex:1">전화하기</a></div><button type="button" class="btn s xls-btn" id="bXls">고른 자재 엑셀(CSV)로 저장</button>
   <details class="sendmore"><summary>다른 방법으로 보내기</summary><div class="acts"><a class="btn p" id="bSms" href="#">문자 상담</a><button class="btn s" id="bCopy">내용 복사</button><button class="btn s" id="bSave">이미지 저장</button></div><a class="kfriend" href="${KAKAO}" target="_blank" rel="noopener">데코인홈 카카오톡 친구 추가하기 ›</a></details>
   <div class="note">최종 사이즈와 가격은 실측 후 안내됩니다. 상담 010-9582-2143</div>`}
function bindSend(getText,fname){
  const make=()=>html2canvas($('board'),{scale:2,backgroundColor:'#fff',useCORS:true});
  const dl=cv=>{const a=document.createElement('a');a.download=fname;a.href=cv.toDataURL('image/png');document.body.appendChild(a);a.click();a.remove()};
  $('bCopy').onclick=()=>{const s=getText();navigator.clipboard.writeText(s).then(()=>toast('복사했습니다'),()=>prompt('아래 글을 복사하세요',s))};
  $('bSave').onclick=()=>{toast('이미지 만드는 중…');make().then(cv=>{dl(cv);toast('저장했습니다')}).catch(()=>toast('저장 실패 — 화면을 캡처해 주세요'))};
  $('bSms').onclick=e=>{e.preventDefault();const t0=getText();goSMS(t0+(window.__shLink&&!t0.includes(window.__shLink)?'\n\n▶ 제가 고른 제안서: '+window.__shLink:''))};
  let prepared=null,ready=null;const btn=$('bKakao'),label=btn.textContent;
  const prep=()=>{prepared=null;const imgs=[...$('board').querySelectorAll('img')];ready=Promise.all(imgs.map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r})))
    .then(make).then(cv=>new Promise(r=>cv.toBlob(b=>r({cv,file:new File([b],fname,{type:'image/png'})}),'image/png'))).then(x=>{prepared=x;btn.textContent=label;return x});ready.catch(()=>{})};
  const fallback=cv=>{if(cv)dl(cv);toast(cv?'사진 저장·내용 복사 완료 — 카톡 1:1 채팅에서 사진 첨부 + 붙여넣기 해 주세요':'내용을 복사했어요 — 열리는 카카오톡 1:1 채팅 창에 붙여넣기만 해 주세요');openKakao()};
  setTimeout(prep,500);try{new MutationObserver(()=>{prepared=null;ready=null}).observe($('board'),{childList:true,subtree:true})}catch(e){}
  btn.onclick=()=>{const t0=getText();const txt=t0+(window.__shLink&&!t0.includes(window.__shLink)?'\n\n▶ 제가 고른 제안서: '+window.__shLink:'');try{navigator.clipboard.writeText(txt).catch(()=>{})}catch(e){}
    if(!prepared){if(IS_MOB&&navigator.share){navigator.share({title:'데코인홈 제안서',text:txt}).then(()=>toast('보냈어요')).catch(e=>{if(!e||e.name!=='AbortError')fallback(null)});return}fallback(null);return}
    if(!prepared){toast('사진 준비 중이에요… 잠시 후 한 번 더 눌러 주세요');btn.textContent='사진 준비 중…';if(!ready)prep();ready.then(()=>{btn.textContent='준비 완료 — 눌러서 카카오톡 보내기'}).catch(()=>{btn.textContent=label;fallback(null)});return}
    const f=prepared.file;
    if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],text:txt,title:'데코인홈 선택'}).then(()=>toast('보냈어요')).catch(e=>{if(e&&e.name==='AbortError')return;fallback(prepared.cv)})}
    else fallback(prepared.cv)};
}
const GAL=[['elec/u1.jpg','거실 간접조명·실링팬'],['elec/u3.jpg','우물천장 간접조명'],['elec/u2.jpg','거실 조명 시공'],['curtain/main.jpg','거실 쉬폰 커튼'],['curtain/double.jpg','겉커튼 + 속커튼'],['curtain/combi.jpg','콤비 블라인드']];
const FLOW=[['상담','지금 이 제안서로 원하는 것을 정리해요'],['쇼룸 샘플 확인','가까운 쇼룸에서 색·재질을 실물로 봐요'],['실측','현장을 재서 정확한 사이즈를 확인해요'],['최종 견적','실측 사이즈로 금액을 확정해 안내해요'],['시공','일정에 맞춰 공사를 진행해요'],['사후 관리','블라인드는 시공 후 5년 무상 A/S를 보장해요']];
const FAQ=[['금액은 언제 알 수 있나요?','쇼룸 상담 때 고르신 자재와 대략 사이즈로 먼저 안내하고, 실측한 사이즈로 최종 금액을 확정해요. 최종 금액은 계약 전에 항목별로 먼저 확인하실 수 있어요.'],['왜 화면에서 바로 금액을 안 보여 주나요?','철거하고 나서야 보이는 배관·방수·바닥 상태처럼 집마다 숨은 공사가 달라서예요. 알려 주신 예산대에 맞춰 구성을 조정해 제안드리고, 실측과 현장 확인 후 항목별 금액을 계약 전에 먼저 보여 드려요.'],['사진과 실제 색이 다르지 않나요?','화면은 모니터마다 색이 달라 보일 수 있어요. 그래서 쇼룸에서 실물 샘플로 꼭 확인하고 정해요.'],['살면서도 공사할 수 있나요?','공사 종류와 집 상황에 따라 달라요. 상담 때 현장을 보고 가능한 방법과 일정을 안내해 드려요.'],['한 가지 공사만 해도 되나요?','네. 이 제안서에서 필요 없는 공사는 바꾸기로 빼거나, 원하는 공사만 골라 상담하실 수 있어요.'],['어디서 상담받을 수 있나요?','창원본점·진주·부산·양산 직영점 쇼룸에서 상담해요. 문자·전화·카카오톡으로 먼저 문의하셔도 돼요.']];
const GUIDE=[['공사 순서','현장 확인·상담 → 관리사무소 공사 신고·이웃 동의 → 필요한 곳만 철거 → 목공(천장·우물·커튼박스) → 전기 배선·조명 → 필름·도배 → 바닥재 → 주방·욕실 교체 → 커튼·블라인드 → 입주청소·마지막 점검'],['욕실: 덧방 vs 전체 철거','덧방은 기존 타일 위에 붙여 비용·기간을 줄여요. 욕실이 조금 좁아지고 방수는 기존 상태에 따라요. 전체 철거는 방수를 새로 하고 배관 상태도 확인할 수 있어 오래된 욕실에 권해요.'],['아껴도 되는 곳 / 아끼면 안 되는 곳','아껴도 되는 곳: 몰딩 디자인, 작은 방 벽지 등급, 수납 가구 수량. 아끼면 안 되는 곳: 방수, 전기 배선, 바닥 평탄 작업, 조명 위치 계획.'],['계약 전 꼭 확인','견적서에 브랜드·수량·단가가 항목별로 있는지, 추가 공사가 생기면 어떻게 협의하는지, 하자보수 기간, 결제 일정과 입금 계좌 명의를 확인하세요.'],['입주 일정 잡는 법','주방 가구처럼 제작 기간이 있는 공사가 있어 일정은 상담 때 공사 범위에 맞춰 잡아 드려요. 커튼·블라인드는 창 사이즈로 미리 주문하면 입주 날 바로 달 수 있어요.']];
const SHOPS=['창원본점','진주 직영점','부산 직영점','양산 직영점'];
const SC=['예산 범위 확인','이사·입주일 확인','함께 정할 가족(결정권자) 확인','쇼룸 샘플 확인 일정','실측 일정 잡기','최종 견적 전달','고객이 원하는 우선순위 1가지 확인'];
function staffHTML(){return `<div class="staff" data-html2canvas-ignore><div class="staff-h"><b>직원 상담 모드</b><span id="scN"></span><button type="button" id="scOff">끄기</button></div><p>이 기기에만 저장돼요. 고객 화면에는 보이지 않아요.</p><button type="button" id="scSend" class="sc-send">📨 고객에게 오늘 상담 요약 보내기</button><details class="sc-det"><summary>상담 체크리스트 (직원용)</summary>${SC.map((t,i)=>`<label><input type="checkbox" data-sc="c${i}"> ${t}</label>`).join('')}</details><div class="staff-r"><span>다음 연락일</span><input type="date" id="scDate"></div><textarea id="scMemo" rows="2" placeholder="상담 메모 (고객 이름·번호는 적지 마세요)"></textarea><button type="button" id="scCk" class="sc-ck">📋 공사 체크리스트 175항목 열기</button></div>`}
const RQ=[['bud','예산',['1천만 원 이하','1~2천만 원','2~3천만 원','3천만 원 이상','상담 후 정할게요']],['when','공사 희망 시기',['1개월 안','1~3개월','3개월 이후','아직 미정']],['how','연락 방법',['전화','문자','카카오톡']]];
/* ---------- 전체 모아보기 ---------- */
const POS={cheolgeo:'집 전체 · 철거',floor:'집 전체 · 바닥',wall:'집 전체 · 벽',panel:'거실 · TV벽',light:'거실 · 천장',curtain:'거실·방 · 창',door:'방 · 방문',jungmun:'현관 · 중문',kitchen:'주방 · 도어·상판',film:'문·몰딩 · 표면',bath:'욕실',storage:'방 · 수납',window:'창 · 창호',aircon:'천장 · 냉난방'};
/* 정확한 평면(mm) 3D — 견적 프로그램 꾸미기를 보기 전용(금액 없음)으로 띄움 */
const DECO3D={ok:false,ld(src){return new Promise((y,n)=>{const e=document.createElement('script');e.src=src;e.onload=y;e.onerror=()=>n(new Error('불러오기 실패'));document.head.append(e)})},
 fl(it){const n=(it&&it.n||'')+' '+(it&&it.sub||'');return /헤링본/.test(n)?'b_herr':/월넛/.test(n)?'walnut':/포세린|타일/.test(n)?'tile':/장판/.test(n)?'vinyl':/강화/.test(n)?'lam':/그레이|스톤/.test(n)?'gray':/화이트/.test(n)?'b_hs_white':it?'kang':null},
 wm(it){const n=(it&&it.n||'')+' '+(it&&it.sub||'');return !it?null:/합지/.test(n)?'hap':/페인트/.test(n)?'paint':'silk'},
 wc(it){const n=(it&&it.n||'')+' '+(it&&it.sub||'');return /그레이지/.test(n)?'greige':/그레이/.test(n)?'lgray':/베이지/.test(n)?'beige':/아이보리/.test(n)?'ivory':'white'},
 async open(P){if(!this.ok){await this.ld('deco/deco_prices.js');await this.ld('deco/deco.js');this.ok=true}if(!window.__decoOpen)throw new Error('3D 준비 안 됨');
  const I=P.items||{};window.__decoOpen();window.__decoSeed&&window.__decoSeed({jm:I.jungmun?JSON.stringify([I.jungmun.n,I.jungmun.sub,(I.jungmun.rows||[]).map(r=>r.l+' '+r.v)]):'',plan:P.plan||'84A',floor:this.fl(I.floor),wm:this.wm(I.wall),wc:this.wc(I.wall),win:I.curtain?((curOpt(I)||{}).kind==='blind'?'bl':'cur'):null});window.__decoOpen()}};
/* 우리 집 사진에 입혀 보기 — 고객이 올린 사진(폰 안에서만 사용, 전송 안 함)에 정면 벽·창 위치만 맞추면 바닥·벽·커튼을 입힘 */
const MYPH={src:null,mode:'liv',b:[330,380,670,640],w:[380,400,620,620],
 Q:{door:[[[360,230],[640,230],[640,930],[360,930]]],kit:[[[80,120],[920,120],[920,380],[80,380]],[[80,600],[920,600],[920,900],[80,900]]],wall:[[[250,80],[750,80],[750,700],[250,700]],[[0,0],[250,80],[250,700],[0,900]]]},
 M:[['liv','거실','바닥·벽·커튼'],['door','현관','중문'],['kit','주방','싱크대 필름'],['wall','방','도배']],
 tip:{liv:'갈색 네모는 <b>정면 벽</b>, 파란 네모는 <b>창문</b>에 모서리를 끌어 맞춰 주세요.',door:'네 점을 <b>중문 들어갈 자리</b>(현관 문틀) 모서리에 맞춰 주세요.',kit:'1번은 <b>상부장</b>, 2번은 <b>하부장</b> 문짝 모서리에 맞춰 주세요.',wall:'1번은 <b>정면 벽</b>, 2번은 <b>옆 벽</b> 모서리에 맞춰 주세요. 쓰지 않는 칸은 작게 줄이면 돼요.'},
 html(){return `<div class="myph"><div class="myph-m">${this.M.map(m=>`<button type="button" data-mm="${m[0]}" class="${this.mode===m[0]?'on':''}"><b>${m[1]}</b><small>${m[2]}</small></button>`).join('')}</div><label class="myph-up">우리 집 ${(this.M.find(m=>m[0]===this.mode)||[])[1]} 사진 올리기<input type="file" accept="image/*" id="myphF" hidden></label><p class="myph-n">사진은 이 기기 안에서만 쓰이고 어디에도 보내지 않아요.</p><div id="myphEd"${this.src?'':' hidden'}><div class="myph-box" id="myphBox"><img id="myphImg" alt="올린 사진"${this.src?` src="${this.src}"`:''}><svg id="myphSv" viewBox="0 0 1000 1000" preserveAspectRatio="none"></svg><div class="mb" id="myphB"></div><div class="mw" id="myphW"></div></div><p class="myph-n" id="myphT">${this.tip[this.mode]}</p><button type="button" class="myph-go" id="myphGo">고른 자재 입혀 보기</button>${false?'<button type="button" class="btn" id="myphAI" style="margin-top:8px;width:100%">AI로 완성 모습 받아 보기</button><p class="hint" id="myphAIs">사진 1장당 약 100원 · 30초~1분 걸려요. 결과는 예시 이미지예요.</p>':''}<div class="lk-hero myph-out" id="myphO" hidden><img id="myphOut" alt="입힌 사진"><img id="myphB4" class="lk-b4" alt="입히기 전"><div class="lk-sl" id="myphSl"><i></i><b>‹ ›</b><span class="l">지금</span><span class="r">바뀐 뒤</span></div></div></div></div>`},
 lay(){const box=$('myphBox');if(!box)return;box.querySelectorAll('i').forEach(e=>e.remove());const liv=this.mode==='liv';$('myphB').hidden=!liv;$('myphW').hidden=!liv;const sv=$('myphSv');
  const dot=(k,x,y,c)=>{const e=document.createElement('i');e.dataset.h=k;e.className=c;e.style.left=x/10+'%';e.style.top=y/10+'%';box.append(e)};
  if(liv){sv.innerHTML='';const P=(id,r)=>{const e=$(id);e.style.left=r[0]/10+'%';e.style.top=r[1]/10+'%';e.style.width=(r[2]-r[0])/10+'%';e.style.height=(r[3]-r[1])/10+'%'};P('myphB',this.b);P('myphW',this.w);
   dot('b0',this.b[0],this.b[1],'hb');dot('b1',this.b[2],this.b[3],'hb');dot('w0',this.w[0],this.w[1],'hw');dot('w1',this.w[2],this.w[3],'hw')}
  else{const Q=this.Q[this.mode];sv.innerHTML=Q.map((q,n)=>`<polygon points="${q.map(p=>p.join(',')).join(' ')}" class="q${n}"/><text x="${(q[0][0]+q[2][0])/2}" y="${(q[0][1]+q[2][1])/2}" class="t${n}">${n+1}</text>`).join('');Q.forEach((q,n)=>q.forEach((p,c)=>dot('q'+n+'_'+c,p[0],p[1],n?'hw':'hb')))}},
 tex(I){const r=it=>it&&((it.rows||[]).find(x=>x.img)||{}).img;if(this.mode==='door')return I.jungmun?(I.jungmun.img||r(I.jungmun)):null;if(this.mode==='kit')return I.film?swOf(I.film):I.kitchen?(r(I.kitchen)||swOf(I.kitchen)):null;if(this.mode==='wall')return I.wall?swOf(I.wall):null;return 1},
 need:{door:['jungmun','중문'],kit:['film','필름(또는 주방)'],wall:['wall','도배']},
 bind(I){const self=this;document.querySelectorAll('[data-mm]').forEach(b=>b.onclick=()=>{self.mode=b.dataset.mm;$('lkScene').innerHTML=self.html();self.bind(I)});
  const f=$('myphF');f.onchange=()=>{const fl=f.files&&f.files[0];if(!fl)return;const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);self.src=c.toDataURL('image/jpeg',.9);$('myphImg').src=self.src;$('myphEd').hidden=false;$('myphO').hidden=true;self.lay()};im.src=rd.result};rd.readAsDataURL(fl)};
  const ai=$('myphAI');if(ai)ai.onclick=async()=>{const st=$('myphAIs');if(!self.src){st.textContent='먼저 사진을 올려 주세요';return}if(!window.AIR){st.textContent='불러오는 중이에요';return}if(!AIR.ready()){st.innerHTML='이 사진을 <b>카톡 상담</b>으로 보내 주시면, 고르신 자재로 AI 완성 이미지를 그려서 보내 드려요. <button type="button" class="btn kakao" id="myphKk" style="margin-top:8px;width:100%">카톡 상담으로 사진 보내기</button>';const k=$('myphKk');if(k)k.onclick=()=>{const b=$('bKakao')||document.getElementById('ctaKk');if(b)b.click()};return}ai.disabled=true;st.textContent='AI가 그리는 중… (30초~1분)';try{const u=await AIR.run(self.src,PLAN.get(),self.mode);$('myphOut').src=u;$('myphB4').src=self.src;$('myphO').hidden=false;st.innerHTML='완료 — 예시 이미지예요. 실물 색·재질은 쇼룸 샘플로 확인해 주세요. <a href="'+u+'" target="_blank" rel="noopener">원본 크게 보기</a>'}catch(e){st.textContent='안 됐어요: '+e.message}ai.disabled=false};
  if(this.src)this.lay();const box=$('myphBox');let drag=null;
  box.onpointerdown=e=>{const h=e.target.closest('i[data-h]');if(!h)return;e.preventDefault();drag=h.dataset.h;box.setPointerCapture(e.pointerId)};
  box.onpointermove=e=>{if(!drag)return;const r=box.getBoundingClientRect(),x=Math.max(0,Math.min(1000,(e.clientX-r.left)/r.width*1000)),y=Math.max(0,Math.min(1000,(e.clientY-r.top)/r.height*1000));
   if(drag[0]==='q'){const [n,c]=drag.slice(1).split('_').map(Number);self.Q[self.mode][n][c]=[Math.round(x),Math.round(y)]}else{const A=drag[0]==='b'?self.b:self.w;if(drag[1]==='0'){A[0]=Math.min(x,A[2]-30);A[1]=Math.min(y,A[3]-30)}else{A[2]=Math.max(x,A[0]+30);A[3]=Math.max(y,A[1]+30)}}self.lay()};
  box.onpointerup=box.onpointercancel=()=>{drag=null};
  $('myphGo').onclick=async()=>{const tx=self.tex(I);if(!tx){const nd=self.need[self.mode];const O=$('myphO');O.hidden=false;O.innerHTML=`<div class="myph-need">먼저 <b>${nd[1]}</b>을(를) 골라야 입혀 볼 수 있어요.<a href="${PLAN.href(nd[0])}">${nd[1]} 고르러 가기 ›</a></div>`;return}
   const g=$('myphGo');g.disabled=true;g.textContent='입히는 중…';try{const cv=document.createElement('canvas');let ok;
    if(self.mode==='liv'){const o={floor:I.floor?swOf(I.floor):null,wall:I.wall?swOf(I.wall):null,panel:I.panel?swOf(I.panel):null,base:self.src,sc:ROOMVIZ.fromBack(self.b.map(Math.round),self.w.map(Math.round))};const c=curOpt(I);if(c){const im=await ROOMVIZ.ld(c.src);o.curtain={kind:c.kind,col:im?ROOMVIZ.avg(im).map(v=>Math.min(250,v*1.05)):c.kind==='sheer'?[242,238,230]:[214,204,190]}}ok=await ROOMVIZ.render(cv,'my',o)}
    else{const bim=await ROOMVIZ.ld(self.src);self.ar=bim?bim.width/bim.height:1;const Q=self.Q[self.mode];const jobs=self.mode==='door'?[{q:Q[0],img:tx,mode:'paste',ar:Math.max(.2,Math.hypot(Q[0][1][0]-Q[0][0][0],Q[0][1][1]-Q[0][0][1])/Math.max(1,Math.hypot(Q[0][3][0]-Q[0][0][0],Q[0][3][1]-Q[0][0][1])))*(self.ar||1)}]:Q.map(q=>({q,img:tx,mode:'shade',mix:self.mode==='kit'?.9:.85,px:self.mode==='kit'?320:120}));
     ok=await ROOMVIZ.renderQuads(cv,self.src,jobs)}
    if(!ok)throw 0;$('myphOut').src=cv.toDataURL('image/jpeg',.88);$('myphB4').src=self.src;const O=$('myphO');O.hidden=false;
    const b4=$('myphB4'),sl=$('myphSl');const put=v=>{v=Math.max(.04,Math.min(.96,v));b4.style.clipPath=`inset(0 ${(1-v)*100}% 0 0)`;sl.style.left=v*100+'%'};put(.5);O.onpointerdown=O.onpointermove=e=>{if(e.type==='pointermove'&&!e.buttons)return;const r=O.getBoundingClientRect();put((e.clientX-r.left)/r.width)};O.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){toast('사진에 입히지 못했어요. 다른 사진으로 해 볼까요?')}g.disabled=false;g.textContent='다시 입혀 보기'}}};
/* 바꾸기 빠른 창 — 카탈로그 사진 보고 그 자리에서 제품·색만 바꿈 */
const QSW={K:['aircon','bath','curtain','door','film','floor','kitchen','light','panel','storage','wall','window'],
 async open(k){if(!this.K.includes(k)||!window.PKG)return false;const P=PLAN.get();if(!P)return false;const cur=P.items[k]||{};const mood=(P.pkg&&P.pkg.mood)||'wood';
  let sh=$('qsw');if(!sh){sh=document.createElement('div');sh.id='qsw';document.body.append(sh)}sh.innerHTML='<div class="qsw-bg"></div><div class="qsw-in"><div class="qsw-h"><b>'+(PLAN.NAMES[k]||'')+' 바꾸기</b><button type="button" class="qsw-x" aria-label="닫기">✕</button></div><div class="qsw-b"><p class="qsw-l">불러오는 중…</p></div></div>';sh.hidden=false;document.documentElement.style.overflow='hidden';
  const close=(fromPop)=>{if(sh.hidden)return;sh.hidden=true;document.documentElement.style.overflow='';window.removeEventListener('popstate',onPop);document.removeEventListener('keydown',onKey);if(!fromPop&&history.state&&history.state.qsw)history.back()};const onPop=()=>close(true),onKey=e=>{if(e.key==='Escape')close()};try{history.pushState({qsw:1},'')}catch(e){}window.addEventListener('popstate',onPop);document.addEventListener('keydown',onKey);sh.querySelector('.qsw-bg').onclick=()=>close();sh.querySelector('.qsw-x').onclick=()=>close();
  let C;try{C=await PKG.load(k)}catch(e){close();return false}
  sh.classList.toggle('ct',!!C.contain);const body=sh.querySelector('.qsw-b');let sel=C.products.find(p=>p.n===cur.n)||null,col=null;
  let rpMode=k==='curtain',rpT='커튼',rpSel=null;if(rpMode&&!window.REALPHOTO){try{await new Promise((y,n)=>{const e=document.createElement('script');e.src='data/realphoto.js';e.onload=y;e.onerror=n;document.head.append(e)})}catch(e){rpMode=false}}
  const RP=(window.REALPHOTO||[]).filter(x=>!/병원/.test(x.n));{const cr=(cur.rows||[]).find(r=>r.l==='원하는 시공 사진');if(cr)rpSel=RP.find(x=>x.n===cr.v)||null;if(rpSel)rpT=rpSel.t}const rpTypes=['전체',...[...new Set(RP.map(x=>x.t))]];
  const drawRP=()=>{const L=RP.filter(x=>rpT==='전체'||x.t===rpT);body.innerHTML=`<div class="qsw-sw"><button type="button" class="on">실제 시공 사진으로</button><button type="button" data-cat>카탈로그 제품으로</button></div>`
   +(rpSel?`<div class="qsw-rp"><div class="qsw-rpi">${rpSel.f.map(f=>`<img src="${f}" alt="${rpSel.n} 시공 사진">`).join('')}</div><b>${rpSel.n}</b><small>${rpSel.t} · 데코인홈 실제 시공</small><p class="qsw-l" style="margin:6px 0 0">이 사진을 제안서 커튼 칸에 담아 둘게요. 원단과 주름은 상담 때 이 사진에 맞춰 다시 골라 드려요.</p><button type="button" class="qsw-ok" data-rpok>이 사진으로 담기</button></div>`:'<p class="qsw-l">데코인홈이 실제로 시공한 사진이에요. 마음에 드는 사진을 눌러 주세요.</p>')
   +`<div class="qsw-ty">${rpTypes.map(t=>`<button type="button" data-rt="${t}" class="${t===rpT?'on':''}">${t}</button>`).join('')}</div><div class="qsw-g">${[...L].sort((a,b)=>(b.top||0)-(a.top||0)).map(x=>`<button type="button" data-rp="${RP.indexOf(x)}" class="${rpSel===x?'on':''}"><img loading="lazy" src="${x.f[0]}" alt="">${x.top?'<i>많이 해요</i>':''}<small>${x.t}</small><b>${x.n}</b></button>`).join('')}</div>`;
   body.querySelector('[data-cat]').onclick=()=>{rpMode=false;draw()};
   body.querySelectorAll('[data-rt]').forEach(b=>b.onclick=()=>{rpT=b.dataset.rt;drawRP()});
   body.querySelectorAll('[data-rp]').forEach(b=>b.onclick=()=>{rpSel=RP[+b.dataset.rp];drawRP();body.scrollTop=0});
   const ok=body.querySelector('[data-rpok]');if(ok)ok.onclick=()=>{const it=Object.assign({},cur);it.rows=(cur.rows||[]).filter(r=>r.l!=='원하는 시공 사진');it.rows.unshift({l:'원하는 시공 사진',v:rpSel.n,img:new URL(rpSel.f[0],location.href).href});it.text=(cur.text||'')+'\n· 원하는 시공 사진: '+rpSel.n;PLAN.save(k,it);close();toast('커튼에 원하는 시공 사진을 담았어요');renderCart();window.__flashRow&&__flashRow(k)}};
  const opts=p=>{const g=C.groups.find(g=>PKG.itemsOf(g,p).length>1)||C.groups.find(g=>PKG.itemsOf(g,p).length);return g?{g,L:PKG.itemsOf(g,p)}:null};
   /* v142 직원 피드백-2: 바꾸기 창에서 손잡이도 고르고, 지금 손잡이는 그대로 유지(전에는 색만 보여서 손잡이가 기본값으로 돌아감) */
   const optH=p=>{const g=C.groups.find(g=>/손잡이/.test(g.t));if(!g||!p)return null;const L=PKG.itemsOf(g,p);const o=opts(p);return L.length>1&&(!o||o.g!==g)?{g,L}:null};
   let hd=null;{const hr=(cur.rows||[]).find(r=>/손잡이/.test(r.l||'')),oh=optH(sel);if(hr&&oh)hd=oh.L.find(x=>(hr.img&&(hr.img===x.img||hr.img.endsWith('/'+x.img)))||(hr.v||'').split(/ [·\/] /)[0]===x.n)||null}
  const draw=()=>{const o=sel&&opts(sel);body.innerHTML=(sel?`<div class="qsw-sel"><img src="${sel.img}" alt=""><div><small>${sel.b} · ${sel.t||''}</small><b>${sel.n}</b>${o?`<div class="qsw-ct">${o.g.t}</div><div class="qsw-cs">${o.L.slice(0,24).map(x=>`<button type="button" data-co="${x.id}" class="${col&&col.id===x.id?'on':''}" title="${x.n}">${x.img?`<img src="${x.img}" alt="">`:''}<span>${x.n}</span></button>`).join('')}</div>`:''}${(oh=>oh?`<div class="qsw-ct">${oh.g.t}</div><div class="qsw-cs hd">${oh.L.map(x=>`<button type="button" data-ch="${x.id}" class="${hd&&hd.id===x.id?'on':''}" title="${x.n}"><img src="${x.img}" alt=""><span>${x.n}</span></button>`).join('')}</div>`:'')(optH(sel))}<button type="button" class="qsw-ok">이걸로 바꾸기</button></div></div>`:'<p class="qsw-l">사진을 눌러 고르세요. 영림·한샘 카탈로그 실제 제품이에요.</p>')
   +(k==='curtain'&&RP.length?`<div class="qsw-sw"><button type="button" data-rpm>실제 시공 사진으로</button><button type="button" class="on">카탈로그 제품으로</button></div>`:'')+`<div class="qsw-g">${C.products.map((p,i)=>`<button type="button" data-qp="${i}" class="${sel===p?'on':''}${cur.n===p.n?' cur':''}"><img loading="lazy" src="${p.img}" alt=""><small>${p.b}</small><b>${/\d{4}/.test(p.n)&&p.t?p.t+' · '+p.n.replace(/^.*?(\d{4,}).*$/,'$1'):p.n}</b>${cur.n===p.n?'<i>지금</i>':''}</button>`).join('')}</div>`;
   {const rb=body.querySelector('[data-rpm]');if(rb)rb.onclick=()=>{rpMode=true;drawRP()}}
   body.querySelectorAll('[data-qp]').forEach(b=>b.onclick=()=>{sel=C.products[+b.dataset.qp];col=null;{const oh=optH(sel);hd=hd&&oh&&oh.L.find(x=>x.id===hd.id)||null}draw();body.scrollTop=0});
    body.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{const oh=optH(sel);hd=oh&&oh.L.find(x=>x.id===b.dataset.ch)||null;draw()});
   body.querySelectorAll('[data-co]').forEach(b=>b.onclick=()=>{const o=opts(sel);col=o.L.find(x=>x.id===b.dataset.co);draw()});
   const ok=body.querySelector('.qsw-ok');if(ok)ok.onclick=()=>{const esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const ch=PKG.choose(C,k,mood,[new RegExp(esc(sel.id))])||{p:sel,pick:{}};ch.p=sel;const o=opts(sel);if(o&&col)ch.pick[o.g.k]=col;{const oh=optH(sel);if(oh&&hd&&oh.L.includes(hd))ch.pick[oh.g.k]=hd}
     const it=PKG.item(C,k,ch,mood);const abs=u=>u?new URL(u,location.href).href:'';it.k=k;it.img=abs(it.img);it.rows.forEach(r=>{if(r.img)r.img=abs(r.img)});if(cur.layout)it.layout=cur.layout;it.home='직접 고름';PLAN.save(k,it);close();toast(PLAN.NAMES[k]+' 바꿨어요');renderCart();window.__flashRow&&__flashRow(k)}};
  rpMode?drawRP():draw();return true}};
/* 첫 화면: 데코인홈 실제 시공 사진 — 눌러서 크게 보고 바로 고르러 가기 */
const HRP={async fill(){const box=$('hubRP');if(!box)return;if(!window.REALPHOTO){try{await new Promise((y,n)=>{const e=document.createElement('script');e.src='data/realphoto.js';e.onload=y;e.onerror=n;document.head.append(e)})}catch(e){return}}
  const RP=(window.REALPHOTO||[]).filter(x=>!/병원/.test(x.n)),T=[...new Set(RP.map(x=>x.t))];let t=T.includes('커튼')?'커튼':T[0];
  const top=(window.CASES_TOP||[]).map(c=>({n:c[1],t:'천장 조명',f:[c[0]]}));
  const draw=()=>{const L=t==='천장 조명'?top:RP.filter(x=>x.t===t).slice(0,18);box.innerHTML=`<div class="hrp-h"><b>데코인홈 실제 시공 사진</b><small>눌러서 크게 보기</small></div><div class="hrp-t">${['천장 조명',...T].map(x=>`<button type="button" data-ht="${x}" class="${x===t?'on':''}">${x}</button>`).join('')}</div><div class="hrp-s">${L.map((x,i)=>`<button type="button" data-hi="${i}"><img loading="lazy" src="${x.f[0]}" alt="${x.n}"${t==='천장 조명'?' class="aft"':''}><span>${t==='천장 조명'?x.n.replace(/ · .*/,'')+' · 시공 후':x.n}</span></button>`).join('')}</div>`;
   box.querySelectorAll('[data-ht]').forEach(b=>b.onclick=()=>{t=b.dataset.ht;draw()});
   box.querySelectorAll('[data-hi]').forEach(b=>b.onclick=()=>{const x=L[+b.dataset.hi];const ov=document.createElement('div');ov.className='hrp-ov';const go=t==='천장 조명'?'light':'curtain';ov.innerHTML=`<div class="hrp-in"><div class="hrp-im">${x.f.map(f=>`<img src="${f}" alt="">`).join('')}</div><b>${x.n}</b><small>${x.t==='천장 조명'?'왼쪽 시공 전 → 오른쪽 시공 후 · ':''}${x.t} · 데코인홈 실제 시공</small><a class="hrp-go" href="?c=${go}">${PLAN.NAMES[go]} 고르러 가기 ›</a><button type="button" class="hrp-x">닫기</button></div>`;document.body.append(ov);ov.onclick=e=>{if(e.target===ov||e.target.classList.contains('hrp-x'))ov.remove()}})};draw()}};
const TRUST=`<div class="trust"><div><b>13,000건</b><span>2019년부터 누적 시공</span></div><div><b>KCBA</b><span>2022 소비자선정 브랜드</span></div><div><b>실제 사진</b><span>데코인홈 시공 사례</span></div></div>`;
const SPACES=[{k:'living',n:'거실',c:['curtain','light','window','aircon','floor','wall','panel']},{k:'kitchen',n:'주방',c:['kitchen','film']},{k:'master',n:'안방',c:['curtain','floor','wall']},{k:'bath',n:'욕실',c:['bath']},{k:'room',n:'작은방',c:['door','storage','floor','wall']},{k:'entry',n:'현관',c:['jungmun']}];
const MOODS={warm:{t:'웜 내추럴',s:'우드 톤 바닥 · 베이지 커튼 · 따뜻한 3000K 조명',img:'curtain/main.jpg'},white:{t:'화이트 미니멀',s:'화이트 벽 · 밝은 바닥 · 쉬폰 커튼',img:'elec/u3.jpg'},gray:{t:'모던 그레이',s:'그레이 톤 벽 · 블라인드 · 라인 조명',img:'elec/u1.jpg'},dark:{t:'딥 우드',s:'짙은 우드 · 간접등 · 암막 커튼',img:'curtain/main.jpg'}};
const swOf=it=>{const r=(it.rows||[]).find(x=>x.img);return r?r.img:it.img};
function avgColor(src){return new Promise(res=>{const i=new Image();i.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d');x.drawImage(i,0,0,24,24);const d=x.getImageData(0,0,24,24).data;let r=0,g=0,b=0,n=0;for(let k=0;k<d.length;k+=4){r+=d[k];g+=d[k+1];b+=d[k+2];n++}res([r/n,g/n,b/n])}catch(e){res(null)}};i.onerror=()=>res(null);i.src=src})}
function moodOf(cols){const C=cols.filter(Boolean);if(!C.length)return 'warm';const m=C.reduce((a,c)=>[a[0]+c[0]/C.length,a[1]+c[1]/C.length,a[2]+c[2]/C.length],[0,0,0]);const l=(Math.max(...m)+Math.min(...m))/510,warm=m[0]-m[2];
  return l<.38?'dark':l>.8&&warm<28?'white':warm>16?'warm':'gray'}

const SCN={};
function curOpt(I){const c=I.curtain;if(!c)return null;const n=(c.n||'')+(c.sub||'');const kind=/블라인드|롤|우드|알루미늄|허니콤|콤비/.test(n)?'blind':/쉬폰|린넨|속지|시어/.test(n)?'sheer':'solid';const r=(c.rows||[]).find(x=>x.img);return {kind,src:r?r.img:null}}
const CEIL=(()=>{let v={well:'',fan:'',blade:'',night:''};try{v=Object.assign(v,JSON.parse(localStorage.getItem('deco_ceil')||'{}'))}catch(e){}/* 예전 저장값(본체·날개 한 색) → 본체/날개 나눠 고르기 */if(v.fan==='wood'){v.fan='white';if(!v.blade)v.blade='teak'}else if(v.fan==='gold'){v.fan='bronze'}const BM={wood:'teak',walnut:'cocoa'};if(v.blade in BM)v.blade=BM[v.blade];return v})();
/* 실링팬: 실제 판매 조합 기준(2026-12-12 공개 판매 페이지 확인). 루씨에어 레이더3 5색·코타라 3색, 팬앤코 케이크 크롬+블랙, 비츠온 블랙(대표님 말). 본체 화이트·크롬·브론즈·블랙 / 날개 화이트·화이트오크·티크·다크코코아·그레이·블랙 */const FANC={white:[246,244,240],chrome:[200,204,210],bronze:[96,70,52],black:[58,56,54]};const FANN={white:'화이트',chrome:'크롬',bronze:'브론즈',black:'블랙'};const BLADC={white:[246,244,240],whiteoak:[226,208,180],teak:[214,176,128],cocoa:[104,70,52],gray:[150,148,144],black:[52,50,48]};const BLADN={white:'화이트',whiteoak:'화이트오크',teak:'티크',cocoa:'다크코코아',gray:'그레이',black:'블랙'};const FCOMBO={allwhite:['올화이트','white','white','루씨에어 레이더3'],whiteoak:['화이트오크','white','whiteoak','루씨에어 레이더3'],chteak:['크롬티크','chrome','teak','루씨에어 레이더3'],chcocoa:['크롬다크코코아','chrome','cocoa','루씨에어 레이더3'],brgray:['브론즈그레이','bronze','gray','루씨에어 레이더3'],kowhite:['화이트','white','white','루씨에어 코타라'],koteak:['화이트티크','white','teak','루씨에어 코타라'],kococoa:['블랙다크코코아','black','cocoa','루씨에어 코타라'],fnchbk:['크롬+블랙','chrome','black','팬앤코 케이크'],vzblack:['블랙+블랙','black','black','비츠온 슬림']};
function ceilSave(){try{localStorage.setItem('deco_ceil',JSON.stringify(CEIL))}catch(e){}}
function nightBase(key,base){const N=window.NIGHTK||{};const v=N[key];if(!CEIL.night||!v||!base)return null;const m=(base.match(/-(wood|white|gray)\.jpg/)||[])[1];if(!m)return null;return v.includes(m)?base.replace(/\.jpg$/,'-n.jpg'):v.includes('wood')?base.replace(/-(white|gray)\.jpg$/,'-wood-n.jpg'):null}
function wellBase(key,base){const wb=wellOnly(key,base);if(CEIL.night&&wb&&wb!==base){const m=(wb.match(/-(wood|white|gray)-w\.jpg/)||[])[1];const NW=(window.NIGHTW||{})[key]||[];if(m&&NW.includes(m))return wb.replace(/\.jpg$/,'-n.jpg')}const nb=nightBase(key,base);if(nb)return nb;return wb}
function wellOnly(key,base){const W=window.WELL||{};const w=W[key];if(!w||!CEIL.well||!base||CEIL.well===w.n)return base;const m=(base.match(/-(wood|white|gray)\.jpg/)||[])[1];if(!m)return base;return w.v.includes(m)?base.replace(/\.jpg$/,'-w.jpg'):w.v.includes('wood')?base.replace(/-(white|gray)\.jpg$/,'-wood-w.jpg'):base}
async function scene(key,I,base,seg,mw){base=wellBase(key,base);const sig=key+'|'+(base||'')+'|'+(mw||'')+'|'+CEIL.fan+'/'+CEIL.blade+'|'+JSON.stringify(Object.keys(I||{}).sort().map(k=>[k,I[k]&&I[k].n,I[k]&&I[k].sub,(I[k]&&I[k].rows||[]).map(r=>r.v).join()]));if(SCN[sig])return SCN[sig];if(!window.ROOMVIZ||!ROOMVIZ.SC[key])return '';
  const o={base,seg,maxW:mw,fan:(CEIL.fan||CEIL.blade)&&(window.FANK||[]).includes(key)?(FANC[CEIL.fan]||BLADC[CEIL.blade]):null,fanK:CEIL.fan||'',bladeK:CEIL.blade||'',fanMask:'room/fan/'+key+'.png',fanBody:'room/fan/'+key+'-b.png',film:seg&&I.film?swOf(I.film):null,floor:I.floor?swOf(I.floor):null,wall:I.wall?swOf(I.wall):null,panel:I.panel&&/^l-/.test(key)?swOf(I.panel):null,door:I.door&&/bed/.test(key)?I.door.img:null,ct:(()=>{const r=I.light&&(I.light.rows||[]).find(r=>/\d{4}K/.test((r.v||'')+(r.img||'')));return r?+((r.v||'')+(r.img||'')).match(/(\d{4})K/)[1]:0})(),doorCol:I.door&&/bed/.test(key)?(((I.door.rows||[]).find(r=>r.img&&/색/.test(r.l))||{}).img||null):null};
  if(/kit/.test(key)){const k=I.kitchen&&(I.kitchen.rows||[]).find(r=>r.img);o.cab=k?k.img:I.film?swOf(I.film):null}
  else{const c=curOpt(I);if(c){const im=await ROOMVIZ.ld(c.src);o.curtain={kind:c.kind,col:im?ROOMVIZ.avg(im).map(v=>Math.min(250,v*1.05)):c.kind==='sheer'?[242,238,230]:[214,204,190]}}}
  const cv=document.createElement('canvas');const ok=await ROOMVIZ.render(cv,key,o);if(!ok)return '';return SCN[sig]=cv.toDataURL('image/jpeg',.86)}
function renderCart(){
  document.title='데코인홈 우리 집 제안서';$('tt').textContent='우리 집 제안서';$('ts').textContent='고르신 자재로 꾸민 집 모습과 마감재 리스트를 한 장에 모았어요';$('hub').style.display='none';$('app').style.display='none';
  const P=PLAN.get();const WO=['cheolgeo','light','aircon','window','storage','door','jungmun','wall','panel','floor','kitchen','film','bath','curtain'];const L=P?P.list.filter(k=>P.items[k]).sort((a,b)=>{const o=k=>{const i=WO.indexOf(k);return i<0?99:i};return o(a)-o(b)}):[];const R=P?P.list.filter(k=>!P.items[k]):[];const w=$('cart');w.style.display='';
  if(!L.length){w.innerHTML='<div class="note">아직 저장된 선택이 없어요. 첫 화면에서 공사를 체크해 시작해 주세요.</div><a class="btn p" style="margin-top:12px" href="./">첫 화면으로</a>';return}
  const t=new Date(),dt=`${t.getFullYear()}.${String(t.getMonth()+1).padStart(2,'0')}.${String(t.getDate()).padStart(2,'0')}`;
  const I=P.items,plan=(window.PLANS||[]).find(x=>x.id===P.plan);
  const MAT=['floor','wall','panel','film','curtain','door','kitchen','bath','storage','window'].filter(k=>I[k]);
  const sp=SPACES.map(s=>({...s,ks:s.c.filter(k=>I[k])})).filter(s=>s.ks.length);
  const etc=L.filter(k=>!SPACES.some(s=>s.c.includes(k))&&k!=='cheolgeo');if(etc.length)sp.push({k:'etc',n:'그 외',ks:etc});
  const LK=(window.ROOMVIZ&&ROOMVIZ.LIV[P.plan||'84A'])||'l-84A';
  const TV=(()=>{const v=P.tvRooms&&P.tvRooms[P.tvLast];if(!v||!v.img)return null;return Object.entries(v.names||{}).every(([k,n])=>I[k]&&I[k].n===n)?v:null})();
  // TV 상담 '집 전체 제안서에 담기'로 여러 방을 담았으면 방마다 사진을 골라 볼 수 있게
  const TVS=TV?['living','kitchen','master','kids'].map(r=>P.tvRooms[r]).filter(v=>v&&v.img&&Object.entries(v.names||{}).every(([k,n])=>I[k]&&I[k].n===n)):[];
  const B4=TV?TV.b4:'room/'+LK+'.jpg';const SK={living:LK,kitchen:(I.kitchen&&I.kitchen.ans&&I.kitchen.ans.shape)?(I.kitchen.ans.shape==='I'?'r-kitA':'r-kitB'):['84A','84B','114','161'].includes(P.plan)?'r-kitB':'r-kitA',master:'r-bed1',room:'r-bed2'};
  const scImg=s=>SK[s.k]?'room/'+SK[s.k]+'.jpg':s.k==='living'?(I.light&&I.light.sub&&/데코브라이트/.test(I.light.sub)?I.light.img:I.curtain?I.curtain.img:'curtain/main.jpg'):I[s.ks[0]].img;
  const row=k=>{const it=I[k];return `<div class="lk-row"><img src="${swOf(it)}" alt=""><div><small>${PLAN.NAMES[k]}</small><b>${it.n}</b>${it.sub?`<span>${it.sub}</span>`:''}${(it.rows||[]).filter(r=>!r.img&&r.v).slice(0,2).map(r=>`<span>${r.l} · ${r.v}</span>`).join('')}</div><a data-chg="${k}" href="${PLAN.href(k)}" data-html2canvas-ignore>바꾸기</a></div>`};
  const scene_=s=>`<div class="lk-scene"><img src="${scImg(s)}" alt="${s.n}" data-scn="${SK[s.k]||''}"><span>${s.n} · ${s.ks.length}개 공사</span></div><p class="lk-scw">${s.ks.map(k=>PLAN.NAMES[k]).join(' · ')}</p>`;
  let cur=0;
  const STAFF=false;
  w.innerHTML=(STAFF?staffHTML():'')+`<div id="board" class="lk">
   ${ceilHTML()}<button type="button" class="ht-open" id="htOpen" data-html2canvas-ignore>우리 집 한 바퀴 보기 · 방마다 입혀 보기</button><div class="lk-hero" id="lkH"><img id="lkHero" src="${TV?TV.img:B4}" alt="우리 집 입혀보기"><img id="lkB4" class="lk-b4" src="${B4}" alt="입히기 전" hidden><div class="lk-sl" id="lkSl" hidden data-html2canvas-ignore><i></i><b>‹ ›</b><span class="l">${TV?'지금 우리 집':'기본 모델'}</span><span class="r">${TV?'고른 조합':'고른 자재'}</span></div>${TV?`<span class="lk-tvtag" data-html2canvas-ignore>TV 상담에서 고른 그대로 · ${TV.nm}</span>`:''}<button type="button" class="lk-ba" id="lkBA" data-html2canvas-ignore>입히기 전</button><div class="lk-ov"></div>
    <div class="lk-top"><span>DECO IN HOME</span><span>${plan?plan.g+' · ':''}${L.length}개 공사</span></div>
    <div class="lk-tt"><small>${dt} 제안</small><h2 id="lkT">우리 집 룩</h2><p id="lkS">${I.cheolgeo?'철거부터 마감까지 · ':''}고른 자재로 맞춘 분위기</p></div></div>${TVS.length>1?`<div class="lk-tvs" data-html2canvas-ignore>${TVS.map(v=>`<button type="button" data-tvr="${v.room}" class="${v.room===TV.room?'on':''}"><img src="${v.img}" alt="${v.nm}"><span>${v.nm}</span></button>`).join('')}</div>`:''}
   ${P.pkg&&window.PKG?`<div class="lk-sec pk-on" data-html2canvas-ignore><b>${P.scope?((PKG.SCOPES.find(x=>x.id===P.scope)||{}).n||'')+', '+(PKG.LEVELS[P.lv]||''):P.tier?'세미 인테리어 '+((PKG.TIERS.find(t=>t.id===P.tier)||{}).n||''):(PKG.SETS.find(s=>s.id===P.pkg.set)||{}).n||'추천 세트'} · ${PKG.MOODS[P.pkg.mood].n}</b>${P.tier&&PKG.SHOW_PRICE?(()=>{const e=PKG.estimate(P.plan,P.tier);return `<span class="est">예상 금액대 <b>${e.lo.toLocaleString()}~${e.hi.toLocaleString()}만 원</b> (${e.py}평 기준${e.curtain?', 커튼 포함':', 커튼 별도'} · 실측 후 확정)</span><span class="est-b">도배(전체 실크)·욕실 1칸·주방 시세와 조명 세트를 더한 범위예요. 바꾼 제품에 따른 차이는 상담 때 항목별로 안내해요.</span>`})():''}${PKG.SHOW_PRICE?'':`<div class="bud"><span>생각하는 예산대를 알려 주시면 그에 맞춰 구성을 조정해 제안드려요</span><div>${RQ[0][2].map(b=>`<button type="button" data-bud="${b}" class="${P.bud===b?'on':''}">${b}</button>`).join('')}</div></div>`}<span>분위기만 바꿔 다시 채우기</span><div>${Object.entries(PKG.MOODS).map(([k,m])=>`<button type="button" data-remood="${k}" class="${k===P.pkg.mood?'on':''}"><i>${m.c.map(c=>`<em style="background:${c}"></em>`).join('')}</i>${m.n}</button>`).join('')}</div></div>`:''}
   <div class="lk-sec"><div class="lk-h">우리 집 사진에 입혀 보기 <small>공간을 눌러 보세요</small></div><div class="lk-tabs" data-html2canvas-ignore>${sp.map((s,i)=>`<button type="button" data-sp="${i}" class="${i?'':'on'}">${s.n}</button>`).join('')}<button type="button" data-myph class="myph-tab">우리 집 사진</button></div><div id="lkScene">${sp.length?scene_(sp[0]):''}</div></div>
   
   <div class="lk-sec"><div class="lk-h">공사 순서대로 정리한 마감재 <small style="color:#167a8c">${L.length}개 공사 · 위에서부터 진행 순서</small></div><table class="lk-sum"><tbody>${L.map((k,i)=>{const it=I[k];const rs=(it.rows||[]).filter(r=>r.v);return `<tr><td class="c"><b>${i+1}</b>${PLAN.NAMES[k]}<small class="pos">${k==='wall'&&it.scope==='ceil'?'집 전체 · 벽 + 천장':(it.pos||POS[k]||'')}</small><a class="chg" data-chg="${k}" href="${PLAN.href(k)}" data-html2canvas-ignore>바꾸기</a></td><td><img src="${swOf(it)}" alt=""></td><td class="d"><b>${it.n}</b>${it.sub?`<i>${it.sub}</i>`:''}<mark class="stt">샘플 확인 전</mark>${rs.map(r=>`<span>${r.img?`<em style="background-image:url('${r.img}')"></em>`:''}${r.l} · <u>${r.v}</u></span>`).join('')}</td></tr>`}).join('')}</tbody></table></div>
   ${R.length?`<div class="lk-sec" data-html2canvas-ignore><div class="lk-h">아직 안 골랐어요</div>${R.map(k=>`<a class="lk-todo" href="${PLAN.href(k)}">${PLAN.NAMES[k]} 고르러 가기</a>`).join('')}</div>`:''}
   <details class="more-sec" data-html2canvas-ignore><summary>자세히 보기 <small>평면도</small></summary>
   ${I.cheolgeo?`<div class="lk-sec">${row('cheolgeo')}</div>`:''}
   <div class="lk-sec pv"><div class="lk-h">평면도로 보기 <small id="pvUsed"></small></div><div class="plpick sm" data-html2canvas-ignore>${(window.PLANS||[]).map(p=>`<button class="plb${P.plan===p.id?' on':''}" data-pl="${p.id}"><b>${p.g}</b></button>`).join('')}</div>${P.plan?'<canvas id="pvCv" style="width:100%;display:block;border-radius:12px;margin-top:8px"></canvas>':'<div class="note" style="margin:8px 0 0" data-html2canvas-ignore>우리 집과 비슷한 평면을 고르면 고른 바닥·타일·벽지와 천장 배치가 평면도에 들어가요.</div>'}</div>
   </details>
   ${TRUST}<div class="b-foot">각 브랜드 정품 · 사진은 데코인홈 시공 사례로, 실제와 다를 수 있어 실물 샘플로 확인합니다.<br>데코인홈 상담 010-9582-2143</div></div>
   <div class="rq" id="rq" data-html2canvas-ignore><div class="lk-h">이 제안서로 견적 받기</div><p class="hint">눌러서 고르기만 하면 돼요. 이름·번호는 적지 않아도 보내는 휴대폰으로 연락드려요.</p><p class="rq-sure">✔ 지금 고른 그대로 담당자가 확인해서 연락드려요</p>
    ${RQ.map(([k,t,o])=>`<div class="rq-q">${t}</div><div class="rq-o" data-rq="${k}">${o.map(v=>`<button type="button" data-v="${v}">${v}</button>`).join('')}</div>`).join('')}
    <div class="rq-q">입주(이사) 날짜 <small>아시면</small></div><input type="date" id="rqDate" class="txt" style="height:46px">
    <label class="rq-ok"><input type="checkbox" id="rqOk"> 보내는 내용은 견적 상담에만 쓰고, 요청하면 바로 지워요. 동의합니다.</label>
    <button type="button" class="btn p" id="rqGo" style="width:100%;height:54px;margin-top:10px">${IS_MOB?'견적 요청 문자로 보내기':'요청 복사하고 카톡 1:1 채팅 열기'}</button><div class="rq-cnt" id="rqCnt"></div></div>
   <div class="rq-done" id="rqDone" hidden data-html2canvas-ignore><b>${IS_MOB?'요청 내용을 문자에 담았어요':'요청 내용을 복사했어요'}</b><p>${IS_MOB?'문자 앱에서 <u>보내기</u>만 누르면 접수돼요.':'열리는 카카오톡 1:1 채팅 창에 <u>붙여넣기</u> 후 보내 주시면 접수돼요.'} 그다음은 이렇게 진행돼요.</p><ol><li>담당자가 제안서를 확인하고 연락드려요</li><li>쇼룸에서 실물 샘플로 색·재질 확인</li><li>실측 후 최종 견적과 일정 안내</li></ol><button type="button" class="skip" id="rqBack">견적 요청 다시 보기</button></div>
   <div class="bk" data-html2canvas-ignore><div class="lk-h">쇼룸에서 실물로 보기</div><p class="hint">고른 자재 샘플을 미리 꺼내 두고 기다릴게요.</p>
    <div class="rq-q">가까운 쇼룸</div><div class="rq-o" data-bk="shop">${SHOPS.map(s=>`<button type="button" data-v="${s}">${s}</button>`).join('')}</div><div class="bk-map">${SHOPS.map(s=>`<a href="https://map.naver.com/p/search/${encodeURIComponent('데코인홈 '+s.replace(' 직영점','').replace('본점',''))}" target="_blank" rel="noopener">${s} 지도 보기</a>`).join('')}</div>
    <div class="rq-q">희망 요일</div><div class="rq-o" data-bk="day">${['평일','토요일','일요일','상담 후 정할게요'].map(s=>`<button type="button" data-v="${s}">${s}</button>`).join('')}</div>
    <div class="rq-q">희망 시간대</div><div class="rq-o" data-bk="time">${['오전','오후','저녁'].map(s=>`<button type="button" data-v="${s}">${s}</button>`).join('')}</div>
    <button type="button" class="btn p" id="bkGo" style="width:100%;height:52px;margin-top:12px">쇼룸 방문 문자로 요청하기</button></div>
   <div class="lk-sec why" data-html2canvas-ignore><div class="lk-h">왜 데코인홈인가요</div><ul><li><b>2019년부터 13,000건</b><span>커튼·블라인드 누적 시공으로 쌓은 현장 경험</span></li><li><b>쇼룸 4곳</b><span>창원본점·진주·부산·양산 직영점에서 실물 샘플로 확인</span></li><li><b>사이즈 기반 견적 (특허 제10-2940347호)</b><span>상담 때 대략 사이즈로 추산하고, 실측 사이즈로 최종 확정해요</span></li><li><b>블라인드 무상 A/S 5년</b><span>블라인드 시공 후 보장</span></li></ul><p class="hint" style="margin-top:8px">주식회사 데코인홈 · 대표 박정언 · 창원본점 경남 창원시 성산구 상남로 264</p></div>
   <div class="lk-sec" data-html2canvas-ignore><div class="lk-h">비슷한 집 시공 사례</div>${(()=>{const C=(window.CASES||[]).concat(GAL);const py=plan?+(plan.g.match(/\d+/)||[0])[0]:0;const S=(window.CASES_TOP||[]).concat(C.slice().sort((x,y)=>{const a=+(x[1].match(/(\d+)평/)||[0,99])[1],b=+(y[1].match(/(\d+)평/)||[0,99])[1];return Math.abs(a-py)-Math.abs(b-py)}));const f=g=>`<figure><img loading="lazy" src="${g[0]}" alt="${g[1]}"><figcaption>${g[1]}</figcaption></figure>`;return `<div class="gal">${S.slice(0,9).map(f).join('')}</div><details class="galmore"><summary>시공 사례 ${S.length-9}장 더 보기</summary><div class="gal">${S.slice(9).map(f).join('')}</div></details>`})()}<p class="hint">데코인홈 실제 시공 사례예요. ${plan?plan.g+(/[A-Z]$/.test(plan.g)?'와':'과')+' 비슷한 평형부터 보여드려요.':''}</p></div>
   <div class="lk-sec" data-html2canvas-ignore><div class="lk-h">진행 순서</div><ol class="flow">${FLOW.map(([t,s],i)=>`<li><b>${i+1}</b><div><strong>${t}</strong><span>${s}</span></div></li>`).join('')}</ol></div>
   <div class="lk-sec faq" data-html2canvas-ignore><div class="lk-h">자주 묻는 질문</div>${FAQ.slice(0,3).map(([q,x])=>`<details><summary>${q}</summary><p>${x}</p></details>`).join('')}<details class="faq-more"><summary>질문 더 보기</summary>${FAQ.slice(3).map(([q,x])=>`<details><summary>${q}</summary><p>${x}</p></details>`).join('')}</details><details class="faq-more guide"><summary>공사 전에 알아 두면 좋은 5가지</summary>${GUIDE.map(([q,x],i)=>`<details><summary>${i+1}. ${q}</summary><p>${x}</p></details>`).join('')}</details></div>
   <details class="share" data-html2canvas-ignore><summary>공유 · 인쇄</summary><div><button type="button" id="bFam">👪 가족과 같이 보기</button><button type="button" id="bLink">🔗 상담 직원에게 링크 보내기</button><button type="button" id="bPrint">🖨 인쇄 · PDF 저장</button></div></details>
   <textarea class="txt" id="memo" rows="2" placeholder="메모 (궁금한 점, 원하는 점)"></textarea>${sendHTML()}
   <button class="skip" id="cartReset">처음부터 다시 하기</button>
   <div class="ctabar" data-html2canvas-ignore><button type="button" id="ctaRq">견적 받기</button><button type="button" id="ctaBk">쇼룸 예약</button></div>`;
  const fillScn=()=>w.querySelectorAll('img[data-scn]').forEach(im=>{const k=im.dataset.scn;if(k)scene(k,I).then(u=>{if(u)im.src=u})});
  w.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{cur=+b.dataset.sp;w.querySelectorAll('[data-sp]').forEach(x=>x.classList.toggle('on',x===b));$('lkScene').innerHTML=scene_(sp[cur]);fillScn()});{const mb=w.querySelector('[data-myph]');if(mb)mb.onclick=()=>{w.querySelectorAll('[data-sp],[data-myph]').forEach(x=>x.classList.toggle('on',x===mb));$('lkScene').innerHTML=MYPH.html();MYPH.bind(I)}}
  ceilBind(()=>renderCart());{const hb=$('htOpen');if(hb)hb.onclick=houseTour}
  let after='';(TV?Promise.resolve(TV.img):scene(LK,I)).then(u=>{if(u){after=u;$('lkHero').src=u;const b4=$('lkB4'),sl=$('lkSl'),H=$('lkH');b4.hidden=false;sl.hidden=false;$('lkBA').hidden=true;let x=.5,auto=true;const put=v=>{x=Math.max(.04,Math.min(.96,v));b4.style.clipPath=`inset(0 ${(1-x)*100}% 0 0)`;sl.style.left=x*100+'%'};put(.5);
  {let t0=null;const an=t=>{if(!auto)return;if(t0==null)t0=t;const k=(t-t0)/1000;if(k>2.6){put(.5);return}put(.5+Math.sin(k*2.4)*.32);requestAnimationFrame(an)};setTimeout(()=>requestAnimationFrame(an),600)}
  let dn=false;const mv=e=>{if(!dn)return;const r=H.getBoundingClientRect();put(((e.touches?e.touches[0].clientX:e.clientX)-r.left)/r.width)};
  H.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;dn=true;auto=false;H.setPointerCapture(e.pointerId);mv(e)});H.addEventListener('pointermove',mv);H.addEventListener('pointerup',()=>dn=false)}});fillScn();
  $('lkBA').onclick=()=>{const h=$('lkHero');if(!after)return;const b4=h.src===after;h.src=b4?$('lkB4').src:after;$('lkBA').textContent=b4?'입힌 후 보기':'입히기 전'};
  w.querySelectorAll('[data-tvr]').forEach(b=>b.onclick=()=>{const v=P.tvRooms[b.dataset.tvr];if(!v)return;after=v.img;$('lkHero').src=v.img;$('lkB4').src=v.b4;const tg=w.querySelector('.lk-tvtag');if(tg)tg.textContent='TV 상담에서 고른 그대로 · '+v.nm;w.querySelectorAll('[data-tvr]').forEach(x=>x.classList.toggle('on',x===b));});
  Promise.all(['floor','wall','film'].filter(k=>I[k]).map(k=>avgColor(swOf(I[k])))).then(cols=>{const m=MOODS[P.pkg?({wood:'warm',white:'white',gray:'gray'}[P.pkg.mood]||moodOf(cols)):moodOf(cols)];
    // 제목 밑 줄은 실제로 고른 자재 이름으로 (예전엔 무엇을 골라도 '베이지 커튼')
    const real=[['floor',' 바닥'],['wall',' 벽지'],['curtain','']].filter(([k])=>I[k]&&I[k].n).map(([k,t])=>I[k].n+t).join(' · ');
    $('lkT').innerHTML=TV?TV.title:m.t;$('lkS').textContent=(I.cheolgeo?'철거부터 마감까지 · ':'')+(TV?TV.sub:real||m.s);
    Promise.all(MAT.map(k=>avgColor(swOf(I[k])))).then(cs=>{const pal=$('lkPal');if(!pal)return;const ok=cs.filter(Boolean).sort((a,b)=>(b[0]+b[1]+b[2])-(a[0]+a[1]+a[2]));pal.innerHTML=ok.map(c=>`<i style="background:rgb(${c.map(Math.round).join(',')})"></i>`).join('')})});
  const text=()=>{const pl=(window.PLANS||[]).find(x=>x.id===P.plan),tr=window.PKG&&P.scope?((PKG.SCOPES.find(x=>x.id===P.scope)||{}).n||'')+', '+(PKG.LEVELS[P.lv]||'')+', '+((PKG.MOODS[(P.pkg||{}).mood]||{}).n||''):window.PKG&&P.tier?(PKG.TIERS.find(t=>t.id===P.tier)||{}).n:'';let s=`[데코인홈 우리 집 룩 · ${L.length}개 공사]\n`+(pl||tr?`· 우리 집: ${pl?pl.g:''}${tr?' / '+tr:''}${P.bud?' / 예산 '+P.bud:''}\n`:'');L.forEach(k=>{{const it=P.items[k],base=it.text.split('\n').filter(x=>x.startsWith('·'));const ex=(it.rows||[]).filter(r=>!r.img&&r.v&&r.l!=='천장 배치'&&!base.some(x=>x.includes(r.v))).map(r=>`· ${r.l}: ${r.v}`);s+=`\n■ ${PLAN.NAMES[k]}\n`+ex.concat(base).join('\n')+'\n'}});const m=$('memo').value.trim();if(m)s+=`\n· 메모: ${m}\n`;return (s+'\n※ 최종 사이즈·가격은 실측 후 안내').replace(/([A-Za-z0-9-]{4,}) \/ \1(?![A-Za-z0-9])/g,'$1')};
  w.querySelectorAll('.plb').forEach(b=>b.onclick=()=>{PLAN.setPlan(P.plan===b.dataset.pl?'':b.dataset.pl);renderCart()});
  if(P.plan&&$('pvCv'))PLANVIEW.draw($('pvCv'),P.plan,P).then(u=>{$('pvUsed').textContent=u.length?u.join(' · '):''});
  bindSend(text,'데코인홈_우리집룩.png');
  if($('w3go'))$('w3go').onclick=async()=>{const b=$('w3go');b.classList.add('ld');
    try{await DECO3D.open(P)}catch(e){try{const pl=(window.PLANS||[]).find(x=>x.id===(P.plan||'84A'))||PLANS[0];const m=await import('./walk3d.js');await m.open({plan:pl,floor:I.floor?swOf(I.floor):null,wall:I.wall?swOf(I.wall):null,panel:I.panel?swOf(I.panel):null,curtain:null,kitchen:I.kitchen?swOf(I.kitchen):null,layout:I.light&&I.light.layout})}catch(e2){toast('3D를 열 수 없어요: '+e2.message)}}b.classList.remove('ld')};
  w.querySelectorAll('[data-chg]').forEach(x=>x.onclick=e=>{if(QSW.K.includes(x.dataset.chg)){e.preventDefault();QSW.open(x.dataset.chg).then(ok=>{if(!ok){try{sessionStorage.setItem('dih_ret','cart')}catch(e){}location.href=x.href}});return}try{sessionStorage.setItem('dih_ret','cart')}catch(e){}});
  {const ans={};if(P.bud){ans.bud=P.bud;setTimeout(()=>{const g=w.querySelector('[data-rq="bud"]');if(g){g.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.v===P.bud));const q=g.previousElementSibling;if(q&&q.classList.contains('rq-q'))q.innerHTML='예산 <small>위에서 고른 값이에요, 바꿔도 돼요</small>'}try{cnt()}catch(e){}},0)}w.querySelectorAll('[data-rq]').forEach(g=>g.querySelectorAll('button').forEach(b=>b.onclick=()=>{ans[g.dataset.rq]=b.dataset.v;g.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));cnt()}));
   const cnt=()=>{$('rqCnt').textContent=`고른 공사 ${L.length}개 · 답한 항목 ${Object.keys(ans).length+($('rqDate').value?1:0)}/4`};$('rqDate').onchange=cnt;cnt();
   {w.querySelectorAll('[data-bud]').forEach(b=>b.onclick=()=>{const Q=PLAN.get();Q.bud=b.dataset.bud;try{localStorage.setItem('dih_plan_v1',JSON.stringify(Q))}catch(e){}w.querySelectorAll('[data-bud]').forEach(x=>x.classList.toggle('on',x===b));ans.bud=b.dataset.bud;const rb=w.querySelector(`[data-rq="bud"] [data-v="${b.dataset.bud}"]`);if(rb){rb.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===rb))}try{cnt()}catch(e){}toast('예산대를 담았어요');reLink()});const P0=PLAN.get();if(P0&&P0.bud){ans.bud=P0.bud;const rb=w.querySelector(`[data-rq="bud"] [data-v="${P0.bud}"]`);if(rb)rb.classList.add('on');try{cnt()}catch(e){}}}
   let shLink='';const reLink=()=>{try{shareURL(PLAN.get()).then(u=>{shLink=u;window.__shLink=u}).catch(()=>{})}catch(e){}};window.__reLink=reLink;reLink();
   $('rqGo').onclick=()=>{if(!$('rqOk').checked){toast('동의에 체크해 주세요');$('rqOk').parentNode.classList.add('need');return}
     const PP=PLAN.get()||{};const TN=(PKG.TIERS||[]).find(x=>x.id===PP.tier);const t=`[데코인홈 견적 요청]\n· 평면: ${plan?plan.g:'미선택'}\n· 구성: ${PP.scope?((PKG.SCOPES.find(x=>x.id===PP.scope)||{}).n||'')+', '+(PKG.LEVELS[PP.lv]||''):(TN?TN.n:'-')}${PP.pkg&&PP.pkg.mood&&PKG.MOODS[PP.pkg.mood]?' · '+PKG.MOODS[PP.pkg.mood].n:''}\n`+RQ.map(([k,q])=>`· ${q}: ${ans[k]||'-'}`).join('\n')+`\n· 입주일: ${$('rqDate').value||'-'}\n\n`+text()+(shLink?`\n\n▶ 제가 고른 제안서: ${shLink}`:'');
     const ios=/iPhone|iPad|iPod/i.test(navigator.userAgent);goSMS(t);$('rq').hidden=true;$('rqDone').hidden=false;$('rqDone').scrollIntoView({block:'center'})};
   $('rqBack').onclick=()=>{$('rq').hidden=false;$('rqDone').hidden=true}}
  {const bk={};w.querySelectorAll('[data-bk]').forEach(g=>g.querySelectorAll('button').forEach(b=>b.onclick=()=>{bk[g.dataset.bk]=b.dataset.v;g.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))}));
   $('bkGo').onclick=()=>{if(!bk.shop){toast('쇼룸을 골라 주세요');return}const t=`[데코인홈 쇼룸 방문 요청]\n· 쇼룸: ${bk.shop}\n· 희망: ${bk.day||'-'} ${bk.time||''}\n· 평면: ${plan?plan.g:'미선택'}\n· 고른 공사: ${L.map(k=>PLAN.NAMES[k]).join(', ')}\n· 예산대: ${(PLAN.get()||{}).bud||'-'}\n\n샘플을 보고 싶어요. 방문 가능한 시간 알려 주세요.`+(window.__shLink?`\n\n▶ 제가 고른 제안서: ${window.__shLink}`:'');const ios=/iPhone|iPad|iPod/i.test(navigator.userAgent);goSMS(t)}}
  $('bFam').onclick=async()=>{try{const u=await shareURL(PLAN.get());const msg='우리 집 인테리어 이렇게 골라 봤어. 같이 보고 의견 줘!';if(navigator.share){try{await navigator.share({title:'우리 집 제안서',text:msg,url:u});return}catch(e){if(e.name==='AbortError')return}}await navigator.clipboard.writeText(msg+'\n'+u);toast('링크를 복사했어요. 가족 카톡방에 붙여넣기 하세요')}catch(e){toast('링크를 만들지 못했어요')}};
  if(STAFF){const key='dih_staffnote_'+(P.t||0);let st={};try{st=JSON.parse(localStorage.getItem(key)||'{}')}catch(e){}const save=()=>{try{localStorage.setItem(key,JSON.stringify(st))}catch(e){}};
    w.querySelectorAll('[data-sc]').forEach(c=>{c.checked=!!st[c.dataset.sc];c.onchange=()=>{st[c.dataset.sc]=c.checked;save();$('scN').textContent=`${Object.values(st).filter(v=>v===true).length}/${SC.length}`}});$('scN').textContent=`${Object.values(st).filter(v=>v===true).length}/${SC.length}`;
    $('scMemo').value=st.memo||'';$('scMemo').oninput=e=>{st.memo=e.target.value;save()};$('scDate').value=st.next||'';$('scDate').onchange=e=>{st.next=e.target.value;save()};
    $('scOff').onclick=()=>{try{localStorage.removeItem('dih_staff')}catch(e){}location.href=location.pathname+'?c=cart'}}
  $('bPrint').onclick=()=>window.print();{const ss=$('scSend');if(ss)ss.onclick=async()=>{try{const P=PLAN.get()||{};const u=await shareURL(P);const L=(P.list||[]).filter(k=>P.items&&P.items[k]);const msg=`[데코인홈] 오늘 상담 감사합니다.\n상담하며 고른 우리 집 제안서예요.\n· 고른 공사: ${L.map(k=>PLAN.NAMES[k]).join(', ')}\n▶ 제안서 보기: ${u}\n\n다음 단계: 실측 날짜를 정해 주시면 현장 확인 후 항목별 견적서를 드려요.\n상담 ${PHONE.replace(/(\d{3})(\d{4})(\d{4})/,'$1-$2-$3')}`;if(navigator.share){try{await navigator.share({title:'데코인홈 상담 요약',text:msg});return}catch(e){if(e.name==='AbortError')return}}await navigator.clipboard.writeText(msg);toast('요약을 복사했어요. 고객 문자·카톡에 붙여넣기 하세요')}catch(e){toast('요약을 만들지 못했어요')}}}{const ck=$('scCk');if(ck)ck.onclick=async()=>{try{await DECO3D.open(PLAN.get()||{});document.getElementById('dk').hidden=true;document.documentElement.style.overflow='';window.__decoChecklist&&window.__decoChecklist()}catch(e){toast('체크리스트를 열 수 없어요')}}}
  $('ctaRq').onclick=()=>{($('rq').hidden?$('rqDone'):$('rq')).scrollIntoView({behavior:'smooth',block:'start'})};$('ctaBk').onclick=()=>w.querySelector('.bk').scrollIntoView({behavior:'smooth',block:'start'});document.body.classList.add('has-cta');
  w.querySelectorAll('[data-remood]').forEach(b=>b.onclick=async()=>{if(b.dataset.remood===P.pkg.mood)return;const ov=document.createElement('div');ov.className='pk-load';ov.innerHTML='<i></i><b>분위기 바꾸는 중</b><span id="pkStep"></span>';document.body.appendChild(ov);try{const cb=k=>{const e=$('pkStep');if(e)e.textContent=(PLAN.NAMES[k]||k)+' 고르는 중…'};await (P.scope&&PKG.applyScope?PKG.applyScope(P.scope,P.lv,P.plan,b.dataset.remood,cb):P.tier?PKG.applyTier(P.tier,P.plan,b.dataset.remood,k=>{$('pkStep').textContent=(PLAN.NAMES[k]||k)+' 고르는 중…'}):PKG.apply(P.pkg.set,b.dataset.remood,P.plan,k=>{$('pkStep').textContent=(PLAN.NAMES[k]||k)+' 고르는 중…'}));location.reload()}catch(e){console.warn(e);ov.remove();toast('바꾸지 못했어요')}});
  $('bLink').onclick=async()=>{try{const u=await shareURL(PLAN.get());if(navigator.share){try{await navigator.share({title:'데코인홈 우리 집 룩',text:'제가 고른 인테리어 선택이에요',url:u});return}catch(e){if(e.name==='AbortError')return}}await navigator.clipboard.writeText(u);toast('링크를 복사했어요. 카톡에 붙여넣기 하세요')}catch(e){toast('링크를 만들지 못했어요')}};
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
let pkScope='mood',pkLv='b',pkMood='wood',pkPlan=(()=>{try{const P=JSON.parse(localStorage.getItem('dih_plan_v1')||'null');return P&&P.plan||'84A'}catch(e){return '84A'}})();
function hubOrder(){const H=$('hub');if(!H)return;const q=[...H.children].find(e=>e.classList.contains('hubq'));const pk=H.querySelector(':scope > #pick');if(q&&pk&&!H.querySelector('#pickWrap')){const w=document.createElement('div');w.id='pickWrap';let n=q;const L=[];while(n){L.push(n);if(n===pk)break;n=n.nextElementSibling}let m=pk.nextElementSibling;while(m&&!m.classList.contains('hubbar')){L.push(m);m=m.nextElementSibling}L.forEach(x=>w.append(x));H.append(w)}const ord=['qmenu','pickWrap','hubRP','pkg','baHub','aiHub','rcHub','fmHub'];let prev=H.querySelector('#qmenu');if(!prev)return;ord.slice(1).forEach(id=>{const e=H.querySelector('#'+id);if(e&&prev.nextElementSibling!==e){prev.after(e)}if(e)prev=e});const tr=H.querySelector('.trust');if(tr&&prev&&prev.nextElementSibling!==tr)prev.after(tr)}
(function hobs(){const H=document.getElementById('hub');if(!H){return setTimeout(hobs,200)}let t=0;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(hubOrder,40)}).observe(H,{childList:true});setTimeout(hubOrder,300)})();
function hub(){
  document.title='데코인홈 토탈 플래너';{const tp=document.querySelector('.top');if(tp)tp.style.display='none'}const sel=new Set();const P=PLAN.get();
  const draw=()=>{
  const PL=window.PLANS||[];
  $('hub').innerHTML=(P&&P.list&&P.list.length&&P.list.some(k=>P.items[k])?(()=>{const d=P.list.filter(k=>P.items[k]).length,t=P.list.length,nx=P.list.find(k=>!P.items[k]);return `<div class="prog"><div class="prog-t"><b>지난번에 고르던 내용 · ${d}/${t}개 공사</b><span>${P.list.map(k=>`<i class="${P.items[k]?'on':''}">${PLAN.NAMES[k]||k}</i>`).join('')}</span></div><div class="prog-bar"><em style="width:${Math.round(d/t*100)}%"></em></div><div class="prog-a">${nx?`<a class="btn p" href="${PLAN.href(nx)}">이어서: ${PLAN.NAMES[nx]} 고르기</a>`:''}${d?`<a class="btn s" href="?c=cart">${nx?'지금까지 결과':'결과 보기'} ›</a>`:''}<button type="button" class="prog-x" id="progX">처음부터 새로</button></div></div>`})():'')+`<div class="msr" data-html2canvas-ignore><input id="msq" type="search" inputmode="search" placeholder="자재 검색 · 품번·제품명·브랜드 (예: 강마루, PW969)" autocomplete="off"><div id="msr"></div></div>`+`<div class="hb-hero"><img src="elec/u1.jpg" srcset="elec/u1.jpg 900w, real/hero-1920.jpg 1920w" sizes="100vw" alt="데코인홈 시공 거실"><div class="lk-ov"></div><div class="hb-tt"><small>DECO IN HOME</small><h2>우리 집을 고르고,<br>미리 살아보세요</h2><p>커튼부터 도배·욕실·주방·조명까지, 고른 그대로 보여 드려요</p></div></div>${window.PKG?`<div class="pkg" id="pkg"><div class="hubq">평면을 고른 뒤 세 단계만 고르면 우리 집 예비 제안서가 나와요</div><p class="hint" style="margin:-6px 0 10px">느낌, 범위, 자재 수준을 고르면 공사별 제품과 색이 채워져요. 결과 화면에서 하나씩 바꿀 수 있어요.</p><p class="pk-note">자재와 공사 구성을 먼저 정리하는 <b>예비 제안서</b>예요. 금액은 실측 후 정확한 견적으로 안내해 드려요. 평면은 기본으로 하나 골라져 있으니, 우리 집과 다르면 먼저 바꿔 주세요.</p>
  <div class="pk-pl"><span>우리 집 평면</span>${(window.PLANS||[]).map(p=>`<button type="button" data-pkpl="${p.id}" class="${pkPlan===p.id?'on':''}">${p.g}</button>`).join('')}</div>
  <div class="sc-step"><b>1. 어떤 느낌이 좋으세요?</b></div><div class="sc-mood">${Object.entries(PKG.MOODS).map(([k,m])=>`<button type="button" data-pkmood="${k}" class="${pkMood===k?'on':''}"><span class="sc-im"><img src="real/st-${k}.jpg" onerror="this.onerror=null;this.src='real/r-${k}-t.jpg'" alt="${m.n} 느낌 예시"><i>AI 예시</i></span><span><b>${m.n}</b><small>${m.s.replace(/ · /g,', ')}</small></span></button>`).join('')}</div>
  <div class="sc-step"><b>2. 어디까지 바꿀까요?</b></div><div class="sc-scope">${PKG.SCOPES.map(S=>`<button type="button" data-scope="${S.id}" class="${pkScope===S.id?'on':''}"><img src="${S.ph}" alt=""><span><b>${S.n}</b><small>${S.d}</small><em>${S.cats.map(k=>PLAN.NAMES[k]).join(', ')}</em></span></button>`).join('')}</div>
  <div class="sc-step"><b>3. 자재 수준</b></div><div class="sc-lv">${Object.entries(PKG.LEVELS).map(([k,n])=>`<button type="button" data-lv="${k}" class="${pkLv===k?'on':''}"><b>${n}</b><small>${k==='b'?'검증된 기본 라인':'한 단계 위 라인과 요즘 천장'}</small></button>`).join('')}</div>
  <button type="button" class="sc-go" id="pkMake">우리 집 제안서 만들기</button><p class="sc-sum">${(PKG.MOODS[pkMood]||{}).n}, ${(PKG.SCOPES.find(x=>x.id===pkScope)||{}).n}, ${PKG.LEVELS[pkLv]}</p>
  ${PKG.SHOW_PRICE?`<p class="hint" style="margin-top:8px">예상 금액대는 도배(전체 실크)·욕실 1칸·주방 시세와 조명 세트를 더한 범위예요. 실측 후 최종 견적으로 확정하고, 현장 조건에 따라 달라질 수 있어요.</p>
  <a class="pk34" href="pkg34.jpg" target="_blank" rel="noopener">📄 34평 세미 인테리어 패키지 한 장으로 보기 ›</a>`:`<p class="hint" style="margin-top:8px">금액은 실측 후 고른 그대로 항목별 견적서로 드려요. 여기서는 마음껏 골라 보세요.</p>`}
  ${/^84/.test(pkPlan)?'':''}
  <details class="alt"><summary>다른 방법 — 분위기로 한 번에 고르기 <small>화이트·우드·그레이 추천 세트</small></summary><p class="hint" style="margin:-6px 0 10px">분위기와 세트만 고르면 공사별 제품·색이 채워지고 바로 우리 집 룩·3D로 보여드려요. 하나씩 바꿀 수도 있어요.</p>
  <div class="pk-mood">${Object.entries(PKG.MOODS).map(([k,m])=>`<button type="button" data-mood="${k}" class="${pkMood===k?'on':''}"><i>${m.c.map(c=>`<em style="background:${c}"></em>`).join('')}</i><b>${m.n}</b><small>${m.s}</small></button>`).join('')}</div>
  
  <div class="pk-sets">${PKG.SETS.map(s=>`<button type="button" class="pk-set" data-set="${s.id}"><img src="${s.img}" alt=""><div>${s.tag?`<u>${s.tag}</u>`:''}<b>${s.n}</b><small>${s.d}</small><span>${s.cats.map(k=>PLAN.NAMES[k]).join(' · ')}</span></div><em>›</em></button>`).join('')}</div></details></div>
  <div class="hrp" id="hubRP"></div>${TRUST}<div class="hubq" style="margin-top:26px">직접 골라 볼래요 — 어떤 공사를 알아보세요?</div>`:'<div class="hubq">어떤 공사를 알아보세요?</div>'}<p class="hint" style="margin:-6px 0 12px">여러 공사를 하시면 <b>✓ 체크</b>해서 한 번에 차례로 골라 보세요. 마지막에 한 장으로 모아 보낼 수 있어요.</p><div class="hub">${CATS.map(c=>`<div class="hc${c.soon?' soon':''}${sel.has(c.k)?' sel':''}"><a href="${c.href||'?c='+c.k}"><div class="ph"><img src="${c.img}" alt=""></div><div class="bd"><b>${c.n}</b><small>${c.d}</small><div class="bn">${c.br.map(x=>`<span>${x}</span>`).join('')}</div></div></a><button class="hchk" data-k="${c.k}" aria-label="체크">${sel.has(c.k)?'✓':'+'}</button></div>`).join('')}${CATS.length%3?`<div class="hc hc-ask"><a href="tel:01095822143"><div class="bd"><b>뭘 골라야 할지 모르겠다면</b><small>우리 집 사진만 보내 주시면 맞는 공사를 같이 골라 드려요</small><span class="hc-ask-b">상담 010-9582-2143</span></div></a></div>`:''}</div>
  ${sel.size?(()=>{const CO={wall:['floor','light'],floor:['wall','door'],light:['panel','curtain'],panel:['light','wall'],kitchen:['film','light'],curtain:['light','wall'],door:['film','floor'],film:['door','kitchen'],bath:['storage'],storage:['door'],window:['curtain'],aircon:['light']};const s=[...new Set([...sel].flatMap(k=>CO[k]||[]))].filter(k=>!sel.has(k)).slice(0,4);return s.length?`<div class="combo"><span>같이 많이 하는 공사</span>${s.map(k=>`<button type="button" data-add="${k}">+ ${PLAN.NAMES[k]}</button>`).join('')}</div>`:''})():''}${sel.size&&PL.length?`<div class="hubq" style="margin-top:22px">우리 집 평면은? <small style="font-weight:500;color:#6b7280;font-size:13px">(선택 · 마지막에 평면도에 입혀 보여드려요)</small></div><div class="plpick">${PL.map(p=>`<button class="plb${hubPlan===p.id?' on':''}" data-pl="${p.id}"><img src="${p.img}" alt=""><b>${p.g}</b></button>`).join('')}</div>`:''}<div class="hubbar${sel.size?' on':''}"><div class="hubbar-in"><span>${sel.size?[...CATS].filter(c=>sel.has(c.k)).map(c=>c.n.replace(/ \(.+\)/,'')).join(' · '):''}</span><button class="btn p" id="planGo">체크한 ${sel.size}개 차례로 고르기</button></div></div>`;
  hubOrder();
  $('hub').querySelectorAll('.hchk').forEach(b=>b.onclick=e=>{e.preventDefault();const k=b.dataset.k;sel.has(k)?sel.delete(k):sel.add(k);draw()});
  $('hub').querySelectorAll('.plb').forEach(b=>b.onclick=()=>{hubPlan=hubPlan===b.dataset.pl?'':b.dataset.pl;const pl=(window.PLANS||[]).find(x=>x.id===hubPlan);try{if(pl)localStorage.setItem('dih_py',pl.ex>=110?'40':pl.ex>=80?'30':'20')}catch(e){}draw()});
  $('hub').querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{sel.add(b.dataset.add);draw()});
  $('hub').querySelectorAll('[data-mood]').forEach(b=>b.onclick=()=>{pkMood=b.dataset.mood;draw();$('pkg').scrollIntoView({block:'start'})});
  $('hub').querySelectorAll('[data-pkpl]').forEach(b=>b.onclick=()=>{pkPlan=b.dataset.pkpl;draw();$('pkg').scrollIntoView({block:'start'})});
  $('hub').querySelectorAll('[data-pkmood]').forEach(b=>b.onclick=()=>{pkMood=b.dataset.pkmood;draw()});
  $('hub').querySelectorAll('[data-scope]').forEach(b=>b.onclick=()=>{pkScope=b.dataset.scope;draw()});
  $('hub').querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{pkLv=b.dataset.lv;draw()});
  if($('pkMake'))$('pkMake').onclick=async()=>{const S=PKG.SCOPES.find(x=>x.id===pkScope);const cur=PLAN.get();if(cur&&Object.keys(cur.items||{}).length&&!confirm(`지금까지 고른 선택 대신 '${S.n}'으로 채울까요?`))return;
    const ov=document.createElement('div');ov.className='pk-load';ov.innerHTML=`<i></i><b>${PKG.MOODS[pkMood].n}, ${S.n} 채우는 중</b><span id="pkStep"></span>`;document.body.appendChild(ov);
    try{await PKG.applyScope(pkScope,pkLv,pkPlan,pkMood,k=>{$('pkStep').textContent=(PLAN.NAMES[k]||k)+' 고르는 중…'});try{const pl=(window.PLANS||[]).find(x=>x.id===pkPlan);if(pl)localStorage.setItem('dih_py',pl.ex>=110?'40':pl.ex>=80?'30':'20')}catch(e){}location.href='?c=cart'}catch(e){ov.remove();toast('채우지 못했어요')}};
  $('hub').querySelectorAll('[data-tier]').forEach(b=>b.onclick=async()=>{const T=PKG.TIERS.find(x=>x.id===b.dataset.tier);const cur=PLAN.get();if(cur&&Object.keys(cur.items||{}).length&&!confirm(`지금까지 고른 선택 대신 세미 인테리어 '${T.n}'으로 채울까요?`))return;
    const ov=document.createElement('div');ov.className='pk-load';ov.innerHTML=`<i></i><b>세미 인테리어 ${T.n} 채우는 중</b><span id="pkStep"></span>`;document.body.appendChild(ov);
    try{await PKG.applyTier(T.id,pkPlan,pkMood,k=>{$('pkStep').textContent=(PLAN.NAMES[k]||k)+' 고르는 중…'});location.href='?c=cart'}catch(e){ov.remove();toast('채우지 못했어요')}});
  $('hub').querySelectorAll('[data-set]').forEach(b=>b.onclick=async()=>{const set=PKG.SETS.find(x=>x.id===b.dataset.set);const cur=PLAN.get();if(cur&&Object.keys(cur.items||{}).length&&!confirm(`지금까지 고른 선택 대신 '${set.n}'(${PKG.MOODS[pkMood].n})로 채울까요?`))return;
    const ov=document.createElement('div');ov.className='pk-load';ov.innerHTML=`<i></i><b>${set.n} 채우는 중</b><span id="pkStep"></span>`;document.body.appendChild(ov);
    try{await PKG.apply(set.id,pkMood,pkPlan,k=>{$('pkStep').textContent=(PLAN.NAMES[k]||k)+' 고르는 중…'});try{localStorage.setItem('dih_py',(PLANS.find(x=>x.id===pkPlan)||{}).ex>=110?'40':(PLANS.find(x=>x.id===pkPlan)||{}).ex>=80?'30':'20')}catch(e){}location.href='?c=cart'}catch(e){ov.remove();toast('세트를 채우지 못했어요')}});
  if($('planGo'))$('planGo').onclick=()=>{const list=CATS.filter(c=>sel.has(c.k)).map(c=>c.k);if(!list.length)return;PLAN.start(list,hubPlan)};};
  draw();HRP.fill();{const tm=document.getElementById('tierMore');if(tm)tm.onclick=()=>{const t=document.querySelector('.tier');t.classList.toggle('open');tm.textContent=t.classList.contains('open')?'구성 접기 ▴':'등급별 구성 자세히 보기 ▾'}}
  {let cb=document.getElementById('hubCta');if(!cb){cb=document.createElement('div');cb.id='hubCta';cb.className='ctabar hub-cta';document.body.append(cb)}const has=P&&P.list&&P.list.some(k=>P.items&&P.items[k]);
   cb.innerHTML=`${has?'<a class="cta-a p" href="?c=cart">내 제안서 보기</a>':'<button type="button" class="cta-a p" id="hcTier">제안서 만들기</button>'}<a class="cta-a" href="${KAKAO}" target="_blank" rel="noopener">카톡 상담</a><a class="cta-a" href="tel:${PHONE}">전화</a>`;
   const ht=document.getElementById('hcTier');if(ht)ht.onclick=()=>{const t=document.querySelector('.sc-mood')||document.querySelector('.tier');if(t)t.scrollIntoView({behavior:'smooth',block:'center'})};document.body.classList.add('has-hubcta')}
  $('src').innerHTML='제품 사진·정보 출처: 영림·한샘 2026 카탈로그, 벽지 각 사 제품 이미지<br>데코인홈 · 상담 010-9582-2143';
}

/* ---------- 셀렉터 ---------- */
const STEPS=()=>['home','prod',...C.groups.map(g=>'g:'+g.k),'done'];
const SN=k=>k==='home'?'우리 집':k==='prod'?C.prodLabel||'제품':k==='done'?'확인':C.groups.find(g=>'g:'+g.k===k).t;
function W(){return +($('w')?.value||0)}function H(){return +($('h')?.value||0)}
const qOn=q=>!q||!q.when||(q.when.not?!q.when.not.includes(S.home[q.when.k]):(q.when.v||[]).includes(S.home[q.when.k]));
const pyOn=()=>C&&C.home&&C.home.py!==false&&qOn(C.home.pyWhen?{when:C.home.pyWhen}:null);
const selOpts=q=>{if(C&&C.perRoom===q.k&&S.step>0&&multiRoom()){const r=RM()[S.ri||0];return r?q.opts.filter(o=>o[0]===r.k):[]}const v=S.home[q.k];if(!v)return[];const a=Array.isArray(v)?v:[v];return q.opts.filter(o=>a.includes(o[0]))};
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
function knownPy(){try{const v=localStorage.getItem('dih_py');if(v)return v}catch(e){}const P=PLAN.get();const pl=P&&P.plan&&(window.PLANS||[]).find(x=>x.id===P.plan);if(pl)return pl.ex>=110?'40':pl.ex>=80?'30':'20';return null}
function start(){{const uq=new URLSearchParams(location.search).get('q');if(uq&&!S.q0){S.q0=1;S.q=uq;S.show=30}}document.body.classList.toggle('fit',!!C.contain);if(!S.py){const k=knownPy();if(k){S.py=k;S.pyKnown=1}}
  document.title=`데코인홈 ${C.title}`;$('tt').textContent=C.title;$('ts').textContent=C.sub;$('hub').style.display='none';$('app').style.display='';
  $('src').innerHTML=(C.src||'')+'<br>데코인홈 · 상담 010-9582-2143';
  $('planTop').innerHTML=PLAN.strip(C.key);
  const st=STEPS();
  $('steps').innerHTML=`<button class="back" id="topBack" hidden>‹</button>`+st.map((k,i)=>`<button data-s="${i}"><b>${i+1}</b>${SN(k)}</button>`).join('');
  $('panes').innerHTML=st.map((k,i)=>`<section class="pane" id="pn${i}"></section>`).join('');
  document.querySelectorAll('#steps button[data-s]').forEach(b=>b.onclick=()=>go(+b.dataset.s));
  $('topBack').onclick=()=>history.back();$('prev').onclick=()=>history.back();
  $('next').onclick=()=>{if(S.step===st.length-1){const pn=$('planNext');if(pn){pn.click();return}S.p=null;S.pick={};go(0)}else go(S.step+1)};
  if($('first'))$('first').onclick=()=>{S.p=null;S.pick={};go(0)};/* v141 피드백8-8: 마지막 화면에도 '다음'(저장하고 다음 공사) + 처음으로 따로 */
  history.replaceState({step:0},'',location.search+'#1');
  window.onpopstate=e=>go((e.state&&e.state.step)||0,true);
  renderHome();go(0,true);
}
function pyHTML(){if(S.pyKnown&&S.py)return `<div class="pyk">우리 집 평형 · <b>${(()=>{const pb=(PY.find(x=>x[0]===S.py)||[])[1]||'';try{const pp=(PLAN.get()||{}).plan,pl=pp&&(window.PLANS||[]).find(x=>x.id===pp);if(pl&&String(pl.g).startsWith(String(S.py).replace('x','~')))return pl.g;if(pl&&pb&&+((pl.g.match(/\d+/)||[0])[0])>=+S.py&&+((pl.g.match(/\d+/)||[0])[0])<+S.py+10)return pl.g}catch(e){}return pb})()}</b> <button type="button" id="pyEdit">바꾸기</button></div>`;return `<div class="q" style="margin-top:18px">우리 집 평형은?</div><div class="opts" id="py">${PY.map(([v,t])=>`<button class="opt${S.py===v?' on':''}" data-v="${v}">${t}</button>`).join('')}</div>`}
const MORE={aircon:['ceil','wind'],bath:['speed','mood'],curtain:['light'],door:['light'],film:['mood'],floor:['life','mood'],kitchen:['mood'],light:['room','mood'],panel:['mood'],storage:['door','mood'],wall:['tone'],window:['coast','grade']};
const isMore=q=>(MORE[C.key]||[]).includes(q.k);
const QF=q=>`<div class="q" style="margin-top:20px">${q.q}</div>${q.hint?`<p class="hint">${q.hint}</p>`:''}<div class="opts${q.opts.some(o=>o[3]&&o[3].pic)?' pic':''}" data-q="${q.k}">${q.opts.map(([v,t,sm,x])=>`<button class="opt${isOn(q,v)?' on':''}" data-v="${v}">${x&&x.pic?`<img src="${x.pic}" alt="">`:''}${t}${sm?`<small>${sm}</small>`:''}</button>`).join('')}</div>${selOpts(q).filter(o=>o[3]&&o[3].input).map(o=>`<input class="optin" data-k="${q.k}_${o[0]}" placeholder="${o[3].input}" value="${(S.home[q.k+'_'+o[0]]||'').replace(/"/g,'&quot;')}">`).join('')}${C.home.pyAfter===q.k&&pyOn()?pyHTML():''}`;
function renderHome(){
  const pn=$('pn0'),hm=C.home||{};
  pn.innerHTML=`${hm.photo!==false?`<label class="upbtn"><input type="file" accept="image/*" id="photo" hidden><span id="upTxt">${hm.photoLabel||'우리 집 사진 올리기 (선택)'}</span></label><p class="hint" style="text-align:center;margin-top:6px">${({wall:1,floor:1,curtain:1,panel:1,film:1,kitchen:1})[C.key]?'마지막 단계에서 <b>이 사진 위에 고른 자재를 입혀</b> 볼 수 있어요.':'상담·실측 참고용으로 보드에 담겨요. (이 공사는 사진 위에 입혀 보기 대신 예시 사진으로 보여 드려요)'} 사진은 이 기기 안에서만 쓰여요.</p><img id="phPrev" style="display:${S.photo?'':'none'}" src="${S.photo||''}">`:''}
  ${pyOn()&&!hm.pyAfter?pyHTML():''}
  ${hm.size?`<div class="q" style="margin-top:18px">${hm.size.q||'사이즈 (알면 입력)'}</div><p class="hint">${hm.size.hint||''}</p><div class="wbox"><label><small>${hm.size.w||'가로 (mm)'}</small><input id="w" inputmode="numeric" placeholder="예) 900"></label>${hm.size.h!==false?`<label><small>${hm.size.h||'높이 (mm)'}</small><input id="h" inputmode="numeric" placeholder="예) 2100"></label>`:''}</div>`:''}
  ${(hm.qs||[]).filter(qOn).filter(q=>!isMore(q)).map(QF).join('')}${(hm.qs||[]).filter(qOn).some(isMore)?`<details class="qmore"${(hm.qs||[]).some(q=>isMore(q)&&S.home[q.k]&&S.home[q.k].length)?' open':''}><summary>더 자세히 고르기 (선택)</summary>${(hm.qs||[]).filter(qOn).filter(isMore).map(QF).join('')}</details>`:''}
  <div class="rec" id="recBox"></div>`;
  pn.querySelectorAll('.optin').forEach(i=>i.oninput=()=>{S.home[i.dataset.k]=i.value;upd()});
  pn.querySelectorAll('#py .opt').forEach(b=>b.onclick=()=>{S.py=b.dataset.v;try{localStorage.setItem('dih_py',S.py)}catch(e){}renderHome()});
  {const pe=pn.querySelector('#pyEdit');if(pe)pe.onclick=()=>{S.pyKnown=0;renderHome()}}
  pn.querySelectorAll('.opts[data-q] .opt').forEach(b=>b.onclick=()=>{const k=b.parentNode.dataset.q,v=b.dataset.v,q=hm.qs.find(x=>x.k===k);if(q.multi){let a=Array.isArray(S.home[k])?[...S.home[k]]:[];if(a.includes(v))a=a.filter(x=>x!==v);else if(v===q.all)a=[v];else{a=a.filter(x=>x!==q.all);a.push(v)}S.home[k]=a.length?a:null}else S.home[k]=S.home[k]===v?null:v;renderHome()});
  ['w','h'].forEach(k=>{const el=$(k);if(!el)return;el.value=S[k]||'';el.oninput=()=>{el.value=el.value.replace(/\D/g,'');S[k]=el.value;recBox()}});
  if($('photo'))$('photo').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=ev=>{const im=new Image();im.onload=()=>{const cv=document.createElement('canvas'),sc=Math.min(1,(innerWidth*(devicePixelRatio||1)>1600?1600:1400)/im.width);cv.width=im.width*sc;cv.height=im.height*sc;cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);S.photo=cv.toDataURL('image/jpeg',.85);renderHome();toast('사진을 넣었어요')};im.src=ev.target.result};r.readAsDataURL(f)};
  recBox();upd();
}
function recBox(){const el=$('recBox');if(!el)return;const L=C.products.map(p=>[p,judge(p)]);const a=L.filter(x=>x[1][0]==='a'),d=L.filter(x=>x[1][0]==='d');
  const {rec}=homeTags();if(!rec.length&&!W()){el.innerHTML='';return}
  const tips=(C.home.qs||[]).filter(qOn).flatMap(q=>selOpts(q).map(o=>o[3]&&o[3].tip)).filter(Boolean);
  el.innerHTML=`<b class="t">우리 집 추천</b>${tips.map(t=>`· ${t}`).join('<br>')}<div style="margin-top:6px;font-weight:700"><span style="color:#15803d">추천 ${a.length}개</span>${d.length?` · <span style="color:#b91c1c">사이즈 밖 ${d.length}개</span>`:''}</div>${a.length?(()=>{const sc=p=>(p.tags||[]).filter(t=>rec.includes(t)).length;const T=a.map((x,i)=>({p:x[0],i,m:sc(x[0])})).sort((x,y)=>(y.m-x.m)||x.i-y.i).slice(0,4);return `<div class="rec-th">${T.map(({p})=>`<button type="button" data-rid="${p.id}"><img loading="lazy" src="${p.img}" alt=""><span>${p.n}</span></button>`).join('')}</div><button type="button" class="rec-go" id="recGo">추천 ${a.length}개 바로 보기 ›</button>`})():''}`;
  if($('recGo'))$('recGo').onclick=()=>go(1);
  el.querySelectorAll('[data-rid]').forEach(b=>b.onclick=()=>{go(1);setTimeout(()=>{const c=document.querySelector(`#pn1 .card[data-id="${CSS.escape(b.dataset.rid)}"]`);if(c)c.click()},80)})}
const nq=v=>(v||'').toString().toLowerCase().replace(/[\s·()\/_]/g,'');
let HAY=null;function hay(p){if(!HAY){HAY={};C.products.forEach(x=>HAY[x.id]=[x.n,x.b,x.t,x.d,x.code,x.spec,...(x.tags||[]).map(t=>({white:'화이트흰색',warm:'베이지',gray:'그레이회색',dark:'다크',color:'컬러',pattern:'패턴',plain:'무지'}[t]||t))].join(' '));
  C.groups.forEach(g=>g.items.forEach(it=>(it.only||[]).forEach(o=>{if(HAY[o]!=null)HAY[o]+=' '+it.n+' '+(it.s||'')})));for(const k in HAY)HAY[k]=nq(HAY[k])}return HAY[p.id]||''}
/* v143 피드백: 처음 보는 사람도 구분하게 — 종류를 쉬운 말로 */
const GLOSS={floor:{'원목마루':'진짜 나무를 얇게 붙인 마루. 따뜻한 결, 값은 높은 편','강마루':'나무 무늬를 입힌 단단한 마루. 긁힘에 강해 가장 많이 해요','장판':'말아서 까는 바닥재. 푹신하고 물에 강하고 값이 낮아요'},
light:{'시공 패키지':'천장 공사까지 묶은 세트 (간접등·다운라이트·실링팬 등)','메인등':'방 가운데 하나 다는 기본 등','보조·간접등':'벽·천장을 은은하게 비추는 등','펜던트·벽부등':'식탁 위에 늘어뜨리거나 벽에 붙이는 장식 등','직부센서등':'현관·복도에서 사람이 오면 켜지는 등','스탠드':'바닥·탁자에 세우는 등','실링팬':'천장에 다는 선풍기 겸 조명'},
curtain:{'커튼':'천으로 된 가림막. 쉬폰(비치는 속커튼)·암막(빛 차단)·린넨 등','블라인드':'줄로 올리고 내리는 가림막. 콤비(줄무늬)·롤·우드·알루미늄·허니콤 등'},
wall:{'화이트':'밝고 넓어 보이는 흰 계열','그레이':'차분하고 모던한 회색 계열','베이지·웜':'따뜻하고 포근한 미색 계열'},
aircon:{'천장형 1Way':'천장에 묻고 한쪽으로 바람','천장형 2Way':'천장에 묻고 양쪽으로 바람','천장형 4Way':'천장에 묻고 네 방향으로 바람, 넓은 거실용','천장형 원형':'천장에 묻은 둥근 모양, 사방으로 바람','덕트형':'천장 속에 숨기고 바람구멍만 보이는 형','벽걸이형':'벽에 거는 형, 방에 많이 해요','스탠드형':'바닥에 세우는 형, 거실에 많이 해요'},
film:{'솔리드':'무늬 없는 단색','우드':'나무 무늬','스톤·마블':'대리석·돌 무늬','메탈':'금속 느낌','하이글로시':'반짝이는 유광'},
kitchen:{'하이엔드':'가장 고급 라인','도장':'페인트로 칠해 매끈한 문짝','솔리드':'무늬 없는 단색 문짝'},
window:{'PVC 발코니창':'베란다 쪽 큰 창 (플라스틱 틀)','내창':'거실·방 안쪽 창','시스템창':'단열·방음이 좋은 고급 창','알루미늄 시스템':'얇은 알루미늄 틀의 고급 창'},
door:{'ABS 도어':'물·충격에 강한 방문, 많이 해요','멤브레인 도어':'무늬 필름을 입힌 방문','유리 도어':'유리가 들어간 방문','히든도어':'벽처럼 숨겨지는 문'},
storage:{'붙박이장':'벽에 맞춰 짜 넣는 옷장','드레스룸':'옷을 걸고 보관하는 방 전체 수납','현관장':'신발장'}};
function glossHTML(types){const g=GLOSS[C.key];if(!g)return '';const L=types.filter(t=>t!=='전체').map(t=>[t,g[t]||Object.entries(g).find(([k])=>t.includes(k)||k.includes(t))?.[1]]).filter(x=>x[1]);if(!L.length)return '';return `<details class="egd"${S.egOpen?' open':''}><summary>처음이세요? <b>종류 쉽게 보기</b> <small>${L.length}가지</small></summary><div class="egd-l">${L.map(([t,d])=>`<button type="button" data-gt="${t}" class="${S.t===t?'on':''}"><b>${t}</b><span>${d}</span></button>`).join('')}</div><p class="egd-n">눌러서 그 종류만 볼 수 있어요. 위의 <b>추천</b> 표시가 우리 집 답변에 맞는 제품이에요.</p></details>`}
function renderProd(){
  const pn=$('pn1');const brands=['전체',...new Set(C.products.map(p=>p.b))];
  const types=['전체',...new Set(C.products.filter(p=>S.b==='전체'||p.b===S.b).map(p=>p.t))];if(!types.includes(S.t))S.t='전체';
  const rank={a:0,b:1,null:2,c:3,d:4};
  const RT=homeTags().rec;const sc=p=>(p.tags||[]).filter(t=>RT.includes(t)).length;
  const BIG=C.products.length>6,q=BIG?nq(S.q):'';
  let L=C.products.filter(p=>(S.b==='전체'||p.b===S.b)&&(S.t==='전체'||p.t===S.t)&&(!q||hay(p).includes(q))).map((p,i)=>({p,i,j:judge(p),m:sc(p)})).sort((x,y)=>(rank[x.j[0]]-rank[y.j[0]])||(y.m-x.m)||x.i-y.i);
  const tot=L.length;L=L.slice(0,S.show);
  pn.innerHTML=`<div class="q">${C.prodQ||'어떤 제품이 좋으세요?'}</div><p class="hint">${C.prodHint||'사진을 눌러 고르세요.'} (${tot}개)</p>${glossHTML(types)}
  ${BIG?`<div class="srch"><input id="pq" type="search" inputmode="search" placeholder="품번·이름·색으로 찾기 (예: ${C.products[C.products.length-1].n})" value="${(S.q||'').replace(/"/g,'&quot;')}">${S.q?'<button id="pqx" aria-label="지우기">✕</button>':''}</div>`:''}
  ${brands.length>2?`<div class="brands">${brands.map(b=>`<button class="cat${S.b===b?' on':''}" data-b="${b}">${b}</button>`).join('')}</div>`:''}
  <div class="cats">${types.map(t=>`<button class="cat${S.t===t?' on':''}" data-t="${t}">${t}</button>`).join('')}</div>
  ${tot&&!S.q&&(L[0].m>0||L[0].j[0]==='a')?`<button type="button" class="quick" id="qBest"><b>고민되면 추천 1순위로</b><span>${L[0].p.n} · 우리 집 답변에 가장 잘 맞아요</span></button>`:''}
  ${rvProdHTML()}<div class="grid${C.tall?' tall':''}${C.wide?' wide':''}">${L.map(({p,j,m},ix)=>`<button class="card${(p.tags||[]).includes('pkg')?' pk':''}${S.p===p?' on':''}${j[0]==='d'?' dim':''}${j[0]?' j-'+j[0]:''}" data-id="${p.id}">${j[0]?`<span class="st ${j[0]}">${LV[j[0]]}</span>`:''}${ix<3&&!S.q&&(m>0||j[0]==='a')?`<span class="best">추천 ${ix+1}</span>`:''}<span class="chk">✓</span>
   <div class="ph${C.contain?' ct':''}"><img loading="lazy" src="${p.img}" alt=""></div><div class="bd"><div class="ct">${p.b} · ${p.t}</div><h3>${p.n}</h3>${p.d?((p.tags||[]).includes('pkg')&&/ · /.test(p.d)?`<ul class="pk-inc">${p.d.split(/ · | \+ /).map(x=>`<li>${x}</li>`).join('')}</ul>`:`<div class="rg">${p.d}</div>`):''}${j[1]?`<div class="why">${j[1]}</div>`:''}</div></button>`).join('')}</div>
  ${!tot?`<div class="note">${q?`'${S.q}'에 맞는 제품이 없어요. 품번 일부만 넣어 보거나 브랜드를 '전체'로 바꿔 보세요.`:'조건에 맞는 제품이 없어요.'}</div>`:''}
  ${tot>S.show?`<button class="more" id="more">더 보기 (${tot-S.show}개 남음)</button>`:''}`;
  rvProdFill(L.map(x=>x.p));
  pn.querySelectorAll('.brands .cat').forEach(b=>b.onclick=()=>{S.b=b.dataset.b;S.show=30;renderProd()});
  pn.querySelectorAll('.cats .cat').forEach(b=>b.onclick=()=>{S.t=b.dataset.t;S.show=30;renderProd()});pn.querySelectorAll('.egd [data-gt]').forEach(b=>b.onclick=()=>{S.egOpen=1;S.t=S.t===b.dataset.gt?'전체':b.dataset.gt;S.show=30;renderProd()});{const d=pn.querySelector('.egd');if(d)d.ontoggle=()=>{S.egOpen=d.open?1:0}}
  if($('more'))$('more').onclick=()=>{S.show+=30;renderProd()};
  if($('pq')){const el=$('pq');let tm;el.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>{S.q=el.value;S.show=30;renderProd();const e=$('pq');e.focus();e.setSelectionRange(e.value.length,e.value.length)},250)};
    el.onkeydown=e=>{if(e.key==='Enter')el.blur()};if($('pqx'))$('pqx').onclick=()=>{S.q='';S.show=30;renderProd()}}
  if($('qBest'))$('qBest').onclick=()=>{pn.querySelector(`.card[data-id="${CSS.escape(L[0].p.id)}"]`).click();setTimeout(()=>go(2),250)};
  pn.querySelectorAll('.card').forEach(b=>b.onclick=()=>{const p=C.products.find(x=>x.id===b.dataset.id);
    if(judge(p)[0]==='d')toast('사이즈가 맞지 않을 수 있어요 — 상담 때 확인');
    if(S.p!==p){S.p=p;S.pick={};C.groups.forEach(g=>{const it=items(g,p);const dv=p.def&&p.def[g.k];if(dv&&it.find(x=>x.id===dv))S.pick[g.k]=dv;else if(it.length===1)S.pick[g.k]=it[0].id})}
    renderProd();upd();if(RVK[C.key]&&window.ROOMVIZ){const f=$('rv0f');if(f)f.scrollIntoView({block:'nearest',behavior:'smooth'})}else setTimeout(()=>go(2),200)});
}
function hero(){const p=S.p;/* v142 직원 피드백-1: 고른 원단·색·옵션 이름을 위쪽 카드에 바로 보여 줌 */const pk=C.groups.map(g=>[g,pickOf(g)]).filter(([g,it])=>it&&items(g,p).some(x=>x.id===it.id));return `<div class="sel-hero"><img src="${p.img}"><div><b>${p.n}</b><small>${p.b} · ${p.t}${p.d?' · '+p.d:''}</small>${p.spec?`<small>${p.spec}</small>`:''}${pk.length?`<div class="hpk">${pk.map(([g,it])=>`<span><img src="${it.img}" alt=""${/손잡이/.test(g.t)?' class="hd"':''}><em>${g.t}</em><strong>${it.n}</strong></span>`).join('')}</div>`:''}</div></div>`}
const RVK={wall:'벽지',floor:'바닥',film:'필름',light:'조명'};
let RVBA=true,RVR=0;
function ceilHTML(){const ch=(k,v,t)=>`<button type="button" class="ceil-c${CEIL[k]===v?' on':''}" data-ck="${k}" data-cv="${v}">${t}</button>`;return `<div class="ceil"><p class="ceil-h">천장 바꿔 보기 <small>아래 사진에 바로 입혀져요</small></p>${Object.keys(window.WELL||{}).length?`<div><b>우물천장</b>${ch('well','','원래대로')}${ch('well','sq','사각')}${ch('well','rd','라운드')}</div>`:''}${Object.keys(window.NIGHTK||{}).length?`<div><b>분위기</b>${ch('night','','낮')}${ch('night','1','밤 (조명 켬)')}</div>`:''}<div class="ceil-combo"><b>실제 판매 조합</b>${[...new Set(Object.values(FCOMBO).map(q=>q[3]))].map(g=>`<p class="ceil-brand"><em>${g}</em>${Object.keys(FCOMBO).filter(k=>FCOMBO[k][3]===g).map(k=>{const [n,f,b]=FCOMBO[k];return `<button type="button" class="ceil-c ceil-cb${CEIL.fan===f&&CEIL.blade===b?' on':''}" data-ck="combo" data-cv="${k}"><i class="fk-${f}" style="background:rgb(${FANC[f]})"></i><i class="bk-${b}" style="background:rgb(${BLADC[b]})"></i>${n}</button>`}).join('')}</p>`).join('')}<small class="ceil-note">판매 페이지 색 이름 그대로 · 아래에서 본체·날개 따로도 골라요</small></div><div><b>실링팬 본체</b>${ch('fan','','원래대로')}${Object.keys(FANN).map(k=>ch('fan',k,`<i class="fk-${k}" style="background:rgb(${FANC[k]})"></i>${FANN[k]}`)).join('')}</div><div><b>실링팬 날개</b>${ch('blade','','원래대로')}${Object.keys(BLADN).map(k=>ch('blade',k,`<i class="bk-${k}" style="background:rgb(${BLADC[k]})"></i>${BLADN[k]}`)).join('')}<small class="ceil-note">우드 날개는 나뭇결이 조금씩 달라요</small></div></div>`}
let CEILRE=null;document.addEventListener('click',e=>{const b=e.target.closest('.ceil-c');if(!b||!CEILRE)return;e.preventDefault();if(b.dataset.ck==='combo'){const q=FCOMBO[b.dataset.cv];if(!q||(CEIL.fan===q[1]&&CEIL.blade===q[2]))return;CEIL.fan=q[1];CEIL.blade=q[2]}else{if(CEIL[b.dataset.ck]===b.dataset.cv)return;CEIL[b.dataset.ck]=b.dataset.cv}ceilSave();document.querySelectorAll('.ceil-c[data-ck]').forEach(x=>{const k=x.dataset.ck;if(k==='combo'){const q=FCOMBO[x.dataset.cv]||[];x.classList.toggle('on',CEIL.fan===q[1]&&CEIL.blade===q[2])}else x.classList.toggle('on',CEIL[k]===x.dataset.cv)});if((b.dataset.ck==='well'||b.dataset.ck==='night')&&b.dataset.cv)document.dispatchEvent(new Event('ceil-ai'));const c=b.closest('.ceil');if(c)c.classList.add('busy');const y=scrollY;Promise.resolve(CEILRE()).finally(()=>{requestAnimationFrame(()=>scrollTo(0,y));const n=document.querySelector('.ceil');if(n)n.classList.remove('busy')})});
function ceilBind(re){CEILRE=re}
const RVROOMS=()=>{const {LK}=rvCtx();return [[LK,'거실'],['r-bed1','안방'],['r-bed2','작은방']].filter(([k])=>(window.SEGK||[]).includes(k))};
function rvHTML(g){if(!C||!RVK[C.key]||!S.p||!window.ROOMVIZ)return '';const L=g?items(g,S.p):[];const R=RVROOMS();return `<div class="rvp" id="rvp"><div class="rvp-h"><span>우리 집 방에 입혀 보기</span><button type="button" class="ht-open sm" id="htOpen2">집 한 바퀴</button><button type="button" class="rvp-ba${RVBA?' on':''}" id="rvBA">${RVBA?'전·후 번갈아 보는 중':'전·후 번갈아 보기'}</button><small>시공 전 사진과 고른 ${RVK[C.key]}를 입힌 사진이 번갈아 나와요 · 사진을 누르면 손으로 밀어 비교</small></div>${ceilHTML()}<div class="rvp-row${RVBA?' ba':''}" id="rvpRow"></div><div class="rvp-act"><button type="button" class="rvp-save" id="rvSave">전후 사진 저장·카톡</button>${g?`<button type="button" class="rvp-go" id="rvGo">이 색으로 상담 받기</button>`:''}</div>${L.length>1?`<details class="rvg-d"><summary>모든 색을 우리 집에 입혀 한 번에 비교하기</summary><div class="rvg-h">색상 한눈에 비교<small>누르면 선택, 길게 누르면 크게</small></div><div class="rvg-r">${R.map(([k,n],ix)=>`<button type="button" class="rvg-rb${ix===RVR?' on':''}" data-rr="${ix}">${n}</button>`).join('')}</div><div class="rvg" id="rvg"></div></details>`:''}</div>`}
const befOf=k=>`room/${(window.BEFK||[]).includes(k)?'before/':''}${k}.jpg`;
function rvCtx(){let P=null;try{P=PLAN.get()}catch(e){}const LK=(ROOMVIZ.LIV&&ROOMVIZ.LIV[(P&&P.plan)||'84A'])||'l-84A';const mood=(P&&P.pkg&&P.pkg.mood)||'wood';const AIM=window.AIM||{};const src=k=>`room/ai/${k}-${(AIM[k]||[]).includes(mood)?mood:'wood'}.jpg`;return {P,LK,src}}
function rvI(P,g,it,p){p=p||S.p;const I=Object.assign({},(P&&P.items)||{});const rows=C.groups.map(G=>{let x=(g&&it&&G.k===g.k)?it:(p===S.p?pickOf(G):null);if(!x){const L=items(G,p);const dv=p.def&&p.def[G.k];x=(dv&&L.find(y=>y.id===dv))||L[0]||null}return x?{l:G.t,v:x.n,img:x.img}:null}).filter(Boolean);I[C.key]={n:p.n,img:p.img,rows:rows.length?rows:[{l:'색상',v:p.n,img:p.img}]};return I}
function zoomBA(b4,af,cap){const o=document.createElement('div');o.className='zbox zba';o.innerHTML=`<div class="zba-w"><img class="zb-a" src="${af}" alt=""><img class="zb-b" src="${b4}" alt=""><i class="zb-l"></i><span class="zb-t0">시공 전</span><span class="zb-t1">시공 후</span>${cap?`<b class="zb-c">${cap}</b>`:''}</div><p>사진을 좌우로 밀어 보세요 · AI 예시</p><button type="button" aria-label="닫기">닫기</button>`;o.querySelectorAll('img').forEach(im=>{im.draggable=false});o.addEventListener('dragstart',e=>e.preventDefault());o.addEventListener('selectstart',e=>e.preventDefault());document.body.appendChild(o);
  const w=o.querySelector('.zba-w'),b=o.querySelector('.zb-b'),l=o.querySelector('.zb-l');const put=x=>{const r=w.getBoundingClientRect();const v=Math.max(0,Math.min(1,(x-r.left)/r.width));b.style.clipPath=`inset(0 ${(1-v)*100}% 0 0)`;l.style.left=v*100+'%'};
  let dn=false;w.onpointerdown=e=>{dn=true;w.setPointerCapture(e.pointerId);put(e.clientX)};w.onpointermove=e=>{if(dn)put(e.clientX)};w.onpointerup=()=>{dn=false};w.onclick=e=>e.stopPropagation();
  requestAnimationFrame(()=>{const r=w.getBoundingClientRect();put(r.left+r.width/2)});o.querySelector('button').onclick=()=>o.remove();o.onclick=e=>{if(e.target===o)o.remove()}}
async function rvSaveImg(b4src,afsrc,cap){const ld=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});const [a,b]=await Promise.all([ld(b4src),ld(afsrc)]);if(!a||!b){toast('사진을 아직 그리는 중이에요');return}
  const W=1080,h=Math.round(W*a.height/a.width),cv=document.createElement('canvas');cv.width=W;cv.height=h*2+190;const x=cv.getContext('2d');x.fillStyle='#fbfaf7';x.fillRect(0,0,cv.width,cv.height);x.drawImage(a,0,70,W,h);x.drawImage(b,0,80+h,W,h);
  x.fillStyle='#2f3b40';x.font='700 40px sans-serif';x.fillText('데코인홈 · 우리 집에 입혀 보기',36,50);const tag=(t,y,bg,fg)=>{x.font='700 30px sans-serif';const tw=x.measureText(t).width+36;x.fillStyle=bg;x.fillRect(W-tw-24,y+20,tw,50);x.fillStyle=fg;x.fillText(t,W-tw-6,y+56)};tag('시공 전',70,'#ffffff','#5b6469');tag('시공 후',80+h,'#1d8a93','#ffffff');
  x.fillStyle='#3d4449';x.font='600 30px sans-serif';x.fillText(cap||'',36,h*2+130);x.fillStyle='#7b868d';x.font='500 24px sans-serif';x.fillText('AI 예시 이미지 · 실제와 다를 수 있어요 · 상담 010-9582-2143',36,h*2+172);
  const u=cv.toDataURL('image/jpeg',.9);const fn=`데코인홈_전후_${(cap||'').replace(/[^\w가-힣-]+/g,'_').slice(0,30)}.jpg`;try{const bl=await (await fetch(u)).blob();const f=new File([bl],fn,{type:'image/jpeg'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'데코인홈 전후 비교'});return}}catch(e){}
  const el=document.createElement('a');el.href=u;el.download=fn;document.body.appendChild(el);el.click();el.remove();toast('전후 사진을 저장했어요')}

function isoOf(pl,nt){const n=parseInt(pl)||84;const K=window.ISOK||[];let k=n<70?'59':n>=100?'114':'84';if(k!=='84'&&!K.includes(k))k='84';const b=k==='84'?'iso-house':'iso-'+k;return nt&&(window.ISONK||[]).includes(k)?`room/${b}-n.jpg`:`room/${b}.jpg`}
function htChips(n,I){const K={'거실':['wall','light','curtain','floor'],'주방':['kitchen','film','light','curtain'],'안방':['wall','curtain','light','floor'],'작은방':['wall','curtain','light'],'작은방 2':['wall','curtain','light']}[n]||['wall','curtain'];const N=(window.PLAN&&PLAN.NAMES)||{};return K.map(k=>{const it=I&&I[k];let sw='';try{sw=it?swOf(it):''}catch(e){}return `<span class="chip${it?' on':''}">${sw?`<img src="${sw}" alt="">`:''}<b>${N[k]||k}</b>${it&&it.n?`<em>${it.n}</em>`:''}</span>`}).join('')}
function houseTour(){const {P,LK,src}=rvCtx();const I=Object.assign({},(P&&P.items)||{});const kit=(I.kitchen&&I.kitchen.ans&&I.kitchen.ans.shape)?(I.kitchen.ans.shape==='I'?'r-kitA':'r-kitB'):['84A','84B','114','161'].includes((P&&P.plan)||'84A')?'r-kitB':'r-kitA';
  const R=[[LK,'거실'],[kit,'주방'],['r-bed1','안방'],['r-bed2','작은방'],['r-bed3','작은방 2']].filter(([k])=>(window.SEGK||[]).includes(k));
  const o=document.createElement('div');o.className='ht';const nItems=Object.keys(I).length;
  o.innerHTML=`<div class="ht-top"><div><b>우리 집 한 바퀴</b><small>${(P&&P.plan)||'84A'}형 · 고른 자재 ${nItems}개를 방마다 입혔어요 · AI 예시</small></div><button type="button" class="ht-x" aria-label="닫기">닫기</button></div>
  <div class="ht-mode"><button type="button" data-n="">낮</button><button type="button" data-n="1">밤 (조명 켬)</button></div>
  <div class="ht-row" id="htRow"><figure class="iso" data-i="0"><div class="ht-img"><img src="${isoOf((P&&P.plan)||'84A')}" alt="집 전체 구조 예시"></div><figcaption><b>집 전체</b><span>1 / ${R.length+2} · 구조는 예시예요</span></figcaption></figure>${R.map(([k,n],i)=>`<figure class="rm" data-i="${i+1}"><div class="ht-img"><img class="b4" alt="${n} 지금 모습" src="room/${(window.BEFK||[]).includes(k)?'before/':''}${k}.jpg"><img class="af ld" data-k="${k}" alt="${n} 바뀐 모습" src=""><span class="t0">지금 우리 집</span><span class="t1">데코인홈 시공 후</span><button type="button" class="ba-go">바꾸면 이렇게 ▶</button></div><div class="ba-ch">${htChips(n,I)}</div><figcaption><b>${n}</b><span>${i+2} / ${R.length+2}</span></figcaption></figure>`).join('')}${(()=>{const D=[["d1","속커튼 결","햇빛이 부드럽게 퍼지는 쉬폰"],["d2","우물천장 간접조명","밤에 은은하게 감싸는 빛"],["d3","침실 암막·속커튼","겹쳐 다는 이중 커튼"],["d4","주방 조명·블라인드","하부장 라인 조명과 롤블라인드"],["d5","콤비블라인드","줄무늬로 빛 조절"],["d6","현관 중문","슬림 프레임 유리 중문"],["d7","밤의 침실","암막을 닫고 조명만 켠 저녁"],["d8","밤의 거실","간접조명에 비치는 속커튼"],["d9","아이방","암막과 속커튼으로 편한 낮잠"],["d10","서재","로만쉐이드로 은은한 채광"],["d11","우드블라인드","각도로 빛을 나누는 원목 슬랫"],["d12","허니콤 블라인드","빛을 부드럽게 퍼뜨리는 셀 구조"],["d13","암막 롤블라인드","아침잠을 지켜 주는 침실 창"]].filter(d=>(window.DETK||[]).includes(d[0]));return D.length?`<figure class="dt"><div class="ht-dt">${D.map(d=>`<button type="button" class="dt-c"><img src="room/detail/${d[0]}.jpg" alt="${d[1]}" loading="lazy"><b>${d[1]}</b><span>${d[2]}</span></button>`).join("")}</div><figcaption><b>가까이서 보기</b><span>눌러서 크게 보기 · AI 예시</span></figcaption></figure>`:""})()}<figure class="cta" data-i="${R.length+1}"><div class="ht-cta"><small>DECO IN HOME</small><h3>방금 본 집,<br>그대로 만들어 드릴게요</h3><p>고르신 자재와 느낌을 그대로 담아 상담 때 실제 원단·샘플로 보여 드립니다.</p><ul><li><b>2019년부터</b><span>커튼·블라인드 시공 13,000건</span></li><li><b>특허 견적</b><span>사이즈 기반 견적, 실측 후 확정</span></li><li><b>무상 A/S 5년</b><span>블라인드 시공 후 보장</span></li><li><b>직영 4곳</b><span>창원·진주·부산·양산</span></li></ul><a class="ht-call" href="tel:01095822143">지금 상담 전화 010-9582-2143</a><a class="ht-sms" href="sms:01095822143?body=${encodeURIComponent('[데코인홈 플래너] '+((P&&P.plan)||'')+'형 우리 집 한 바퀴 보고 상담 원해요')}">문자로 상담 예약</a><em>사진은 AI 예시예요 · 실제 시공은 현장 상황에 따라 달라요</em></div><figcaption><b>상담</b><span>${R.length+2} / ${R.length+2}</span></figcaption></figure></div>
  <div class="ht-nav"><button type="button" class="ht-p" aria-label="이전">‹</button><div class="ht-dots">${[0,...R].map((_,i)=>`<i data-i="${i}"></i>`).join('')}<i data-i="${R.length+1}"></i></div><button type="button" class="ht-n" aria-label="다음">›</button></div>
  <p class="ht-tip">방마다 사진을 누르면 바뀐 모습이 보여요 · 상담 010-9582-2143</p>`;
  document.body.appendChild(o);document.body.style.overflow='hidden';
  const row=o.querySelector('#htRow');const figs=[...row.children];{const dw=o.querySelector('.ht-dots');dw.innerHTML=figs.map((_,i)=>`<i data-i="${i}"></i>`).join('');figs.forEach((f,i)=>{const sp=f.querySelector('figcaption span');if(sp&&!f.classList.contains('dt'))sp.textContent=sp.textContent.replace(/^\d+ \/ \d+/,`${i+1} / ${figs.length}`)});o.querySelectorAll('.dt-c').forEach(c=>c.onclick=()=>c.classList.toggle('big'))}
  const paint=()=>{o.querySelectorAll('.ht-mode button').forEach(b=>b.classList.toggle('on',(CEIL.night||'')===b.dataset.n));{const ii=o.querySelector('figure.iso img');if(ii)ii.src=isoOf((P&&P.plan)||'84A',!!CEIL.night)}figs.filter(f=>!f.classList.contains('iso')&&!f.classList.contains('cta')&&!f.classList.contains('dt')).forEach(f=>{const im=f.querySelector('.af'),b4=f.querySelector('.b4');const k=im.dataset.k;im.classList.add('ld');scene(k,I,src(k),'room/seg/'+k+'.png').then(u=>{if(im.isConnected){im.src=u||b4.src;im.classList.remove('ld')}})})};
  paint();
  o.querySelectorAll('.ht-mode button').forEach(b=>b.onclick=()=>{CEIL.night=b.dataset.n;ceilSave();paint()});
  const cur=()=>Math.round(row.scrollLeft/Math.max(1,row.clientWidth));const goI=i=>{i=Math.max(0,Math.min(figs.length-1,i));figs[i].scrollIntoView({behavior:'smooth',inline:'start',block:'nearest'})};
  const dots=[...o.querySelectorAll('.ht-dots i')];const mark=()=>{const c=cur();dots.forEach((d,i)=>d.classList.toggle('on',i===c));figs.forEach((f,i)=>f.classList.toggle('act',i===c))};row.addEventListener('scroll',()=>requestAnimationFrame(mark));mark();
  o.querySelector('.ht-p').onclick=()=>goI(cur()-1);o.querySelector('.ht-n').onclick=()=>goI(cur()+1);dots.forEach(d=>d.onclick=()=>goI(+d.dataset.i));
  const kd=e=>{if(e.key==='ArrowRight')goI(cur()+1);else if(e.key==='ArrowLeft')goI(cur()-1);else if(e.key==='Escape')close()};document.addEventListener('keydown',kd);
  figs.filter(f=>f.classList.contains('rm')).forEach(f=>{const h=f.querySelector('.ht-img');const b=f.querySelector('.ba-go');h.onclick=()=>{const on=h.classList.toggle('show');b.textContent=on?'◀ 지금 모습 보기':'바꾸면 이렇게 ▶'}});
  const close=()=>{document.removeEventListener('keydown',kd);document.body.style.overflow='';o.remove()};o.querySelector('.ht-x').onclick=close}
let RVTK=0;
function rvFill(g,onPick){const row=$('rvpRow');if(!row)return;const {P,src}=rvCtx();const tk=++RVTK;const keys=RVROOMS();const I=rvI(P,g,null);
  const cur=g?pickOf(g):null;const nm=cur?cur.n:(S.p&&S.p.n)||'';
  row.innerHTML=keys.map(([k,n],ix)=>`<figure><img class="b4" src="${befOf(k)}" alt=""><img class="af ld" data-rvk="${k}" src="room/${k}.jpg" alt="${n}"><span class="t1">시공 후</span><span class="t0">시공 전</span><figcaption>${n}${ix===0&&nm?` · ${nm}`:''}</figcaption></figure>`).join('');
  ceilBind(()=>rvFill(g,onPick));{const hb=$('htOpen2');if(hb)hb.onclick=houseTour}
  row.querySelectorAll('img[data-rvk]').forEach(im=>{const k=im.dataset.rvk;scene(k,I).then(u=>{if(u&&im.isConnected)im.src=u;im.classList.remove('ld')})});
  row.onclick=e=>{const f=e.target.closest('figure');if(f)zoomBA(f.querySelector('.b4').src,f.querySelector('.af').src,f.querySelector('figcaption').textContent)};
  const bt=$('rvBA');if(bt)bt.onclick=()=>{RVBA=!RVBA;row.classList.toggle('ba',RVBA);bt.classList.toggle('on',RVBA);bt.textContent=RVBA?'전·후 번갈아 보는 중':'전·후 번갈아 보기'};
  const sv=$('rvSave');if(sv)sv.onclick=()=>{const f=row.querySelector('figure');if(f)rvSaveImg(f.querySelector('.b4').src,f.querySelector('.af').src,`${S.p.n}${nm&&nm!==S.p.n?' · '+nm:''} · ${keys[0][1]}`)};
  const gb=$('rvGo');if(gb)gb.onclick=()=>{if(g&&!S.pick[g.k]){toast('먼저 색을 골라 주세요');return}go(STEPS().length-1)};
  const gr=$('rvg');if(!gr||!g)return;const gd=gr.closest('details');if(gd&&!gd.open){gd.ontoggle=()=>{if(gd.open){gd.ontoggle=null;rvFill(g,onPick)}};return}const L=items(g,S.p).slice(0,24);const R=keys[Math.min(RVR,keys.length-1)]||keys[0];const RK=R[0];
  document.querySelectorAll('.rvg-rb').forEach(b=>b.onclick=()=>{RVR=+b.dataset.rr;document.querySelectorAll('.rvg-rb').forEach(x=>x.classList.toggle('on',x===b));rvFill(g,onPick)});
  const dv=S.p.def&&S.p.def[g.k];const rec=id=>id===(dv||L[0].id);
  gr.innerHTML=L.map(it=>`<button type="button" class="rvc${S.pick[g.k]===it.id?' on':''}" data-id="${it.id}"><img class="ld" src="room/${RK}.jpg" alt=""><i style="background-image:url('${it.img}')"></i>${rec(it.id)?'<em>추천</em>':''}<span>${it.n}</span></button>`).join('');
  gr.querySelectorAll('.rvc').forEach(b=>{let t=0,lp=false;b.onpointerdown=()=>{lp=false;t=setTimeout(()=>{lp=true;zoomBA(befOf(RK),b.querySelector('img').src,b.querySelector('span').textContent+' · '+R[1])},480)};b.onpointerup=b.onpointerleave=()=>clearTimeout(t);b.oncontextmenu=e=>e.preventDefault();b.onclick=()=>{if(lp)return;onPick&&onPick(b.dataset.id)}});
  (async()=>{const bs=[...gr.querySelectorAll('.rvc')];const c=bs.findIndex(b=>b.classList.contains('on'));if(c>0)bs.unshift(bs.splice(c,1)[0]);
    for(const b of bs){if(tk!==RVTK||!b.isConnected)return;const it=L.find(x=>x.id===b.dataset.id);const u=await scene(RK,rvI(P,g,it),undefined,undefined,560);const im=b.querySelector('img');if(u&&im.isConnected)im.src=u;im.classList.remove('ld')}})()}
function rvProdHTML(){if(!C||!RVK[C.key]||!window.ROOMVIZ)return '';const {LK}=rvCtx();const p=S.p&&C.products.includes(S.p)?S.p:null;return `<div class="rvp rvpd rv0${(()=>{try{return sessionStorage.getItem('rv0min')?' min':''}catch(e){return ''}})()}"><button type="button" class="rv0x" onclick="const r=this.parentNode;r.classList.toggle('min');try{r.classList.contains('min')?sessionStorage.setItem('rv0min',1):sessionStorage.removeItem('rv0min')}catch(e){}">미리보기 접기·펴기</button><figure class="rv0f" id="rv0f"><img class="b4" src="${befOf(LK)}" alt="지금 우리 집">${p?`<img class="af ld" id="rv0af" src="${befOf(LK)}" alt="${p.n} 입힌 모습"><span class="t1">${p.n} 입힘</span>`:''}<span class="t0">지금 우리 집</span></figure><p class="rv0t">${p?`<span><b>${p.n}</b> 입힌 모습 · 사진 누르면 전·후 비교</span><button type="button" class="rv0go" id="rv0go">이걸로 · 컬러 ›</button>`:`아래에서 <b>${RVK[C.key]}</b>${((RVK[C.key].charCodeAt(RVK[C.key].length-1)-44032)%28)?'을':'를'} 누르면 이 집에 바로 입혀서 보여 드려요`}</p></div>`}
function rvProdFill(list){const af=$('rv0af');const gb=$('rv0go');if(gb)gb.onclick=()=>go(2);if(!af)return;const {P,LK}=rvCtx();const tk=++RVTK;
  scene(LK,rvI(P,null,null,S.p)).then(u=>{if(tk!==RVTK||!af.isConnected)return;if(u)af.src=u;af.classList.remove('ld')});
  const f=$('rv0f');if(f)f.onclick=()=>zoomBA(f.querySelector('.b4').src,af.src,S.p.n+' · 우리 집')}
function renderGroup(i){
  const g=C.groups[i-2],pn=$('pn'+i),p=S.p;if(!p){pn.innerHTML='';return}
  const L=items(g,p);
  if(!L.length){pn.innerHTML=hero()+`<div class="q">${g.t}</div><p class="hint">이 제품은 ${g.t}을(를) 따로 고르지 않아요. 다음으로 넘어가세요.</p>`;return}
  const cats=[...new Set(L.map(x=>x.cat||''))],GB=L.length>24;
  pn.innerHTML=hero()+rvHTML(g)+`<button type="button" class="quick sm" id="qAll${i}"><b>나머지는 추천대로 → 바로 확인</b><span>남은 옵션을 기본·인기 색으로 채워요 (확인 화면에서 바꿀 수 있어요)</span></button><div class="q">${g.t}</div><p class="hint">${g.hint||''}</p>`+(GB?`<div class="srch"><input id="gq${i}" type="search" placeholder="${g.t} ${L.length}개 중 이름·품번으로 찾기"></div><div class="note" id="gn${i}" hidden>맞는 ${g.t}이(가) 없어요.</div>`:'')+cats.map(c=>`${c?`<div class="gcat">${c}</div>`:''}<div class="sw">${L.filter(x=>(x.cat||'')===c).map(x=>`<button class="swb ${g.shape||''}${/손잡이/.test(g.t)?' hd':''}${S.pick[g.k]===x.id?' on':''}" data-id="${x.id}"><img loading="lazy" src="${x.img}"><b>${x.n}</b>${x.s?`<small>${x.s}</small>`:''}</button>`).join('')}</div>`).join('')
   +(g.note?`<div class="note">${g.note}</div>`:'')+`<button class="skip" id="sk${i}">상담 때 정할게요 (건너뛰기)</button>`;
  rvFill(g,id=>{S.pick[g.k]=id;renderGroup(i);upd();toast('골랐어요 — 다음을 누르면 넘어가요')});pn.querySelectorAll('.swb').forEach(b=>b.onclick=()=>{S.pick[g.k]=b.dataset.id;renderGroup(i);upd();if(!RVK[C.key])setTimeout(()=>go(i+1),180)});
  $('sk'+i).onclick=()=>{S.pick[g.k]='__skip';go(i+1)};
  $('qAll'+i).onclick=()=>{C.groups.forEach(G=>{if(S.pick[G.k])return;const it=items(G,S.p);if(!it.length)return;const dv=S.p.def&&S.p.def[G.k];S.pick[G.k]=(dv&&it.find(x=>x.id===dv)?dv:it[0].id)});go(STEPS().length-1)};
  if(GB)$('gq'+i).oninput=e=>{const q=nq(e.target.value);let n=0;
    pn.querySelectorAll('.swb').forEach(b=>{const it=L.find(x=>x.id===b.dataset.id);const ok=!q||nq([it.n,it.s,it.cat,it.id].join(' ')).includes(q);b.hidden=!ok;if(ok)n++});
    pn.querySelectorAll('.sw').forEach(w=>{const any=[...w.children].some(c=>!c.hidden);w.hidden=!any;const h=w.previousElementSibling;if(h&&h.classList.contains('gcat'))h.hidden=!any});
    $('gn'+i).hidden=n>0};
}
function pickOf(g){const id=S.pick[g.k];if(!id||id==='__skip')return null;return g.items.find(x=>x.id===id)}
function homeTxt(){return [pyOn()&&S.py&&PY.find(x=>x[0]===S.py)[1],...(C.home.qs||[]).filter(qOn).map(q=>selOpts(q).map(o=>{const t=(S.home[q.k+'_'+o[0]]||'').trim();return o[3]&&o[3].input&&t?`${o[1]}(${t})`:o[1]}).join('+'))].filter(Boolean).join(' · ')}
function selText(){const p=S.p,j=judge(p);let s=`[데코인홈 ${C.title.replace(' 셀렉터','')} 선택]\n`;
  const h=homeTxt();if(h)s+=`· 우리 집: ${h}\n`;if(W()||H())s+=`· 사이즈: ${W()||'-'} × ${H()||'-'} mm\n`;
  if(multiRoom()){roomLines().forEach(x=>{s+=`· ${x.r.n}: ${x.txt}\n`})}else{
  s+=`· ${C.prodLabel||'제품'}: ${p.b} ${p.n} (${p.t})${j[0]?' — '+LV[j[0]]:''}\n`;
  C.groups.forEach(g=>{const it=pickOf(g);if(items(g,p).length)s+=`· ${g.t}: ${it?it.n+(it.s?' / '+it.s:''):'상담 때 결정'}\n`});}
  if((S.ext||[]).length)s+=`· 추가로 원하는 것: ${S.ext.join(', ')}\n`;
  if(isEP()&&S.elec&&S.elec.items.length)s+=`· 천장 배치: ${ELEC.text(S.elec.items)} (${(PLANS.find(x=>x.id===S.elec.plan)||{}).g||''} 평면)\n`;
  const m=$('memo')?.value.trim();if(m)s+=`· 메모: ${m}\n`;return s+`\n※ 최종 사이즈·가격은 실측 후 안내`}
const isEP=()=>!!(C&&C.key==='light'&&S.p&&S.p.b==='데코브라이트'&&window.ELEC);
function renderDone(i){const pn=$('pn'+i),p=S.p;if(!p){pn.innerHTML='';return}const j=judge(p);
  const t=new Date(),dt=`${t.getFullYear()}.${String(t.getMonth()+1).padStart(2,'0')}.${String(t.getDate()).padStart(2,'0')}`;
  const rows=C.groups.filter(g=>items(g,p).length).map(g=>{const it=pickOf(g);return `<div class="b-row"><div class="l">${g.t}</div><div class="v">${it?`${it.n}${it.s?`<small>${it.s}</small>`:''}`:'<small>상담 때 결정</small>'}</div></div>`}).join('');
  const chips=C.groups.filter(g=>items(g,p).length).map(g=>[g,pickOf(g)]).filter(x=>x[1]).map(([g,it])=>`<span class="b-chip"><img src="${it.img}" alt="${it.n}"${/손잡이/.test(g.t)?' class="hd"':''}><small>${it.n}</small></span>`).join('');
  const TRY=C.tryon&&S.photo;
  /* v142 직원 피드백-2: 손잡이를 바꿔도 큰 사진(카탈로그)엔 원래 손잡이만 보여서 '안 바뀐다'고 느낌 → 고른 손잡이를 사진 위에 작게 같이 보여 줌 */
  const hdG=C.groups.find(g=>/손잡이/.test(g.t)&&items(g,p).length),hdI=hdG&&pickOf(hdG);
  /* v142 직원 피드백-4: 주방은 확인 화면 큰 사진을 고른 배열(일자·ㄱ자)에 맞는 주방 사진으로 + 고른 도어 색 입힘. ㄷ자·아일랜드 사진은 아직 없어 제품 카탈로그 사진 그대로 */
  const KLAY={I:['r-kitA','일자형'],L:['r-kitB','ㄱ자형']},kl=C.key==='kitchen'&&KLAY[S.home.shape]||null,kcg=kl&&C.groups.find(g=>g.k==='c'&&items(g,p).length),kck=kcg&&pickOf(kcg);
  const EP=isEP();
  const MYM={wall:'wall',floor:'liv',curtain:'liv',panel:'liv',film:'kit',kitchen:'kit'}[C.key],MYON=!!(S.photo&&!TRY&&MYM&&window.ROOMVIZ);
  if(MYON){MYPH.src=S.photo;MYPH.mode=MYM}
  pn.innerHTML=(EP?'<div id="epBox"></div>':'')+(MYON?`<div class="q">올리신 우리 집 사진에 입혀 보기</div><p class="hint">예시 집이 아니라 <b>올리신 사진</b> 위에 고른 ${PLAN.NAMES[C.key]||'자재'}을(를) 입혀요. 모서리를 맞추고 아래 버튼을 눌러 주세요.</p><div id="lkScene">${MYPH.html()}</div>`:'')+rvHTML().replace('우리 집 방에 입혀 보기',S.photo?'예시 집에 입혀 보기':'우리 집 방에 입혀 보기')+(TRY?`<div class="q">우리 집에 대보기</div><p class="hint">네모의 <b>모서리 동그라미</b>를 끌어 벽 위치에 맞춰 주세요. 가운데를 끌면 통째로 움직여요.</p><div style="background:#111;border-radius:14px;overflow:hidden;margin:10px 0 16px;touch-action:none"><canvas id="cv" style="width:100%;display:block;touch-action:none"></canvas></div>`:(C.tryon?`<div class="note" style="margin:0 0 14px">첫 단계에서 <b>우리 집 벽 사진</b>을 올리면 고른 ${C.tryLabel||'제품'}을 사진 위에 대볼 수 있어요.</div>`:''))+`<div id="board"><div class="b-top"><div><div class="br">DECO IN HOME</div><b>나의 ${C.title.replace(' 셀렉터','')} 선택</b></div><small>${dt}</small></div>
   <div class="b-main${C.wide?' wide':''}"><img src="${kl?'room/'+kl[0]+'.jpg':p.img}"${kl?' id="kLay"':''}>${kl?`<span class="b-lay">${kl[1]} 주방 예시${kck?' · 고른 도어 색':''}</span>`:''}${hdI?`<span class="b-hd"><img src="${hdI.img}" alt="${hdI.n}"><small>고른 손잡이</small><b>${hdI.n}</b></span>`:''}<div class="b-info"><div class="b-row"><div class="l">${C.prodLabel||'제품'}</div><div class="v">${p.n}<small>${p.b} · ${p.t}${p.d?' · '+p.d:''}</small></div></div>${rows}
   ${chips||kl?`<div class="b-row"><div class="b-chips">${kl?`<span class="b-chip"><img src="${p.img}" alt="${p.n}"><small>${p.n}</small></span>`:''}${chips}</div></div>`:''}
   ${homeTxt()||W()?`<div class="b-row"><div class="l">우리 집</div><div class="v">${homeTxt()||''}${W()||H()?`<small>사이즈 ${W()||'-'} × ${H()||'-'} mm</small>`:''}${j[0]?`<small>${LV[j[0]]}${j[1]?' · '+j[1]:''}</small>`:''}</div></div>`:''}</div></div>
   ${EP?`<div class="b-photo"><div class="b-row"><div class="l">천장 배치도</div><div class="v" id="epTxt"></div></div><img id="epImg" alt="천장 배치도"></div>`:''}
   ${S.photo?`<div class="b-photo"><div class="b-row"><div class="l">우리 집 사진</div></div><img src="${S.photo}"></div>`:''}
   <div class="b-foot">${p.b} 정품 · 화면 색상은 실제와 다를 수 있어 실물 샘플로 확인합니다.<br>데코인홈 상담 010-9582-2143</div></div>
   <textarea class="txt" id="memo" rows="2" placeholder="메모 (원하는 점, 궁금한 점)"></textarea>${PLAN.nextBtn(C.key)}${sendHTML()}`;
  if(EP){const pl=(PLAN.get()||{}).plan;const keep=S.elec&&S.elec.pkg===p.id?S.elec:null;let tm;
    S.elec=ELEC.mount($('epBox'),{state:keep,plan:pl,pkg:p.id,onChange:st=>{st.pkg=p.id;S.elec=st;$('epTxt').textContent=ELEC.text(st.items)||'배치 없음';clearTimeout(tm);tm=setTimeout(()=>ELEC.snapshot(st).then(u=>{if(u&&$('epImg'))$('epImg').src=u}),250)}});}
  if(TRY)tryOn(p);
  if(kl&&kck&&kck.img&&window.ROOMVIZ){scene(kl[0],{kitchen:{n:p.n,rows:[{l:kcg.t,v:kck.n,img:kck.img}]}}).then(u=>{const im=$('kLay');if(u&&im)im.src=u}).catch(()=>{})}
  if(C.key==='light'&&/^e-/.test(p.id)){const EX=['다운라이트 3인치','다운라이트 2인치(호른)','커튼박스 T5 간접등','우물등박스 간접등 두 줄','우물 무몰딩 목공 · 라운드','우물 무몰딩 목공 · 직각','실링팬','실린더 조명','현관 하부 간접 센서등','욕실 센서등','IoT 스위치','우물 세로면 3.8m 이상','마그네틱 조명','라인조명','멀티매입등'];S.ext=S.ext||[];
   const box=document.createElement('div');box.className='ext-box';box.innerHTML=`<div class="q">${p.id==='e-each'?'원하는 것만 골라 주세요':'추가로 더 하고 싶은 것'}</div><p class="hint">여러 개 고를 수 있어요. 개수·위치는 실측 때 함께 정해요.</p><div class="ext">${EX.map(x=>`<button type="button" class="${S.ext.includes(x)?'on':''}" data-ex="${x}">${x}</button>`).join('')}</div>`;
   pn.prepend(box);box.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{const x=b.dataset.ex;S.ext=S.ext.includes(x)?S.ext.filter(y=>y!==x):S.ext.concat(x);b.classList.toggle('on')})}
  if(MYON){const pk=C.groups.map(pickOf).filter(x=>x&&x.img)[0];const tx=pk?pk.img:p.img;const I={[C.key]:{n:p.n+' '+(pk?pk.n:''),sub:'',img:tx,rows:[{img:tx,v:pk?pk.n:''}]}};MYPH.bind(I);const ed=$('myphEd');if(ed)ed.hidden=false;MYPH.lay()}
  bindSend(selText,`데코인홈_${C.key}_${p.n.replace(/[^\w가-힣-]/g,'')}.png`);rvFill();
  PLAN.bindNext(C.key,()=>multiRoom()?(()=>{const L=roomLines();const d=L.filter(x=>x.p);return {n:`${d.length}곳 · ${d.map(x=>x.r.n).join('·')}`,sub:d.map(x=>x.p.n).filter((v,i,A)=>A.indexOf(v)===i).join(' · '),img:(d[0]||{p}).p.img,home:homeTxt(),text:selText(),ans:JSON.parse(JSON.stringify(S.home)),rows:L.map(x=>({l:x.r.n,v:x.txt}))}})():({n:p.n,sub:`${p.b} · ${p.t}`,img:p.img,home:homeTxt(),text:selText(),ans:JSON.parse(JSON.stringify(S.home)),layout:isEP()&&S.elec?{plan:S.elec.plan,items:S.elec.items}:null,
    rows:C.groups.filter(g=>items(g,p).length).map(g=>{const it=pickOf(g);return {l:g.t,v:it?it.n+(it.s?' · '+it.s:''):'상담 때 결정',img:it?it.img:''}}).concat(isEP()&&S.elec&&S.elec.items.length?[{l:'천장 배치',v:ELEC.text(S.elec.items)}]:[]).concat((S.ext||[]).length?[{l:'추가로 원하는 것',v:S.ext.join(', ')}]:[])}));
}
function upd(){const st=STEPS(),last=st.length-1;
  document.querySelectorAll('#steps button[data-s]').forEach((b,i)=>{b.classList.toggle('on',i===S.step);const k=st[i];const done=k==='home'?!!(S.py||W()||Object.values(S.home).some(Boolean)):k==='prod'?!!S.p:k.startsWith('g:')?!!S.pick[k.slice(2)]:false;b.classList.toggle('done',i!==S.step&&done);b.classList.toggle('na',naStep(k))});
  const parts=[S.p&&S.p.n,...C.groups.map(pickOf).filter(Boolean).map(x=>x.n)].filter(Boolean);
  $('mini').innerHTML=`<b>${parts.length?parts.join(' · '):S.step===0?(homeTxt()||'우리 집 정보를 알려주세요'):'제품을 골라 주세요'}</b>${S.step+1}단계 / ${st.length}`;
  $('prev').style.display=S.step?'':'none';$('topBack').hidden=!S.step;
  {const pn=S.step===last?$('planNext'):null;if($('first'))$('first').hidden=!(S.step===last&&pn);$('next').textContent=S.step===last?(pn?(/더 고르기/.test(pn.textContent)?'저장하고 더 고르기 ›':'저장하고 다음 ›'):'처음으로'):S.step===0&&!homeTxt()&&!W()?'건너뛰기':'다음';}
  $('next').disabled=S.step===1&&!S.p;
}
const naStep=k=>!!(S.p&&k&&k.startsWith('g:')&&!items(C.groups.find(g=>'g:'+g.k===k),S.p).length);

const RM=()=>{if(!C||!C.perRoom)return[];const q=(C.home.qs||[]).find(x=>x.k===C.perRoom);if(!q)return[];let v=S.home[q.k];v=Array.isArray(v)?v:v?[v]:[];if(q.all&&v.includes(q.all))v=q.opts.map(o=>o[0]).filter(x=>x!==q.all);return v.map(k=>({k,n:(q.opts.find(o=>o[0]===k)||[])[1]})).filter(r=>r.n)};
const multiRoom=()=>RM().length>1;
S.by={};S.ri=0;
function saveRoom(){const r=RM()[S.ri];if(r)S.by[r.k]={p:S.p,pick:{...S.pick}}}
function roomSwitch(i){const R=RM();if(!R[i])return;saveRoom();S.ri=i;const t=S.by[R[i].k]||{};S.p=t.p||null;S.pick={...(t.pick||{})};go(S.p?STEPS().length-1:1)}
function roomBar(){if(!multiRoom()||S.step===0)return'';saveRoom();const R=RM();const isDone=STEPS()[S.step]==='done';const nx=R.findIndex(r=>!(S.by[r.k]&&S.by[r.k].p));return `<div class="rmbar"><span>방마다 따로 골라요 · ${R.filter(r=>S.by[r.k]&&S.by[r.k].p).length}/${R.length}곳 완료</span><div>${R.map((r,i)=>{const d=S.by[r.k]&&S.by[r.k].p;return `<button type="button" data-ri="${i}" class="${i===S.ri?'on':''}${d?' done':''}">${d?'✓ ':''}${r.n}</button>`}).join('')}</div>${isDone?`<ul class="rmsum">${roomLines().map(x=>`<li><b>${x.r.n}</b> ${x.txt}</li>`).join('')}</ul>${nx>=0?`<button type="button" class="btn p rmnext" data-ri="${nx}">다음: ${R[nx].n} 고르기</button>`:''}`:''}</div>`}
function roomLines(){const R=RM();saveRoom();return R.map(r=>{const t=S.by[r.k]||{};if(!t.p)return {r,txt:'아직 안 고름'};const gs=C.groups.map(g=>{const id=(t.pick||{})[g.k];const it=id&&id!=='__skip'?g.items.find(x=>x.id===id):null;return it?it.n:''}).filter(Boolean);return {r,p:t.p,txt:`${t.p.n}${gs.length?' · '+gs.join(' · '):''}`}})}
function go(i,fromPop){const st=STEPS();if(i>1&&!S.p){toast('먼저 제품을 골라 주세요');i=1}
  {const dir=i>=S.step?1:-1;while(i>1&&i<st.length-1&&naStep(st[i]))i+=dir;}
  if(!fromPop&&i!==S.step)history.pushState({step:i},'',`${location.search}#${i+1}`);
  S.step=i;st.forEach((k,n)=>$('pn'+n).classList.toggle('on',n===i));
  const k=st[i];if(k==='home')renderHome();else if(k==='prod')renderProd();else if(k==='done')renderDone(i);else renderGroup(i);
  {const pn=$('pn'+i);const old=pn.querySelector('.rmbar');if(old)old.remove();const h=roomBar();if(h){pn.insertAdjacentHTML('afterbegin',h);pn.querySelectorAll('[data-ri]').forEach(b=>b.onclick=()=>roomSwitch(+b.dataset.ri))}}
  upd();window.scrollTo({top:0,behavior:'smooth'})}


/* ---------- 링크 공유 (선택 전체를 주소에 압축) ---------- */
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const ub64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function zip(str,inv){const cs=inv?new DecompressionStream('deflate-raw'):new CompressionStream('deflate-raw');const r=new Response(new Blob([str]).stream().pipeThrough(cs));return inv?await r.text():await r.arrayBuffer()}
async function shareURL(P){const root=new URL('./',location.href).href;const s=JSON.stringify(P).split(root).join('~/');const z=await zip(s);let bin='';new Uint8Array(z).forEach(c=>bin+=String.fromCharCode(c));return `${root}?c=cart#s=${btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}`}
async function takeShared(){const m=location.hash.match(/^#s=(.+)$/);if(!m)return;try{const root=new URL('./',location.href).href;const s=(await zip(ub64(m[1]),1));const P=JSON.parse(s.split('~/').join(root));const cur=PLAN.get();if(!(cur&&Object.keys(cur.items||{}).length)||confirm('공유받은 선택을 열까요? (이 기기에 저장된 선택은 바뀝니다)'))localStorage.setItem('dih_plan_v1',JSON.stringify(P))}catch(e){toast('공유 링크를 열지 못했어요')}history.replaceState(null,'',location.pathname+location.search)}
{const bt=document.createElement('button');bt.type='button';bt.id='bigT';bt.setAttribute('aria-label','글씨 크기');const set=v=>{document.body.classList.toggle('big',v);bt.textContent=v?'가-':'가+';try{localStorage.setItem('dih_big',v?'1':'')}catch(e){}};let on=false;try{on=!!localStorage.getItem('dih_big')}catch(e){}set(on);bt.onclick=()=>set(!document.body.classList.contains('big'));const kk=new URLSearchParams(location.search).get('c');if(!kk||kk==='cart')document.body.appendChild(bt)}
const key=new URLSearchParams(location.search).get('c');
if(key==='cart')takeShared().then(renderCart);else if(key)boot(key);else hub();

/* 쉬운 말 풀이 — 화면 글자에만 (문자·데이터는 그대로) */
(()=>{const G=[[/덧방(?!\()/g,'덧방(기존 타일 위에 새로 붙이기)'],[/3000K(?!\()/g,'3000K(따뜻한 노란빛)'],[/4000K(?!\()/g,'4000K(자연스러운 흰빛)'],[/나비주름(?!\()/g,'나비주름(풍성한 물결 주름)'],[/말아박기(?!\()/g,'말아박기(가장자리 감싸 마감)'],[/커튼박스(?!\()/g,'커튼박스(레일 숨기는 천장 홈)'],[/젠다이(?!\()/g,'젠다이(뒤쪽 선반)'],[/사제 PET 도어/g,'PET 도어(주문 제작)'],[/우물 ?\(PVC몰드\)/g,'우물 천장(간접조명 자리)'],[/([A-Za-z0-9-]{4,}) \/ \1(?![A-Za-z0-9])/g,'$1']];
const SEL='.lk-sum,.lk-row,.tier,.qsw';const fix=root=>{if(!root||!root.querySelectorAll)return;const els=root.matches&&root.matches(SEL)?[root]:[...root.querySelectorAll(SEL)];const groups=new Map();els.forEach(el=>{const g=el.closest('#pkg,.lk-sec,.qsw,section')||el;if(!groups.has(g))groups.set(g,[]);groups.get(g).push(el)});
groups.forEach((list,g)=>{const gt=g.textContent;const seen=new Set();G.forEach(([re,v],i)=>{if(i<7&&gt.includes(v))seen.add(i)});
 list.forEach(el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){let t=n.nodeValue,o=t;G.forEach(([re,v],i)=>{if(i>=7){t=t.replace(re,v);return}if(seen.has(i))return;const r1=new RegExp(re.source);if(r1.test(t)){t=t.replace(r1,v);seen.add(i)}});if(t!==o)n.nodeValue=t}})})};
let q=0;new MutationObserver(()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;fix(document.body)})}).observe(document.documentElement,{childList:true,subtree:true});document.addEventListener('DOMContentLoaded',()=>fix(document.body))})();
/* 업체 정보 줄 */
(()=>{const put=()=>{if(document.getElementById('bizF'))return;const a=document.body;const d=document.createElement('footer');d.id='bizF';d.className='biz';d.setAttribute('data-html2canvas-ignore','');d.innerHTML='<b>주식회사 데코인홈</b> · 대표 박정언<br>창원본점 경남 창원시 성산구 상남로 264<br>진주·부산·양산 직영점 · 2019년부터 커튼·블라인드 시공<br>상담 <a href="tel:01095822143" style="color:inherit">010-9582-2143</a><br>© 주식회사 데코인홈 · 사진·문구·화면 무단 복제 및 AI 학습 이용 금지';a.appendChild(d)};new MutationObserver(put).observe(document.documentElement,{childList:true,subtree:true});document.addEventListener('DOMContentLoaded',put)})();
/* 자재 사진 크게 보기 — 리스트·카드 사진 누르면 확대, 바꾸기 창은 🔍 */
(()=>{const T='.lk-sum td>img,.lk-row>img';let ov;const open=(src,cap)=>{if(!ov){ov=document.createElement('div');ov.className='zoomov';ov.setAttribute('data-html2canvas-ignore','');ov.innerHTML='<figure><img alt=""><figcaption></figcaption></figure><button type="button" aria-label="닫기">✕</button>';ov.onclick=()=>{ov.hidden=true};document.body.appendChild(ov)}ov.querySelector('img').src=src;ov.querySelector('figcaption').textContent=cap||'';ov.hidden=false};
const capOf=el=>{const td=el.closest('td');if(td&&td.nextElementSibling){return td.nextElementSibling.innerText.split('\n').filter(x=>x.trim()).slice(0,2).join(' · ')}const r=el.closest('tr,.lk-row,[data-qp]');if(!r)return '';const b=r.querySelector('b,strong');const s=r.querySelector('small');return [s&&s.textContent,b&&b.textContent].filter(Boolean).join(' · ')};
document.addEventListener('click',e=>{const z=e.target.closest('.zbtn');if(z){e.preventDefault();e.stopPropagation();const im=z.parentElement.querySelector('img');if(im)open(im.currentSrc||im.src,capOf(z));return}const im=e.target.closest(T);if(im){e.preventDefault();open(im.currentSrc||im.src,capOf(im))}},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ov)ov.hidden=true});
const tag=()=>{document.querySelectorAll('[data-qp]').forEach(c=>{if(c.querySelector('.zbtn')||!c.querySelector('img'))return;const b=document.createElement('span');b.className='zbtn';b.setAttribute('role','button');b.setAttribute('aria-label','크게 보기');b.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';c.appendChild(b)})};
let q=0;new MutationObserver(()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;tag()})}).observe(document.documentElement,{childList:true,subtree:true})})();
/* 간단 보기 — 기본 흐름만 남기고 나머지는 '더 보기'로 접기 (기능은 그대로) */
(()=>{const on=()=>{try{const q=location.search;if(/[?&]simple=0/.test(q)){localStorage.removeItem('dih_simple');return false}if(/[?&]simple=1/.test(q)){localStorage.setItem('dih_simple','1');return true}return localStorage.getItem('dih_simple')==='1'}catch(e){return false}};
const mk=(cls,label,sub)=>{const d=document.createElement('details');d.className='simp '+cls;d.innerHTML=`<summary><b>${label}</b>${sub?`<small>${sub}</small>`:''}</summary><div class="simp-b"></div>`;return d};
const hub=()=>{const h=document.getElementById('hub');if(!h)return;const grid=h.querySelector(':scope>.hub');if(!grid||grid.dataset.simp)return;grid.dataset.simp='1';grid.id='pick';
 const P=(window.PLAN&&PLAN.get())||{};const IT=P.items||{};let n=0;
 grid.querySelectorAll('.hc').forEach(c=>{const b=c.querySelector('.hchk');const k=b&&b.dataset.k;if(k&&IT[k]){c.classList.add('saved');n++;const a=c.querySelector('.bd');if(a&&!a.querySelector('.svd'))a.insertAdjacentHTML('afterbegin','<span class="svd" title="'+String(IT[k].n||'').replace(/"/g,'')+'">✓ 저장됨 · '+String(IT[k].n||'').split(/[ (·]/)[0].slice(0,8)+'</span>')}});
 let x=grid.previousElementSibling;while(x&&x.tagName==='P'){if(/체크/.test(x.textContent))x.innerHTML='공사 카드를 눌러 고르고 <b>✓ 저장하고 더 고르기</b>로 이어서 고르세요. 다 고르면 <b>제안서 보기</b>로 한 장에 모아 드려요.';x=x.previousElementSibling}
 if(n&&!h.querySelector('.pick-bar')){grid.insertAdjacentHTML('afterend','<a class="pick-bar" href="?c=cart">고른 공사 <b>'+n+'개</b> · 제안서 보기</a>')}
 if(location.hash==='#pick'&&!window.__pk){window.__pk=1;setTimeout(()=>grid.scrollIntoView({block:'start'}),60)}};
const cart=()=>{const c=document.getElementById('cart');if(!c||c.querySelector('.simp'))return;const bd=c.querySelector('#board');const rq=c.querySelector('#rq');if(!bd||!rq)return;
 const secs=[...bd.querySelectorAll(':scope>.lk-sec')];const viz=secs.find(s=>/입혀 보기/.test((s.querySelector('.lk-h')||{}).textContent||''));
 const mood=bd.querySelector('.pk-on .pk-mood,.pk-on .mood,.pk-on [data-mood]')&&bd.querySelector('.pk-on');
 const more=mk('simp-more','더 보기','평면도 · 왜 데코인홈 · 진행 순서 · 자주 묻는 질문 · 공유·인쇄');const mb=more.querySelector('.simp-b');
 const why=c.querySelector(':scope>.lk-sec.why');
 const pick=[bd.querySelector(':scope>.more-sec'),why,...[...c.querySelectorAll(':scope>.lk-sec')].filter(s=>/진행 순서|자주 묻는/.test((s.querySelector('.lk-h')||{}).textContent||'')),c.querySelector(':scope>.share'),c.querySelector(':scope>#memo'),c.querySelector(':scope>.acts'),c.querySelector(':scope>.sendmore'),c.querySelector(':scope>.note')].filter(Boolean);
 const anchor=c.querySelector(':scope>#cartReset');(anchor||c.lastChild).before?((anchor||c.lastElementChild).before(more)):c.appendChild(more);pick.forEach(x=>mb.appendChild(x));
 // 쇼룸 예약은 접고, 아래 '쇼룸 예약' 버튼으로 펼치기
 const bk=c.querySelector(':scope>.bk');if(bk){const db=mk('simp-bk','쇼룸에서 실물로 보기','방문 예약 · 가까운 쇼룸 지도');bk.before(db);db.querySelector('.simp-b').appendChild(bk);const cb=document.getElementById('ctaBk');if(cb)cb.onclick=()=>{db.open=true;db.scrollIntoView({behavior:'smooth',block:'start'})}}
 // 마감재 리스트: 항목마다 3줄까지만, 나머지는 '구성 더 보기'
 bd.querySelectorAll('.lk-sum td.d').forEach(td=>{const sp=[...td.querySelectorAll(':scope>span')];if(sp.length<=3)return;sp.slice(3).forEach(x=>x.classList.add('simp-hide'));const bt=document.createElement('button');bt.type='button';bt.className='simp-row';bt.textContent='＋ 구성 더 보기 ('+(sp.length-3)+')';bt.onclick=()=>{sp.forEach(x=>x.classList.remove('simp-hide'));bt.remove()};td.appendChild(bt)});
 // 견적 요청: 위에서 고른 예산과 같은 질문은 숨김
 const qs=[...rq.querySelectorAll('.rq-q')];const bq=qs.find(q=>q.textContent.trim()==='예산');if(bq){bq.hidden=true;const o=bq.nextElementSibling;if(o)o.classList.add('simp-hide')}
 // 분위기 다시 채우기 줄은 접기
 const pk=bd.querySelector('.pk-on');if(pk){const lab=[...pk.querySelectorAll('*')].find(x=>x.children.length===0&&/분위기만 바꿔/.test(x.textContent));if(lab){const box=lab.nextElementSibling;const dm=mk('simp-mood','분위기 바꿔 다시 채우기','');lab.before(dm);dm.querySelector('.simp-b').append(lab,...(box?[box]:[]))}}};
let q=0;const run=()=>{hub();if(!on())return;document.body.classList.add('simple');cart()};new MutationObserver(()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;run()})}).observe(document.documentElement,{childList:true,subtree:true});document.addEventListener('DOMContentLoaded',run)})();

/* 제안서 맨 위 사진을 AI 실사로 (직원 모드 · 비밀번호) */
(()=>{const staff=()=>false;
const put=()=>{const h=document.getElementById('lkH');if(!h||!staff()||h.querySelector('.air-btn'))return;const b=document.createElement('button');b.type='button';b.className='air-btn';b.setAttribute('data-html2canvas-ignore','');b.textContent='AI 실사로 보기';
b.onclick=async e=>{e.stopPropagation();if(!window.AIR)return;const b4=h.querySelector('.lk-b4');const src=(b4&&b4.getAttribute('src'))||'';b.disabled=true;b.textContent='AI가 그리는 중… 30초~1분';try{const u=await AIR.runSrc(src,PLAN.get(),'liv');const hero=document.getElementById('lkHero');hero.src=u;h.classList.add('air-on');b.textContent='AI 실사 다시 그리기';toast('AI 실사 예시예요 — 실물은 쇼룸 샘플로 확인해 주세요')}catch(err){b.textContent='AI 실사로 보기';toast(err.message||'안 됐어요')}b.disabled=false};h.appendChild(b)};
let q=0;new MutationObserver(()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;put()})}).observe(document.documentElement,{childList:true,subtree:true})})();
/* 뒤로가기 버튼 (첫 화면 빼고) */
(()=>{const put=()=>{const onHub=!/[?&]c=/.test(location.search);let b=document.getElementById('gback');if(onHub){if(b)b.remove();return}if(b)return;b=document.createElement('button');b.id='gback';b.type='button';b.className='gback';b.setAttribute('data-html2canvas-ignore','');b.textContent='‹ 뒤로';b.onclick=()=>{if(history.length>1&&document.referrer&&new URL(document.referrer).origin===location.origin)history.back();else location.href=location.pathname};document.body.appendChild(b)};document.addEventListener('DOMContentLoaded',put);window.addEventListener('popstate',put);setTimeout(put,300)})();
/* 중문: 결과 화면에서 프레임 색상·유리 바로 바꾸기 */
(()=>{let D=null,sh=null;const ROOTJ=new URL('../jungmun/',location.href).href;
const load=async()=>{if(D)return D;const t=await (await fetch(ROOTJ+'data.js')).text();D=new Function(t+';return D')();return D};
const close=()=>{if(sh)sh.hidden=true};
async function open(){const P=PLAN.get()||{};const it=(P.items||{}).jungmun;if(!it)return false;await load();
 const pr=D.P.find(p=>p.n===it.n);const cols=(pr&&pr.c||Object.keys(D.C)).filter(k=>D.C[k]);
 const rf=(it.rows||[]).find(r=>r.l==='프레임 색상')||{},rg=(it.rows||[]).find(r=>r.l==='유리')||{};
 let fc=cols.find(k=>D.C[k][0]+' · '+D.C[k][1]===rf.v)||'',gl=rg.v||'';
 if(!sh){sh=document.createElement('div');sh.className='zoomov gls';sh.setAttribute('data-html2canvas-ignore','');document.body.appendChild(sh);sh.addEventListener('click',e=>{if(e.target===sh)close()})}
 const cats=[...new Set(D.G.map(g=>g.cat))];
 const draw=()=>{sh.innerHTML=`<div class="gls-b"><div class="gls-h"><b>중문 · ${it.n}</b><button type="button" class="gls-x" aria-label="닫기">✕</button></div>
  <div class="gls-t">프레임 색상</div><div class="gls-c">${cols.map(k=>`<button type="button" data-fc="${k}" class="${k===fc?'on':''}"><img src="${ROOTJ}col/${k}.jpg" alt="" onerror="this.style.visibility='hidden'"><span>${D.C[k][0]}</span></button>`).join('')}</div>
  <div class="gls-t">유리</div>${cats.map(c=>`<div class="gls-s">${c}</div><div class="gls-g">${D.G.filter(g=>g.cat===c).map(g=>`<button type="button" data-gl="${g.n}" class="${g.n===gl?'on':''}"><img loading="lazy" src="${ROOTJ}gl/${g.f}" alt=""><span>${g.n}</span></button>`).join('')}</div>`).join('')}
  <div class="gls-f"><a href="${ROOTJ}">중문 모델부터 다시 고르기</a><button type="button" class="gls-ok">이걸로 바꾸기</button></div></div>`;
  sh.querySelector('.gls-x').onclick=close;
  sh.querySelectorAll('[data-fc]').forEach(b=>b.onclick=()=>{fc=b.dataset.fc;draw()});
  sh.querySelectorAll('[data-gl]').forEach(b=>b.onclick=()=>{gl=b.dataset.gl;sh.querySelectorAll('[data-gl]').forEach(x=>x.classList.toggle('on',x===b))});
  sh.querySelector('.gls-ok').onclick=()=>{const g=D.G.find(x=>x.n===gl);const rows=(it.rows||[]).filter(r=>r.l!=='프레임 색상'&&r.l!=='유리');
   if(fc)rows.unshift({l:'프레임 색상',v:D.C[fc][0]+' · '+D.C[fc][1],img:ROOTJ+'col/'+fc+'.jpg'});if(g)rows.push({l:'유리',v:g.n,img:ROOTJ+'gl/'+g.f});
   it.rows=rows;it.text=(it.text||'').replace(/· 프레임: [^\n]*/,fc?'· 프레임: '+D.C[fc][0]+' / '+D.C[fc][1]:'$&').replace(/· 유리: [^\n]*/,g?'· 유리: '+g.n+' ('+g.cat+')':'$&');
   PLAN.save('jungmun',it);close();if(typeof toast==='function')toast('중문 색상·유리 바꿨어요');if(typeof renderCart==='function')renderCart()}};
 draw();sh.hidden=false;return true}
document.addEventListener('click',e=>{const a=e.target.closest('[data-chg="jungmun"]');if(!a)return;e.preventDefault();e.stopPropagation();open().then(ok=>{if(!ok)location.href=a.href}).catch(()=>{location.href=a.href})},true);
window.JMSHEET={open}})();

/* 고른 자재 엑셀(CSV) 저장 */
document.addEventListener('click',e=>{const b=e.target.closest('#bXls');if(!b)return;e.preventDefault();const P=PLAN.get()||{};const IT=P.items||{};const L=(P.list||[]).filter(k=>IT[k]);if(!L.length){toast('아직 고른 자재가 없어요');return}
 const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';const T=(window.PKG&&PKG.TIERS||[]).find(t=>t.id===P.tier);
 const rows=[['데코인홈 고른 자재 리스트'],['작성일',new Date().toLocaleDateString('ko-KR')],['평면',P.plan||'-'],['등급',T?T.n:'직접 고름'],['예산대',P.bud||'-'],[],['번호','공사','공간·위치','제품','브랜드·구분','세부 구성','상태']];
 L.forEach((k,i)=>{const it=IT[k];rows.push([i+1,PLAN.NAMES[k]||k,it.home||'',it.n||'',it.sub||'',(it.rows||[]).map(r=>r.l+': '+r.v).join(' / '),'샘플 확인 전'])});
 rows.push([],['※ 최종 사이즈·가격은 실측 후 안내 · 데코인홈 010-9582-2143']);if(window.__shLink)rows.push(['제안서 링크',window.__shLink]);
 const csv='\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n');const bl=new Blob([csv],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='데코인홈_고른자재_'+(P.plan||'')+'_'+new Date().toISOString().slice(0,10)+'.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);toast('엑셀 파일로 저장했어요')},true);
/* 데코인홈 시공 현장 — 현장명 그대로, 시공 전·후 */
(()=>{const RC=()=>window.REALCASES||[];let ov;
const card=c=>`<button type="button" class="rc-c" data-rc="${c.id}"><span class="rc-im"><img loading="lazy" src="${c.th||c.a[0]}" alt="${c.n} 시공 후">${c.b.length?'<i>전·후</i>':''}</span><b>${c.n}${c.py?' '+c.py+'평':''}</b><small>${c.t.slice(0,3).join(', ')}</small></button>`;
const sec=id=>`<section class="rc" id="${id}" data-html2canvas-ignore><div class="rc-h"><b>데코인홈 시공 현장</b><span>현장 이름 그대로, 시공 전과 후 사진이에요</span></div><div class="rc-row">${RC().map(card).join('')}</div></section>`;
const open=id=>{const c=RC().find(x=>x.id===id);if(!c)return;if(!ov){ov=document.createElement('div');ov.className='rc-ov';ov.setAttribute('data-html2canvas-ignore','');document.body.appendChild(ov);ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('.rc-x')){ov.hidden=true;ov.querySelectorAll('video').forEach(v=>v.pause())}})}
 const ph=(src,l)=>`<figure><img src="${src}" alt="${c.n} ${l}"><figcaption>${l}</figcaption></figure>`;
 const rest=c.ba?c.a.slice(1):c.a;
 ov.innerHTML=`<div class="rc-b"><div class="rc-t"><div><b>${c.n}${c.py?' '+c.py+'평':''}</b><small>${c.t.join(', ')}</small></div><button type="button" class="rc-x" aria-label="닫기">✕</button></div>
 ${c.ba?window.DIHBA(c.ba[0],c.ba[1]):c.b.map(s=>ph(s,'시공 전')).join('')+(c.a[0]?ph(c.a[0],'시공 후'):'')}
 ${c.p360?`<button type="button" class="rc-360" data-pano="${c.p360}"><img src="${c.p360.replace('.jpg','-t.jpg')}" alt=""><span><b>360° 둘러보기</b><small>손가락으로 돌려서 방 전체를 보세요</small></span></button>`:''}
 ${(c.v||[]).map(v=>`<figure><video src="${v[0]}.mp4" poster="${v[0]}.jpg" controls playsinline preload="none"></video><figcaption>${v[1]}</figcaption></figure>`).join('')}
 ${(c.ba?rest:rest.slice(1)).map(s=>ph(s,'완성')).join('')}
 <p class="rc-n">${c.r} 현장 · 데코인홈 직접 시공이에요. 같은 구성으로 상담받을 수 있어요.</p></div>`;ov.hidden=false;ov.scrollTop=0};
document.addEventListener('click',e=>{const b=e.target.closest('[data-rc]');if(b){e.preventDefault();open(b.dataset.rc)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ov)ov.hidden=true});
const put=()=>{if(!RC().length)return;const hr=document.getElementById('hubRP');if(hr&&!document.getElementById('rcHub'))hr.insertAdjacentHTML('afterend',sec('rcHub'));
 const bd=document.getElementById('board');if(bd&&!document.getElementById('rcCart')){const pk=bd.querySelector('.pk-on')||bd.querySelector('.lk-sec');if(pk)pk.insertAdjacentHTML('afterend',sec('rcCart'))}};
let q=0;new MutationObserver(()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;put()})}).observe(document.documentElement,{childList:true,subtree:true});document.addEventListener('DOMContentLoaded',put)})();
/* 조명 시공 종류 — 데코브라이트 실제 현장 사진·영상 */
(()=>{const T=()=>window.LIGHTTYPES||[];let ov;
const th=s=>s.startsWith('v:')?`<span class="lt-v"><img loading="lazy" src="${s.slice(2)}.jpg" alt=""><i>영상</i></span>`:`<img loading="lazy" src="${s}" alt="">`;
const sec=(id,k)=>{const L=T();const cur=L.find(x=>x.k===k)||L[0];return `<section class="lt" id="${id}" data-html2canvas-ignore><div class="rc-h"><b>조명은 이렇게 시공돼요</b><span>데코브라이트가 직접 시공한 현장 사진과 영상이에요</span></div>
 <div class="lt-tabs">${L.map(x=>`<button type="button" data-ltk="${x.k}" class="${x===cur?'on':''}">${x.n}</button>`).join('')}</div>
 <p class="lt-d">${cur.d}</p><div class="lt-g">${cur.m.map((s,i)=>`<button type="button" data-ltm="${cur.k}:${i}">${th(s)}</button>`).join('')}</div></section>`};
const show=(k,i)=>{const c=T().find(x=>x.k===k);if(!c)return;const s=c.m[i];if(!ov){ov=document.createElement('div');ov.className='rc-ov';ov.setAttribute('data-html2canvas-ignore','');document.body.appendChild(ov);ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('.rc-x')){ov.hidden=true;const v=ov.querySelector('video');if(v)v.pause()}})}
 ov.innerHTML=`<div class="rc-b"><div class="rc-t"><div><b>${c.n}</b><small>${c.d}</small></div><button type="button" class="rc-x" aria-label="닫기">✕</button></div>${s.startsWith('v:')?`<video src="${s.slice(2)}.mp4" poster="${s.slice(2)}.jpg" controls autoplay muted loop playsinline style="width:100%;border-radius:10px;background:#000"></video>`:`<img src="${s}" alt="${c.n}" style="width:100%;border-radius:10px">`}<p class="rc-n">데코브라이트 직접 시공 현장이에요.</p></div>`;ov.hidden=false};
document.addEventListener('click',e=>{const t=e.target.closest('[data-ltk]');if(t){const s=t.closest('.lt');s.outerHTML=sec(s.id,t.dataset.ltk);return}const m=e.target.closest('[data-ltm]');if(m){const [k,i]=m.dataset.ltm.split(':');show(k,+i)}});
const put=()=>{if(!T().length)return;const P=(window.PLAN&&PLAN.get())||{};const bd=document.getElementById('board');
 if(bd&&P.items&&P.items.light&&!document.getElementById('ltCart')){const a=document.getElementById('rcCart');if(a)a.insertAdjacentHTML('afterend',sec('ltCart'))}
 if(/[?&]c=light/.test(location.search)&&!document.getElementById('ltSel')){const p=document.getElementById('pn0');if(p)p.insertAdjacentHTML('beforebegin',sec('ltSel'))}};
let q=0;new MutationObserver(()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;put()})}).observe(document.documentElement,{childList:true,subtree:true});document.addEventListener('DOMContentLoaded',put)})();

/* 전·후 밀어서 비교 · 현장 영상 · 360° 둘러보기 · 첫 화면 영상 */
(()=>{const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
window.DIHBA=(b,a,cap,lb,la,cls)=>`<div class="ba${cls?' '+cls:''}" style="--p:50%"><img src="${a}" alt="${la||'시공 후'}"><img class="ba-bf" src="${b}" alt="${lb||'시공 전'}"><i class="ba-h"><b></b></i><span class="ba-l">${lb||'시공 전'}</span><span class="ba-r">${la||'시공 후'}</span><input type="range" min="0" max="100" value="50" aria-label="시공 전후 비교 — 밀어서 보기"></div>${cap?`<p class="ba-c">${cap}</p>`:''}`;
document.addEventListener('input',e=>{const r=e.target;if(r.matches('.ba input'))r.parentNode.style.setProperty('--p',r.value+'%')});
const FEAT=['sacheon-mm','hyeoksin','seokjeon','sapa','gamgye'];
const RC=()=>(window.REALCASES||[]).filter(c=>c.ba);
const baSec=(id,k)=>{const L=FEAT.map(f=>RC().find(c=>c.id===f)).filter(Boolean);if(!L.length)return'';const c=L.find(x=>x.id===k)||L[0];
 return `<section class="bah" id="${id}" data-html2canvas-ignore><div class="rc-h"><b>시공 전과 후</b><span>가운데 손잡이를 좌우로 밀어 보세요</span></div><div class="lt-tabs">${L.map(x=>`<button type="button" data-bak="${x.id}" class="${x===c?'on':''}">${x.n.replace(/^(창원|진주|부산|사천|대구|고성) /,'')}</button>`).join('')}</div>${DIHBA(c.ba[0],c.ba[1])}<button type="button" class="bah-go" data-rc="${c.id}">${c.n} 현장 사진 더 보기</button></section>`};
const FILMS=[['f-reel-ai','공사 현장에서 완성까지 (AI 예시 30초)','30초',1,1],['vt-sapa','공사 현장이 완성되기까지 (AI 예시)','5초',0,1],['f-hero','PVC 우물천장 마운틴뷰 거실','8초'],['v-tr-wood','빈 거실이 바뀌는 과정 (AI 예시)','5초'],['f-seokjeon','창원 석전 메트로시티, 집 한 바퀴','3분, 설명 음성',1],['f-daesin','부산 대신 해모로, 우물 간접조명','1분, 설명 음성',1],['f-mmliving','무몰딩 라운드 거실','40초'],['f-masan','마산 롯데, 조명 색 바꿔 보기','20초'],['f-view','PVC 우물과 다운라이트','8초'],['f-airatron','무몰딩 천장, 욕실까지','50초',0,1],['f-sahwa','창원 사화 롯데캐슬','50초',0,1],['f-sahwapvc','PVC 우물·실링팬 패키지','40초'],['f-sahwadown','우물 안 다운라이트','50초']];
const fmSec=id=>`<section class="fm" id="${id}" data-html2canvas-ignore><div class="rc-h"><b>현장 영상</b><span>데코인홈이 시공한 집을 직접 걸어 보듯 보세요</span></div><div class="rc-row fm-row">
 <button type="button" class="fm-c fm-360" data-pano="real/p360-sacheon.jpg"><span class="fm-im"><img loading="lazy" src="real/p360-sacheon-t2.jpg" alt=""><i>360°</i></span><b>사천 스카이마리나 침실·욕실</b><small>돌려 보기</small></button>
 ${FILMS.map(f=>`<button type="button" class="fm-c${f[4]?' tall':''}" data-film="${f[0]}"><span class="fm-im"><img loading="lazy" src="real/${f[0]}.jpg" alt=""><i>${f[3]?'음성':'영상'}</i></span><b>${f[1]}</b><small>${f[2]}</small></button>`).join('')}</div></section>`;
let ov,close3=null;const shut=()=>{if(!ov)return;ov.hidden=true;ov.querySelectorAll('video').forEach(v=>v.pause());if(close3){close3();close3=null}};
const mk=()=>{if(ov)return;ov=document.createElement('div');ov.className='rc-ov';ov.setAttribute('data-html2canvas-ignore','');document.body.appendChild(ov);ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('.rc-x'))shut()})};
const film=k=>{const f=FILMS.find(x=>x[0]===k);if(!f)return;mk();ov.innerHTML=`<div class="rc-b"><div class="rc-t"><div><b>${f[1]}</b><small>${f[2]}, 데코인홈 직접 시공</small></div><button type="button" class="rc-x" aria-label="닫기">✕</button></div><video class="fm-v${f[4]?' tall':''}" src="real/${k}.mp4" poster="real/${k}.jpg" controls autoplay playsinline ${f[3]?'':'muted loop'}></video></div>`;ov.hidden=false};
const pano=async src=>{const rcov=document.querySelector('.rc-ov:not([hidden])');if(rcov&&rcov!==ov)rcov.hidden=true;mk();ov.innerHTML=`<div class="rc-b pano-b"><div class="rc-t"><div><b>360° 둘러보기</b><small>끌어서 돌려 보세요. 사천 e편한세상 스카이마리나</small></div><button type="button" class="rc-x" aria-label="닫기">✕</button></div><div class="pano" id="panoBox"><p>불러오는 중…</p></div></div>`;ov.hidden=false;
 try{const m=await import('./pano.js');close3=m.open(document.getElementById('panoBox'),src,{lon:40})}catch(e){document.getElementById('panoBox').innerHTML='<p>이 기기에서는 360° 보기를 열 수 없어요.</p>'}};
document.addEventListener('click',e=>{const t=e.target.closest('[data-bak]');if(t){const s=t.closest('.bah');s.outerHTML=baSec(s.id,t.dataset.bak);return}
 const f=e.target.closest('[data-film]');if(f){film(f.dataset.film);return}const p=e.target.closest('[data-pano]');if(p){e.preventDefault();e.stopPropagation();pano(p.dataset.pano)}},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
const put=()=>{const hr=document.getElementById('rcHub');if(hr&&!document.getElementById('baHub')){hr.insertAdjacentHTML('beforebegin',baSec('baHub'));hr.insertAdjacentHTML('afterend',fmSec('fmHub'))}
 const rc=document.getElementById('rcCart');if(rc&&!document.getElementById('baCart')){rc.insertAdjacentHTML('beforebegin',baSec('baCart'));rc.insertAdjacentHTML('afterend',fmSec('fmCart'))}
 const h=document.querySelector('.hb-hero:not([data-v])');if(h&&!RM){h.dataset.v=1;const im=h.querySelector('img');const v=document.createElement('video');v.className='hb-v';v.muted=true;v.loop=false;v.autoplay=true;v.playsInline=true;v.setAttribute('playsinline','');v.poster='real/f-hero-ai.jpg';v.src='real/f-hero-ai.mp4';v.addEventListener('ended',()=>{v.currentTime=v.duration-0.05});h.insertAdjacentHTML('beforeend','<span class="hb-ai">AI 연출 영상</span>');v.setAttribute('aria-hidden','true');if(im)im.after(v);else h.prepend(v);v.play&&v.play().catch(()=>{})}};
let q=0;new MutationObserver(()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;put()})}).observe(document.documentElement,{childList:true,subtree:true});document.addEventListener('DOMContentLoaded',put)})();
/* 첫 화면 바로 가기 — 길게 내려가지 않고 원하는 곳으로 */
(()=>{const go=id=>{const t=id==='hub'?document.querySelector('#hub .hub'):document.getElementById(id);if(t){const y=t.getBoundingClientRect().top+scrollY-(id==='hub'?120:12);scrollTo({top:y,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}};
const M=[['pickWrap','직접 고르기','공사별로 하나씩'],['pkg','예비 제안서 받기','처음이면 여기부터 추천'],['baHub','시공 전·후','손잡이를 밀어서 비교'],['fmHub','현장 영상·360°','실제 현장 둘러보기']];
document.addEventListener('click',e=>{const b=e.target.closest('[data-qgo]');if(b){e.preventDefault();go(b.dataset.qgo)}});
const put=()=>{const h=document.querySelector('#hub .hb-hero');if(!h||document.getElementById('qmenu'))return;if(!document.getElementById('pkg'))return;
 h.insertAdjacentHTML('afterend',`<nav class="qmenu" id="qmenu" aria-label="바로 가기" data-html2canvas-ignore>${M.map(m=>`<button type="button" data-qgo="${m[0]}"><b>${m[1]}</b><span>${m[2]}</span></button>`).join('')}</nav>`)};
let q=0;new MutationObserver(()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;put()})}).observe(document.documentElement,{childList:true,subtree:true});document.addEventListener('DOMContentLoaded',put)})();

/* 창(현장·영상·360) 접근성: 대화상자 표시, 열면 닫기 버튼으로 초점, 닫으면 원래 버튼으로 */
(()=>{let last=null;document.addEventListener('click',e=>{const t=e.target.closest('[data-rc],[data-film],[data-pano],[data-ltm]');if(t)last=t},true);
new MutationObserver(ms=>{ms.forEach(m=>{const o=m.target;if(!(o instanceof HTMLElement)||!o.classList.contains('rc-ov'))return;o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
 if(!o.hidden){const x=o.querySelector('.rc-x');if(x&&document.activeElement!==x)setTimeout(()=>x.focus({preventScroll:true}),30)}else if(last&&document.contains(last)){last.focus({preventScroll:true})}})}).observe(document.body||document.documentElement,{attributes:true,attributeFilter:['hidden'],subtree:true,childList:true});})();
/* 첫 화면 영상 멈춤 버튼, 데이터 절약 모드면 영상 안 받음 */
(()=>{const put=()=>{const h=document.querySelector('.hb-hero[data-v]');if(!h||h.querySelector('.hb-pp'))return;const v=h.querySelector('.hb-v');if(!v)return;
 if(navigator.connection&&navigator.connection.saveData){v.remove();h.dataset.v='0';return}
 const b=document.createElement('button');b.type='button';b.className='hb-pp';b.setAttribute('aria-label','영상 멈춤');b.textContent='❚❚';b.onclick=()=>{if(v.paused){v.play();b.textContent='❚❚';b.setAttribute('aria-label','영상 멈춤')}else{v.pause();b.textContent='▶';b.setAttribute('aria-label','영상 재생')}};h.appendChild(b)};
 let q=0;new MutationObserver(()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;put()})}).observe(document.documentElement,{childList:true,subtree:true})})();

/* 제안서 정리(검수 반영): 마감재 리스트를 대표 이미지 바로 아래로, 사례·영상·조명은 '비슷한 집 보기' 하나로 접기, 하단 버튼 카톡·전화·견적 */
(()=>{window.__flashRow=k=>setTimeout(()=>{const a=document.querySelector(`.lk-sum [data-chg="${k}"]`);if(!a)return;const tr=a.closest('tr');tr.classList.remove('flash');void tr.offsetWidth;tr.classList.add('flash');tr.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})},450);
const IDS=['rdCart','baCart','rcCart','fmCart','ltCart'];/* v141 피드백8-3: 무드 예시(rdCart)는 고른 제품과 달라서 대표 이미지 바로 아래가 아닌 '비슷한 집 보기' 안으로 */
const put=()=>{const bd=document.getElementById('board');if(!bd||!/[?&]c=cart/.test(location.search))return;
 const sum=bd.querySelector('.lk-sum'),ls=sum&&sum.closest('.lk-sec'),top=bd.querySelector('.pk-on')||bd.querySelector('.lk-tvs')||document.getElementById('lkH');
 if(ls&&top&&top.nextElementSibling!==ls&&!ls.dataset.up){ls.dataset.up='1';top.after(ls)}
 const host=bd.parentNode;let fd=document.getElementById('simFold');
 if(!fd){const after=host.querySelector(':scope>.bk')||document.getElementById('rqDone')||bd;after.insertAdjacentHTML('afterend',`<details class="simfold" id="simFold" data-html2canvas-ignore><summary><span class="sf-im"><img src="real/ba-sacheon-mm-a.jpg" alt=""><img src="real/ba-sacheon-mm-b.jpg" alt=""><img src="real/f-mmliving.jpg" alt=""></span><b>비슷한 집 보기</b><small>분위기 예시(AI), 시공 전후 비교, 실제 현장 사진과 영상, 조명 시공</small></summary><div class="sf-b"></div></details>`);fd=document.getElementById('simFold')}
 const fb=fd.querySelector('.sf-b');
 IDS.forEach(id=>{const e=document.getElementById(id);if(e&&e.parentNode!==fb)fb.appendChild(e)});
 const gal=[...host.querySelectorAll(':scope>.lk-sec, #board>.lk-sec')].find(x=>x.querySelector('.gal'));if(gal&&gal.parentNode!==fb)fb.appendChild(gal);
 const cb=document.querySelector('.ctabar');if(cb&&!cb.dataset.v2){cb.dataset.v2='1';const bk=document.getElementById('ctaBk');if(bk)bk.remove();const rq=document.getElementById('ctaRq');
  cb.insertAdjacentHTML('afterbegin','<button type="button" id="ctaKk" class="sub">카톡 상담</button><a id="ctaTel" class="sub" href="tel:01095822143">전화</a>');
  if(rq){rq.classList.add('main');cb.appendChild(rq)}
  document.getElementById('ctaKk').onclick=()=>{const k=document.getElementById('bKakao');if(k)k.click()}}};
let q=0;new MutationObserver(()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;put()})}).observe(document.documentElement,{childList:true,subtree:true})})();

/* 완성 예상 이미지 (AI 예시) — 방별 비포/애프터 + 변신 영상 */
(()=>{const RM={liv:['거실','real/r-base.jpg',k=>`real/r-${k}.jpg`,['white','wood','gray']],kit:['주방','real/k-base.jpg',k=>`real/k-${k}.jpg`,['white','wood','gray']],bed:['침실','real/b-base.jpg',k=>`real/b-${k}.jpg`,['wood','white','gray']]};
let cur={m:'wood',r:'liv'};const VS=(r,m)=>r==='liv'?`v-tr-${m}`:(m==='wood'&&(r==='kit'||r==='bed'))?`v-tr-${r}-wood`:'';
const body=()=>{const {m,r}=cur;const R=RM[r];const rooms=Object.keys(RM).filter(x=>RM[x][3].includes(m));
 return `<div class="rd-r" role="tablist">${rooms.map(x=>`<button type="button" role="tab" data-rdr="${x}" aria-selected="${x===r}" class="${x===r?'on':''}">${RM[x][0]}</button>`).join('')}${VS(r,m)?'<button type="button" data-rdv="1" class="rd-vb">▶ 변신 영상</button>':''}</div>${DIHBA(R[1],R[2](m),'AI가 그린 예시 이미지예요. 실제 자재 색과 가구는 쇼룸 샘플로 확인해요.','지금','완성 예상','wide')}`};
const draw=s=>{const {m}=cur;if(!RM[cur.r][3].includes(m))cur.r='liv';s.querySelector('.rd-b').innerHTML=body();s.querySelector('.lk-h small').textContent=(PKG.MOODS[m]||{}).n;s.querySelectorAll('[data-rdm]').forEach(x=>x.classList.toggle('on',x.dataset.rdm===m))};
const put=()=>{const bd=document.getElementById('board');if(!bd||!/[?&]c=cart/.test(location.search)||document.getElementById('rdCart'))return;let P=null;try{P=PLAN.get()}catch(e){}const m=P&&P.pkg&&P.pkg.mood;if(!m||!/^(white|wood|gray)$/.test(m))return;
 const h=document.getElementById('lkH');if(!h)return;cur={m,r:'liv'};
 h.insertAdjacentHTML('afterend',`<section class="lk-sec rd" id="rdCart" data-html2canvas-ignore><div class="lk-h">분위기 예시 (AI 그림 · 고른 제품과 다를 수 있어요) <small></small></div><div class="rd-b"></div><div class="rd-m">${['white','wood','gray'].map(k=>`<button type="button" data-rdm="${k}"><img src="real/r-${k}-t.jpg" alt=""><span>${(PKG.MOODS[k]||{}).n}</span></button>`).join('')}</div></section>`);draw(document.getElementById('rdCart'))};
document.addEventListener('click',e=>{const s=e.target.closest('#rdCart');if(!s)return;
 const b=e.target.closest('[data-rdm]');if(b){cur.m=b.dataset.rdm;draw(s);return}
 const r=e.target.closest('[data-rdr]');if(r){cur.r=r.dataset.rdr;draw(s);return}
 const v=e.target.closest('[data-rdv]');if(v){const ba=s.querySelector('.rd-b .ba');if(!ba)return;const w=document.createElement('div');w.className='rd-vw';const vn=VS(cur.r,cur.m);w.innerHTML=`<video src="real/${vn}.mp4" poster="real/${vn}.jpg" autoplay muted playsinline controls preload="none"></video><small>빈 방이 바뀌는 과정을 AI로 만든 예시 영상이에요.</small>`;ba.replaceWith(w);v.remove()}});
let q=0;new MutationObserver(()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;put()})}).observe(document.documentElement,{childList:true,subtree:true})})();

/* 시공 전 사진 + AI 느낌 바꿔 보기 (Higgsfield) */
(()=>{const IDS=['sapa','seokjeon','sahwa','gamgye','gajwa','sacheon-mm','hyeoksin','seomyeon','dalseo'];const AL={sapa:'사파',seokjeon:'석전',sahwa:'사화',gamgye:'감계',gajwa:'진주 가좌','sacheon-mm':'사천',hyeoksin:'진주 혁신',seomyeon:'부산 서면',dalseo:'대구 달서'};const VT=['seokjeon','sahwa','sapa','gamgye','gajwa'];const MS=['white','wood','gray'];let st={i:'sapa',m:'wood'};
const nm=id=>{const c=(window.REALCASES||[]).find(x=>x.id===id);return c?c.n:id};
const inner=()=>`<div class="rd-r ai-s" role="tablist">${IDS.map(id=>`<button type="button" role="tab" data-ais="${id}" aria-selected="${id===st.i}" class="${id===st.i?'on':''}">${AL[id]||nm(id).split(' ')[1]||id}</button>`).join('')}</div>${VT.includes(st.i)?'<button type="button" class="rd-vb ai-vb" data-aiv="1">▶ 공사 현장이 바뀌는 영상</button>':''}${DIHBA(`real/ba-${st.i}-b.jpg`,`real/ai-${st.i}-${st.m}.jpg`,`${nm(st.i)} 실제 시공 전 사진에 AI로 마감 느낌만 입혀 본 예시예요. 실제 시공 결과는 위 '시공 전·후'에서 볼 수 있어요.`,'시공 전','AI 예시')}<div class="rd-m">${MS.map(k=>`<button type="button" data-aim="${k}" class="${k===st.m?'on':''}"><img src="real/ai-${st.i}-${k}-t.jpg" alt=""><span>${(window.PKG&&PKG.MOODS[k]||{}).n||k}</span></button>`).join('')}</div>`;
const sec=id=>`<section class="lk-sec rd ai" id="${id}" data-html2canvas-ignore><div class="lk-h">우리 집도 이렇게 될까? <small>시공 전 사진으로 느낌 바꿔 보기</small></div><div class="ai-b">${inner()}</div></section>`;
const put=()=>{const a=document.getElementById('baHub');if(a&&!document.getElementById('aiHub'))a.insertAdjacentHTML('afterend',sec('aiHub'));const b=document.getElementById('baCart');if(b&&!document.getElementById('aiCart'))b.insertAdjacentHTML('afterend',sec('aiCart'))};
document.addEventListener('click',e=>{const s=e.target.closest('.ai');if(!s)return;const v=e.target.closest('[data-aiv]');if(v){const ba=s.querySelector('.ai-b .ba');if(!ba)return;const w=document.createElement('div');w.className='rd-vw ai-vw';const vn=st.m==='wood'?`vt-${st.i}`:`vt-${st.i}-${st.m}`;w.innerHTML=`<video src="real/${vn}.mp4" poster="real/${vn}.jpg" autoplay muted playsinline controls preload="none"></video><small>시공 전 사진을 바탕으로 AI가 만든 변신 예시 영상이에요. 실제 공사 장면은 아니에요.</small>`;ba.replaceWith(w);v.remove();return}const a=e.target.closest('[data-ais]'),m=e.target.closest('[data-aim]');if(!a&&!m)return;if(a)st.i=a.dataset.ais;if(m)st.m=m.dataset.aim;s.querySelector('.ai-b').innerHTML=inner();const sc=s.querySelector('.ai-s'),on=sc&&sc.querySelector('.on');if(on)sc.scrollLeft=on.offsetLeft-sc.clientWidth/2+on.offsetWidth/2});
let q=0;new MutationObserver(()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;put()})}).observe(document.documentElement,{childList:true,subtree:true})})();

/* AI 실사 모드 — 같은 구도의 Higgsfield 렌더를 고른 벽지·바닥 색에 맞춰 대입 */
(()=>{const AIM=window.AIM||{};const AIK=Object.keys(AIM);const MN={white:'화이트 미니멀',wood:'웜 내추럴',gray:'모던 그레이'};
let mood=null,on=false;document.addEventListener('ceil-ai',()=>{if(!on||!window.HERO_AI){on=true;window.HERO_AI=true;try{toast('천장 모양·밤 조명은 AI 실사 사진으로 보여 드려요')}catch(e){}setTimeout(()=>{try{apply()}catch(e){}},50)}});
const avgOf=src=>new Promise(r=>{if(!src)return r(null);const i=new Image();i.crossOrigin='anonymous';i.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d');x.drawImage(i,0,0,24,24);const d=x.getImageData(0,0,24,24).data;let a=[0,0,0];for(let k=0;k<d.length;k+=4){a[0]+=d[k];a[1]+=d[k+1];a[2]+=d[k+2]}r(a.map(v=>v/(d.length/4)))}catch(e){r(null)}};i.onerror=()=>r(null);i.src=src});
const pick=c=>{if(!c)return null;const [R,G,B]=c,L=(R+G+B)/3,w=R-B,ch=Math.max(R,G,B)-Math.min(R,G,B);if(w>14&&L<235)return 'wood';if(ch<12&&L<222)return 'gray';return 'white'};
async function calc(){let P=null;try{P=PLAN.get()}catch(e){}if(!P)return 'wood';const I=P.items||{};
 const wl=I.wall?await avgOf(swOf(I.wall)):null;const fl=I.floor?await avgOf(swOf(I.floor)):null;
 let m=pick(wl);if(m==='white'&&fl&&fl[0]-fl[2]>30)m='wood';if(!m&&fl)m=pick(fl);if(!m&&P.pkg&&P.pkg.mood)m=P.pkg.mood;return m||'wood'}
const has=k=>AIK.includes(k);const SEGK=window.SEGK||[];
const isig=()=>{try{const I=PLAN.get().items||{};return Object.keys(I).sort().map(k=>k+':'+(I[k].n||'')+(I[k].rows||[]).map(r=>r.v).join()).join('|')}catch(e){return ''}};
const setAI=(im,key)=>{const want=src(key),tag=want+'#'+(SEGK.includes(key)?isig():'');if(im.dataset.isai==='1'&&im.dataset.aik===tag&&im.src===im.dataset.aiu)return;if(im.dataset.isai!=='1')im.dataset.ovl=im.src;im.dataset.isai='1';im.dataset.aik=tag;
  if(!SEGK.includes(key)){im.dataset.aiu=new URL(want,location.href).href;if(im.src!==im.dataset.aiu)im.src=want;return}
  if(!im.dataset.aiu||!im.dataset.aiu.startsWith('data:'))im.src=want;im.dataset.aiu=im.src;let I={};try{I=PLAN.get().items||{}}catch(e){}
  scene(key,I,want,'room/seg/'+key+'.png').then(u=>{if(u&&on&&im.dataset.aik===tag){im.dataset.aiu=u;im.src=u}})};
const offAI=im=>{if(im.dataset.isai==='1'){im.dataset.isai='';if(im.dataset.ovl)im.src=im.dataset.ovl}};
const mk=k=>(AIM[k]||[]).includes(mood)?mood:(AIM[k]||['wood'])[0];const src=k=>`room/ai/${k}-${mk(k)}.jpg`;
const chip=(id,why,key)=>`<div class="ai-tg" data-html2canvas-ignore data-aitg="${id}"><button type="button" data-aim2="0" class="${on?'':'on'}">고른 자재</button><button type="button" data-aim2="1" class="${on?'on':''}">AI 실사</button></div><small class="ai-why" data-html2canvas-ignore>${on?(key&&SEGK.includes(key)?'AI 실사에 고른 바닥·벽지·커튼·필름 입힘 · '+MN[mk(key)]:'AI 실사 예시 · '+MN[key?mk(key):mood]+(why?' ('+why+')':'')):'고른 벽지·바닥을 사진에 그대로 입힌 모습'}</small>${on&&id==='hero'?mrow():''}`;
const mrow=()=>`<div class="ai-mr" data-html2canvas-ignore>${['wood','white','gray'].map(k=>`<button type="button" data-aimd="${k}" class="${k===mood?'on':''}"><i class="mw-${k}"></i>${MN[k]}</button>`).join('')}</div>`;
let why='';
function apply(){const H=document.getElementById('lkH');if(H&&!H.dataset.aiw&&window.HERO_AI){const k=(document.getElementById('lkB4')||{}).getAttribute&&document.getElementById('lkB4').getAttribute('src');const key=k&&(k.match(/room\/([\w-]+)\.jpg/)||[])[1];if(key&&has(key)){H.dataset.aiw=key;H.insertAdjacentHTML('beforeend',`<div class="ai-hw">${chip('hero',why,key)}</div>`)}}
 if(H&&H.dataset.aiw){const hero=document.getElementById('lkHero');const key=H.dataset.aiw;if(on)setAI(hero,key);else offAI(hero);const w=H.querySelector('.ai-hw');if(w)w.innerHTML=chip('hero',why,key);const r=H.querySelector('.lk-sl .r');if(r)r.textContent=on?'AI 실사':'고른 자재'}
 p3();document.querySelectorAll('.lk-scene').forEach(sc=>{const im=sc.querySelector('img[data-scn]');if(!im)return;const key=im.dataset.scn;if(!has(key))return;if(!sc.querySelector('.ai-hw'))sc.insertAdjacentHTML('beforeend','<div class="ai-hw s"></div>');
  if(on)setAI(im,key);else offAI(im);sc.querySelector('.ai-hw').innerHTML=chip('scn',why,key)})}
function p3(){const D=window.P3D||{};let P=null;try{P=PLAN.get()}catch(e){}const id=P&&P.plan;const ex=document.getElementById('p3d');const ms=id&&D[id];if(!ms){if(ex)ex.remove();return}const m=ms.includes(mood)?mood:ms[0];const s=`plan/3d/${id}-${m}.jpg`;const pl=(window.PLANS||[]).find(x=>x.id===id)||{};
 if(ex&&ex.dataset.k===s)return;const html=`<div class="lk-h">우리 집 입체 평면 <small>${pl.g||''} · ${MN[m]}</small></div><div class="p3w"><img class="p3i" src="${s}" alt="우리 집 입체 평면 예시"><span class="hb-ai p3b">AI 예시</span><button type="button" class="p3z" data-zoom="${s}" aria-label="3D 평면도 크게 보기">크게 보기</button></div><button type="button" class="p3go" data-h3="${id}">3D 집 둘러보기 <small>투어 · 걷기 · 스타일 3종</small></button>${mrow()}<small class="ai-why">손잡이를 밀면 2D 평면도가 3D로 바뀌어요. 비슷한 평면을 AI가 입체로 그린 예시라 실제 치수·구조는 실측 후 확정합니다.</small>`;
 if(ex){ex.dataset.k=s;ex.innerHTML=html;return}const det=document.querySelector('#lkH')&&document.querySelector('details.more-sec');if(!det)return;det.insertAdjacentHTML('beforebegin',`<div class="lk-sec p3" id="p3d" data-k="${s}">${html}</div>`)}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-h3]');if(!b)return;const pl=(window.PLANS||[]).find(x=>x.id===b.dataset.h3);if(!pl)return;b.disabled=true;try{const m=await import('./house3d.js');let I={};try{I=PLAN.get().items||{}}catch(x){}await m.open({plan:pl,mood,items:I})}catch(er){alert('3D를 열 수 없어요: '+er.message)}b.disabled=false});
document.addEventListener('click',e=>{const b=e.target.closest('[data-aimd]');if(!b)return;e.stopPropagation();mood=b.dataset.aimd;why='직접 고른 느낌';on=true;const x=document.getElementById('p3d');if(x)x.dataset.k='';apply()},true);
document.addEventListener('click',e=>{const z=e.target.closest('[data-zoom],.lk-scene img[data-scn]');if(!z||!document.getElementById('lkH'))return;const u=z.dataset.zoom||z.src;const o=document.createElement('div');o.className='zbox';o.innerHTML=`<img src="${u}" alt=""><button type="button" aria-label="닫기">닫기</button>`;o.onclick=()=>o.remove();document.body.appendChild(o)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-aim2]');if(!b)return;e.stopPropagation();on=b.dataset.aim2==='1';apply()},true);
let busy=0;const run=async()=>{if(!/[?&]c=cart/.test(location.search)||!document.getElementById('lkH'))return;if(!mood&&!busy){busy=1;mood=await calc();let P=null;try{P=PLAN.get()}catch(e){}why=P&&P.items&&P.items.wall?'고른 벽지 색 기준':P&&P.items&&P.items.floor?'고른 바닥 색 기준':'고른 느낌 기준';busy=0}if(mood)apply()};
let q=0;new MutationObserver(()=>{if(q)return;q=1;setTimeout(()=>{q=0;run()},120)}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src']})})();

/* 자재 통합 검색 — 모든 공사의 제품을 품번·이름·브랜드로 찾기 */
(()=>{let IDX=null,ld=null;const K=['curtain','door','kitchen','bath','window','floor','panel','storage','wall','film','aircon','light'];
const nq=v=>(v||'').toLowerCase().replace(/[\s·\-_()]/g,'');
const load=()=>ld||(ld=Promise.all(K.map(async k=>{try{const t=await (await fetch('data/'+k+'.js')).text();const w={};new Function('window',t)(w);const C=w.CFG||{};return (C.products||[]).map(p=>({k,cn:(window.PLAN&&PLAN.NAMES[k])||C.prodLabel||k,id:p.id,n:p.n,b:p.b||'',t:p.t||'',d:p.d||'',img:p.img,s:nq([p.n,p.b,p.t,p.d,p.id,p.spec,(p.tags||[]).join(' ')].join(' '))}))}catch(e){return []}})).then(a=>IDX=a.flat()));
const draw=async v=>{const box=document.getElementById('msr');if(!box)return;const q=nq(v);if(!q){box.innerHTML='';return}box.innerHTML='<p class="msr-n">찾는 중…</p>';await load();const qs=v.trim().toLowerCase().split(/\s+/).map(nq).filter(Boolean);
 const R=IDX.filter(x=>qs.every(t=>x.s.includes(t)||nq(x.cn).includes(t)));const box2=document.getElementById('msr');if(!box2)return;
 box2.innerHTML=R.length?`<p class="msr-n">${R.length}개 찾았어요 · 누르면 그 자재를 우리 집에 입혀 볼 수 있어요</p><div class="msr-g">${R.slice(0,24).map(x=>`<a href="?c=${x.k}&q=${encodeURIComponent(x.n)}"><img loading="lazy" src="${x.img}" alt=""><small>${x.cn}</small><b>${x.n}</b><span>${x.b}${x.d?' · '+x.d:''}</span></a>`).join('')}</div>${R.length>24?'<p class="msr-n">더 정확히 적으면 더 좁혀져요</p>':''}`:`<p class="msr-n">'${v.replace(/</g,'')}'에 맞는 자재가 없어요. 품번 일부나 제품명 한 단어로 찾아 보세요.</p>`};
let tm;document.addEventListener('input',e=>{if(e.target.id!=='msq')return;clearTimeout(tm);const v=e.target.value;tm=setTimeout(()=>draw(v),250)});
document.addEventListener('focusin',e=>{if(e.target.id==='msq')load()});})();

document.addEventListener('click',e=>{if(e.target.id!=='progX')return;if(!confirm('지금까지 고른 내용을 지우고 처음부터 시작할까요?'))return;try{Object.keys(localStorage).filter(k=>/^dih_(plan|pick|sel)/.test(k)||k==='dih_plan_v1').forEach(k=>localStorage.removeItem(k))}catch(_){}location.href=location.pathname});
/* 가로 넘김 줄: 스크롤바 숨기고 좌우 화살표 */
(()=>{const add=r=>{if(r.dataset.sx)return;r.dataset.sx=1;const w=document.createElement('div');w.className='sx-w';r.parentNode.insertBefore(w,r);w.append(r);const L=document.createElement('button'),R=document.createElement('button');L.type=R.type='button';L.className='sx-b l';R.className='sx-b r';L.textContent='‹';R.textContent='›';L.setAttribute('aria-label','이전');R.setAttribute('aria-label','다음');w.append(L,R);
 const up=()=>{L.hidden=r.scrollLeft<8;R.hidden=r.scrollLeft+r.clientWidth>=r.scrollWidth-8};L.onclick=()=>r.scrollBy({left:-r.clientWidth*.8,behavior:'smooth'});R.onclick=()=>r.scrollBy({left:r.clientWidth*.8,behavior:'smooth'});r.addEventListener('scroll',up,{passive:true});setTimeout(up,300)};
 let q=0;new MutationObserver(()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;document.querySelectorAll('.rc-row,.hrp-s').forEach(add)})}).observe(document.documentElement,{childList:true,subtree:true})})();

/* 첫 화면 큰 사진 미리 받아 두기(전환 깜빡임 방지) */
setTimeout(()=>{try{['white','wood','gray'].forEach(k=>{new Image().src='real/r-'+k+'.jpg'})}catch(e){}},1500);

(()=>{const t=setInterval(()=>{const b=document.getElementById('bootAll');if(!b){clearInterval(t);return}const h=document.getElementById('hub'),ap=document.getElementById('app');if((h&&h.style.display!=='none'&&h.children.length)||(ap&&ap.style.display!=='none'&&ap.offsetHeight>50)||document.querySelector('.lk-sum,.lk-sec,#pn0')){b.remove();clearInterval(t)}},120);setTimeout(()=>{const b=document.getElementById('bootAll');if(b)b.remove()},6000)})();
/* 시공 사진 탭 전환 깜빡임 줄이기: 탭마다 앞쪽 사진 미리 받기 */
setTimeout(()=>{try{const R=window.REALPHOTO||[],seen={};R.forEach(x=>{seen[x.t]=(seen[x.t]||0)+1;if(seen[x.t]<=4&&x.f&&x.f[0])new Image().src=x.f[0]});(window.CASES_TOP||[]).slice(0,6).forEach(c=>{const s=Array.isArray(c)?c[0]:c&&c.img;if(s)new Image().src=s})}catch(e){}},2500);

/* 큰 화면·고해상도에서 작은 사진(-t) 대신 원본으로 바꿔 깨짐 방지 */
(()=>{const up=im=>{if(im.dataset.hq)return;const s=im.getAttribute('src')||'';if(!/-t\.jpg$/.test(s))return;const need=im.offsetWidth*(devicePixelRatio||1);if(!need||!im.naturalWidth||need<=im.naturalWidth*1.05)return;im.dataset.hq=1;const hi=s.replace(/-t\.jpg$/,'.jpg'),t=new Image();t.onload=()=>{if(t.naturalWidth>im.naturalWidth)im.src=hi};t.src=hi};
 const scan=()=>document.querySelectorAll('img[src$="-t.jpg"]').forEach(im=>{if(im.complete)up(im);else im.addEventListener('load',()=>up(im),{once:true})});
 let q=0;new MutationObserver(()=>{if(q)return;q=1;setTimeout(()=>{q=0;scan()},300)}).observe(document.documentElement,{childList:true,subtree:true});addEventListener('resize',()=>{document.querySelectorAll('img[data-hq]').forEach(i=>delete i.dataset.hq);scan()});setTimeout(scan,800)})();

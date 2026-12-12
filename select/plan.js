/* 여러 공사 한 번에 고르기 — 선택 목록 저장 (중문·인테리어 셀렉터 공용) */
(function(){
const NAMES={cheolgeo:'철거',curtain:'커튼·블라인드',door:'방문',jungmun:'중문',kitchen:'주방',bath:'욕실',window:'창호',floor:'바닥',panel:'아트월·벽패널',wall:'도배',storage:'수납',light:'조명·실링팬',aircon:'에어컨',film:'필름'};
const ROOT=location.pathname.replace(/(select|jungmun)\/.*$/,'');
const K='dih_plan_v1';let mem=null;
// TV 상담 견본(sw-*)은 방마다 잘라 낸 사진이라 안방·주방 등은 흰 바닥·천장이 섞여 있음 → 바닥은 거실 견본, 벽지는 아이방 견본(깨끗한 면)으로 맞춤
const tvSw=u=>typeof u==='string'?u.replace(/(\/tv\/layers\/)(?:[a-z]+\/)?sw-(f\d)\.jpg/,'$1sw-$2.jpg').replace(/(\/tv\/layers\/)(?:[a-z]+\/)?sw-(w\d)\.jpg/,'$1kids/sw-$2.jpg'):u;
function fixTV(p){if(p&&p.items)Object.values(p.items).forEach(it=>{if(it&&it.img)it.img=tvSw(it.img)});return p}
function load(){try{const s=localStorage.getItem(K);return s?fixTV(JSON.parse(s)):null}catch(e){return mem}}
function store(p){mem=p;try{localStorage.setItem(K,JSON.stringify(p))}catch(e){}}
const abs=u=>u?new URL(u,location.href).href:'';
window.PLAN={NAMES,
  get:load,
  start(list,plan){store({list,items:{},plan:plan||'',t:Date.now()});location.href=this.href(list[0])},
  setPlan(id){const p=load()||{list:[],items:{},t:Date.now()};p.plan=id;store(p)},
  clear(){try{localStorage.removeItem(K)}catch(e){};mem=null},
  href(k){return k==='cart'?ROOT+'select/?c=cart':k==='jungmun'?ROOT+'jungmun/':k==='cheolgeo'?ROOT:ROOT+'select/?c='+k},
  active(k){let p=load();if(!p||!p.list){p={list:[],items:{},plan:'',t:Date.now()}}if(!p.items)p.items={};if(!p.list.includes(k)){p.list.push(k);store(p)}return p},
  save(k,item){const p=load();if(!p)return;item.k=k;p.ts=Date.now();if(p.skip)p.skip=p.skip.filter(x=>x!==k);item.img=abs(item.img);(item.rows||[]).forEach(r=>{if(r.img)r.img=abs(r.img)});p.items[k]=item;store(p)},
  nextOf(k){try{if(sessionStorage.getItem('dih_ret')==='cart')return 'cart'}catch(e){}const p=load();if(!p)return 'cart';const i=p.list.indexOf(k);return i>=0&&i<p.list.length-1?p.list[i+1]:'cart'},
  strip(k){const p=this.active(k);if(!p)return '';const i=p.list.indexOf(k);const n=p.list.filter(x=>p.items[x]).length;
    return `<div class="plan-strip"><div class="ps-row">${p.list.map((x,m)=>{const it=p.items[x];return `<a href="${this.href(x)}" class="${m===i?'on':it?'done':''}" title="${it?it.n:''}">${it&&m!==i?`<img src="${it.img}" alt="">`:''}${it&&m!==i?'✓ ':''}${NAMES[x]||x}</a>`}).join('<i>›</i>')}</div>
      <div class="ps-foot"><span>저장 <b>${n}</b> / ${p.list.length}개 공사</span>${n?`<a href="${this.href('cart')}">지금까지 고른 것 한 장으로 보기</a>`:''}</div></div>`},
  nextBtn(k){const p=this.active(k);if(!p)return '';const nx=this.nextOf(k);
    if(window!==window.top)return `<button class="btn plan-next" id="planNext">${/[?&]last=1/.test(location.search)?'✓ 저장하고 닫기':'✓ 저장하고 다음 공사로'}</button><button class="btn plan-done" id="planDone">저장하고 제안서 보기</button><button class="skip" id="planSkip">이 공사는 빼기</button>`;
    return `<button class="btn plan-next" id="planNext">${nx==='cart'?'✓ 저장하고 더 고르기':`✓ 저장하고 다음 공사(${NAMES[nx]}) 고르기`}</button><button class="btn plan-done" id="planDone">저장하고 제안서 보기</button><button class="skip" id="planSkip">이 공사는 빼기</button>`},
  bindNext(k,makeItem){const b=document.getElementById('planNext'),s=document.getElementById('planSkip');
    const d=document.getElementById('planDone');
    const EMB=window!==window.top;let sent=false;const tell=x=>{if(sent)return;sent=true;[b,d,s].forEach(e=>{if(e)e.disabled=true});try{parent.postMessage({dih:x,k},'*')}catch(e){}};
    if(b)b.onclick=()=>{if(sent)return;this.save(k,makeItem());if(EMB)return tell('next');const n=this.nextOf(k);try{sessionStorage.removeItem('dih_ret')}catch(e){}location.href=n==='cart'?ROOT+'select/#pick':this.href(n)};
    if(d)d.onclick=()=>{if(sent)return;this.save(k,makeItem());if(EMB)return tell('done');try{sessionStorage.removeItem('dih_ret')}catch(e){}location.href=this.href('cart')};
    if(s)s.onclick=()=>{if(sent)return;const p=load();if(p){delete p.items[k];p.ts=Date.now();(p.skip=p.skip||[]).includes(k)||p.skip.push(k);store(p)}if(EMB)return tell('skip');location.href=this.href(this.nextOf(k))}}
};
const st=document.createElement('style');st.textContent=`.plan-strip{display:flex;flex-wrap:wrap;align-items:center;gap:4px;background:#f4f5f7;border-radius:12px;padding:9px 12px;margin:12px 16px 0;font-size:12.5px;color:#555b66;max-width:728px}
@media(min-width:792px){.plan-strip{margin:12px auto 0}}
.plan-strip{display:block}.ps-row{display:flex;flex-wrap:wrap;align-items:center;gap:4px}.plan-strip a{text-decoration:none;color:inherit}.ps-row a{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;background:#fff}.ps-row a img{width:18px;height:18px;border-radius:50%;object-fit:cover}.ps-row a.on{background:#167a8c;color:#fff;font-weight:800}.ps-row a.done{color:#15803d;font-weight:700}.plan-strip i{font-style:normal;color:#b8bcc4}.ps-foot{display:flex;justify-content:space-between;gap:8px;margin-top:7px;padding-top:7px;border-top:1px dashed #dfe1e6;font-size:12px}.ps-foot a{color:#167a8c;font-weight:800}
.btn.plan-next{width:100%;margin-top:16px;background:#167a8c;color:#fff;height:54px;font-size:16px;border:0;border-radius:14px;font-weight:800}.btn.plan-done{width:100%;margin-top:8px;background:#fff;color:#167a8c;border:1.5px solid #167a8c;height:50px;font-size:15px;border-radius:14px;font-weight:800}`;document.head.appendChild(st);
})();

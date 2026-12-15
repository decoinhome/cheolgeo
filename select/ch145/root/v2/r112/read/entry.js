/* r112_read — 화면별 과거 px/rem 규칙의 실제 계산값에 최소 기준을 적용한다.
   큰 제목은 유지한다. DOM 내용·권한·저장·전송은 바꾸지 않으며 같은 출처 iframe만 연결한다. */
(()=>{'use strict';if(window.R112Read)return;
 const docs=new WeakMap(),frames=new WeakSet(),CSS='root/v2/r112/read/read.css';
 const controls='button,a[href],summary,[role=button],[onclick],input:not([type=hidden]),select,textarea';
 const skip='script,style,noscript,canvas,option';
 const rgb=v=>{const m=v.match(/^rgba?\(([^)]+)\)$/);if(!m)return null;const a=m[1].split(/[, /]+/).filter(Boolean).map(Number);return[a[0],a[1],a[2],a[3]??1];};
 const over=(a,b)=>a.slice(0,3).map((v,i)=>v*a[3]+b[i]*(1-a[3]));
 const lum=c=>c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
 const contrast=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
 function improve(doc,root){
  if(!root?.isConnected)return;const win=doc.defaultView,targets=new Set(),walk=doc.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
  while(n=walk.nextNode()){const parent=n.parentElement||n.getRootNode()?.host;if(n.textContent.trim()&&parent&&!parent.closest(skip))targets.add(parent);}
  if(root.matches?.(controls))targets.add(root);for(const el of root.querySelectorAll?.(controls)||[])targets.add(el);
  const backgrounds=new WeakMap();
  const background=el=>{if(!el)return{color:[255,255,255],image:false,opacity:1};if(backgrounds.has(el))return backgrounds.get(el);const parent=background(el.parentElement||el.getRootNode()?.host),s=win.getComputedStyle(el),c=rgb(s.backgroundColor),value={color:c?over(c,parent.color):parent.color,image:c?.[3]===1?false:parent.image,opacity:parent.opacity*Number(s.opacity)};value.image||=s.backgroundImage!=='none';backgrounds.set(el,value);return value;};
  for(const el of targets){const s=win.getComputedStyle(el);if(s.display==='none'||s.visibility==='hidden')continue;
   let size=parseFloat(s.fontSize);
   // 두 채팅 단추는 가상 요소로 표시하고 원래 글자를 접근성 이름으로 쓴다.
   if(size!==0||!el.matches('#compose #ai-compose, #compose .chat-send')){
    if(size<16){el.style.setProperty('font-size','16px','important');size=16;}
    const line=parseFloat(win.getComputedStyle(el).lineHeight);if(!Number.isFinite(line)||line<size*1.5-.01)el.style.setProperty('line-height','1.5','important');
   }
   if(el.matches(controls)){
    if(el.namespaceURI==='http://www.w3.org/2000/svg'&&el.tagName.toLowerCase()==='g'){
     const r=el.getBoundingClientRect(),m=el.getScreenCTM();if(m&&(r.width<43.99||r.height<43.99)){const b=el.getBBox(),sx=Math.hypot(m.a,m.b)||1,sy=Math.hypot(m.c,m.d)||1,w=Math.max(b.width,44.1/sx),h=Math.max(b.height,44.1/sy),hit=el.querySelector('[data-r112-hit]')||doc.createElementNS(el.namespaceURI,'rect');hit.dataset.r112Hit='';hit.setAttribute('x',b.x+(b.width-w)/2);hit.setAttribute('y',b.y+(b.height-h)/2);hit.setAttribute('width',w);hit.setAttribute('height',h);hit.setAttribute('fill','transparent');hit.setAttribute('pointer-events','all');if(!hit.isConnected)el.prepend(hit);}
    }
    const cs=win.getComputedStyle(el);if(cs.display==='inline')el.style.setProperty('display','inline-flex','important');
    if(parseFloat(cs.minWidth)<44||cs.minWidth==='auto')el.style.setProperty('min-width','44px','important');
    if(parseFloat(cs.minHeight)<44||cs.minHeight==='auto')el.style.setProperty('min-height','44px','important');
    if(el.getBoundingClientRect().width<43.99&&el.style.flexShrink!=='0')el.style.setProperty('flex-shrink','0','important');
   }
   // 구판 도구의 고정 회색/빨강을 실제 바탕에 대조한다. 그림·원단 색은 바꾸지 않는다.
   if(el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})){const bg=background(el),fg=rgb(s.color);if(fg&&!bg.image){fg[3]*=bg.opacity;if(contrast(over(fg,bg.color),bg.color)<4.5){
    const red=fg[0]>fg[1]*1.25&&fg[0]>fg[2]*1.1,green=fg[1]>fg[0]*1.15&&fg[1]>fg[2]*1.05;
    const candidates=red?[[179,38,30],[255,138,128]]:green?[[27,110,63],[127,211,162]]:[];candidates.push([33,33,33],[242,242,243],[0,0,0],[255,255,255]);
    const chosen=candidates.find(c=>contrast(over([...c,bg.opacity],bg.color),bg.color)>=4.5);if(chosen)el.style.setProperty('color',`rgb(${chosen.join(',')})`,'important');
   }}}
  }
  for(const el of root.querySelectorAll?.('*')||[])if(el.shadowRoot){docs.get(doc)?.shadow(el.shadowRoot);improve(doc,el.shadowRoot);}
 }
 function bind(doc){if(!doc?.body||docs.has(doc))return;if(doc.defaultView!==window&&doc.defaultView.R112Read)return;
  if(doc.defaultView!==window&&doc.querySelector('script[data-r210-read-after-paint]'))return;
  if(doc.location.pathname==='/games/studio/face-pop.html')doc.documentElement.dataset.r112ReadPage='face-pop';
  const link=doc.querySelector(`link[href="${CSS}"]`)||doc.createElement('link');link.rel='stylesheet';link.href=CSS;if(!link.isConnected)doc.head.append(link);
  let pending=new Set(),scheduled=false,running=false;const shadows=new WeakSet();
  const scanFrames=()=>{for(const frame of doc.querySelectorAll('iframe')){
   const attach=()=>{try{const child=frame.contentDocument;if(child?.location.origin===location.origin)bind(child);}catch{}};
   if(!frames.has(frame)){frames.add(frame);frame.addEventListener('load',attach);}attach();
  }};
  const flush=()=>{
   if(running)return;running=true;scheduled=false;
   collect(observer.takeRecords());
   const roots=[...pending];pending.clear();
   try{
    for(const r of roots)if(r.isConnected&&!roots.some(p=>p!==r&&p.contains(r)))improve(doc,r);
    // 이미 조정한 요소의 스타일 변경으로 다음 전체 측정을 예약하지 않는다.
    observer.takeRecords();
    scanFrames();
   }finally{running=false;}
  };
  const queue=root=>{if(!root||root.closest?.(skip))return;pending.add(root);if(!scheduled&&!running){scheduled=true;doc.defaultView?.requestAnimationFrame(flush);}};
  const collect=records=>{for(const m of records){if(m.type==='characterData')queue(m.target.parentElement||m.target.getRootNode()?.host);else if(m.type==='attributes')queue(m.target.closest?.('g[onclick],g[role=button]')||m.target);else{queue(m.target);for(const n of m.addedNodes)queue(n.nodeType===1?n:n.parentElement||n.getRootNode()?.host);}}};
  const observer=new MutationObserver(collect);
  observer.observe(doc.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','style','hidden','open','data-theme','viewBox','transform','width','height']});
  const observeOptions={childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','style','hidden','open','data-theme','viewBox','transform','width','height']};
  docs.set(doc,{flush:()=>{pending.add(doc.body);flush();},shadow(root){if(!shadows.has(root)){shadows.add(root);observer.observe(root,observeOptions);}}});doc.defaultView.R112Read={flush:()=>docs.get(doc).flush(),prepare:root=>{if(root?.ownerDocument===doc&&root.isConnected)improve(doc,root);}};
  link.addEventListener('load',()=>queue(doc.body));doc.fonts?.ready.then(()=>queue(doc.body));queue(doc.body);flush();
 }
 window.R112Read={flush:()=>docs.get(document)?.flush()};
 if(document.body)bind(document);else document.addEventListener('DOMContentLoaded',()=>bind(document),{once:true});
})();

/* © 주식회사 데코인홈. v32 r330 7) 모델하우스 폰 화면 '원단·색으로 시공 사례 찾기' 접기(공통 층, 원본 ours/ 는 고치지 않음).
   폰(760px 이하): 처음엔 제목 + 검색 칸만. [펼치기]·검색·칸 안으로 초점이 오면 펼친다.
   검색 칸이 사진 스크롤 칸(.page) 밖(body 격자)에 붙은 화면이면 사진 칸이 줄어들므로 검색 칸까지 접는다(제목 + 펼치기만). */
(() => {
  'use strict';
  if (window.DecoR330Fold) return;
  const phone = matchMedia('(max-width: 760px)');
  function setOpen(sec, open) {
    sec.classList.toggle('r330-open', open);
    const b = sec.querySelector(':scope > .r330-fold-btn');
    if (b) { b.textContent = open ? '접기' : '펼치기'; b.setAttribute('aria-expanded', String(open)); }
  }
  function fold(sec) {
    if (sec.dataset.r330Fold) return;
    sec.dataset.r330Fold = '1';
    sec.classList.add('r330-fold');
    if (sec.parentElement === document.body) sec.classList.add('r330-tight');
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'r330-fold-btn'; b.setAttribute('aria-controls', sec.id || 'fabric-search');
    b.addEventListener('click', () => setOpen(sec, !sec.classList.contains('r330-open')));
    sec.querySelector(':scope > h2')?.after(b);
    sec.addEventListener('submit', () => setOpen(sec, true), true);
    sec.addEventListener('focusin', e => { if (!e.target.closest('.r330-fold-btn') && !e.target.closest('.c2f-form')) setOpen(sec, true); });
    setOpen(sec, location.hash === '#' + sec.id);
  }
  function scan() { if (phone.matches) for (const sec of document.querySelectorAll('section.c2f')) fold(sec); }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  phone.addEventListener?.('change', scan);
  addEventListener('hashchange', () => { const sec = document.querySelector('section.c2f.r330-fold'); if (sec && location.hash === '#' + sec.id) setOpen(sec, true); });
  scan();
  window.DecoR330Fold = { scan, setOpen };
})();

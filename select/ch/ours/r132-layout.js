(() => {
  'use strict';
  const content = document.querySelector('.page');
  if (!content) return;
  // 하단 메뉴 높이를 스크롤 영역에서 빼고, 평면도 코드의 사진 위치 이동은 유지한다.
  window.scrollBy = (...args) => {
    if (!content.querySelector('.pm-picking:not([hidden])')) content.scrollBy(...args);
  };
  let switchAt = -Infinity;
  document.addEventListener('click', event => {
    if (event.target.closest('.pmsw button:not(.on)')) switchAt = performance.now();
    const expand = event.target.closest('.pmm-hd button');
    const transition = switchAt;
    const delay = 90 - (performance.now() - transition);
    if (!expand || delay <= 0) return;
    // 제품 전환 직후에는 원본이 방을 복원한 뒤 마지막에 누른 평면도를 연다.
    event.stopImmediatePropagation();
    setTimeout(() => {
      if (switchAt === transition && expand.isConnected && !expand.closest('[hidden]')) expand.click();
    }, Math.ceil(delay) + 1);
  }, true);
  if (window.parent !== window) {
    document.querySelector('.r132-return')?.setAttribute('hidden', '');
  }
  const firstPhoto = document.querySelector('#cStage img.s-base');
  const revealShadows = () => { document.documentElement.dataset.r172PhotoReady = '1'; };
  if (matchMedia('(max-width:760px)').matches && firstPhoto?.getAttribute('src')) firstPhoto.decode().then(revealShadows, revealShadows);
  else revealShadows();
})();

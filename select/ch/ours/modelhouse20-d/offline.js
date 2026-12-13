(() => {
  'use strict';

  if (!isSecureContext || !('serviceWorker' in navigator)) return;
  const root = new URL('../..', document.currentScript.src);
  const worker = new URL('ours/model3/m20d-offline-worker.js', root);
  const targets = '#m20c-first-photo, .stage .s-base, #gView .slide img, .m20-tour-view .slide img, ' +
    '.m20b-room-picture img, .zv170[open] .zv170-content img';
  const status = document.createElement('p');
  status.className = 'm20d-connection';
  status.setAttribute('role', 'status');
  status.hidden = true;
  const message = document.createElement('span');
  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'm20b-button';
  open.textContent = '마지막으로 본 사진 열기';
  open.hidden = true;
  open.onclick = () => { location.href = new URL('?last-photo=1', root).href; };
  status.append(message, document.createElement('br'), open);
  document.querySelector('#p-curtain .ops')?.before(status);
  let active, next, previous, timer;

  function signal() {
    status.hidden = navigator.onLine;
    if (!status.hidden) message.textContent = '연결이 끊겼어요.';
    open.hidden = !active;
  }

  function remember(image) {
    if (image.matches('.zv170-content img') && !image.closest('dialog')?.open) return;
    const { width, height, bottom, top, left, right } = image.getBoundingClientRect();
    if (!width || !height || bottom < 0 || top > innerHeight || right < 0 || left > innerWidth ||
        !image.complete || !image.naturalWidth) return;
    const url = image.currentSrc;
    if (!url.startsWith(root.href) || next === url) return;
    next = url;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (active && next !== previous && navigator.onLine) {
        active.postMessage({ type: 'm20d-room-photo', url: next });
        previous = next;
      }
    }, 350);
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) remember(entry.target);
  }, { threshold: 0.5 });
  const watch = () => document.querySelectorAll(targets).forEach(image => observer.observe(image));
  document.addEventListener('load', event => { if (event.target.matches?.(targets)) remember(event.target); }, true);
  window.addEventListener('offline', signal);
  window.addEventListener('online', () => {
    signal();
    next = previous = null;
    document.querySelectorAll(targets).forEach(remember);
  });
  new MutationObserver(watch).observe(document.body, { childList: true, subtree: true });
  signal();
  watch();
  void navigator.serviceWorker.register(worker, { scope: root.pathname }).then(() => navigator.serviceWorker.ready).then(registration => {
    if (registration.scope !== root.href) return;
    active = registration.active;
    signal();
    if (next) {
      active?.postMessage({ type: 'm20d-room-photo', url: next });
      previous = next;
    } else document.querySelectorAll(targets).forEach(remember);
  }).catch(() => {});
})();

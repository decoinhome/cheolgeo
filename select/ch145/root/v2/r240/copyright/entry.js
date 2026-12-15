/* © 2026 주식회사 데코인홈. 모든 권리 보유. */
(function mount(version) {
  'use strict';
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => mount(version), { once: true });
    return;
  }
  const stylesheet = document.querySelector('link[data-copyright-style]');
  if (stylesheet) stylesheet.media = 'all';
  const notice = document.querySelector('meta[name="copyright"]')?.content;
  if (!notice) return;

  function footer() {
    const node = document.createElement('footer');
    node.className = 'decoin-copyright';
    node.textContent = notice;
    return node;
  }

  if (document.documentElement.hasAttribute('data-messenger-shell')) {
    for (const id of ['lf', 'sf']) document.getElementById(id)?.append(footer());
    const list = document.getElementById('list');
    if (!list) return;

    const info = document.createElement('button');
    info.type = 'button';
    info.className = 'decoin-info-button';
    info.textContent = '정보';
    info.addEventListener('click', () => {
      const dialog = document.createElement('dialog');
      dialog.className = 'decoin-info-dialog';
      dialog.setAttribute('aria-labelledby', 'decoin-info-title');
      const title = document.createElement('h2');
      title.id = 'decoin-info-title';
      title.textContent = '데코인홈 메신저 정보';
      const build = document.createElement('p');
      build.textContent = '판 번호 ' + version;
      const actions = document.createElement('form');
      actions.method = 'dialog';
      const close = document.createElement('button');
      close.textContent = '닫기';
      actions.append(close);
      dialog.append(title, build, footer(), actions);
      document.body.append(dialog);
      dialog.addEventListener('close', () => {
        dialog.remove();
        info.focus();
      }, { once: true });
      dialog.showModal();
    });

    function mountInfo() {
      const links = list.querySelector('#moreLinks');
      const header = document.querySelector('#side > header');
      if (links && header && info.parentElement !== header) header.append(info);
      if (!links) info.remove();
    }
    new MutationObserver(mountInfo).observe(list, { childList: true, subtree: true });
    mountInfo();
    return;
  }

  const page = document.querySelector('body > .page');
  (page || document.body).append(footer());
  if (!/^\/modelhouse\/(?:e\/)?customer(?:\/|$)/i.test(location.pathname)) return;
  const photo = 'img, canvas, [style*="background-image"]';
  for (const event of ['contextmenu', 'dragstart']) {
    document.addEventListener(event, e => {
      if (e.target instanceof Element && e.target.closest(photo)) e.preventDefault();
    }, true);
  }
})(document.currentScript.dataset.version);

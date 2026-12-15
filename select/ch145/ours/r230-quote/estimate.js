document.addEventListener('m20c-ready', () => {
  'use strict';

  const page = document.querySelector('.page');
  const guide = document.querySelector('dialog[aria-labelledby="r171-guide-title"]');
  const timing = guide?.querySelector('.m20c-timing');
  const copy = document.getElementById('m20c-resources')?.dataset;
  if (!page || !timing || !copy?.estimateLabel || !copy.estimateFallback) return;

  const endpoint = '/api/v2/r125/customer/estimate?';
  const layoutIds = { '59A': '25a', '59B': '25b', 72: '29', '84A': '34a', '84B': '34b', 114: '40', 161: '48' };
  const roomIds = { 거실: 'living', 안방: 'main', '침실 2': 'small', '침실 3': 'entry', '주방·식당': 'kitchen',
    드레스룸: 'dress', 다용도실: 'laundry', 알파룸: 'alpha', 서재: 'study' };
  const productIds = {
    chiffon: 'chiffon', linen: 'linen', blackout: 'jiyeon-blackout', nonblackout: 'jiyeon-nonblackout',
    shape: 'jiyeon-shape', double: 'jiyeon-double', hotel: 'jiyeon-hotel', combi: 'jiyeon-combi',
    wood: 'wood', aluminum: 'aluminum', honeycomb: 'honeycomb', roller: 'jiyeon-roller', motor: 'jiyeon-motor'
  };
  const money = new Intl.NumberFormat('ko-KR');
  const explicitRoom = new WeakMap();
  const box = document.createElement('div');
  box.className = 'r230-estimate';
  const title = document.createElement('strong');
  title.textContent = copy.estimateLabel;
  const amount = document.createElement('output');
  amount.setAttribute('aria-label', title.textContent);
  box.append(title, amount);
  const timingFallback = timing.textContent;

  function display(target, fallback, toText, currentQuery) {
    let current;
    let controller;
    let timer;

    function reset() {
      controller?.abort();
      clearTimeout(timer);
      if (target.textContent !== fallback) target.textContent = fallback;
    }

    function sync(force = false) {
      const query = navigator.onLine && !document.hidden ? currentQuery() : '';
      if (current === query && !force) return;
      reset();
      current = query;
      if (!query || !/^\/modelhouse\//u.test(location.pathname)) return;   // v145: 서버 밖(GitHub 미리보기)에서는 금액 서버가 없어 '상담 때 안내' 그대로
      const task = controller = new AbortController();
      timer = setTimeout(async () => {
        const started = performance.now();
        try {
          const reply = await fetch(endpoint + query, { signal: task.signal, cache: 'no-store', credentials: 'omit' });
          if (!reply.ok) return;
          const data = await reply.json();
          if (task.signal.aborted || !navigator.onLine || document.hidden || currentQuery() !== query) return;
          const text = data.available === true && toText(data);
          const lifetime = data.freshForMs - (performance.now() - started);
          if (!text || !Number.isSafeInteger(data.freshForMs) || data.freshForMs > 30_000 || lifetime <= 0) return;
          target.textContent = text;
          timer = setTimeout(() => sync(true), lifetime);
        } catch {
          // The fallback stays visible when the lookup is unavailable.
        }
      }, 100);
    }

    return { sync, suspend() { current = undefined; reset(); } };
  }

  const activePanel = () => page.querySelector('[data-panel="curtain"]:not([hidden]), [data-panel="blind"]:not([hidden])');
  function selection() {
    const panel = activePanel();
    const strip = panel?.querySelector('.pmm');
    if (strip && strip.nextElementSibling !== box) strip.after(box);
    box.hidden = !strip || panel.classList.contains('pm-picking');
    if (box.hidden) return '';
    const plan = window.PLANMAP?.[Number(strip.querySelector('select')?.value)];
    const layout = layoutIds[plan?.id];
    const selected = [...strip.querySelectorAll('.pmm-rooms .on')].map(button => button.textContent.trim());
    const chosen = explicitRoom.get(panel);
    const room = roomIds[selected.length === 1 ? selected[0] : chosen?.layout === layout && selected.includes(chosen.name) ? chosen.name : ''];
    const description = panel.querySelector(panel.dataset.panel === 'blind' ? '#bDesc' : '#cDesc');
    const product = productIds[description?.dataset.product];
    return layout && room && product ? new URLSearchParams({ layout, room, product }).toString() : '';
  }

  function formattedRange({ min, max }) {
    if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || min < 1 || max < min) return '';
    return min === max ? `${money.format(min)}원` : `${money.format(min)}원 ~ ${money.format(max)}원`;
  }

  const price = display(amount, copy.estimateFallback, formattedRange, selection);
  const period = display(timing, timingFallback, ({ text }) => typeof text === 'string' && text, () => guide.open ? 'guide=1' : '');

  page.addEventListener('click', event => {
    const target = event.target.closest('.pmm-rooms button, .pmm-map .pmm-dot, .pm-hs, .pmsw button');
    if (!target) return;
    const panel = target.closest('[data-panel]');
    const strip = panel?.querySelector('.pmm');
    if (!strip) return;
    if (target.matches('.pmsw button')) {
      const next = document.getElementById('p-' + target.dataset.k);
      if (next && next !== panel) explicitRoom.delete(next);
      return;
    }
    const layout = layoutIds[window.PLANMAP?.[Number(strip.querySelector('select').value)]?.id];
    const name = target.matches('.pmm-rooms button') ? target.textContent.trim() : target.getAttribute('aria-label')?.replace(/ 사진 보기$/, '');
    explicitRoom.set(panel, { layout, name });
  }, true);

  page.addEventListener('change', event => {
    if (!event.target.matches('.pmm select')) return;
    explicitRoom.delete(event.target.closest('[data-panel]'));
    price.sync();
  });

  new MutationObserver(changes => {
    if (changes.some(({ target }) => target.matches?.('[data-panel], .pmm-rooms, #cDesc, #bDesc'))) price.sync();
  }).observe(page, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden', 'data-product'] });
  new MutationObserver(() => period.sync(true)).observe(guide, { attributes: true, attributeFilter: ['open'] });

  function refresh() { price.sync(true); period.sync(true); }
  function suspend() { price.suspend(); period.suspend(); }
  window.addEventListener('offline', suspend);
  window.addEventListener('online', refresh);
  window.addEventListener('pagehide', suspend);
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', () => document.hidden ? suspend() : refresh());
  refresh();
}, { once: true });

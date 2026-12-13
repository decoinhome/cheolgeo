(() => {
  'use strict';

  const panel = document.getElementById('p-compare');
  const slider = document.getElementById('ba');
  const before = document.getElementById('baB');
  const after = document.getElementById('baAimg');
  const caption = document.getElementById('kCap');
  const products = document.getElementById('kCases');
  const overlay = document.createElement('div');
  overlay.className = 'stage wide issim r200-compare-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.hidden = true;
  after.after(overlay);

  panel.querySelector('.hint').textContent = '제품을 고른 뒤 가운데 막대를 좌우로 움직여 보세요.';
  slider.querySelector('.lb.l').textContent = '전';
  const afterLabel = slider.querySelector('.lb.r');
  slider.querySelector('.lb.mid').hidden = true;
  slider.hidden = true;
  caption.setAttribute('role', 'status');
  slider.before(caption);

  const chooseCase = document.createElement('button');
  chooseCase.className = 'btn2 r200-case-choice';
  chooseCase.type = 'button';
  chooseCase.textContent = '입힌 사례';
  chooseCase.hidden = true;
  products.before(chooseCase);

  const photoPairs = new Map();
  const approvedPairs = new Set((panel.dataset.approvedPairs || '').split(',').filter(Boolean));
  const selections = new Map();
  const productPreviews = {
    wood: ['wood-cmp-before', 'wood-cmp-after'],
    blackout: ['blackout-open', 'blackout-closed'],
    linen: ['linen3-open', 'linen3-close']
  };
  let applied, displayed, lastProduct, revision = 0;
  let resetPosition;

  async function load(src) {
    const image = new Image();
    image.src = src;
    await image.decode();
    return image;
  }

  function pairFor(id) {
    if (!approvedPairs.has(id)) return null;
    if (!photoPairs.has(id)) {
      const path = 'ours/r200-pairs/' + id;
      photoPairs.set(id, Promise.all([load(path + '-before.jpg'), load(path + '-after.jpg')]).catch(() => null));
    }
    return photoPairs.get(id);
  }

  function start(message) {
    slider.hidden = true;
    overlay.hidden = true;
    overlay.replaceChildren();
    after.hidden = false;
    after.style.filter = '';
    caption.textContent = message;
    delete slider.dataset.comparison;
    return ++revision;
  }

  function show(first, second, type, message) {
    before.src = first.src;
    before.alt = type === 'photo' ? '시공 전 사진' : '적용 전 모습';
    if (second) {
      after.src = second.src;
      after.alt = type === 'photo' ? '시공 후 사진' : '적용 후 참고 모습';
    } else {
      after.hidden = true;
      after.removeAttribute('src');
    }
    slider.style.aspectRatio = `${first.naturalWidth} / ${first.naturalHeight}`;
    slider.style.setProperty('--r200-ratio', first.naturalWidth / first.naturalHeight);
    const labels = { photo: ['전', '후'], example: ['열림', '닫힘'], applied: ['적용 전', '적용 후'] }[type];
    slider.querySelector('.lb.l').textContent = labels[0];
    afterLabel.textContent = labels[1];
    slider.dataset.comparison = type;
    caption.textContent = message;
    resetPosition?.(50);
    slider.hidden = false;
  }

  function activeCase() {
    return applied && window.R132Scene?.active(applied.kind) === applied.id ? applied : null;
  }

  function updateCaseButton() {
    chooseCase.hidden = !activeCase()?.snapshot;
    chooseCase.setAttribute('aria-pressed', String(displayed === activeCase() && !!displayed));
    if (displayed?.id && displayed !== activeCase() && lastProduct) product(...lastProduct);
  }

  async function product(id, name, simulation, reset) {
    lastProduct = [id, name, simulation, reset];
    resetPosition = reset;
    displayed = { name };
    updateCaseButton();
    const request = start('전후 사진을 확인하고 있어요.');
    const pair = await pairFor(id);
    if (request !== revision) return;
    if (pair) {
      show(...pair, 'photo', `${name} · 실제 시공 전후 사진`);
      return;
    }
    const files = productPreviews[id] || [id + '-open', simulation?.outer?.img || simulation?.closeImg || id];
    try {
      const images = await Promise.all(files.map(file => load(`img/curtain/sim/${file}.jpg`)));
      if (request === revision) {
        if (id === 'blackout') after.style.filter = 'brightness(.34)';
        show(...images, 'example', `${name} · 등록된 전후 사진이 없어 제품의 열고 닫은 모습을 참고용으로 보여 드려요.`);
      }
    } catch {
      if (request === revision) caption.textContent = `${name} · 지금 볼 수 있는 전후 사진이 없어요. 다른 제품을 골라 보세요.`;
    }
  }

  function showApplied() {
    const current = activeCase();
    if (!current?.snapshot) return;
    start('');
    displayed = current;
    for (const button of products.querySelectorAll('button')) button.classList.remove('on');
    updateCaseButton();
    const { room, copy } = current.snapshot;
    overlay.append(copy);
    overlay.hidden = false;
    show(room, null, 'applied', `${current.name} · 사진 ${current.number} · 같은 방에 사례를 입힌 체험 화면입니다.`);
    // The original range handler is active even when a pending product photo was skipped.
    slider.style.setProperty('--pos', '50%');
    document.getElementById('baRange').value = '50';
  }

  function tilesReady(source, photo) {
    const tiles = [...source.querySelectorAll('[data-tile]')].filter(node =>
      node.dataset.tile.includes(`/ours/model3/photos/${photo}|`) && node.getClientRects().length);
    const ready = () => tiles.every(tile => tile.dataset.tileReady === tile.dataset.tile);
    if (ready()) return Promise.resolve(true);
    return new Promise(resolve => {
      const observer = new MutationObserver(() => { if (ready()) finish(true); });
      observer.observe(source, { subtree: true, attributes: true, attributeFilter: ['data-tile-ready'] });
      const timeout = setTimeout(() => finish(false), 4000);
      function finish(result) {
        clearTimeout(timeout);
        observer.disconnect();
        resolve(result);
      }
    });
  }

  async function openCase(stage) {
    applied = selections.get(stage.id === 'cStage' ? 'curtain' : 'blind');
    const current = activeCase();
    const source = stage.querySelector('.simv');
    const room = source?.querySelector('.s-base');
    if (!current || !room) return false;
    try { await room.decode(); } catch { return false; }
    if (!await tilesReady(source, current.photo) || activeCase() !== current || stage.closest('[hidden]')) return false;
    const copy = source.cloneNode(true);
    for (const node of copy.querySelectorAll('[id]')) node.removeAttribute('id');
    const images = [...source.querySelectorAll('img')];
    copy.querySelectorAll('img').forEach((image, index) => {
      if (!images[index].currentSrc || images[index].style.display === 'none') return;
      image.removeAttribute('srcset');
      image.src = images[index].currentSrc;
      image.loading = 'eager';
    });
    current.snapshot = { room: { src: room.currentSrc, naturalWidth: room.naturalWidth, naturalHeight: room.naturalHeight }, copy };
    document.querySelector('.cmenu [data-go="compare"]').click();
    showApplied();
    panel.scrollIntoView({ block: 'start' });
    document.getElementById('baRange').focus({ preventScroll: true });
    return true;
  }

  chooseCase.onclick = showApplied;
  document.addEventListener('r132-case-change', updateCaseButton);
  window.DecoModelComparison = {
    product,
    openCase,
    select(kind, selection) {
      if (selection) {
        const entry = { kind, ...selection };
        selections.set(kind, entry);
        if (applied?.kind === kind) applied = entry;
      } else {
        selections.delete(kind);
        if (applied?.kind === kind) applied = null;
      }
      updateCaseButton();
    },
    consultationProduct() {
      if (!panel.hidden) return displayed?.name || '';
      const kind = document.getElementById('p-blind').hidden ? 'curtain' : 'blind';
      const current = selections.get(kind);
      return current && window.R132Scene?.active(kind) === current.id ? current.name : '';
    }
  };
})();

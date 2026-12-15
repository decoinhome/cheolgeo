(() => {
  'use strict';

  const catalogURL = new URL('../model3/catalog.json', document.currentScript.src);
  const photoURL = name => new URL('photos/' + name, catalogURL).href;
  const photoName = /^(?:case_\d{4}|[a-f\d]{16})\.jpg$/;
  const reference = /^\d{4}:\d{1,3}$/;
  const storageKey = 'decoin:modelhouse:choices:v1';
  const caseId = key => key.slice(0, 4);
  const records = new Map();
  let catalog;
  let dialog;
  let state = readStorage();

  function readStorage() {
    try {
      const raw = JSON.parse(localStorage.getItem(storageKey));
      const keys = value => Array.isArray(value) ? [...new Set(value.filter(key => typeof key === 'string' && reference.test(key)))] : [];
      const favorites = keys(raw?.favorites);
      const selected = [...new Map(keys(raw?.selected).filter(key => favorites.includes(key))
        .map(key => [caseId(key), key])).values()].slice(0, 3);
      return { favorites, selected };
    } catch { return { favorites: [], selected: [] }; }
  }

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function button(text, action, className = 'm20b-button') {
    const node = element('button', text, className);
    node.type = 'button';
    node.onclick = action;
    return node;
  }

  function addRecord(id, title, number, name) {
    if (!/^\d{4}$/.test(id) || !title || !photoName.test(name)) return;
    const key = `${id}:${number}`;
    const item = { key, id, title, number, name, src: photoURL(name) };
    records.set(key, item);
    return item;
  }

  function loadCatalog() {
    catalog ||= fetch(catalogURL).then(response => {
      if (!response.ok) throw Error('사례 목록을 불러오지 못했습니다.');
      return response.json();
    }).then(cards => {
      for (const card of cards) card.photos.forEach((name, index) => addRecord(card.id, card.title, (card.photoNumbers?.[index] || index + 1), name));
    }).catch(error => { catalog = undefined; throw error; });
    return catalog;
  }

  async function resolve(keys) {
    if (keys.some(key => !records.has(key))) await loadCatalog();
    return keys.map(key => records.get(key)).filter(Boolean);
  }

  function refreshCounts() {
    for (const trigger of document.querySelectorAll('.m20b-open')) {
      trigger.textContent = `즐겨찾기·비교함 (${state.favorites.length})`;
    }
  }

  function update(message, focus) {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { message += ' 이 화면을 닫으면 선택이 지워질 수 있어요.'; }
    refreshCounts();
    if (dialog?.open) {
      paint();
      dialog.querySelector('.m20b-status').textContent = message;
      if (focus) (document.getElementById(focus) || dialog.querySelector('.m20b-close')).focus({ preventScroll: true });
    }
    return message;
  }

  function toggleFavorite(item) {
    const { key } = item;
    if (state.favorites.includes(key)) {
      state.favorites = state.favorites.filter(value => value !== key);
      state.selected = state.selected.filter(value => value !== key);
      return update('즐겨찾기에서 뺐어요.', 'm20b-choice-' + key);
    }
    state.favorites.push(key);
    if (state.selected.length < 3 && !state.selected.some(value => caseId(value) === item.id)) {
      state.selected.push(key);
      return update('즐겨찾기와 비교함에 담았어요.');
    }
    return update('즐겨찾기에 담았어요. 비교함에서 선택을 바꿀 수 있어요.');
  }

  function toggleSelected(item, checked) {
    const { key } = item;
    const previous = state.selected.find(value => caseId(value) === item.id);
    if (checked && !previous && state.selected.length >= 3) {
      const input = document.getElementById('m20b-choice-' + key);
      input.checked = false;
      dialog.querySelector('.m20b-status').textContent = '비교함에 3개가 있어요. 하나를 빼고 다시 골라 주세요.';
      return;
    }
    if (!checked) state.selected = state.selected.filter(value => value !== key);
    else if (previous) state.selected = state.selected.map(value => value === previous ? key : value);
    else state.selected.push(key);
    update(checked ? '조합에 담았어요.' : '조합에서 뺐어요.', 'm20b-choice-' + key);
  }

  function connectViewer() {
    const zoom = window.DecoModelZoom;
    if (!zoom) return;
    const openGallery = zoom.openGallery;
    let active;
    let favorite, feedback;

    function reflect() {
      if (!active) return;
      const number = Number(active.count.textContent.split('/')[0]);
      const item = active.items[number - 1];
      const saved = item && state.favorites.includes(item.key);
      const loaded = item && active.dialog.querySelector('.zv170-content img')?.src === item.src;
      favorite.disabled = !loaded;
      favorite.textContent = saved ? '즐겨찾기 해제' : '☆ 즐겨찾기';
      favorite.setAttribute('aria-pressed', String(Boolean(saved)));
      active.item = item;
    }

    zoom.openGallery = options => {
      const opened = openGallery.call(zoom, options);
      if (!opened) return false;
      const viewer = document.querySelector('.zv170');
      const id = options.trigger?.dataset.product;
      const items = options.photos.map((photo, index) => {
        const name = String(photo.src).split('/').pop();
        return photo.src === photoURL(name) ? addRecord(id, options.title, photo.number || index + 1, name) : undefined;
      });
      if (!favorite && items.some(Boolean)) {
        favorite = button('☆ 즐겨찾기', () => {
          feedback.textContent = toggleFavorite(active.item);
          reflect();
        }, 'm20b-zoom-favorite');
        viewer.querySelector('.zv170-controls').append(favorite);
        feedback = element('span', '', 'm20b-visually-hidden');
        feedback.setAttribute('role', 'status');
        viewer.querySelector('.zv170-footer').append(feedback);
        const count = viewer.querySelector('.zv170-count');
        new MutationObserver(() => {
          if (active && active.item !== active.items[Number(count.textContent.split('/')[0]) - 1]) feedback.textContent = '';
          reflect();
        }).observe(count, { childList: true, characterData: true, subtree: true });
        new MutationObserver(reflect).observe(viewer.querySelector('.zv170-content'), { childList: true });
        new MutationObserver(() => {
          if (viewer.open) return;
          active = undefined;
          favorite.hidden = true;
          feedback.textContent = '';
        }).observe(viewer, { attributes: true, attributeFilter: ['open'] });
        window.addEventListener('storage', event => { if (event.key === storageKey || event.key === null) reflect(); });
      }
      if (favorite) {
        active = items.some(Boolean) ? { dialog: viewer, count: viewer.querySelector('.zv170-count'), items } : undefined;
        favorite.hidden = !active;
        feedback.textContent = '';
        reflect();
      }
      return true;
    };
  }

  function preview(item) {
    const card = element('figure', '', 'm20b-preview');
    const image = element('img');
    image.src = item.src;
    image.alt = '';
    image.decoding = 'async';
    const caption = element('figcaption', item.title);
    caption.append(element('small', '사진 ' + item.number));
    card.append(image, caption);
    return card;
  }

  function favoriteRow(item) {
    const row = element('li', '', 'm20b-favorite-row');
    const label = element('label', '', 'm20b-choice');
    const input = element('input');
    input.type = 'checkbox';
    input.id = 'm20b-choice-' + item.key;
    input.checked = state.selected.includes(item.key);
    input.onchange = () => toggleSelected(item, input.checked);
    const title = element('span', item.title);
    title.append(element('small', '사진 ' + item.number));
    label.append(input, title);
    const remove = button('빼기', () => toggleFavorite(item));
    remove.setAttribute('aria-label', `${item.title} 사진 ${item.number} 즐겨찾기에서 빼기`);
    row.append(label, remove);
    return row;
  }

  function paint() {
    const favorites = state.favorites.map(key => records.get(key)).filter(Boolean);
    const selected = state.selected.map(key => records.get(key)).filter(Boolean);
    const choices = dialog.querySelector('.m20b-compare-grid');
    choices.dataset.columns = selected.length;
    choices.replaceChildren(...selected.map(preview));
    dialog.querySelector('.m20b-selection-note').textContent = selected.length < 2 ?
      '사진 2~3개를 고르면 나란히 볼 수 있어요.' : `${selected.length}개 사진을 비교하고 있어요.`;
    dialog.querySelector('.m20b-favorite-list').replaceChildren(...favorites.map(favoriteRow));
    dialog.querySelector('.m20b-empty').hidden = Boolean(favorites.length);
    dialog.querySelector('.m20b-download').disabled = !selected.length;
    dialog.querySelector('.m20b-consult').disabled = !selected.length;
  }

  async function refreshShelf() {
    const status = dialog.querySelector('.m20b-status');
    const retry = dialog.querySelector('.m20b-retry');
    retry.hidden = true;
    paint();
    if (state.favorites.every(key => records.has(key))) { status.textContent = ''; return; }
    status.textContent = '즐겨찾기를 불러오는 중이에요.';
    try {
      await resolve(state.favorites);
      if (!dialog.open) return;
      paint();
      status.textContent = state.favorites.some(key => !records.has(key)) ? '목록에서 내려간 사진은 표시하지 않아요.' : '';
    } catch {
      status.textContent = '즐겨찾기를 불러오지 못했어요.';
      retry.hidden = false;
    }
  }

  function openShelf() {
    if (!dialog) {
      dialog = element('dialog', '', 'm20b-dialog');
      dialog.setAttribute('aria-labelledby', 'm20b-dialog-title');
      dialog.innerHTML = `
        <header class="m20b-dialog-head"><h2 id="m20b-dialog-title">즐겨찾기·비교함</h2></header>
        <section aria-labelledby="m20b-combo-title">
          <div class="m20b-combo-head"><h3 id="m20b-combo-title">내가 고른 조합</h3><p class="m20b-selection-note"></p></div>
          <div class="m20b-compare-grid"></div><div class="m20b-shelf-actions"></div>
        </section>
        <p class="m20b-status" role="status"></p>
        <section class="m20b-favorites" aria-labelledby="m20b-favorites-title">
          <h3 id="m20b-favorites-title">즐겨찾기</h3>
          <p class="m20b-empty">사례 사진을 열고 즐겨찾기에 담아 보세요.</p>
          <ul class="m20b-favorite-list"></ul>
        </section>`;
      const close = button('닫기', () => dialog.close(), 'm20b-button m20b-close');
      close.autofocus = true;
      dialog.querySelector('header').append(close);
      const download = button('이미지 저장', () => window.ModelhousePrivacy.review(selectedItems(), download, saveImage), 'm20b-button m20b-download');
      const request = button('상담 신청', () => {
        dialog.close();
        document.querySelector('#r171-customer-actions [data-open="apply"]')?.click();
      }, 'm20b-button m20b-primary m20b-consult');
      dialog.querySelector('.m20b-shelf-actions').append(download, request);
      const retry = button('다시 불러오기', refreshShelf, 'm20b-button m20b-retry');
      dialog.querySelector('.m20b-status').after(retry);
      document.body.append(dialog);
    }
    dialog.showModal();
    refreshShelf();
  }

  function drawText(context, title, x, y, width) {
    let line = '';
    for (const word of title.split(' ')) {
      if (line && context.measureText(line + ' ' + word).width > width) {
        context.fillText(line, x, y, width);
        y += 32;
        line = '';
      }
      line += (line ? ' ' : '') + word;
    }
    context.fillText(line, x, y, width);
    return y;
  }


  const selectedItems = () => state.selected.map(key => records.get(key)).filter(Boolean);

  async function saveImage(trigger, selected, images) {
    if (trigger.getAttribute('aria-busy') === 'true') return;
    const status = dialog.querySelector('.m20b-status');
    if (!selected.length) return;
    trigger.setAttribute('aria-busy', 'true');
    status.textContent = '이미지를 준비하고 있어요.';
    try {

      const canvas = document.createElement('canvas');
      const margin = 32, width = 384, gap = 20, top = 104, height = 320;
      canvas.width = margin * 2 + width * selected.length + gap * (selected.length - 1);
      canvas.height = 596;
      const context = canvas.getContext('2d');
      context.fillStyle = '#f5eee4';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = '#29241f';
      context.font = 'bold 36px system-ui, sans-serif';
      context.fillText('내가 고른 조합', margin, 66);
      images.forEach((image, index) => {
        const x = margin + (width + gap) * index;
        context.fillStyle = '#fffdf8';
        context.fillRect(x, top, width, canvas.height - top - margin);
        const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
        const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
        context.fillStyle = '#e9dfd1';
        context.fillRect(x, top, width, height);
        context.drawImage(image, x + (width - w) / 2, top + (height - h) / 2, w, h);
        context.fillStyle = '#29241f';
        context.font = 'bold 23px system-ui, sans-serif';
        const end = drawText(context, selected[index].title, x + 16, top + height + 35, width - 32);
        context.fillStyle = '#5d4a3b';
        context.font = '19px system-ui, sans-serif';
        context.fillText('사진 ' + selected[index].number, x + 16, end + 30);
      });
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      await window.ModelhousePrivacy.checkPng(blob);
      const url = URL.createObjectURL(blob);
      const link = element('a');
      link.href = url;
      link.download = '내가-고른-조합.png';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30_000);
      status.textContent = '이미지 저장을 시작했어요.';
    } catch { status.textContent = '이미지를 만들지 못했어요. 다시 시도해 주세요.'; }
    finally { trigger.removeAttribute('aria-busy'); }
  }

  function mountTrigger(row) {
    if (!row || row.querySelector('.m20b-open')) return;
    const trigger = button(`즐겨찾기·비교함 (${state.favorites.length})`, openShelf, 'm20b-button m20b-open');
    trigger.setAttribute('aria-haspopup', 'dialog');
    row.append(trigger);
  }
  mountTrigger(document.querySelector('.r171-actions'));
  for (const panel of document.querySelectorAll('#p-curtain, #p-blind')) {
    const mount = () => mountTrigger(panel.querySelector('.m20-case-strip .cc-head'));
    mount();
    new MutationObserver(mount).observe(panel, { childList: true });
  }
  window.addEventListener('storage', event => {
    if (event.key !== storageKey && event.key !== null) return;
    state = readStorage();
    refreshCounts();
    if (dialog?.open) refreshShelf();
  });
  connectViewer();
  window.ModelhouseChoices = {
    count: () => state.selected.length,
    selected: () => resolve(state.selected.slice())
  };
})();

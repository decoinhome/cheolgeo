(() => {
  'use strict';

  const scene = window.R132Scene;
  if (!scene?.ready) return;
  const fabric = window.ModelhouseFabric;
  const experience = window.ModelhouseA;
  const comparison = window.DecoModelComparison;
  const script = document.currentScript.src;
  const base = new URL('../model3/', script);
  const asset = (folder, name) => new URL(folder + '/' + name, window.DECO_SRV_BASE ? new URL('ours/model3/', window.DECO_SRV_BASE) : base).href;   // v145: 시공 사례 사진은 데코인홈 서버에서

  const fabricNames = {
    chiffon: '쉬폰', linen: '린넨', nonblackout: '생활 커튼', blackout: '암막 원단',
    combi: '콤비', wood: '우드', aluminum: '알루미늄', honeycomb: '허니콤', roller: '롤 원단'
  };
  const specificFabrics = ['로만쉐이드', '트리플쉐이드', '유니슬랫', '버티컬', '블라인드', '롤·허니콤'];
  const colorNames = ['화이트·아이보리', '베이지·브라운', '그레이', '어두운 계열', '색감 있는 계열'];
  const axes = [['fabric', '원단 종류'], ['color', '색상 (표지 기준)'], ['light', '빛 차단'], ['pleat', '주름']];
  const pageSize = 24;
  let catalog, browser;

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function button(text, className, action) {
    const node = element('button', text, className);
    node.type = 'button';
    node.onclick = action;
    return node;
  }

  function traits(card, colorCode) {
    const text = card.title + ' ' + card.description;
    const inner = card.category === '속지';
    let material = fabricNames[card.type] || card.category;
    if (card.type === 'linen' || /린넨/.test(text)) material = '린넨';
    else if (/쉬폰/.test(text)) material = '쉬폰';
    else if (inner && !/쉬폰/.test(text)) material = '속지 원단';
    else if (specificFabrics.includes(card.category)) material = card.category;

    let light = '정보 없음';
    if (/세미\s*암막/.test(text)) light = '세미 암막';
    else if (/비암막|생활\s*차단/.test(text)) light = '생활 차단';
    else if (card.type === 'blackout' || /암막/.test(text)) light = '암막';
    else if (inner) light = '빛 비침';
    else if (card.category === '겉지(생활)') light = '생활 차단';

    const pleat = /나비\s*주름|평\s*주름|웨이브\s*주름/u.exec(text)?.[0].replace(/\s/g, '') || '정보 없음';
    return { fabric: material, color: colorNames[colorCode] || '정보 없음', light, pleat };
  }

  function json(url) {
    return fetch(url, { credentials: 'same-origin' }).then(response => {
      if (!response.ok) throw Error('사례 목록을 불러오지 못했습니다.');
      return response.json();
    });
  }

  function load() {
    catalog ||= Promise.all([
      json(new URL('catalog.json', base)),
      json(new URL('../modelhouse20-a/cover-colors.json', script)).catch(() => ({}))
    ]).then(([cards, colors]) => cards.map(card => ({ ...card, traits: traits(card, (card.photoNumbers?.[0] ?? 1) === 1 ? colors[card.id] : undefined) })))
      .catch(error => { catalog = null; throw error; });
    return catalog;
  }

  const summarize = card => Object.values(card.traits).filter(value => value !== '정보 없음').join(' · ');
  function cardButton(context, card) {
    const node = button('', 'cc-case', () => openGallery(context, card, node));
    const image = element('img');
    image.src = asset('thumbs', card.photos[0]);
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    const label = element('span');
    label.append(element('b', card.title), element('small', summarize(card)),
      element('small', card.description, 'm3-description'));
    node.title = [card.title, summarize(card), card.description].filter(Boolean).join(' · ');
    node.dataset.product = card.id;
    node.append(image, label);
    return node;
  }

  function mount(kind, stage) {
    const panel = stage.closest('[data-panel]');
    const section = element('section', '', 'cc-bar m3-strip m20-case-strip');
    section.setAttribute('aria-label', '시공 사례 입히기');
    const header = element('div', '', 'cc-head');
    const title = element('b', '시공 사례 입히기', 'cc-title');
    const status = element('span', '', 'cc-now');
    status.setAttribute('role', 'status');
    const list = element('div', '', 'cc-list');
    const colorRow = element('div', '', 'm20-colors');
    colorRow.hidden = true;
    const caption = element('b', '같은 원단 색상 체험');
    const colorList = element('div', '', 'm20-tone-list');
    colorList.setAttribute('role', 'group');
    colorList.setAttribute('aria-label', '같은 원단 다른 색');
    colorRow.append(caption, colorList);
    const context = { kind, stage, panel, status, colorRow, colorList, items: [] };
    const all = button('모든 사례', 'cc-reset m3-all', () => openBrowser(context));
    const compare = button('전후 비교', 'cc-reset m3-compare', async () => {
      compare.disabled = true;
      try {
        if (!await comparison.openCase(stage) && !compare.hidden) {
          status.textContent = '방 사진이 준비되면 전후 비교를 다시 눌러 주세요.';
        }
      } finally { compare.disabled = false; }
    });
    const reset = button('원래대로', 'cc-reset', () => {
      context.request = null;
      clearSelection(context);
      scene.clear(kind);
      reflect();
      all.focus({ preventScroll: true });
    });
    header.append(title, status, compare, reset, all);
    section.append(header, colorRow, list);
    const ops = panel.querySelector(':scope > .ops');
    const small = matchMedia('(max-width: 620px)');
    function place() {
      const next = stage.nextElementSibling;
      const anchor = small.matches && ops ? ops : next?.classList.contains('zv170-open') ? next : stage;
      if (anchor.nextElementSibling !== section) anchor.after(section);
    }
    place();
    small.addEventListener('change', () => requestAnimationFrame(place));

    function reflect() {
      let applied = context.applied;
      if (applied && scene.active(kind) !== applied.id) {
        clearSelection(context);
        applied = null;
      }
      reset.hidden = !applied;
      compare.hidden = !applied || !comparison;
      colorRow.hidden = !applied;
      section.classList.toggle('on', Boolean(applied));
      status.textContent = applied ? applied.card.title + ' · ' + applied.tone.name :
        context.items.length ? context.items.length + '개 사례' : '사례를 불러오는 중입니다.';
      if (applied) {
        for (const node of colorList.children) node.setAttribute('aria-pressed', String(node.dataset.tone === applied.tone.id));
      }
    }
    context.reflect = reflect;
    reflect();
    document.addEventListener('r132-case-change', event => {
      if (event.detail === kind) reflect();
    });
    context.fill = cards => {
      context.all = cards;
      const pick = kind === 'blind' && document.querySelector('#bTypes button.on')?.textContent.trim() || '';
      const want = { '콤비 블라인드': c => c.type === 'combi', '우드 블라인드': c => c.type === 'wood', '알루미늄 블라인드': c => c.type === 'aluminum',
        '허니콤 블라인드': c => c.type === 'honeycomb', '롤스크린': c => c.type === 'roller' && c.category !== '블라인드' }[pick];
      const same = cards.filter(card => card.kind === kind);
      const hit = want ? same.filter(want) : [];
      context.items = hit.length ? hit : same;
      if (kind === 'blind' && !context.watch) {
        context.watch = true;
        document.getElementById('bTypes')?.addEventListener('click', () => setTimeout(() => context.fill(context.all), 0));
      }
      list.replaceChildren(...context.items.slice(0, 6).map(card => cardButton(context, card)));
      reflect();
    };
    requestAnimationFrame(() => load().then(context.fill).catch(() => {
      status.textContent = '사례 목록을 불러오지 못했습니다. 모든 사례를 눌러 다시 열어 주세요.';
    }));
  }

  function clearSelection(context) {
    context.applied = null;
    experience.clearTexture(context.kind);
    comparison?.select(context.kind, null);
  }

  function buildBrowser() {
    const dialog = element('dialog', '', 'm3-browser m20-case-browser');
    const title = element('h2', '사례 고르기');
    title.id = 'm3-browser-title';
    dialog.setAttribute('aria-labelledby', title.id);
    const header = element('div', '', 'm3-browser-head');
    header.append(title, button('닫기', '', () => dialog.close()));
    const search = element('input');
    search.type = 'search';
    search.maxLength = 120;
    search.placeholder = '원단·제품 이름 찾기';
    search.setAttribute('aria-label', search.placeholder);
    search.oninput = updateFilters;

    const controls = element('div', '', 'm20-filters');
    const filters = new Map(axes.map(([key, name]) => {
      const field = element('div');
      const label = element('label', name);
      const select = element('select');
      select.id = 'm20-filter-' + key;
      label.htmlFor = select.id;
      select.dataset.filter = key;
      select.onchange = updateFilters;
      field.append(label, select);
      controls.append(field);
      return [key, select];
    }));
    const status = element('p', '', 'm3-match');
    status.setAttribute('role', 'status');
    const cards = element('div', '', 'm3-grid');
    const clear = button('조건 초기화', 'm20-clear-filters', () => {
      search.value = '';
      for (const select of filters.values()) select.value = '';
      updateFilters();
      search.focus();
    });
    const match = element('div', '', 'm20-filter-match');
    match.append(status, clear);
    const more = button('더 보기', 'm3-more', () => {
      const previous = cards.childElementCount;
      browser.limit += pageSize;
      paintMatches();
      cards.children[previous]?.focus();
    });
    dialog.append(header, search, controls, match, cards, more);
    document.body.append(dialog);
    browser = { dialog, search, filters, status, cards, more, clear };
  }

  function updateFilters() {
    if (!browser?.ready) return;
    browser.limit = pageSize;
    paintMatches();
  }

  function paintMatches() {
    const { context, search, filters, limit, status, cards, more, clear } = browser;
    const normalize = text => text.normalize('NFKC').toLocaleLowerCase().trim();
    const query = normalize(search.value);
    const values = [...filters].map(([key, select]) => [key, select.value]).filter(([, value]) => value);
    const filtered = context.items.filter(card => values.every(([key, value]) => card.traits[key] === value) &&
      normalize([card.title, card.category, card.description, summarize(card)].join(' ')).includes(query));
    status.textContent = filtered.length ? filtered.length + '개 사례' : '조건에 맞는 사례가 없습니다.';
    clear.disabled = !values.length && !query;
    cards.replaceChildren(...filtered.slice(0, limit).map(card => cardButton(context, card)));
    more.hidden = limit >= filtered.length;
  }

  async function openBrowser(context) {
    if (!browser) buildBrowser();
    const { dialog, search, filters, status, cards, more, clear } = browser;
    if (dialog.open) return;
    Object.assign(browser, { context, limit: pageSize, ready: false });
    search.value = '';
    for (const select of filters.values()) {
      select.replaceChildren(new Option('전체', ''));
      select.disabled = true;
    }
    cards.replaceChildren();
    more.hidden = true;
    clear.disabled = true;
    status.textContent = '사례를 불러오는 중입니다.';
    dialog.showModal();
    dialog.scrollTop = 0;
    try {
      if (!context.items.length) context.fill(await load());
      if (!dialog.open || browser.context !== context) return;
      for (const [key, select] of filters) {
        const options = [...new Set(context.items.map(card => card.traits[key]))].sort((a, b) => a.localeCompare(b, 'ko'));
        for (const value of options) select.add(new Option(value, value));
        select.disabled = false;
      }
      browser.ready = true;
      paintMatches();
    } catch {
      if (browser.context === context) status.textContent = '불러오지 못했습니다. 닫았다 다시 열어 주세요.';
    }
  }

  function openGallery(context, card, trigger) {
    const viewer = window.DecoModelZoom;
    if (!viewer) return;
    const returnToBrowser = browser?.dialog.open;
    if (returnToBrowser) browser.dialog.close();
    let applied = false;
    const opened = viewer.openGallery({
      title: card.title,
      subtitle: [summarize(card), card.description].filter(Boolean).join(' · '),
      photos: card.photos.map((photo, index) => ({ src: asset('photos', photo), number: card.photoNumbers?.[index], alt: card.title + ' 사진 ' + (card.photoNumbers?.[index] ?? index + 1) })),
      trigger,
      onApply(index) {
        applied = true;
        applyPhoto(context, card, index);
      }
    });
    if (returnToBrowser && opened) {
      document.querySelector('.zv170').addEventListener('close', () => {
        if (applied) return;
        browser.dialog.showModal();
        trigger.focus({ preventScroll: true });
      }, { once: true });
    } else if (returnToBrowser) browser.dialog.showModal();
  }

  function sendComparison(context) {
    const { card, id, photo, number, tone } = context.applied;
    const name = tone === fabric.sourceTone ? card.title : card.title + ' · ' + tone.name + ' 색상 체험';
    comparison?.select(context.kind, { id, name, number, photo });
  }

  function showPalette(context) {
    const { applied, colorList } = context;
    colorList.replaceChildren(...[fabric.sourceTone, ...fabric.palette].map(tone => {
      const node = button(tone.name, 'm20-tone', () => {
        if (context.applied !== applied || applied.tone === tone) return;
        applied.tone = tone;
        experience.setTexture(context.kind, applied.url, applied.sample.texture(tone));
        const sceneNode = context.stage.querySelector('.simv');
        sceneNode.dataset.id = '';
        experience.redraw(context.kind);
        sendComparison(context);
        context.reflect();
      });
      node.dataset.tone = tone.id;
      const dot = element('span', '', 'm20-tone-dot');
      dot.setAttribute('aria-hidden', 'true');
      dot.style.backgroundColor = applied.sample.texture(fabric.sourceTone).swatch;
      if (tone.rgb) dot.style.backgroundColor = 'rgb(' + tone.rgb.join(',') + ')';
      node.prepend(dot);
      return node;
    }));
  }

  async function applyPhoto(context, card, index) {
    const request = context.request = {};
    const photo = card.photos[index];
    const number = card.photoNumbers?.[index] ?? index + 1;
    const url = asset('photos', photo);
    const image = new Image();
    image.src = url;
    context.status.textContent = '사진을 방에 입히는 중입니다.';
    try {
      await image.decode();
      if (context.request !== request) return;
      if (context.panel.hidden) { context.reflect(); return; }
      const sample = fabric.sample(image, context.kind, photo);
      const tone = fabric.sourceTone;
      const texture = sample.texture(tone);
      const id = 'model3-' + card.id + '-' + number;
      const previous = context.applied;
      experience.setTexture(context.kind, url, texture);
      if (!scene.apply(context.kind, { id, product: card.type, photo, color: card.title,
        tw: [.36, .62], ty: [.24, .52], swatch: texture.swatch })) {
        if (previous) experience.setTexture(context.kind, previous.url, previous.sample.texture(previous.tone));
        else experience.clearTexture(context.kind);
        throw Error('사진 적용 실패');
      }
      context.applied = { card, id, photo, number, url, tone, sample };
      showPalette(context);
      sendComparison(context);
      context.reflect();
      context.status.closest('section').querySelector('.m3-all').focus({ preventScroll: true });
      context.stage.scrollIntoView({ block: 'nearest' });
    } catch {
      if (context.request === request) context.status.textContent = '사진을 입히지 못했습니다. 다시 골라 주세요.';
    }
  }

  mount('curtain', document.getElementById('cStage'));
  mount('blind', document.getElementById('bStage'));
})();

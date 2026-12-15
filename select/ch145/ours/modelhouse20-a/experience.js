(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function button(text) {
    const node = make('button', '', text);
    node.type = 'button';
    return node;
  }

  function compare(photo, range, setPosition) {
    const actions = make('div', 'm20-compare-control');
    actions.setAttribute('role', 'group');
    actions.setAttribute('aria-label', '사진 비교');
    const before = button('없을 때');
    const middle = button('나란히');
    const after = button('있을 때');
    const stops = [[before, 100], [middle, 50], [after, 0]];
    actions.append(before, middle, after);
    photo.after(actions);
    new MutationObserver((records, observer) => {
      if (!photo.nextElementSibling?.matches('.r200-compare-actions')) return;
      photo.after(actions);
      observer.disconnect();
    }).observe(photo.parentElement, { childList: true });
    photo.querySelector('.knob').textContent = '‹ ›';
    photo.closest('section').querySelector('.hint').textContent =
      '사진을 좌우로 밀거나 아래 버튼을 눌러 비교해 보세요.';

    function reflect() {
      actions.hidden = photo.hidden;
      const example = photo.dataset.comparison === 'example';
      const position = Number(range.value);
      before.textContent = example ? '열린 모습' : '없을 때';
      after.textContent = example ? '닫힌 모습' : '있을 때';
      const label = position === 100 ? before.textContent : position === 0 ? after.textContent :
        position === 50 ? '나란히' : '왼쪽 ' + Math.round(position) + ' 대 오른쪽 ' + Math.round(100 - position);
      range.setAttribute('aria-valuetext', label);
      for (const [node, value] of stops) node.setAttribute('aria-pressed', String(value === position));
    }
    function change(value) {
      setPosition(value);
      reflect();
    }
    for (const [node, value] of stops) node.onclick = () => change(value);
    range.addEventListener('input', reflect);
    new MutationObserver(reflect).observe(photo, { attributes: true, attributeFilter: ['hidden', 'data-comparison'] });

    let gesture;
    const fraction = (event, rect) => (event.clientX - rect.left) / rect.width * 100;
    function dragTo(event) {
      const { rect, offset } = gesture;
      if (event.clientX <= rect.left + 3) change(0);
      else if (event.clientX >= rect.right - 3) change(100);
      else change(fraction(event, rect) + offset);
    }
    photo.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || photo.hidden) return;
      const rect = photo.getBoundingClientRect();
      if (!rect.width) return;
      const value = Number(range.value);
      const divider = rect.left + rect.width * value / 100;
      const knobX = Math.max(rect.left + 27, Math.min(rect.right - 27, divider));
      const onHandle = Math.abs(event.clientX - knobX) <= 28 &&
        Math.abs(event.clientY - (rect.top + rect.height / 2)) <= 32;
      gesture = {
        id: event.pointerId, x: event.clientX, y: event.clientY, rect,
        offset: onHandle ? value - fraction(event, rect) : 0,
        onHandle, dragging: event.pointerType === 'mouse'
      };
      if (gesture.dragging) {
        photo.setPointerCapture(event.pointerId);
        range.focus({ preventScroll: true });
        if (!onHandle) change(fraction(event, rect));
        event.preventDefault();
      }
    });
    photo.addEventListener('pointermove', event => {
      if (event.pointerId !== gesture?.id) return;
      if (!gesture.dragging) {
        const dx = Math.abs(event.clientX - gesture.x);
        const dy = Math.abs(event.clientY - gesture.y);
        if (Math.max(dx, dy) < 7) return;
        if (dy >= dx) { gesture = undefined; return; }
        gesture.dragging = true;
        photo.setPointerCapture(event.pointerId);
      }
      dragTo(event);
    });
    function finish(event) {
      if (event.pointerId !== gesture?.id) return;
      if (event.type === 'pointerup') {
        if (gesture.dragging) dragTo(event);
        else if (!gesture.onHandle) change(fraction(event, gesture.rect));
      }
      gesture = undefined;
    }
    for (const type of ['pointerup', 'pointercancel']) photo.addEventListener(type, finish);
    photo.addEventListener('lostpointercapture', event => {
      if (event.target === photo) finish(event);
    });
    reflect();
    return true;
  }

  function gallery(Slider, rooms) {
    const panel = byId('p-gallery');
    panel.querySelector('.ph').textContent = '② 구역별 사진 보기';
    panel.querySelector('.hint').textContent = '구역을 고르고 사진을 좌우로 넘겨 보세요.';
    const defaultView = byId('gView');
    const original = make('div', 'm20-original-gallery');
    const selectors = ['gRooms', 'gProds', 'gView', 'gCap', 'gThumbs'];
    byId(selectors[0]).before(original);
    for (const id of selectors) original.append(byId(id));

    const heading = make('div', 'm20-photo-heading');
    const roomName = make('h3', '', '거실 전시실');
    const areaTitle = make('p', 'm20-photo-name');
    areaTitle.setAttribute('role', 'status');
    heading.append(roomName, areaTitle);

    const groups = [
      { name: '거실 전시실' },
      { name: '평형별 거실', photos: rooms.filter(room => /거실|타워형/.test(room.name)) },
      { name: '침실', photos: rooms.filter(room => /안방|작은방|입구방/.test(room.name)) },
      { name: '주방·기타', photos: rooms.filter(room => /부엌|드레스룸|세탁실/.test(room.name)) }
    ].filter(group => !group.photos || group.photos.length);
    const groupNav = make('div', 'm20-group-nav');
    groupNav.setAttribute('role', 'group');
    groupNav.setAttribute('aria-label', '사진 구역');

    const tour = make('div', 'm20-room-tour');
    tour.hidden = true;
    const viewer = make('div', 'viewer m20-tour-view');
    const track = make('div', 'track');
    viewer.append(track);
    const controls = make('div', 'm20-tour-controls');
    const prev = button('‹');
    const next = button('›');
    prev.setAttribute('aria-label', '이전 구역 사진');
    next.setAttribute('aria-label', '다음 구역 사진');
    const counter = make('span', 'm20-tour-count');
    const enlarge = button('크게 보기');
    const roomList = make('div', 'm20-room-list');
    roomList.setAttribute('role', 'group');
    roomList.setAttribute('aria-label', '구역 이름');
    controls.append(prev, counter, next, enlarge);
    tour.append(viewer, controls, roomList);
    original.before(groupNav, heading);
    original.after(tour);

    let current = groups[0];
    const saved = new Map();
    function showRoom(index) {
      if (!current.photos) return;
      saved.set(current, index);
      areaTitle.textContent = current.photos[index].name;
      for (const [i, node] of [...roomList.children].entries()) node.setAttribute('aria-pressed', String(i === index));
    }
    const slider = Slider(viewer, track, prev, next, counter, showRoom);
    function show(group) {
      current = group;
      const inTour = Boolean(group.photos);
      original.hidden = inTour;
      tour.hidden = !inTour;
      areaTitle.hidden = !inTour;
      roomName.textContent = group.name;
      for (const [i, node] of [...groupNav.children].entries()) node.setAttribute('aria-pressed', String(groups[i] === group));
      if (!inTour) return;
      viewer.classList.add('m20-changing');
      roomList.replaceChildren(...group.photos.map((room, index) => {
        const node = button(room.name);
        node.onclick = () => slider.go(index);
        return node;
      }));
      const start = saved.get(group) || 0;
      const slides = group.photos.map((room, index) => {
        const slide = make('div', 'slide');
        slide.dataset.k = index;
        const image = make('img');
        image.dataset.src = room.src;
        image.alt = room.name;
        image.decoding = 'async';
        slide.append(image);
        return slide.outerHTML;
      });
      slider.set(slides.join(''), slides.length, start);
      showRoom(start);
      requestAnimationFrame(() => viewer.classList.remove('m20-changing'));
    }
    for (const group of groups) {
      const select = button(group.name);
      select.onclick = () => show(group);
      groupNav.append(select);
    }
    show(current);
    enlarge.onclick = () => window.DecoModelZoom?.openGallery({
      title: current.name,
      photos: current.photos.map(room => ({ src: room.src, alt: room.name, label: room.name })),
      index: slider.i,
      trigger: enlarge
    });
    panel.addEventListener('keydown', event => {
      if (tour.hidden || event.altKey || event.ctrlKey || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      slider.go(slider.i + (event.key === 'ArrowLeft' ? -1 : 1));
    });

    // Keep the original exhibition viewer and caption connected to their existing controls.
    defaultView.classList.add('m20-exhibition-view');
    byId('gCap').setAttribute('role', 'status');
  }

  const textures = new Map();
  window.ModelhouseA = {
    compare, gallery,
    setTexture(kind, asset, value) { textures.set(kind, { asset, value }); },
    clearTexture(kind) { textures.delete(kind); },
    isColorPreview(kind) {
      const entry = textures.get(kind);
      return Boolean(entry && entry.value.key !== 'source' && window.R132Scene?.active(kind));
    },
    texture(node, url) {
      const stage = node.closest('#cStage, #bStage');
      const entry = textures.get(stage?.id === 'cStage' ? 'curtain' : 'blind');
      return stage && entry?.asset === url ? entry.value : undefined;
    }
  };
})();

(() => {
  'use strict';

  const panel = document.getElementById('p-gallery');
  const groups = panel?.querySelector('.m20-group-nav');
  const files = new Set(document.getElementById('m20b-room-photos')?.dataset.paths.split(' '));
  if (!groups || !window.PLANMAP || !window.CURTAIN_CFG) return;

  // 평면도 원본의 타입 이름을 사용한다.
  const labels = new Map([
    ['59A', '25평 A 판상형'], ['59B', '25평 B 판상형'],
    ['84A', '34평 A 판상형'], ['84B', '34평 B 타워형'], ['114', '40평 판상형']
  ]);
  const rooms = new Map(CURTAIN_CFG.ROOMS_BG.filter(room => files.has(room.src)).map(room => [room.name, room.src]));
  const plans = PLANMAP.filter(plan => labels.has(plan.id) && files.has(plan.img)).map(plan => ({
    ...plan,
    title: labels.get(plan.id),
    rooms: plan.rooms.filter(room => rooms.has(room.go))
  })).filter(plan => plan.rooms.some(room => room.n === '거실'));
  if (!plans.length) return;

  function button(label, action) {
    const node = document.createElement('button');
    node.type = 'button';
    node.className = 'm20b-button';
    node.textContent = label;
    node.onclick = action;
    return node;
  }

  const section = document.createElement('section');
  section.className = 'm20b-types';
  section.id = 'm20b-types';
  section.hidden = true;
  section.setAttribute('aria-labelledby', 'm20b-type-title');
  section.innerHTML = `
    <h3 id="m20b-type-title" class="m20b-visually-hidden">타입별 사진</h3>
    <div class="m20b-type-buttons" role="group" aria-label="평형과 타입"></div>
    <div class="m20b-plan-layout">
      <div class="m20b-plan-side">
        <p>평면도에서 구역을 눌러 사진을 보세요.</p>
        <div class="m20b-map"><img></div>
        <div class="m20b-room-buttons" role="group" aria-label="사진이 있는 구역"></div>
      </div>
      <figure class="m20b-room-photo" aria-busy="false">
        <figcaption aria-live="polite" tabindex="-1"><strong></strong><small></small></figcaption>
        <div class="m20b-room-picture"><img decoding="async" alt=""><p hidden role="status">사진을 불러오지 못했어요.</p></div>
      </figure>
    </div>`;
  groups.after(section);
  const typeButtons = section.querySelector('.m20b-type-buttons');
  const roomButtons = section.querySelector('.m20b-room-buttons');
  const map = section.querySelector('.m20b-map');
  const drawing = map.querySelector('img');
  const figure = section.querySelector('figure');
  const caption = figure.querySelector('figcaption');
  const image = figure.querySelector('img');
  const error = figure.querySelector('p');
  const tour = panel.querySelector('.m20-room-tour');
  const oldGroups = Array.from(groups.querySelectorAll('button'));
  const lastRooms = new Map();
  let plan = plans.find(item => item.id === '84A') || plans[0];
  let room;
  let oldGroup;
  let oldTourHidden;

  function showRoom(next, reveal = false) {
    room = next;
    lastRooms.set(plan.id, room);
    caption.firstElementChild.textContent = `${plan.title} · ${room.n}`;
    caption.lastElementChild.textContent = room.n === '거실' ? '' : `공간 참고 사진 · ${room.go}`;
    error.hidden = true;
    image.hidden = false;
    image.alt = `${room.go} 사진`;
    figure.setAttribute('aria-busy', 'true');
    image.src = rooms.get(room.go);
    if (image.complete && image.naturalWidth) figure.setAttribute('aria-busy', 'false');
    for (const control of section.querySelectorAll('[data-m20b-room]')) {
      control.setAttribute('aria-pressed', String(Number(control.dataset.m20bRoom) === plan.rooms.indexOf(room)));
    }
    if (reveal && matchMedia('(max-width: 620px)').matches && figure.getBoundingClientRect().bottom > innerHeight - 72) {
      caption.focus({ preventScroll: true });
      figure.scrollIntoView({ block: 'center' });
    }
  }

  image.onload = () => figure.setAttribute('aria-busy', 'false');
  image.onerror = () => {
    image.hidden = true;
    error.hidden = false;
    figure.setAttribute('aria-busy', 'false');
  };
  drawing.onerror = () => { map.hidden = true; };

  function showPlan(next) {
    plan = next;
    for (const control of typeButtons.children) control.setAttribute('aria-pressed', String(control.dataset.type === plan.id));
    drawing.src = plan.img;
    drawing.alt = `${plan.title} 평면도`;
    map.hidden = false;
    map.style.aspectRatio = plan.ratio;
    map.replaceChildren(drawing);
    roomButtons.replaceChildren();
    plan.rooms.forEach((item, index) => {
      const text = button(item.n, () => showRoom(item, true));
      text.dataset.m20bRoom = index;
      roomButtons.append(text);
      const biggest = item.r.reduce((a, b) => a[2] * a[3] >= b[2] * b[3] ? a : b);
      for (const bounds of item.r) {
        const zone = button('', () => showRoom(item, true));
        zone.className = 'm20b-zone';
        zone.dataset.m20bRoom = index;
        zone.setAttribute('aria-label', `${item.n} 사진 보기`);
        zone.title = item.n;
        if (bounds !== biggest) zone.tabIndex = -1;
        else zone.classList.add('m20b-zone-dot');
        const [left, top, width, height] = bounds;
        Object.assign(zone.style, { left: left + '%', top: top + '%', width: width + '%', height: height + '%' });
        map.append(zone);
      }
    });
    showRoom(lastRooms.get(plan.id) || plan.rooms.find(item => item.n === '거실'));
  }

  function open(next = plan) {
    if (section.hidden) {
      oldGroup = oldGroups.find(node => node.getAttribute('aria-pressed') === 'true');
      oldGroup?.setAttribute('aria-pressed', 'false');
      oldTourHidden = tour.hidden;
      tour.hidden = true;
      section.hidden = false;
      toggle.setAttribute('aria-pressed', 'true');
      panel.classList.add('m20b-types-open');
    }
    showPlan(next);
  }

  function close() {
    if (section.hidden) return;
    section.hidden = true;
    panel.classList.remove('m20b-types-open');
    toggle.setAttribute('aria-pressed', 'false');
    oldGroup?.setAttribute('aria-pressed', 'true');
    tour.hidden = oldTourHidden;
  }

  for (const item of plans) {
    const select = button(item.title, () => showPlan(item));
    select.dataset.type = item.id;
    typeButtons.append(select);
  }
  const toggle = button('타입별 사진', () => { if (section.hidden) open(); else close(); });
  toggle.setAttribute('aria-controls', section.id);
  toggle.setAttribute('aria-pressed', 'false');
  groups.append(toggle);
  groups.addEventListener('click', event => {
    if (oldGroups.includes(event.target.closest('button'))) close();
  }, { capture: true });

  for (const experience of document.querySelectorAll('#p-curtain, #p-blind')) {
    function connect() {
      const controls = experience.querySelector('.pmm-hd');
      if (!controls || controls.querySelector('.m20b-to-types')) return;
      const link = button('타입별 사진', () => {
        const option = controls.querySelector('select').value;
        const from = plans.find(item => item.id === PLANMAP[Number(option)]?.id);
        document.querySelector('.bnav [data-go="gallery"]').click();
        open(from);
        toggle.focus({ preventScroll: true });
        groups.scrollIntoView({ block: 'center' });
      });
      link.classList.add('m20b-to-types');
      controls.append(link);
    }
    connect();
    new MutationObserver(connect).observe(experience, { childList: true });
    experience.addEventListener('click', event => {
      if (!event.target.closest('.pmm-dot, .pmm-rooms button')) return;
      requestAnimationFrame(() => {
        const stage = experience.querySelector('.stage');
        const bounds = stage.getBoundingClientRect();
        if (bounds.top < 0 || bounds.bottom > innerHeight - 72) stage.scrollIntoView({ block: 'center' });
      });
    }, { capture: true });
  }
})();

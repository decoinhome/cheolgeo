/* fb1201 — 지연판 화면(직원 /modelhouse/staff, E /modelhouse/e/, 고객용 /modelhouse/customer/·/modelhouse/e/customer/, 독립 E 내보내기)의
   '④ 시공 전·후 비교'를 대표님 빈 방 사진으로 바꾼다. 대표님 지시(12/1): "화분 쓰지 마, 실제 비포 애프터로".
   - 시공 전: 대표님 빈 방 사진(공간·평형 14가지, 처음은 거실 34평 A). 시공 후: 같은 사진에 고른 제품을 그려 입힌 체험 화면(FB1201Core).
   - 제품별 체험 사진(wood-cmp-*, blackout-open/closed, linen3-* 등 화분 있는 방)과 '입힌 사례' 방 사진은 비교 칸에 쓰지 않는다.
   - 실제 시공 사진 쌍(ours/r200-pairs/approved.json 에 대표 승인된 것)이 있는 제품은 그 사진이 먼저 나온다(r200-compare.js 그대로).
   - 원본 index.html·curtain.js·r200-compare.js 는 고치지 않는다. 비교 칸 위(제품 줄 아래)에 공간·색 고르기, 칸 아래에 작은 안내 한 줄만 둔다. */
(() => {
  'use strict';
  const panel = document.getElementById('p-compare');
  const slider = document.getElementById('ba');
  if (!panel || !slider || window.FB1201Before) return;
  // 첫 화면 무게를 늘리지 않게 그리기(core.js)와 사진은 ④ 를 열 때 불러온다. 공간 이름만 여기 둠(core.js ROOMS 와 같은 차례).
  const SRC = (document.currentScript && document.currentScript.src) || '';
  const DIR = SRC ? SRC.replace(/[^/]*(?:\?.*)?$/, '') : 'ours/fb1201-before/';
  const NOTE = '제품을 입힌 체험 화면입니다. 실제 색감은 매장에서 확인해 주세요.', FIRST = 'living-34a';
  const ROOMS = [['living-25a', '거실 25평 A'], ['living-25b', '거실 25평 B'], ['living-29', '거실 29평'], ['living-34a', '거실 34평 A 판상형'], ['living-34b', '거실 34평 B 타워형'],
    ['living-40', '거실 40평'], ['living-48', '거실 48평'], ['master', '안방'], ['small', '작은방'], ['entry', '입구방'], ['dress', '드레스룸'], ['kitchen-a', '부엌 A'], ['kitchen-b', '부엌 B'], ['laundry', '세탁실']];
  let core = window.FB1201Core || null, coreP = null;
  const getCore = () => core ? Promise.resolve(core) : (coreP = coreP || new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = DIR + 'core.js?v=ff3d6fc'; s.async = true;
    s.onload = () => (core = window.FB1201Core) ? ok(core) : no(new Error('core')); s.onerror = () => { coreP = null; no(new Error('core')); };
    document.head.append(s);
  }));
  const $ = id => document.getElementById(id);
  const before = $('baB'), after = $('baAimg'), caption = $('kCap'), range = $('baRange');
  const live = window.DecoModelComparison || null; // r200-compare.js 의 원래 함수들(덮기 전에 따로 잡아 둠)
  const prev = live ? { product: live.product, select: live.select, consultationProduct: live.consultationProduct } : null;
  const approved = new Set((panel.dataset.approvedPairs || '').split(',').filter(Boolean));
  const FB = window.FB1201Before = { version: 'fb1201-before-1', draws: 0, room: FIRST, product: 'chiffon', name: '', color: '', mode: '' };
  let token = 0, reset = null, lastName = '';

  // ── 라벨: 한국어 '시공 전 / 시공 후', 가운데 'BEFORE | AFTER' 알약 숨김
  function labels() {
    const l = slider.querySelector('.lb.l'), r = slider.querySelector('.lb.r'), mid = slider.querySelector('.lb.mid');
    if (l && l.textContent !== '시공 전') l.textContent = '시공 전';
    if (r && r.textContent !== '시공 후') r.textContent = '시공 후';
    if (mid && !mid.hidden) mid.hidden = true;
  }
  slider.classList.add('fb1201-ba');
  labels();

  // ── 공간·평형 고르기(비교 칸 위) + 색 고르기
  const pick = document.createElement('div');
  pick.id = 'fb1201-pick';
  pick.innerHTML = '<label class="fb1201-room"><b>공간·평형</b><select id="fb1201-room" aria-label="공간·평형 고르기">' +
    ROOMS.map(([id, name]) => '<option value="' + id + '"' + (id === FIRST ? ' selected' : '') + '>' + name + '</option>').join('') + '</select></label>' +
    '<div class="fb1201-colors" id="fb1201-colors" role="group" aria-label="색 고르기"></div>';
  slider.before(pick);
  const note = document.createElement('p');
  note.id = 'fb1201-note'; note.className = 'fb1201-note';
  note.textContent = NOTE;
  (slider.nextElementSibling === caption ? caption : slider).after(note);
  const hint = panel.querySelector('.hint');
  if (hint) hint.textContent = '공간·평형과 제품을 고른 뒤 가운데 막대를 좌우로 밀어 보세요.';
  const roomSel = $('fb1201-room'), colorBox = $('fb1201-colors');
  roomSel.addEventListener('change', () => { FB.room = roomSel.value; paint(); });

  function colors(p) {
    const list = core.colors[p && p.draw === 'slat' && /우드/.test(p.name) ? 'wood' : 'fabric'];
    if (!list.some(c => c[1] === FB.color)) FB.color = '';
    colorBox.innerHTML = '<button type="button" data-c="" aria-pressed="' + !FB.color + '">기본</button>' +
      list.map(([n, c]) => '<button type="button" data-c="' + c + '" aria-pressed="' + (FB.color === c) + '"><i style="background:' + c + '"></i>' + n + '</button>').join('');
    for (const b of colorBox.querySelectorAll('button')) b.onclick = () => { FB.color = b.dataset.c; paint(); };
  }

  function clean() {
    for (const id of ['baDemo', 'baDemoB']) { const d = $(id); if (d) d.hidden = true; }
    const ov = panel.querySelector('.r200-compare-overlay'); if (ov) { ov.hidden = true; ov.replaceChildren(); }
    for (const b of panel.querySelectorAll('.r200-case-choice')) b.hidden = true;
    after.hidden = false; after.style.filter = '';
  }
  const setPos = v => { if (typeof reset === 'function') reset(v); else if (range) { range.value = String(v); range.dispatchEvent(new Event('input', { bubbles: true })); } };

  // 시공 전 = 빈 방 사진, 시공 후 = 같은 사진 + 제품
  async function paint() {
    const my = ++token;
    FB.mode = 'fb1201'; pick.hidden = false; note.textContent = NOTE;
    clean();
    caption.textContent = '사진을 불러오고 있어요.';
    let img, p;
    try { await getCore(); if (my !== token) return; p = core.product(FB.product) || core.product('chiffon'); colors(p); img = await core.load(FB.room); } catch { if (my === token) caption.textContent = '사진을 불러오지 못했어요. 잠시 뒤 다시 골라 주세요.'; return; }
    if (my !== token) return;
    const canvas = core.draw(document.createElement('canvas'), img, FB.room, { product: FB.product, color: FB.color });
    before.removeAttribute('srcset'); after.removeAttribute('srcset');
    before.onload = null;
    before.src = img.src; before.alt = '시공 전: 커튼·블라인드가 없는 빈 방 사진';
    after.src = canvas.toDataURL('image/jpeg', 0.86); after.alt = '시공 후: 같은 방에 ' + (lastName || p.name) + '을(를) 입힌 체험 화면';
    slider.style.aspectRatio = img.naturalWidth + ' / ' + img.naturalHeight;
    slider.style.setProperty('--r200-ratio', String(img.naturalWidth / img.naturalHeight));
    slider.dataset.comparison = 'fb1201';
    slider.dataset.fb1201Room = FB.room;
    labels();
    const room = core.rooms.find(r => r.id === FB.room), cn = FB.color ? (colorBox.querySelector('[data-c="' + FB.color + '"]')?.textContent || '') : '';
    caption.textContent = room.name + ' · ' + (lastName || p.name) + (cn ? ' (' + cn + ')' : '') + ' — 시공 전 빈 방 사진에 제품을 입혀 비교해요.' +
      (core.isBlind(p) || room.curtain ? '' : ' 이 공간은 보통 블라인드를 달아요.');
    slider.hidden = false;
    FB.draws++; FB.name = lastName || p.name;
    setPos(50);
  }

  // 승인 쌍 사진이 실제로 열리는지 먼저 확인(못 열면 r200-compare 가 제품 체험 사진으로 넘어가므로 빈 방 비교로)
  const pairs = new Map();
  const pairReady = id => {
    if (!pairs.has(id)) pairs.set(id, Promise.all(['before', 'after'].map(k => new Promise(ok => {
      const im = new Image(); im.onload = () => ok(im.naturalWidth > 0); im.onerror = () => ok(false); im.src = 'ours/r200-pairs/' + id + '-' + k + '.jpg';
    }))).then(r => r.every(Boolean)));
    return pairs.get(id);
  };
  async function product(id, name, simulation, setter) {
    reset = setter || reset; FB.product = id; lastName = name || '';
    const my = ++token;
    if (prev && approved.has(id) && await pairReady(id)) { // 대표 승인 실제 시공 사진 쌍이 먼저(두 장 다 열릴 때만)
      if (my !== token) return;
      FB.mode = 'pair'; pick.hidden = true; note.textContent = '데코인홈 실제 시공 전·후 사진입니다.';
      await prev.product(id, name, simulation, setter);
      labels();
      return;
    }
    if (my !== token) return;
    return paint();
  }

  const api = {
    product,
    // '입힌 사례' 전후 비교도 지연판 방 사진 대신 빈 방 사진 비교로 연다
    async openCase() {
      document.querySelector('.cmenu [data-go="compare"]')?.click();
      await paint();
      panel.scrollIntoView({ block: 'start' });
      return true;
    },
    select(kind, selection) { if (prev && prev.select) prev.select(kind, selection); },
    consultationProduct() {
      if (!panel.hidden) return FB.mode === 'pair' && prev ? prev.consultationProduct() : FB.name;
      return prev && prev.consultationProduct ? prev.consultationProduct() : '';
    },
    fb1201: true
  };
  window.DecoModelComparison = Object.assign(live || {}, api);
  // 다른 층이 라벨을 다시 영어로 바꿔도 한국어로 되돌림
  new MutationObserver(labels).observe(slider, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
})();

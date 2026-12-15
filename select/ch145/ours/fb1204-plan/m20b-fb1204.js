/* fb1204 — 고객용 지연판 '전시실 → 타입별 사진'(modelhouse20-b) 덧붙임(12/06 대표님 "해보자 개선"). modelhouse20-b/plans.js 는 그대로, 뜬 뒤 손봄.
   1) 평형 단추를 새 평면 8타입 모두로: 25평 A/B/C, 29평 A/B, 34평 A/B, 40평(평수 표기, 면적 숫자는 그대로). 없던 25평 C·29평 A/B 는 같은 모양으로 더함.
   2) 방 칸 테두리를 방마다 한 덩어리 윤곽으로(ㄱ자 방도 안쪽 선 없이), 지금 방은 진한 윤곽.
   서버 스위치 DECO_FB1204_PLAN=0 이면 이 파일이 붙지 않음. 사진 안에는 아무것도 넣지 않음, 그림자 필터 안 씀. */
(function () {
  'use strict';
  if (window.FB1204M20B) return;
  var M = window.FB1204M20B = { version: 'fb1204-m20b-1', fixed: 0 };
  var LABEL = { '59A': '25평 A', '59B': '25평 B', '59C': '25평 C', '72': '29평 A', '72B': '29평 B', '84A': '34평 A', '84B': '34평 B', '114': '40평' };
  var ORDER = ['59A', '59B', '59C', '72', '72B', '84A', '84B', '114'];
  var NS = 'http://www.w3.org/2000/svg';

  function outline(rects) {
    var eq = function (a, b) { return Math.abs(a - b) < 1e-6; };
    var uniq = function (a) { a.sort(function (p, q) { return p - q; }); return a.filter(function (v, i, o) { return !i || !eq(v, o[i - 1]); }); };
    var xs = uniq([].concat.apply([], rects.map(function (r) { return [r[0], r[0] + r[2]]; }))), ys = uniq([].concat.apply([], rects.map(function (r) { return [r[1], r[1] + r[3]]; })));
    var inside = function (i, j) { if (i < 0 || j < 0 || i >= xs.length - 1 || j >= ys.length - 1) return false; var cx = (xs[i] + xs[i + 1]) / 2, cy = (ys[j] + ys[j + 1]) / 2; return rects.some(function (r) { return cx > r[0] && cx < r[0] + r[2] && cy > r[1] && cy < r[1] + r[3]; }); };
    var d = '';
    for (var i = 0; i < xs.length - 1; i++) for (var j = 0; j < ys.length - 1; j++) if (inside(i, j)) {
      if (!inside(i, j - 1)) d += 'M' + xs[i] + ' ' + ys[j] + 'L' + xs[i + 1] + ' ' + ys[j];
      if (!inside(i, j + 1)) d += 'M' + xs[i] + ' ' + ys[j + 1] + 'L' + xs[i + 1] + ' ' + ys[j + 1];
      if (!inside(i - 1, j)) d += 'M' + xs[i] + ' ' + ys[j] + 'L' + xs[i] + ' ' + ys[j + 1];
      if (!inside(i + 1, j)) d += 'M' + xs[i + 1] + ' ' + ys[j] + 'L' + xs[i + 1] + ' ' + ys[j + 1];
    }
    return d;
  }
  // 방 칸 → 방마다 한 덩어리 윤곽(누른 방은 진하게)
  function outlines(map) {
    var old = map.querySelector('svg.fb1204-zl'); if (old) old.remove();
    var zones = map.querySelectorAll('.m20b-zone'); if (!zones.length) return;
    var by = {}, on = {}, order = [];
    Array.prototype.forEach.call(zones, function (z) {
      z.classList.add('fb1204-z');
      var k = z.dataset.m20bRoom; if (!by[k]) { by[k] = []; order.push(k); }
      by[k].push([parseFloat(z.style.left), parseFloat(z.style.top), parseFloat(z.style.width), parseFloat(z.style.height)]);
      if (z.getAttribute('aria-pressed') === 'true') on[k] = 1;
    });
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'fb1204-zl'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
    order.forEach(function (k) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', outline(by[k])); p.setAttribute('fill', 'none'); p.setAttribute('vector-effect', 'non-scaling-stroke'); p.setAttribute('stroke-linecap', 'square');
      p.setAttribute('stroke', on[k] ? '#754b2b' : 'rgba(121,87,63,.46)'); p.setAttribute('stroke-width', on[k] ? '2.5' : '1');
      p.setAttribute('data-room', k); if (on[k]) p.setAttribute('data-on', '1');
      svg.appendChild(p);
    });
    map.appendChild(svg); M.fixed++;
  }

  function setup() {
    var section = document.getElementById('m20b-types'); if (!section || !window.PLANMAP || !window.CURTAIN_CFG) return false;
    var typeButtons = section.querySelector('.m20b-type-buttons'), roomButtons = section.querySelector('.m20b-room-buttons'), map = section.querySelector('.m20b-map');
    var figure = section.querySelector('figure'), caption = figure.querySelector('figcaption'), image = figure.querySelector('img'), error = figure.querySelector('p');
    if (!typeButtons || !typeButtons.children.length || !map) return false;
    var tpl = document.getElementById('m20b-room-photos'), files = {};
    String(tpl && tpl.dataset.paths || '').split(' ').forEach(function (f) { if (f) files[f] = 1; });
    var rooms = {}; (CURTAIN_CFG.ROOMS_BG || []).forEach(function (r) { if (files[r.src]) rooms[r.name] = r.src; });
    var plans = {}; PLANMAP.forEach(function (p) {
      if (!LABEL[p.id] || !files[p.img]) return;
      var rs = p.rooms.filter(function (r) { return rooms[r.go]; }); if (!rs.some(function (r) { return r.n === '거실'; })) return;
      plans[p.id] = { id: p.id, img: p.img, ratio: p.ratio, title: LABEL[p.id], rooms: rs };
    });
    var drawing = map.querySelector('img'), last = {}, cur = null;
    function button(text, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'm20b-button'; b.textContent = text; b.onclick = fn; return b; }
    // 새로 더한 평형(25평 C·29평 A/B)만 여기서 그림 — modelhouse20-b 의 showPlan·showRoom 과 같은 모양
    function showRoom(plan, room, reveal) {
      cur = room; last[plan.id] = room;
      caption.firstElementChild.textContent = plan.title + ' · ' + room.n;
      caption.lastElementChild.textContent = room.n === '거실' ? '' : '공간 참고 사진 · ' + room.go;
      error.hidden = true; image.hidden = false; image.alt = room.go + ' 사진';
      figure.setAttribute('aria-busy', 'true'); image.src = rooms[room.go];
      if (image.complete && image.naturalWidth) figure.setAttribute('aria-busy', 'false');
      Array.prototype.forEach.call(section.querySelectorAll('[data-m20b-room]'), function (c) { c.setAttribute('aria-pressed', String(Number(c.dataset.m20bRoom) === plan.rooms.indexOf(room))); });
      outlines(map);
      if (reveal && matchMedia('(max-width: 620px)').matches && figure.getBoundingClientRect().bottom > innerHeight - 72) { caption.focus({ preventScroll: true }); figure.scrollIntoView({ block: 'center' }); }
    }
    function showPlan(plan) {
      Array.prototype.forEach.call(typeButtons.children, function (c) { c.setAttribute('aria-pressed', String(c.dataset.type === plan.id)); });
      drawing.src = plan.img; drawing.alt = plan.title + ' 평면도'; map.hidden = false; map.style.aspectRatio = plan.ratio;
      map.replaceChildren(drawing); roomButtons.replaceChildren();
      plan.rooms.forEach(function (item, index) {
        var text = button(item.n, function () { showRoom(plan, item, true); }); text.dataset.m20bRoom = index; roomButtons.append(text);
        var biggest = item.r.reduce(function (a, b) { return a[2] * a[3] >= b[2] * b[3] ? a : b; });
        item.r.forEach(function (q) {
          var z = button('', function () { showRoom(plan, item, true); }); z.className = 'm20b-zone'; z.dataset.m20bRoom = index;
          z.setAttribute('aria-label', item.n + ' 사진 보기'); z.title = item.n;
          if (q !== biggest) z.tabIndex = -1; else z.classList.add('m20b-zone-dot');
          z.style.left = q[0] + '%'; z.style.top = q[1] + '%'; z.style.width = q[2] + '%'; z.style.height = q[3] + '%';
          map.append(z);
        });
      });
      showRoom(plan, last[plan.id] || plan.rooms.filter(function (r) { return r.n === '거실'; })[0]);
      M.shown = plan.id;
    }
    var byT = {}; Array.prototype.forEach.call(typeButtons.children, function (b) { byT[b.dataset.type] = b; });
    var added = 0;
    ORDER.forEach(function (id) {
      var b = byT[id];
      if (!b) { if (!plans[id]) return; b = button(LABEL[id], function () { showPlan(plans[id]); }); b.dataset.type = id; b.dataset.fb1204 = '1'; b.setAttribute('aria-pressed', 'false'); added++; }
      b.textContent = LABEL[id];
      typeButtons.appendChild(b);   // 평수 순서로 다시 놓음(옮기기만)
    });
    // modelhouse20-b 가 평면도를 다시 그리거나 방을 누를 때마다 윤곽 다시
    new MutationObserver(function () { if (map.querySelector('.m20b-zone') && !map.querySelector('svg.fb1204-zl')) outlines(map); }).observe(map, { childList: true });
    section.addEventListener('click', function () { setTimeout(function () { outlines(map); }, 0); });
    outlines(map);
    var st = document.createElement('style'); st.dataset.fb1204 = 'm20b';
    st.textContent = '.m20b-map .m20b-zone.fb1204-z,.m20b-map .m20b-zone.fb1204-z[aria-pressed="true"],.m20b-map .m20b-zone.fb1204-z:hover{border-color:transparent}.m20b-map svg.fb1204-zl{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:visible;z-index:2}';
    document.head.appendChild(st);
    M.ready = true; M.added = added;
    return true;
  }
  var tries = 0;
  (function tick() { if (setup()) return; if (++tries < 200) setTimeout(tick, 300); })();
})();

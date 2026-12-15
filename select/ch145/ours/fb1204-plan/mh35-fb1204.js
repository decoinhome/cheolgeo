/* fb1204 — 고객용·직원용 지연판 위쪽 '평형·타입' 줄(mh35) 덧붙임(12/06 대표님 "해보자 개선"). mh35/ui.js 는 그대로, 화면이 뜬 뒤 단추·평면도만 손봄.
   1) 새 평면 8타입을 모두 고를 수 있게: 25평 A/B/C, 29평 A/B, 34평 A/B, 40평 (+ 48평 그대로). 예전 '29평'(평면도 없음) 단추는 숨김(지우지 않음).
   2) 방 누르는 칸 테두리를 방마다 한 덩어리 윤곽으로(ㄱ자 방도 안쪽 선 없이) + 지금 보고 있는 방은 주황 윤곽.
   3) 방 누르는 칸에 공용 읽기 보정이 글자를 크게 띄우던 것(방 이름이 그림 위에 겹쳐 보임)을 없앰 — 글자는 접근성 이름(aria-label)으로.
   서버 스위치 DECO_FB1204_PLAN=0 이면 이 파일이 붙지 않음. 사진(무대) 안에는 아무것도 넣지 않음, 그림자 필터 안 씀. */
(function () {
  'use strict';
  if (window.FB1204MH35) return;
  var M = window.FB1204MH35 = { version: 'fb1204-mh35-1', fixed: 0 };
  var LABEL = { '59A': '25평 A', '59B': '25평 B', '59C': '25평 C', '72': '29평 A', '72B': '29평 B', '84A': '34평 A', '84B': '34평 B', '114': '40평' };
  var ORDER = ['59A', '59B', '59C', '72', '72B', '84A', '84B', '114'];
  var NS = 'http://www.w3.org/2000/svg';
  // 예전 '29평'(평면도 없음)으로 기억된 경우 29평 A 로(위쪽 줄이 그려지기 전에)
  try { if (localStorage.getItem('mh35.type') === '29평') localStorage.setItem('mh35.type', '72'); } catch (e) { /* 저장 안 되는 브라우저 */ }

  function $(id) { return document.getElementById(id); }
  function plans() { return window.PLANMAP || []; }
  function planOf(id) { return plans().filter(function (p) { return p.id === id; })[0] || null; }
  function visibleView() { var c = $('p-curtain'), b = $('p-blind'); return c && !c.hidden ? 'curtain' : b && !b.hidden ? 'blind' : null; }
  // mh35 의 방 이동과 같은 길(방 단추 누르기)
  function goRoom(name) {
    var sc = window.MH35Scene && window.MH35Scene.ready ? window.MH35Scene : null, S = sc && sc.S, kind = visibleView() || 'curtain';
    var find = function (k) { var g = document.querySelector('#' + (k === 'curtain' ? 'cStage' : 'bStage') + ' .roomseg'); if (!g) return null; return Array.prototype.filter.call(g.querySelectorAll('button[data-r]'), function (b) { return b.textContent.trim() === name; })[0] || null; };
    var b = find(kind); if (!b) { kind = kind === 'curtain' ? 'blind' : 'curtain'; b = find(kind); }
    if (!b) return false;
    if (visibleView() !== kind) { var nav = document.querySelector('[data-go="' + kind + '"]'); if (nav) nav.click(); }
    if (S && !S.wide) { var w = document.querySelector('#' + (kind === 'curtain' ? 'cStage' : 'bStage') + ' .widebtn'); if (w) w.click(); }
    b.click(); try { localStorage.setItem('mh35.room', name); } catch (e) { /* 무시 */ }
    return true;
  }
  function curRoom() { var k = visibleView() || 'curtain', b = document.querySelector('#' + (k === 'curtain' ? 'cStage' : 'bStage') + ' .roomseg button.on'); return b ? b.textContent.trim() : null; }

  // 여러 칸으로 된 방의 바깥 윤곽(% 단위 선분)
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
  // 방 칸 테두리 → 방마다 한 덩어리 윤곽(점선), 지금 방은 주황 실선
  function outlines(mapBox) {
    var old = mapBox.querySelector('svg.fb1204-mh-line'); if (old) old.remove();
    var hots = mapBox.querySelectorAll('.mh35-hot'); if (!hots.length) return;
    var by = {}, order = [];
    Array.prototype.forEach.call(hots, function (h) {
      h.classList.add('fb1204-mh-hot');
      // 공용 읽기 보정(r112)은 글자 있는 단추에 16px 를 박아 방 이름이 그림 위로 떠 보임 → 글자는 접근성 이름으로만, 박힌 글자 크기·색은 뺌
      if (h.textContent) { h.setAttribute('aria-label', h.textContent + ' 사진 보기'); h.textContent = ''; }
      ['font-size', 'line-height', 'color'].forEach(function (k) { h.style.removeProperty(k); });
      var key = h.title || h.getAttribute('aria-label'); if (!by[key]) { by[key] = []; order.push(key); }
      by[key].push([parseFloat(h.style.left), parseFloat(h.style.top), parseFloat(h.style.width), parseFloat(h.style.height)]);
    });
    var cur = curRoom(), svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'fb1204-mh-line'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
    order.forEach(function (key) {
      var on = !!cur && key.split(' → ')[1] === cur, p = document.createElementNS(NS, 'path');
      p.setAttribute('d', outline(by[key])); p.setAttribute('fill', 'none'); p.setAttribute('vector-effect', 'non-scaling-stroke'); p.setAttribute('stroke-linecap', 'square');
      p.setAttribute('stroke', on ? '#e8742c' : 'rgba(74,63,53,.45)'); p.setAttribute('stroke-width', on ? '3' : '1');
      if (!on) p.setAttribute('stroke-dasharray', '3 3');
      p.setAttribute('data-room', key.split(' → ')[0]); if (on) p.setAttribute('data-on', '1');
      svg.appendChild(p);
    });
    mapBox.appendChild(svg); M.fixed++;
  }
  // 새 단추로 고른 평형 그리기(mh35 show 와 같은 모양)
  function show(box, id) {
    var row = box.querySelector('.mh35-types'), mapBox = box.querySelector('.mh35-map'), img = mapBox && mapBox.querySelector('img'), p = planOf(id);
    if (!row || !mapBox || !img || !p) return false;
    try { localStorage.setItem('mh35.type', id); } catch (e) { /* 무시 */ }
    Array.prototype.forEach.call(row.children, function (b) { var on = b.dataset.t === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    Array.prototype.forEach.call(mapBox.querySelectorAll('.mh35-hot'), function (h) { h.remove(); });
    mapBox.hidden = false; img.src = p.img; mapBox.style.aspectRatio = String(p.ratio || 1.3);
    var mh = window.matchMedia && matchMedia('(max-width:620px)').matches ? 190 : 260; mapBox.style.maxWidth = Math.round(mh * (p.ratio || 1.3)) + 'px';
    p.rooms.forEach(function (r) { (r.r || []).forEach(function (q) { var h = document.createElement('button'); h.className = 'mh35-hot'; h.type = 'button'; h.textContent = r.n; h.style.left = q[0] + '%'; h.style.top = q[1] + '%'; h.style.width = q[2] + '%'; h.style.height = q[3] + '%'; h.title = r.n + ' → ' + r.go; h.onclick = function () { if (!goRoom(r.go)) h.classList.add('none'); }; mapBox.appendChild(h); }); });
    M.shown = id;
    return true;
  }
  function living(id) { var p = planOf(id), r = p && p.rooms.filter(function (x) { return x.n === '거실'; })[0]; return r ? r.go : null; }
  function setup(box) {
    var row = box.querySelector('.mh35-types'), mapBox = box.querySelector('.mh35-map'); if (!row || !mapBox) return false;
    if (!ORDER.every(function (id) { return planOf(id); })) return false;   // 평면도 자료가 아직 안 옴
    var byT = {}; Array.prototype.forEach.call(row.children, function (b) { byT[b.dataset.t] = b; });
    var proto = byT['59A'] || row.firstElementChild; if (!proto) return false;
    var made = [];
    ORDER.forEach(function (id) {
      var b = byT[id];
      if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = proto.className.replace(/\bon\b/, '').trim(); b.dataset.t = id; b.dataset.fb1204 = '1'; b.setAttribute('aria-pressed', 'false'); b.onclick = function () { if (show(box, id)) { var g = living(id); if (g) goRoom(g); } }; made.push(b); }
      b.textContent = LABEL[id];
      row.appendChild(b);   // 순서대로 다시 놓음(옮기기만)
    });
    if (byT['48평']) row.appendChild(byT['48평']);
    if (byT['29평']) { byT['29평'].hidden = true; byT['29평'].style.display = 'none'; byT['29평'].dataset.fb1204Hidden = '1'; }
    // 다시 불러왔을 때 새 타입이 기억돼 있으면 단추 켜기·그림 보이기
    var mem = null; try { mem = localStorage.getItem('mh35.type'); } catch (e) { /* 무시 */ }
    if (mem && LABEL[mem] && !byT[mem]) show(box, mem);
    new MutationObserver(function (list) { if (list.some(function (m) { return Array.prototype.some.call(m.addedNodes, function (n) { return n.classList && n.classList.contains('mh35-hot'); }) || Array.prototype.some.call(m.removedNodes, function (n) { return n.classList && n.classList.contains('mh35-hot'); }); })) outlines(mapBox); }).observe(mapBox, { childList: true });
    outlines(mapBox);
    // 방이 바뀌면(방 단추·평면도·사진 화살표 어느 쪽이든) 지금 방 윤곽 다시
    document.addEventListener('click', function () { setTimeout(function () { outlines(mapBox); }, 60); }, true);
    var st = document.createElement('style'); st.dataset.fb1204 = 'mh35';
    st.textContent = '#mh35-plan .mh35-map .mh35-hot{font-size:0!important;color:transparent!important;min-width:0!important;min-height:0!important}.mh35-map .mh35-hot.fb1204-mh-hot{border-color:transparent!important}.mh35-map svg.fb1204-mh-line{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:visible}';
    document.head.appendChild(st);
    M.ready = true; M.added = made.length;
    return true;
  }
  var tries = 0;
  (function tick() { var box = $('mh35-plan'); if (box && setup(box)) return; if (++tries < 200) setTimeout(tick, 300); })();
})();

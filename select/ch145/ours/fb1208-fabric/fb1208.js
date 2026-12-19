/* fb1208 — 고객용 모델하우스 손보기 1단계 (12/08 대표님 결정: 평면도 + 원단 입히기 + 열림/닫힘, 새 화면·3D 없음)
 *  ① 열림·반만·닫힘·조명 큰 카드 → 사진 아래 한 줄 (CSS, 지연판 단추 그대로 씀)
 *  ② 사진 위 제목줄(#cTag)에 고른 원단 이름 '(색 입힌 예시)'
 *  ③ 작은 평면도(.pmm)를 사진 바로 아래로 옮김(같은 요소를 옮기기만 — 사진 위에는 안 올림)
 *  ④ 색 4개 → 셀프시안 r37 실제 원단(상담·견적과 같은 이름) 칩 + 그 원단의 실제 시공 사진
 *     색 입히기는 지연판 방식 그대로(--tint 색 층 + --tb 밝기). 값은 원단마다 화면에서 직접 재서 맞춘 보정값
 *     (목표 = 사진 속 실제 원단 패널 색 × 원단색 / 사진 속 원단색, 선형광 기준) → fabrics-fb1208.json
 * 지연판 curtain.js 는 고치지 않음: 다시 그릴 때 덮어쓰는 값은 MutationObserver 로 다시 얹음.
 */
(function () {
  'use strict';
  if (window.FB1208) return;
  var me = document.currentScript && document.currentScript.src || '';
  var BASE = me ? me.replace(/fb1208\.js(?:\?.*)?$/, '') : 'ours/fb1208-fabric/';
  var PH = window.DECO_PH_BASE || BASE + 'ph/'; // r1213: 시공 사진은 공개 저장소가 아니라 우리 서버에서(ph-base.js)
  var api = window.FB1208 = { version: 'fb1208', sel: null, data: null, line: null };
  var TYPES = [['쉬폰 커튼', 'chiffon', '쉬폰 속지'], ['린넨 커튼', 'linen', '린넨 속지'], ['비암막 커튼', 'nonblackout', '비암막 겉지'], ['암막 커튼', 'blackout', '암막 겉지'], ['이중커튼', 'double', '이중(속지+겉지)']];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function curType() { var b = $('#cTypes button.on'); return b ? b.textContent.trim() : ''; }
  function sidOf(type) { for (var i = 0; i < TYPES.length; i++) if (TYPES[i][0] === type) return TYPES[i][1]; return null; }
  function sid() { return sidOf(curType()); }
  function pool(s) {
    if (!api.data || !s) return [];
    return api.data.items.filter(function (x) { return x.cal && calOf(x, s); });
  }
  // 12/09 이중커튼(대표님: 속지 닫힘·겉지 열림이 기본, 둘 다 조절): 속지(in)·겉지(out) 원단을 따로 고름
  //  보정값은 같은 종류 사진 값을 빌려 씀(속지 = 쉬폰/린넨, 겉지 = 비암막/암막) — 이중커튼 사진 전용 보정은 아님
  api.layer = 'in'; api.dsel = { in: null, out: null };
  function calOf(x, s, layer) {
    if (s !== 'double') return x.cal[s];
    var ks = (layer || api.layer) === 'in' ? ['chiffon', 'linen'] : ['nonblackout', 'blackout'];
    for (var i = 0; i < ks.length; i++) if (x.cal[ks[i]]) return x.cal[ks[i]];
    return null;
  }
  function dbl(v, ds) {
    v.classList.toggle('fb12-tint', !!(ds.in || ds.out));
    [['in', '.s-rect'], ['out', '.s-rect2']].forEach(function (L) {
      var x = ds[L[0]], c = x ? calOf(x, 'double', L[0]) : null;
      $$(L[1], v).forEach(function (n) {
        if (!c || !c[0]) { setp(n, '--tint', 'transparent'); setp(n, '--tinta', '0'); if (L[0] === 'out') setp(n, '--tb', '1'); else n.style.removeProperty('--tb'); return; }
        setp(n, '--tint', c[0]); setp(n, '--tinta', '1'); setp(n, '--tb', String(c[1])); setp(n, '--sat', '1');
      });
    });
  }
  function setLayer(l) {
    api.layer = l; var x = api.dsel[l], c = x && calOf(x, 'double', l);
    api.sel = c ? { sid: 'double', name: x.n, t: c[0], tb: c[1], item: x } : null;
    api.line = null; paint();
  }
  api.setLayer = setLayer;

  // ───────── ④ 색 입히기 (지연판 변수에 얹기) ─────────
  function setp(v, k, val) { if (v.style.getPropertyValue(k) !== val) v.style.setProperty(k, val); }
  var busy = false;
  function apply() {
    busy = true;
    try {
      var s = api.sel;
      $$('#cStage .simv').forEach(function (v) {
        if (v.dataset.sid === 'double') { dbl(v, api.dsel); return; }
        var on = !!(s && v.dataset.sid === s.sid);
        v.classList.toggle('fb12-tint', on);
        if (!on) return;
        if (!s.t) { setp(v, '--tint', 'transparent'); setp(v, '--tinta', '0'); setp(v, '--tb', '1'); return; }   // 바이어스 속지 = 원단은 사진 속 그대로
        setp(v, '--tint', s.t); setp(v, '--tinta', '1'); setp(v, '--tb', String(s.tb)); setp(v, '--sat', '1');
      });
      $$('#cStage .simv.curtain').forEach(fold);   // 12/19 A05 색 원단 주름
      caption();
    } finally { busy = false; }
  }
  // 12/19 A05(대표): 색 원단은 색 층(곱하기)이 주름 명암을 눌러 평평한 색판처럼 보임 → 같은 원단 주름 그림을 흑백·대비 키워 곱하기로 한 겹 더(색은 그대로, 주름만 살림). 흰 원단(색 없음)은 없음
  function fold(v) {
    $$('.s-pnl', v).forEach(function (pn) {
      var f = pn.querySelector(':scope > .fb12-fold'), on = v.classList.contains('fb12-tint') && getComputedStyle(pn).getPropertyValue('--tinta').trim() === '1';
      var ms = on ? (pn.style.backgroundImage || '').match(/url\([^)]*\)/g) : null;
      if (!ms) { if (f) pn.removeChild(f); return; }
      if (!f) { f = el('i', 'fb12-fold'); pn.appendChild(f); }
      var cs = getComputedStyle(pn), sz = cs.backgroundSize.split(','), ps = cs.backgroundPosition.split(','), rp = cs.backgroundRepeat.split(',');
      var u = ms[ms.length - 1], z = sz[sz.length - 1].trim(), q = ps[ps.length - 1].trim(), r = rp[rp.length - 1].trim();
      if (f.style.backgroundImage !== u) f.style.backgroundImage = u;
      if (f.style.backgroundSize !== z) f.style.backgroundSize = z;
      if (f.style.backgroundPosition !== q) f.style.backgroundPosition = q;
      if (f.style.backgroundRepeat !== r) f.style.backgroundRepeat = r;
      var o = String(foldK(cs.getPropertyValue('--tint'), parseFloat(cs.getPropertyValue('--tb')) || 1));   // 밝은 색(흰·아이보리)은 원래 주름이 보여서 거의 안 얹고, 진한 색일수록 진하게
      if (f.style.opacity !== o) f.style.opacity = o;
    });
  }
  function foldK(hex, tb) {
    var m = /#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex || ''); if (!m) return 0;
    var lin = function (h) { var c = parseInt(h, 16) / 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); };
    var L = (.2126 * lin(m[1]) + .7152 * lin(m[2]) + .0722 * lin(m[3])) * tb;
    return Math.round(Math.max(0, Math.min(1, (.85 - L) / .6)) * 100) / 100;
  }
  // ② 제목줄: '쉬폰 커튼 · 화이트 (실제 원단) · 반만 열림' → 가운데를 고른 원단으로
  function caption() {
    var t = $('#cTag'); if (!t) return;
    var s = api.sel, txt = t.textContent, parts = txt.split(' · ');
    if (!s) return;
    var want = s.name + ' (색 입힌 예시)';
    if (s.sid !== 'double' && parts.length >= 2 && parts[1] !== want) { parts[1] = want; t.textContent = parts.join(' · '); }
    var rt = $('#cStage .realtag');
    if (rt && /실제 원단/.test(rt.textContent) && rt.dataset.fb12 !== '1') { rt.dataset.fb12Orig = rt.textContent; rt.dataset.fb12 = '1'; rt.textContent = '색은 입혀 본 예시 · 실제 시공 사진은 아래'; }
  }
  function uncaption() {
    var rt = $('#cStage .realtag[data-fb12="1"]'); if (rt) { rt.textContent = rt.dataset.fb12Orig || ''; rt.dataset.fb12 = ''; }
  }
  var raf = 0;
  function later() { if (busy || raf) return; raf = requestAnimationFrame(function () { raf = 0; if (api.sel || api.dsel.in || api.dsel.out) apply(); }); }

  function choose(item) {
    var s = sid();
    if (s === 'double') {
      var c = item ? calOf(item, s) : null;
      api.dsel[api.layer] = c ? item : null;
      api.sel = c ? { sid: s, name: item.n, t: c[0], tb: c[1], item: item } : null;
      if (!api.dsel.in && !api.dsel.out) uncaption();
      apply(); paint(); return;
    }
    if (!item || !s || !item.cal[s]) {
      api.sel = null; apply(); uncaption();
      $$('#cStage .simv').forEach(function (v) { v.classList.remove('fb12-tint'); });
      var r0 = $('#cColors button[data-i="0"]'); if (r0) r0.click(); else redrawNative();
    } else {
      var real = $('#cColors button[data-i="0"]');
      if (real && !real.classList.contains('on')) real.click();   // 지연판 '색감 예시'가 켜져 있으면 실제 원단으로 돌린 뒤 얹음
      api.sel = { sid: s, name: item.n, t: item.cal[s][0], tb: item.cal[s][1], item: item };
      apply();
    }
    try { localStorage.setItem('fb1208.fabric', api.sel ? api.sel.name : ''); } catch (e) {}
    paint();
  }

  // ───────── 12/09 방별로 고르기 → 다음 방 → 최종 보기(방마다 고른 원단을 차례로 걸어 봄) ─────────
  var RK = 'fb1208.rooms', rooms = {}, restoring = false, lastRoom = '', tour = null;
  try { rooms = JSON.parse(localStorage.getItem(RK) || '{}') || {}; } catch (e) { rooms = {}; }
  function roomBtns() { return $$('#p-curtain .pmm-rooms button').filter(function (b) { return b.textContent.trim(); }); }
  function curRoom() { var b = roomBtns().filter(function (b) { return b.classList.contains('on'); })[0]; return b ? b.textContent.trim() : ''; }
  function planKey() { var s = $('#p-curtain .pmm select'); return s ? s.value : ''; }
  function rkey(r) { return planKey() + '|' + r; }
  function opsBtns() { return $$('#cOps > button').filter(function (b) { return !b.hidden && b.offsetParent; }).slice(0, 3); }   // 열기·반만·닫기
  function save() {
    var r = curRoom(); if (restoring || !r) return;
    var oi = opsBtns().map(function (b) { return b.classList.contains('on'); }).indexOf(true);
    var D = curType() === '이중커튼' ? { i: api.dsel.in ? api.dsel.in.n : '', o: api.dsel.out ? api.dsel.out.n : '', s: $$('#p-curtain [data-d].on').map(function (b) { return b.dataset.d; }) } : 0;
    rooms[rkey(r)] = { t: curType(), n: api.sel ? api.sel.name : '', o: oi, d: D };
    try { localStorage.setItem(RK, JSON.stringify(rooms)); } catch (e) {}
    steps();
  }
  function restore() {
    var v = rooms[rkey(curRoom())]; if (!v) { steps(); return; }
    restoring = true;
    if (v.t && curType() !== v.t) { var tb = $$('#cTypes button').filter(function (x) { return x.textContent.trim() === v.t; })[0]; if (tb) tb.click(); }
    setTimeout(function () {
      var find = function (n) { return n && api.data ? api.data.items.filter(function (x) { return x.n === n; })[0] || null : null; };
      if (v.d) {
        api.dsel.in = find(v.d.i); api.dsel.out = find(v.d.o); setLayer(api.layer); apply();
        (v.d.s || []).forEach(function (k) { var b = $('#p-curtain [data-d="' + k + '"]'); if (b && !b.classList.contains('on')) b.click(); });
      } else {
        var it = find(v.n);
        if (it) choose(it); else if (api.sel) choose(null);
        var ob = opsBtns()[v.o]; if (ob && !ob.classList.contains('on')) ob.click();
      }
      restoring = false; steps();
    }, 200);
  }
  function label(v) { if (v && v.d) return '이중 · 속지 ' + (v.d.i || '사진 속') + ' / 겉지 ' + (v.d.o || '사진 속'); return v ? (v.n || '사진 속 원단') + (v.t ? ' · ' + v.t.replace(' 커튼', '') : '') : '아직 안 고름'; }
  function steps() {
    var sd = $('#fb12-side'); if (!sd || !roomBtns().length) return;
    var w = $('#fb12-steps');
    if (!w) { w = el('section', 'fb12-steps'); w.id = 'fb12-steps'; }
    if (sd.firstChild !== w) sd.insertBefore(w, sd.firstChild);
    var rs = roomBtns(), cur = curRoom(), done = 0; w.innerHTML = '';
    var hd = el('div', 'fb12-st-hd'); hd.appendChild(el('b', '', '방마다 골라 보기')); w.appendChild(hd);
    var row = el('div', 'fb12-st-row');
    rs.forEach(function (b, i) {
      var r = b.textContent.trim(), v = rooms[rkey(r)]; if (v) done++;
      var c = el('button', 'fb12-st' + (r === cur ? ' on' : '') + (v ? ' ok' : ''), (i + 1) + '. ' + r + (v ? ' ✓' : '')); c.type = 'button';
      c.title = r + ' · ' + label(v); c.onclick = function () { b.click(); };
      row.appendChild(c);
    });
    w.appendChild(row);
    var act = el('div', 'fb12-st-act');
    var ix = rs.map(function (b) { return b.textContent.trim(); }).indexOf(cur);
    var nx = el('button', 'fb12-st-next', ix >= 0 && ix < rs.length - 1 ? '다음 방: ' + rs[ix + 1].textContent.trim() + ' ▶' : '처음 방으로 ▶'); nx.type = 'button';
    nx.onclick = function () { save(); var t = rs[ix >= 0 && ix < rs.length - 1 ? ix + 1 : 0]; if (t) t.click(); };
    var fin = el('button', 'fb12-st-fin', '최종 보기 (' + done + '개 방)'); fin.type = 'button'; fin.disabled = !done;
    fin.onclick = startTour;
    /* v145 12/17 대표님: '저장하기'가 안 보이고 다음 방 흐름이 어렵다 → 기존 버튼은 그대로 두고, 맨 위에 큰 '저장하기', 다음 방 버튼은 저장도 같이 한다고 적음, 플래너 안에서 열렸으면 '저장하고 플래너로' */
    var hasNext = ix >= 0 && ix < rs.length - 1, sv = el('button', 'fb12-st-save' + (rooms[rkey(cur)] ? ' ok' : ''), rooms[rkey(cur)] ? '✓ ' + cur + ' 저장됨 · ' + label(rooms[rkey(cur)]) : '✓ ' + (cur || '이 방') + ' 커튼 저장하기'); sv.type = 'button';
    sv.onclick = function () { save(); planPut(); note((cur || '이 방') + ' 커튼을 저장했어요' + (hasNext ? ' · 다음 방도 골라 보세요' : '')); };
    nx.textContent = hasNext ? '저장하고 다음 방: ' + rs[ix + 1].textContent.trim() + ' ▶' : '저장하고 처음 방으로 ▶';
    nx.onclick = function () { save(); planPut(); var t = rs[hasNext ? ix + 1 : 0]; if (t) { var tn = t.textContent.trim(); note((cur || '이 방') + ' 저장 → ' + tn + ' 고르기'); t.click(); if (api.wz && api.wz.step()) setTimeout(function () { api.wz.go(rooms[rkey(tn)] ? 5 : 2); }, 400); } };
    w.appendChild(sv); act.appendChild(nx); w.appendChild(act);
    if (window !== window.top) { var bk = el('button', 'fb12-st-back', '✓ 저장하고 플래너로 돌아가기'); bk.type = 'button';
      bk.onclick = function () { save(); planPut(); try { parent.postMessage({ dih: 'chSaved' }, '*'); } catch (e) {} }; act.appendChild(bk); }
    act.appendChild(fin);
  }
  /* 고른 커튼을 플래너 제안서(dih_plan_v1)의 '커튼·블라인드'로 담기 — 방마다 한 줄 */
  function planPut() {
    try {
      var pk = planKey(), L = roomBtns().map(function (b) { return b.textContent.trim(); }).filter(function (r) { return rooms[pk + '|' + r]; });
      if (!L.length) return;
      var P = JSON.parse(localStorage.getItem('dih_plan_v1') || 'null') || { list: [], items: {}, plan: '84A', t: Date.now() };
      P.items = P.items || {}; P.list = P.list || []; if (P.list.indexOf('curtain') < 0) P.list.push('curtain');
      var f = rooms[pk + '|' + L[0]];
      P.items.curtain = { k: 'curtain', n: L.length === 1 ? label(f) : L.length + '개 방 커튼·블라인드', sub: L.map(function (r) { return r; }).join(' · '), img: P.items.curtain && P.items.curtain.img || '',
        rows: [{ l: '고른 곳', v: '커튼·블라인드 체험관' }].concat(L.map(function (r) { return { l: r, v: label(rooms[pk + '|' + r]) }; })),
        text: L.map(function (r) { return '· 커튼·블라인드(' + r + '): ' + label(rooms[pk + '|' + r]); }).join('\n'), ts: Date.now() };
      P.ts = Date.now(); localStorage.setItem('dih_plan_v1', JSON.stringify(P));
    } catch (e) {}
  }
  api.planPut = function () { save(); planPut(); };
  function note(t) { var n = $('#fb12-note'); if (!n) { n = el('div', 'fb12-note'); n.id = 'fb12-note'; document.body.appendChild(n); } n.textContent = t; n.classList.add('on'); clearTimeout(note.t); note.t = setTimeout(function () { n.classList.remove('on'); }, 2600); }
  function startTour() {
    save();
    var list = roomBtns().map(function (b) { return b.textContent.trim(); }).filter(function (r) { return rooms[rkey(r)]; });
    if (!list.length) return;
    tour = { list: list, i: 0, auto: 0 };
    document.documentElement.classList.add('fb12-touring');
    var st = $('#cStage'); if (st && st.scrollIntoView) st.scrollIntoView({ block: 'center', behavior: 'smooth' });
    goTour(0);
  }
  function goTour(i) {
    if (!tour) return;
    tour.i = (i + tour.list.length) % tour.list.length;
    var r = tour.list[tour.i], b = roomBtns().filter(function (x) { return x.textContent.trim() === r; })[0];
    if (b && !b.classList.contains('on')) b.click(); else restore();
    tourBar();
  }
  function tourBar() {
    var st = $('#cStage'); if (!st || !tour) return;
    var bar = $('#fb12-tour');
    if (!bar) { bar = el('div', 'fb12-tour'); bar.id = 'fb12-tour'; }
    if (bar.parentNode !== st) st.appendChild(bar);
    var r = tour.list[tour.i], v = rooms[rkey(r)];
    bar.innerHTML = '';
    var pv = el('button', '', '◀'); pv.type = 'button'; pv.setAttribute('aria-label', '이전 방'); pv.onclick = function (e) { e.stopPropagation(); goTour(tour.i - 1); };
    var tx = el('span'); tx.appendChild(el('b', '', '최종 보기 ' + (tour.i + 1) + '/' + tour.list.length + ' · ' + r)); tx.appendChild(el('small', '', label(v)));
    var nx = el('button', '', '▶'); nx.type = 'button'; nx.setAttribute('aria-label', '다음 방'); nx.onclick = function (e) { e.stopPropagation(); goTour(tour.i + 1); };
    var au = el('button', 'fb12-tour-auto', tour.auto ? '멈춤' : '자동 넘김'); au.type = 'button';
    au.onclick = function (e) { e.stopPropagation(); if (tour.auto) { clearInterval(tour.auto); tour.auto = 0; } else tour.auto = setInterval(function () { goTour(tour.i + 1); }, 4000); tourBar(); };
    var ex = el('button', 'fb12-tour-ex' + (tour.ex ? ' on' : ''), tour.ex ? '우리 방으로' : '완성 예시'); ex.type = 'button';
    ex.onclick = function (e) { e.stopPropagation(); tour.ex = !tour.ex; tourBar(); };
    var x = el('button', 'fb12-tour-x', '끝내기'); x.type = 'button'; x.onclick = function (e) { e.stopPropagation(); endTour(); };
    [pv, tx, nx, ex, au, x].forEach(function (n) { bar.appendChild(n); });
    example(r, v);
  }
  // 12/09 완성 예시 이미지(힉스필드, 방 종류 × 원단 종류) — 최종 보기에서 '완성 예시'를 누르면 사진 위에 겹쳐 보임
  function example(r, v) {
    var st = $('#cStage'), w = $('#fb12-ex');
    // 12/10 이중커튼: 겉지 열림(o)/닫힘(c) 예시 따로
    var on = !!(tour && tour.ex && v), sidv = v && (v.t === '이중커튼' ? 'double_' + (v.d && (v.d.s || []).indexOf('o0') >= 0 ? 'c' : 'o') : sidOf(v.t));
    if (!on || !sidv) { if (w) w.parentNode.removeChild(w); return; }
    var kind = /거실/.test(r) ? 'living' : /안방/.test(r) ? 'master' : 'small';
    if (!w) {
      w = el('div', 'fb12-ex'); w.id = 'fb12-ex'; w.appendChild(el('img')); w.appendChild(el('em', '', '예시 이미지 · 실제 시공과 다를 수 있음'));
      // 12/10 '가까이 보기': 원단 결·주름이 잘 보이는 옆 각도 사진(_v2, 기본 색)
      var ang = el('button', 'fb12-ex-ang', '가까이 보기'); ang.type = 'button';
      ang.onclick = function (e) { e.stopPropagation(); if (!tour) return; tour.v2 = !tour.v2; tourBar(); };
      w.appendChild(ang);
      // 12/11 '저녁 조명': 간접조명 켠 저녁 사진(_n, 가까이는 _v2n)
      var nt = el('button', 'fb12-ex-nt', '저녁 조명'); nt.type = 'button';
      nt.onclick = function (e) { e.stopPropagation(); if (!tour) return; tour.nt = !tour.nt; tourBar(); };
      w.appendChild(nt);
    }
    if (w.parentNode !== st) st.insertBefore(w, $('#fb12-tour'));
    var v2 = !!tour.v2, nn = !!tour.nt, im = w.firstChild, base = BASE + 'hf/' + kind + '_' + sidv, tn = v2 ? 'v2' : toneOf(sidv, v);
    var src = base + (tn ? '_' + tn : '') + (nn ? (v2 ? 'n' : '_n') : '') + '.webp';
    $('.fb12-ex-ang', w).textContent = v2 ? '정면 보기' : '가까이 보기';
    $('.fb12-ex-nt', w).textContent = nn ? '낮 보기' : '저녁 조명';
    // 색·각도·저녁 버전 사진이 없으면 (저녁 기본 →) 기본 사진으로
    var fb = [nn && tn ? base + '_n.webp' : '', base + '.webp'].filter(function (x) { return x && x !== src; });
    im.onerror = fb.length ? function () { var n = fb.shift(); if (!fb.length) im.onerror = null; im.src = n; } : null;
    if (im.getAttribute('src') !== src) { im.src = src; im.alt = r + ' ' + (v.t || '') + ' 완성 예시 이미지'; }
  }
  // 12/10 완성 예시 색 버전(힉스필드): 고른 원단 색(이중은 겉지) 밝기·채도로 l 밝은 흰·아이보리 / g 회색 / d 진한 / b 베이지
  //  기본 사진 색(NT)과 같으면 '' = 기본 파일. 종류마다 있는 색만(TV), 없으면 가까운 색
  var NT = { chiffon: 'l', linen: 'l', nonblackout: 'b', blackout: 'd', double_o: 'b', double_c: 'b' };
  var TV = { chiffon: 'lg', linen: 'lg', nonblackout: 'lgdb', blackout: 'lgdb', double_o: 'lgdb', double_c: 'lgdb' };
  function toneOf(s, v) {
    var n = s.indexOf('double') === 0 ? (v.d && v.d.o) : v.n, it = n && api.data ? api.data.items.filter(function (x) { return x.n === n; })[0] : null;
    var m = it && /^#?([0-9a-f]{6})$/i.exec(it.h || ''); if (!m || !NT[s]) return '';
    var c = parseInt(m[1], 16), R = (c >> 16) / 255, G = (c >> 8 & 255) / 255, B = (c & 255) / 255;
    var L = 0.2126 * R + 0.7152 * G + 0.0722 * B, ch = Math.max(R, G, B) - Math.min(R, G, B);
    var t = L > 0.8 ? 'l' : L < 0.3 ? 'd' : (ch < 0.08 || B >= R) ? 'g' : 'b';
    if (TV[s].indexOf(t) < 0) t = t === 'd' ? 'g' : 'l';
    return t === NT[s] ? '' : t;
  }
  function endTour() {
    if (tour && tour.auto) clearInterval(tour.auto);
    tour = null; document.documentElement.classList.remove('fb12-touring');
    var bar = $('#fb12-tour'); if (bar) bar.parentNode.removeChild(bar);
    var w = $('#fb12-ex'); if (w) w.parentNode.removeChild(w);
  }
  function onRoom() {
    var r = curRoom(); if (!r || r === lastRoom) return;
    var first = !lastRoom; lastRoom = r;
    if (!first) restore(); else steps();
    if (tour) tourBar();
  }
  api.rooms = { save: save, restore: restore, start: startTour, end: endTour, data: function () { return rooms; } };
  function redrawNative() { var on = $('#cOps button.on'); if (on) on.click(); }

  // ───────── 원단 고르기 칸 ─────────
  var box;
  function lines(items) {
    var m = {}, order = [];
    items.forEach(function (x) { if (!m[x.l]) { m[x.l] = { name: x.l, items: [], ph: 0 }; order.push(m[x.l]); } m[x.l].items.push(x); if (x.ph.length) m[x.l].ph++; });
    // 12/11 직원 피드백 '색 바꿔도 안 바뀜': 키즈·자수(흰 바탕 무늬) 줄이 맨 앞이라 색이 다 흰색 → 맨 뒤로
    var pat = function (g) { return /키즈|자수/.test(g.name) ? 1 : 0; };
    return order.sort(function (a, b) { return pat(a) - pat(b) || b.ph - a.ph || b.items.length - a.items.length || (a.name < b.name ? -1 : 1); });
  }
  function build() {
    var ops = $('#cOps'); if (!ops || !api.data) return;
    if (!box) {
      box = el('section', 'fb12'); box.id = 'fb1208';
      var hd = el('div', 'fb12-hd'); hd.appendChild(el('b', '', '우리 원단으로 보기')); hd.appendChild(el('span', 'fb12-cnt'));
      box.appendChild(hd);
      box.appendChild(el('div', 'fb12-types'));
      box.appendChild(el('div', 'fb12-lines'));
      box.appendChild(el('div', 'fb12-sw'));
      box.appendChild(el('div', 'fb12-pick'));
    }
    var sd = side(); if (sd) { if (ops.parentNode !== sd) sd.insertBefore(ops, sd.firstChild); if (box.previousElementSibling !== ops) sd.insertBefore(box, ops.nextSibling); }
    else if (box.previousElementSibling !== ops) ops.parentNode.insertBefore(box, ops.nextSibling);
    paint();
  }
  function paint() {
    if (blist) bpanel();   // 커튼에서 고른 속지를 블라인드 칸에도
    if (!box) return;
    var s = sid(), items = pool(s), row = $('#cColors') && $('#cColors').closest('.row');
    box.hidden = !s || !items.length;
    if (row) row.classList.toggle('fb12-hide', !box.hidden);
    // 종류(지연판 #cTypes 단추를 대신 누름)
    var ty = $('.fb12-types', box); ty.innerHTML = '';
    TYPES.forEach(function (T) {
      var b = el('button', 'fb12-ty' + (T[1] === s ? ' on' : ''), T[2]); b.type = 'button';
      b.onclick = function () { var nb = $$('#cTypes button').filter(function (x) { return x.textContent.trim() === T[0]; })[0]; if (nb) { nb.click(); setTimeout(save, 300); } };
      ty.appendChild(b);
    });
    var lay = $('.fb12-layer', box);
    if (!lay) { lay = el('div', 'fb12-layer'); ty.parentNode.insertBefore(lay, ty.nextSibling); }
    lay.hidden = s !== 'double'; lay.innerHTML = '';
    if (s === 'double') {
      [['in', '속지 원단'], ['out', '겉지 원단']].forEach(function (Y) {
        var x = api.dsel[Y[0]], b = el('button', 'fb12-lay' + (api.layer === Y[0] ? ' on' : '')); b.type = 'button';
        b.appendChild(el('b', '', Y[1])); b.appendChild(el('small', '', x ? (x.c || x.n) : '사진 속 원단'));
        if (x) { var dt = el('i'); dt.style.background = x.h; b.insertBefore(dt, b.firstChild); }
        b.onclick = function () { setLayer(Y[0]); };
        lay.appendChild(b);
      });
      var oo = $('#p-curtain [data-d="o1"].on');
      if (api.layer === 'out' && oo) lay.appendChild(el('p', 'fb12-lay-tip', '겉지가 열려 있어요 · 오른쪽 「겉지 닫기」를 누르면 겉지 색이 크게 보여요'));
    }
    if (box.hidden) return;
    var L = lines(items);
    if (!api.line || !L.some(function (x) { return x.name === api.line; })) api.line = api.sel && api.sel.item ? api.sel.item.l : L[0].name;
    var ln = $('.fb12-lines', box); ln.innerHTML = '';
    var real = el('button', 'fb12-ln fb12-real' + (api.sel ? '' : ' on'), '사진 속 원단'); real.type = 'button'; real.onclick = function () { choose(null); save(); }; ln.appendChild(real);
    // 12/11 직원 피드백(단추가 너무 많음): 원단 줄은 처음 7개 + 고른 줄만, 나머지는 '더 보기'
    var MAX = 7;
    L.forEach(function (g, k) {
      if (!api.allLines && k >= MAX && g.name !== api.line) return;
      var b = el('button', 'fb12-ln' + (g.name === api.line ? ' on' : ''), g.name); b.type = 'button';
      b.onclick = function () { api.line = g.name; paint(); var sw = $('.fb12-sw', box); if (sw) sw.scrollLeft = 0; };
      ln.appendChild(b);
    });
    if (L.length > MAX) { var mo = el('button', 'fb12-ln fb12-more', api.allLines ? '접기 ▲' : '원단 더 보기 (' + (L.length - MAX) + ') ▼'); mo.type = 'button'; mo.onclick = function () { api.allLines = !api.allLines; paint(); }; ln.appendChild(mo); }
    var cur = L.filter(function (g) { return g.name === api.line; })[0];
    $('.fb12-cnt', box).textContent = cur ? cur.name + ' · ' + cur.items.length + '색' : '';
    var hd = $('.fb12-hd', box), gb = $('.fb12-grid-open', hd);
    if (!gb) { gb = el('button', 'fb12-grid-open', '색 한눈에 보기'); gb.type = 'button'; hd.insertBefore(gb, $('.fb12-cnt', hd)); }
    gb.hidden = !cur || cur.items.length < 2; gb.onclick = function () { grid(cur); };
    var sw = $('.fb12-sw', box); sw.innerHTML = '';
    (cur ? cur.items : []).forEach(function (x) {
      var b = el('button', 'fb12-chip' + (api.sel && api.sel.name === x.n ? ' on' : '') + (x.ph.length ? ' ph' : '')); b.type = 'button';
      b.title = x.n; b.setAttribute('aria-label', x.n + (x.ph.length ? ' · 실제 시공 사진 있음' : ''));
      // 12/11 키즈·자수 무늬 원단: 색 동그라미가 흰색뿐이라 안 바뀌어 보임 → 실제 시공 사진을 동그라미에
      var i = el('i'), pat = /키즈|자수/.test(x.l + x.n) && x.ph.length; i.style.background = pat ? x.h + ' url(' + PH + x.ph[0] + '.webp) center/cover' : x.h; b.appendChild(i);
      b.appendChild(el('span', '', x.c || x.n.replace(x.l, '').trim() || x.n));
      b.onclick = function () { choose(x); save(); };   // 손님이 고른 것만 그 방에 적음(방 옮길 때 자동으로 이어진 원단은 안 적음)
      sw.appendChild(b);
    });
    var pk = $('.fb12-pick', box); pk.innerHTML = '';
    if (api.sel) {
      var x = api.sel.item, t = el('div', 'fb12-pt');
      t.appendChild(el('b', '', x.n));
      t.appendChild(el('small', '', /키즈|자수/.test(x.l + x.n) && x.ph.length ? '무늬 원단은 화면에 바탕색만 입혀져요 · 무늬는 아래 실제 시공 사진에서 확인' : x.ph.length ? '화면 색은 입혀 본 예시 · 아래는 이 원단 실제 시공 사진' : '화면 색은 입혀 본 예시 · 실물 견본은 상담 때 확인'));
      pk.appendChild(t);
      if (x.ph.length) {
        var ph = el('div', 'fb12-ph');
        x.ph.forEach(function (h) { var b = el('button'); b.type = 'button'; var im = el('img'); im.loading = 'lazy'; im.decoding = 'async'; im.alt = x.n + ' 실제 시공 사진'; im.onerror = function () { drop(this.parentNode); if (!ph.children.length) drop(ph); }; im.src = PH + h + '.webp'; b.appendChild(im); b.onclick = function () { zoom(h, x.n); }; ph.appendChild(b); });
        pk.appendChild(ph);
      }
    }
  }
  // 12/09 (철거 선택 화면에서 가져옴) 같은 줄 원단 색 한눈에 → 한 칸 누르면 그 색 선택
  //  ① 원단북 색(기본): 힉스필드 사진(닫힌 커튼)을 원단북 hex 그대로 다시 칠한 사진(hf/col, tools/recolor_hf.py)
  //  ② 지금 방에: 지금 보고 있는 방 사진에 색 입힌 것(지연판 색 입히기 복제)
  var hfix = null;
  function loadHf() { if (hfix) return Promise.resolve(hfix); return fetch(BASE + 'hf/col/index.json', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }).then(function (d) { hfix = d || {}; return hfix; }); }
  function drop(n) { if (n && n.parentNode) n.parentNode.removeChild(n); }
  function grid(cur, mode) {
    var st = $('#cStage'), s = sid(); if (!st || !s || !cur) return;
    loadHf().then(function (ix) {
      drop($('.fb12-gridw'));
      var photo = mode !== 'room' && cur.items.some(function (it) { return ix[it.n]; });
      var o = el('div', 'fb12-gridw'), inner = el('div', 'fb12-gridbox');
      var close = function () { drop(o); };
      var hd = el('div', 'fb12-grid-hd'); hd.appendChild(el('b', '', cur.name + ' · ' + cur.items.length + '색 한눈에'));
      var tb = el('div', 'fb12-grid-tabs');
      [['book', '원단북 색 그대로'], ['room', '지금 방에 입혀 보기']].forEach(function (T) {
        var b = el('button', (photo ? T[0] === 'book' : T[0] === 'room') ? 'on' : '', T[1]); b.type = 'button';
        b.onclick = function () { grid(cur, T[0]); }; tb.appendChild(b);
      });
      hd.appendChild(tb);
      var x = el('button', 'fb12-grid-x', '닫기'); x.type = 'button'; x.onclick = close; hd.appendChild(x);
      inner.appendChild(hd);
      inner.appendChild(el('p', 'fb12-grid-note', photo ? '예시 이미지 · 커튼 색은 원단북 색상값 그대로 · 실물은 견본으로 확인' : '지금 보고 있는 방 사진에 색을 입혀 본 예시'));
      var g = el('div', 'fb12-grid'), W = st.offsetWidth, H = st.offsetHeight;
      cur.items.slice(0, 30).forEach(function (it) {
        if (!calOf(it, s) && !photo) return;
        var c = el('button', 'fb12-cell' + (api.sel && api.sel.name === it.n ? ' on' : '')); c.type = 'button';
        var fr = el('div', 'fb12-cell-fr');
        if (photo && ix[it.n]) {
          var im = el('img'); im.loading = 'lazy'; im.decoding = 'async'; im.alt = it.n + ' 예시 이미지'; im.src = BASE + 'hf/col/' + ix[it.n] + '.webp';
          fr.className += ' fb12-cell-ph'; fr.appendChild(im);
          var big = el('i', 'fb12-big', '크게'); big.setAttribute('role', 'button'); big.setAttribute('aria-label', it.n + ' 크게 보기');
          (function (src, name) { big.onclick = function (e) { e.stopPropagation(); var z = el('div', 'fb12-zoom'); var zi = el('img'); zi.src = src; zi.alt = name; z.appendChild(zi); z.appendChild(el('p', '', name + ' · 예시 이미지(원단북 색상값 그대로)')); z.onclick = function () { drop(z); }; document.body.appendChild(z); }; })(im.src, it.n);
          fr.appendChild(big);
        } else {
          var cl = st.cloneNode(true);
          cl.removeAttribute('id'); $$('[id]', cl).forEach(function (n) { n.removeAttribute('id'); });
          $$('button, .realtag, .fb12-tour, .fb12-ex, .tag, .note', cl).forEach(drop);
          $$('*', cl).forEach(function (n) { if (!n.children.length && /모터|작동 중/.test(n.textContent)) drop(n); });   // '전동 모터 작동 중' 알림 빼기
          $$('*', cl).forEach(function (n) { n.style.transition = 'none'; n.style.animation = 'none'; });
          cl.style.width = W + 'px'; cl.style.height = H + 'px'; cl.className += ' fb12-clone';
          $$('.simv', cl).forEach(function (v) {
            if (v.dataset.sid === 'double' && s === 'double') { var m = { in: api.dsel.in, out: api.dsel.out }; m[api.layer] = it; dbl(v, m); return; }
            if (v.dataset.sid !== s || !it.cal[s]) return;
            var t = it.cal[s];
            v.classList.add('fb12-tint');
            if (!t[0]) { v.style.setProperty('--tint', 'transparent'); v.style.setProperty('--tinta', '0'); v.style.setProperty('--tb', '1'); }
            else { v.style.setProperty('--tint', t[0]); v.style.setProperty('--tinta', '1'); v.style.setProperty('--tb', String(t[1])); v.style.setProperty('--sat', '1'); }
          });
          fr.appendChild(cl);
        }
        c.appendChild(fr);
        var lb = el('span'); var dot = el('i'); dot.style.background = it.h; lb.appendChild(dot); lb.appendChild(document.createTextNode(it.c || it.n.replace(it.l, '').trim() || it.n));
        c.appendChild(lb);
        c.title = it.n; c.onclick = function () { if (calOf(it, s)) { choose(it); save(); } close(); };
        g.appendChild(c);
      });
      inner.appendChild(g); o.appendChild(inner);
      o.onclick = function (e) { if (e.target === o) close(); };
      document.body.appendChild(o);
      requestAnimationFrame(function () { $$('.fb12-cell-fr', g).forEach(function (f) { if (f.classList.contains('fb12-cell-ph')) return; var k = f.offsetWidth / W; f.firstChild.style.transform = 'scale(' + k + ')'; f.style.height = Math.round(H * k) + 'px'; }); });
    });
  }
  function zoom(h, name) {
    var o = el('div', 'fb12-zoom'); var im = el('img'); im.src = PH + h + '.webp'; im.alt = name;
    o.appendChild(im); o.appendChild(el('p', '', name + ' · 데코인홈 실제 시공 사진'));
    o.onclick = function () { o.remove(); }; document.body.appendChild(o);
  }

  // ───────── 12/09 사진 옆(노트북)·바로 아래(폰) 한 묶음: 열림 단추 → 원단 → 작은 평면도 ─────────
  //  노트북에서 사진이 커서 단추·원단이 화면 밖으로 밀림(대표님 12/09 "스크롤 내리기 힘들다") → 사진 오른쪽 칸(CSS grid)
  function side() {
    var stage = $('#cStage'); if (!stage) return null;
    var sd = $('#fb12-side');
    if (!sd) { sd = el('div', 'fb12-side'); sd.id = 'fb12-side'; }
    var after = stage.nextElementSibling && stage.nextElementSibling.classList.contains('zv-open') ? stage.nextElementSibling : stage;
    if (after.nextElementSibling && after.nextElementSibling.id === 'fb12-quick') after = after.nextElementSibling;   // v145 바꾸기 줄 다음
    if (sd.parentNode !== stage.parentNode || sd.previousElementSibling !== after) stage.parentNode.insertBefore(sd, after.nextSibling);
    return sd;
  }
  function movePlan() {
    var pmm = $('#p-curtain .pmm'), sd = side();
    if (!pmm || !sd) return;
    var slot = $('#fb12-plan') || el('div', 'fb12-plan'); slot.id = 'fb12-plan';
    if (slot.parentNode !== sd) sd.appendChild(slot); else if (sd.lastElementChild !== slot) sd.appendChild(slot);
    if (pmm.parentNode !== slot) slot.appendChild(pmm);
    pmm.dataset.fb12 = '1';
  }

  // ───────── 시작 ─────────
  // ───────── 12/09 블라인드 + 속지 맞춰 보기(대표님 "블라인드랑 속지 매칭도 되게") ─────────
  //  블라인드 종류마다 힉스필드 사진 1장(글로만 생성) → 속지만 원단북 hex 그대로 다시 칠한 사진(hf/blind/col, tools/recolor_blind.py)
  //  커튼 칸에서 고른 속지(쉬폰·린넨 또는 이중 속지)가 있으면 그것부터 보여 줌
  var BT = { '콤비 블라인드': 'combi', '우드 블라인드': 'wood', '알루미늄 블라인드': 'aluminum', '허니콤 블라인드': 'honeycomb', '롤스크린': 'roller', '전동 블라인드': 'combi' };
  var blist = null, bsel = null, bline = null, bview = '', bnt = false;
  try { bsel = localStorage.getItem('fb1208.bsheer') || null; } catch (e) {}
  function bpanel() {
    var ops = $('#bOps'); if (!ops || !api.data) return;
    // 12/11 직원 피드백 '블라인드도 커튼처럼 오른쪽에 조작 단추': 사진 옆 칸(#fb12-bside)에 단추 + 속지 맞춰 보기
    var st = $('#bStage'), bs = $('#fb12-bside');
    if (st) {
      if (!bs) { bs = el('div', 'fb12-side fb12-bside'); bs.id = 'fb12-bside'; }
      var after = st.nextElementSibling && st.nextElementSibling.classList.contains('zv-open') ? st.nextElementSibling : st;
      if (bs.parentNode !== st.parentNode || bs.previousElementSibling !== after) st.parentNode.insertBefore(bs, after.nextSibling);
      if (ops.parentNode !== bs) bs.insertBefore(ops, bs.firstChild);
      // 12/11 대표님 "올리고 내리며 종류 바꾸려니 스크롤이 너무 길다": 종류·원단·색 칸을 조작 단추 바로 아래로
      var bctl = $('#bTypes') && $('#bTypes').closest('.ctl');
      if (bctl && bctl.previousElementSibling !== ops) ops.parentNode.insertBefore(bctl, ops.nextSibling);
    }
    var w = $('#fb12-bs');
    if (!w) {
      w = el('section', 'fb12-bs'); w.id = 'fb12-bs';
      var hd = el('div', 'fb12-bs-hd'); hd.appendChild(el('b', '', '블라인드 + 속지 맞춰 보기')); hd.appendChild(el('small', '', '창 안쪽 블라인드 + 커튼박스 속지(양옆으로 묶음)'));
      w.appendChild(hd);
      var fr = el('button', 'fb12-bs-fr'); fr.type = 'button'; fr.appendChild(el('img')); fr.appendChild(el('em', '', '예시 이미지 · 속지 색은 원단북 색상값 그대로'));
      fr.onclick = function () { var im = $('img', fr); if (!im.src) return; var z = el('div', 'fb12-zoom'); var zi = el('img'); zi.src = im.src; zi.alt = im.alt; z.appendChild(zi); z.appendChild(el('p', '', im.alt)); z.onclick = function () { if (z.parentNode) z.parentNode.removeChild(z); }; document.body.appendChild(z); };
      w.appendChild(fr);
      w.appendChild(el('div', 'fb12-bs-name'));
      w.appendChild(el('div', 'fb12-lines fb12-bs-lines'));
      w.appendChild(el('div', 'fb12-sw fb12-bs-sw'));
    }
    var wa = ops.nextElementSibling && ops.nextElementSibling.contains($('#bTypes')) ? ops.nextElementSibling : ops; // 종류 칸 다음
    if (w.previousElementSibling !== wa) ops.parentNode.insertBefore(w, wa.nextSibling);
    var bt = $('#bTypes button.on'), bid = bt ? BT[bt.textContent.trim()] : null;
    w.hidden = !bid || !blist || !blist[bid];
    if (w.hidden) return;
    var items = api.data.items.filter(function (x) { return x.k === 's' && hfix && hfix[x.n]; });
    var mine = api.dsel.in || (api.sel && api.sel.item && api.sel.item.k === 's' ? api.sel.item : null);
    // 처음엔 색이 분명한 속지로(흰 속지면 맞춰 봐도 차이가 안 보임 — 12/11 직원 피드백)
    var dark = function (x) { var v = parseInt((x.h || '#fff').slice(1), 16); return ((v >> 16 & 255) + (v >> 8 & 255) + (v & 255)) < 600; };
    var it = items.filter(function (x) { return x.n === bsel; })[0] || mine || items.filter(dark)[0] || items[0];
    if (!it) { w.hidden = true; return; }
    var L = lines(items);
    if (!bline || !L.some(function (g) { return g.name === bline; })) bline = it.l;
    // 12/10 보기: 속지 맞춤(기본) / 방별 블라인드만(거실·안방·작은방) / 가까이 — 방별·가까이 사진은 hf/blind/ex, 없으면 기본으로
    var vw = $('.fb12-bs-vw', w); if (!vw) { vw = el('div', 'fb12-lines fb12-bs-vw'); w.insertBefore(vw, $('.fb12-bs-name', w)); }
    vw.innerHTML = ''; [['', '속지 맞춤'], ['living', '거실'], ['master', '안방'], ['small', '작은방'], ['v2', '가까이']].forEach(function (V) { var b = el('button', 'fb12-ln' + (V[0] === bview ? ' on' : ''), V[1]); b.type = 'button'; b.onclick = function () { bview = V[0]; bpanel(); }; vw.appendChild(b); });
    // 12/11 거실·안방·작은방 보기에서 '저녁 조명'(_n)
    var room = /^(living|master|small)$/.test(bview);
    if (room) { var nb = el('button', 'fb12-ln fb12-bnt' + (bnt ? ' on' : ''), '저녁 조명'); nb.type = 'button'; nb.onclick = function () { bnt = !bnt; bpanel(); }; vw.appendChild(nb); }
    var im = $('.fb12-bs-fr img', w), def = BASE + 'hf/blind/col/' + bid + '_' + hfix[it.n] + '.webp', day = BASE + 'hf/blind/ex/' + bid + '_' + bview + '.webp';
    var src = bview ? (room && bnt ? day.replace('.webp', '_n.webp') : day) : def;
    im.onerror = bview ? function () { if (src !== day && im.src.indexOf('_n.webp') > 0) { im.src = day; return; } im.onerror = null; im.src = def; } : null;
    $('.fb12-bs-fr em', w).textContent = bview ? '예시 이미지 · 블라인드만' : '예시 이미지 · 속지 색은 원단북 색상값 그대로';
    if (im.getAttribute('src') !== src) { im.src = src; im.alt = bt.textContent.trim() + (bview ? '' : ' + 속지 ' + it.n) + ' · 예시 이미지'; }
    var nm = $('.fb12-bs-name', w); nm.innerHTML = '';
    var dt = el('i'); dt.style.background = it.h; nm.appendChild(dt); nm.appendChild(el('b', '', '속지 · ' + it.n));
    if (mine && mine.n === it.n) nm.appendChild(el('small', '', '커튼에서 고른 속지'));
    var ln = $('.fb12-bs-lines', w); ln.innerHTML = '';
    L.forEach(function (g) { var b = el('button', 'fb12-ln' + (g.name === bline ? ' on' : ''), g.name); b.type = 'button'; b.onclick = function () { bline = g.name; bpanel(); }; ln.appendChild(b); });
    var sw = $('.fb12-bs-sw', w); sw.innerHTML = '';
    var cur = L.filter(function (g) { return g.name === bline; })[0];
    (cur ? cur.items : []).forEach(function (x) {
      var b = el('button', 'fb12-chip' + (x.n === it.n ? ' on' : '')); b.type = 'button'; b.title = x.n;
      var i = el('i'); i.style.background = x.h; b.appendChild(i); b.appendChild(el('span', '', x.c || x.n.replace(x.l, '').trim() || x.n));
      b.onclick = function () { bsel = x.n; try { localStorage.setItem('fb1208.bsheer', bsel); } catch (e) {} bpanel(); };
      sw.appendChild(b);
    });
  }
  function bboot() {
    Promise.all([loadHf(), fetch(BASE + 'hf/blind/col/list.json', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })]).then(function (r) {
      blist = r[1] || {}; bpanel();
      var t = $('#bTypes'), bT = 0;
      if (t) new MutationObserver(function () { if (!bT) bT = setTimeout(function () { bT = 0; bpanel(); }, 80); }).observe(t, { attributes: true, subtree: true, attributeFilter: ['class'] });
      var pb = $('#p-blind'); if (pb) new MutationObserver(function () { if (!$('#fb12-bs')) bpanel(); }).observe(pb, { childList: true });
      // 12/11 직원 피드백 '공간에 따른 변화 없음': 평면도에서 방을 고르면 맞춰 보기 사진도 그 방으로
      if (pb) pb.addEventListener('click', function (e) {
        var r = e.target.closest && e.target.closest('.pmm button, .pmm [data-room]'); if (!r) return;
        var t = r.textContent.trim(), v = /거실/.test(t) ? 'living' : /안방/.test(t) ? 'master' : /작은방|입구방/.test(t) ? 'small' : null;
        if (v && v !== bview) { bview = v; setTimeout(bpanel, 200); }
      });
    });
  }
  api.bpanel = bpanel;

  // ───────── 12/11 단계식 고르기(직원 피드백 "하나 누르면 다음 창으로, 선택지가 널려 있다") ─────────
  //  ① 방 → ② 커튼 종류 → ③ 원단 → ④ 색 → ⑤ 완성(열기·닫기·조명, 다음 방·최종 보기)
  //  화면 요소는 그대로 두고 #fb12-side[data-wz] 로 한 단계만 보이게(CSS). 위 단계 칸을 누르면 그 단계로 돌아감
  var WZ = [['방', '어느 방부터 볼까요?'], ['종류', '커튼 종류를 고르세요'], ['원단', '원단을 고르세요'], ['색', '색을 고르세요'], ['완성', '열고 닫으며 확인해 보세요']];
  var TDESC = { chiffon: '얇고 비치는 속커튼', linen: '도톰한 결, 은은히 비침', nonblackout: '빛이 은은히 들어오는 겉커튼', blackout: '빛을 막아 방이 어두워져요', double: '속지와 겉지를 함께' };
  var wzOn = true, wzN = 1;
  try { if (localStorage.getItem('fb1208.wz') === '0') wzOn = false; } catch (e) {}   // 시험·옛 화면용 끄기
  function wzSum(i) {
    if (i === 1) return curRoom();
    if (i === 2) { var s = sid(); for (var k = 0; k < TYPES.length; k++) if (TYPES[k][1] === s) return TYPES[k][2]; return ''; }
    if (i === 3) return api.sel && api.sel.item ? api.sel.item.l : (api.line || '');
    if (i === 4) return api.sel && api.sel.item ? (api.sel.item.c || api.sel.item.n) : '사진 속 원단';
    return '';
  }
  function wz(n) {
    var sd = $('#fb12-side'); if (!sd) return;
    if (n) wzN = n;
    document.documentElement.classList.toggle('fb12-wz', wzOn);
    if (!wzOn) { sd.removeAttribute('data-wz'); var o = $('#fb12-wzbar'); if (o) drop(o); return; }
    sd.setAttribute('data-wz', wzN);
    var bar = $('#fb12-wzbar'); if (!bar) { bar = el('section', 'fb12-wzbar'); bar.id = 'fb12-wzbar'; }
    if (sd.firstChild !== bar) sd.insertBefore(bar, sd.firstChild);
    bar.innerHTML = '';
    var ol = el('ol', 'fb12-wz-steps');
    WZ.forEach(function (W, k) {
      var i = k + 1, li = el('li', i === wzN ? 'on' : i < wzN ? 'ok' : ''), b = el('button'); b.type = 'button';
      b.appendChild(el('b', '', i + ' ' + W[0])); var sm = i < wzN ? wzSum(i) : ''; if (sm) b.appendChild(el('small', '', sm));
      b.disabled = false; b.onclick = function () { wz(i); };   // v145 12/15 대표님: 종류·색을 어디서 바꾸는지 못 찾음 → 단계 칸 언제나 누를 수 있게
      li.appendChild(b); ol.appendChild(li);
    });
    bar.appendChild(ol);
    var hd = el('div', 'fb12-wz-hd');
    if (wzN > 1) { var pv = el('button', 'fb12-wz-prev', '◀ 이전'); pv.type = 'button'; pv.onclick = function () { wz(wzN - 1); }; hd.appendChild(pv); }
    hd.appendChild(el('b', '', WZ[wzN - 1][1]));
    if (wzN === 4) { var sk = el('button', 'fb12-wz-skip', '완성 보기 ▶'); sk.type = 'button'; sk.onclick = function () { wz(5); }; hd.appendChild(sk); }
    bar.appendChild(hd);
    quick();
    // 종류 단추 아래 한 줄 설명(비암막·암막 헷갈림 피드백)
    $$('.fb12-ty', sd).forEach(function (b, k) { if (!$('small', b) && TYPES[k]) b.appendChild(el('small', '', TDESC[TYPES[k][1]])); if (TYPES[k]) pic(b, TYPES[k][1]); });
    // 12/11 대표님 "투박함": 방·종류 단추에 힉스필드 사진(종류 = 원단 가까이 사진, 없으면 거실 예시)
    $$('.fb12-st-row .fb12-st', sd).forEach(function (b) { var r = b.textContent.replace(/^\d+\.\s*|\s*✓$/g, ''); pic(b, null, /안방/.test(r) ? 'master' : /거실/.test(r) ? 'living' : 'small'); });
  }
  // v145 12/15: 사진 바로 아래 '지금 고른 것 + 종류 바꾸기 · 색 바꾸기' 한 줄(폰에서는 누르면 고르는 칸으로 내려감)
  function quick() {
    var st = $('#cStage'); if (!st) return;
    var q = $('#fb12-quick');
    if (!q) { q = el('div', 'fb12-quick'); q.id = 'fb12-quick'; }
    if (q.previousElementSibling !== st) st.parentNode.insertBefore(q, st.nextSibling);
    var ty = wzSum(2) || '커튼', co = api.sel && api.sel.item ? (api.sel.item.l + ' ' + (api.sel.item.c || '')).trim() : '사진 속 원단';
    var zo = $('#p-curtain > .zv-open') || $('.zv-open', q);
    if (zo && zo.parentNode) zo.parentNode.removeChild(zo);
    q.innerHTML = '';
    var now = el('p', 'fb12-q-now'); now.appendChild(el('span', '', '지금 ')); now.appendChild(el('b', '', ty + ' · ' + co)); q.appendChild(now);
    [['종류 바꾸기', 2], ['원단 바꾸기', 3], ['색 바꾸기', 4]].forEach(function (T) {
      var b = el('button', 'fb12-q-btn' + (wzN === T[1] ? ' on' : ''), T[0]); b.type = 'button';
      b.onclick = function () { wz(T[1]); var sd = $('#fb12-side'); if (sd && sd.getBoundingClientRect().top > innerHeight * .6) sd.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
      q.appendChild(b);
    });
    if (zo) { zo.classList.add('fb12-q-zoom'); q.appendChild(zo); }   // '사진 크게 보기'도 이 줄 안으로(사진 밑 빈칸·겹침 없게)
  }
  function pic(b, type, room) {
    if ($('.fb12-pic', b)) return;
    // 글자(텍스트 노드)는 사진 층 아래로 깔리므로 <b>로 감쌈
    Array.prototype.slice.call(b.childNodes).forEach(function (n) { if (n.nodeType === 3 && n.textContent.trim()) { var w = el('b', 'fb12-pic-t', n.textContent); b.replaceChild(w, n); } });
    var t = type === 'double' ? 'double_c' : type, im = el('img', 'fb12-pic'); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async';
    var list = type ? (type === 'double' ? [] : [BASE + 'hf/ui_type_' + type + '.webp']).concat([BASE + 'hf/living_' + t + '.webp']) : [BASE + 'hf/' + room + '_chiffon.webp'];
    var k = 0; im.onerror = function () { if (++k < list.length) im.src = list[k]; else drop(im); }; im.src = list[0];
    b.insertBefore(im, b.firstChild); b.classList.add('fb12-has-pic');
  }
  api.wz = { go: wz, off: function () { wzOn = false; wz(); }, on: function () { wzOn = true; wz(1); }, step: function () { return wzOn ? wzN : 0; } };
  function wzBoot() {
    var sd = $('#fb12-side'); if (!sd || sd.dataset.wzb) return; sd.dataset.wzb = '1';
    // 누르면 다음 단계로(원래 동작이 먼저 돈 뒤)
    sd.addEventListener('click', function (e) {
      if (!wzOn || !e.target.closest) return;
      var t = e.target, nx = 0;
      if (t.closest('.fb12-st-row .fb12-st')) nx = 2;
      else if (t.closest('.fb12-ty')) nx = 3;
      else if (t.closest('.fb12-real')) nx = 5;
      else if (t.closest('.fb12-ln') && !t.closest('.fb12-more') && !t.closest('.fb12-bs')) nx = 4;
      else if (t.closest('.fb12-chip')) nx = 5;
      else if (t.closest('.fb12-lay')) nx = 4;   // 이중커튼: 속지/겉지 단추 → 그 원단 색 고르기로
      if (nx) setTimeout(function () { wz(nx); }, 350);
    });
    // 평면도 방 단추로 골라도 다음 단계로
    var pl = $('#fb12-plan'); if (pl) pl.addEventListener('click', function (e) { if (wzOn && wzN === 1 && e.target.closest && e.target.closest('.pmm-rooms button')) setTimeout(function () { wz(2); }, 350); });
    // 시공 사례 줄은 접어 두고 '펼치기'로(직원 피드백: 어지러움)
    var cc = $('#p-curtain > .cc-bar'), ch = cc && $('.cc-head', cc);
    if (ch && !$('.fb12-cc-tg', ch)) { var tg = el('button', 'fb12-cc-tg', '펼치기 ▼'); tg.type = 'button'; tg.onclick = function () { var o = cc.classList.toggle('fb12-open'); tg.textContent = o ? '접기 ▲' : '펼치기 ▼'; }; ch.appendChild(tg); }
    // 이중커튼 단추 '겉지 열기' → '열기'(묶음 제목에 이미 겉지·속지가 있음, 직원 피드백)
    $$('#cOps2 button[data-d] b').forEach(function (x) { x.textContent = x.textContent.replace(/^(겉지|속지) /, ''); });
    wz(1);
  }
  // paint·steps 가 칸을 다시 그리면 단계 막대·설명도 다시
  var _paint = paint; paint = function () { _paint(); document.documentElement.setAttribute('data-fb12-sid', sid() || ''); if (wzOn && $('#fb12-side')) wz(); };
  var _steps = steps; steps = function () { _steps(); if (wzOn && $('#fb12-side')) wz(); };

  function boot() {
    if (!$('#cOps') || !$('#cTypes')) return setTimeout(boot, 300);
    document.documentElement.classList.add('fb1208');
    fetch(BASE + 'fabrics-fb1208.json', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d) return;
      api.data = { bases: d.bases, items: d.items.map(function (a) { return { n: a[0], l: a[1], k: a[2], bo: a[3], h: a[4], cal: a[5], ph: a[6] || [], c: a[7] || '' }; }) };
      build(); bboot(); wzBoot();
      var n = 0, keep = setInterval(function () { build(); wzBoot(); if (++n > 20) clearInterval(keep); }, 500);   // 다른 층이 사례 줄을 #cOps 바로 뒤로 옮기면 원단 칸을 다시 #cOps 바로 뒤로
    }).catch(function (e) { console.warn('[fb1208] 원단 목록', e && e.message); });
    try { movePlan(); } catch (e) { console.warn('[fb1208] 평면도', e && e.message); }
    var st = $('#cStage');
    if (st) new MutationObserver(later).observe(st, { attributes: true, subtree: true, childList: true, characterData: true, attributeFilter: ['style', 'class', 'data-sid'] });
    // 종류가 바뀌면(지연판이 #cTypes 단추 .on 을 바꿈 — 처음 그릴 때 포함) 목록을 다시 그림
    var ty = $('#cTypes'), lastType = null, tyT = 0;
    function onType() {
      tyT = 0; var t = curType(); if (t === lastType) return; lastType = t;
      var s = sid();
      if (api.sel && api.sel.sid !== s) {   // 쉬폰↔린넨처럼 같은 원단이 그 종류에도 있으면 이어서, 없으면 사진 속 원단으로
        var it = api.sel.item; api.sel = null; uncaption();
        if (s === 'double') { api.layer = it.k === 's' ? 'in' : 'out'; if (!api.dsel[api.layer]) choose(it); else setLayer(api.layer); apply(); }
        else if (s && it.cal[s]) choose(it); else paint();
      } else { if (s === 'double') { setLayer(api.layer); apply(); } else paint(); }
      movePlan();
    }
    api.onType = onType;
    if (ty) new MutationObserver(function () { if (!tyT) tyT = setTimeout(onType, 60); }).observe(ty, { attributes: true, subtree: true, childList: true, attributeFilter: ['class'] });
    var tagObs = $('#cTag'); if (tagObs) new MutationObserver(later).observe(tagObs, { childList: true, characterData: true, subtree: true });
    var pc = $('#p-curtain'); if (pc) new MutationObserver(function () { if (!$('#fb1208') && api.data) build(); movePlan(); }).observe(pc, { childList: true, subtree: false });
    // 방별 고르기: 방 단추(.on)가 바뀌면 그 방에 고른 것 되살림, 열림·종류를 바꾸면 그 방에 적어 둠
    var rmT = 0;
    if (pc) new MutationObserver(function () { if (!rmT) rmT = setTimeout(function () { rmT = 0; onRoom(); }, 80); }).observe(pc, { attributes: true, subtree: true, attributeFilter: ['class'] });
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('#cOps > button, #cTypes button, #p-curtain [data-d]') : null;
      if (t && e.isTrusted) setTimeout(save, 250);
      var sel = e.target && e.target.closest ? e.target.closest('#p-curtain .pmm') : null;
      if (sel) setTimeout(steps, 300);
    }, true);
    document.addEventListener('change', function (e) { if (e.target && e.target.closest && e.target.closest('#p-curtain .pmm')) { lastRoom = ''; setTimeout(onRoom, 400); } }, true);
    setTimeout(onRoom, 800);
  }
  // 12/18 v145 플래너 커튼 탭(대표님 7번): 플래너 오른쪽 패널이 이 원단 목록·고르기를 그대로 씀(새 데이터 없음)
  api.TYPES = TYPES; api.sid = sid; api.pool = pool; api.hf = loadHf; api.BASE = BASE; api.save = save;
  api.pick = function (it) { choose(it); save(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

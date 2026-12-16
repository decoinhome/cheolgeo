/* r1212 — 체험관 개선 한 겹 (12/12, 원본 위에 얹기만. 원본 사진·세팅값·기존 파일은 그대로)
 *  ① 4단계 '색'에서 색을 눌러도 이 칸에 머무름 → 비교해 보고 「이 색으로 완성 ▶」으로 넘어감
 *  ② 색 이름 줄임 없이 다 보이게(CSS)
 *  ③ '창가로 다가가기': 사진을 창 쪽으로 1.7배 확대(원본 사진 그대로, 같은 사진을 크게만)
 *     거실 3칸 창이면 칸 이름(좌·우 여는 창 + 가운데 픽스창, 대표님 규칙) 작게 표시
 *  끄기: localStorage 'r1212' = '0'
 */
(function () {
  'use strict';
  if (window.R1212) return;
  try { if (localStorage.getItem('r1212') === '0') return; } catch (e) {}
  var api = window.R1212 = { version: 'r1212' };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function step() { try { return window.FB1208 && FB1208.wz ? FB1208.wz.step() : 0; } catch (e) { return 0; } }

  // ───── ① 색 고르면 머무름 ─────
  function holdColor() {
    var box = $('#fb1208'); if (!box || box.dataset.r12) return;
    box.dataset.r12 = '1';
    // 칩 자체 onclick(색 입히기·저장)은 먼저 돌고, 위쪽(#fb12-side)의 '다음 단계로' 처리만 막음
    box.addEventListener('click', function (e) {
      if (step() !== 4 || !e.target.closest || !e.target.closest('.fb12-chip')) return;
      e.stopPropagation();
      setTimeout(dressBar, 60);
    });
  }
  // 단계 막대: 4단계에서 색을 골랐으면 「이 색으로 완성 ▶」 크게 + 한 줄 안내
  function dressBar() {
    var bar = $('#fb12-wzbar'); if (!bar) return;
    var sk = $('.fb12-wz-skip', bar), hd = $('.fb12-wz-hd', bar), on = step() === 4;
    var picked = !!(window.FB1208 && (FB1208.sel || (FB1208.dsel && (FB1208.dsel.in || FB1208.dsel.out))));
    if (sk) {
      var want = picked ? '이 색으로 완성 ▶' : '완성 보기 ▶';
      if (sk.textContent !== want) sk.textContent = want;
      sk.classList.toggle('r12-go', picked);
    }
    if (on) biasNames();
    var tip = $('.r12-tip', bar);
    if (on && hd) {
      if (!tip) { tip = el('p', 'r12-tip'); bar.appendChild(tip); }
      var t = picked ? '다른 색도 눌러 비교해 보세요 · 고르면 「이 색으로 완성」' : '색을 누르면 사진에 바로 입혀져요';
      if (tip.textContent !== t) tip.textContent = t;
    } else if (tip) tip.parentNode.removeChild(tip);
  }

  // 12/13 캡처 확인: '마가렛 … 바이어스 블랙'이 칩에 '블랙'으로만 떠서 흰 원단이 검정처럼 읽힘 → 바이어스(끝선) 원단은 이름 그대로
  function biasNames() {
    Array.prototype.forEach.call(document.querySelectorAll('#fb1208 .fb12-sw .fb12-chip'), function (b) {
      var full = b.title || '', sp = b.querySelector('span'); if (!sp || !/바이어스/.test(full)) return;
      var want = full.replace(/^\S+\s+/, '');
      if (sp.textContent !== want) sp.textContent = want;
    });
  }

  // ───── ③ 창가로 다가가기 ─────
  var near = false;
  function rooms() { return (window.CURTAIN_CFG && window.CURTAIN_CFG.ROOMS_BG) || []; }
  function base(p) { return String(p || '').replace(/[?#].*$/, '').replace(/^.*\//, '').replace(/\.\w+$/, ''); }
  function curRoom(st) {
    var keys = {}; Array.prototype.forEach.call(st.querySelectorAll('img'), function (im) { var s = im.getAttribute('src'); if (s) keys[base(s)] = 1; });
    var sv = st.querySelector('.simv[data-bg]'); if (sv) keys[base(sv.dataset.bg)] = 1;
    var list = rooms();
    for (var i = 0; i < list.length; i++) if (list[i] && keys[base(list[i].src)]) return list[i];
    return null;
  }
  function boxOf(r) {
    if (!r) return null;
    if (r.panes && r.panes.length) {
      var L = 100, T = 100, R = 0, B = 0;
      r.panes.forEach(function (p) { L = Math.min(L, p[0]); T = Math.min(T, p[1]); R = Math.max(R, p[0] + p[2]); B = Math.max(B, p[1] + p[3]); });
      return [L, T, R - L, B - T];
    }
    var z = r.blind || r.curtain; return z ? [z.left, z.top, z.width, z.height] : null;
  }
  var Z = 1.7, UI = '.realtag,.widebtn,.roomseg,.tag,.note,.r12-nearbtn,.r12-panes,button,[role=group]';
  var org = null;   // 창 가운데(무대 기준 %)
  function zoomKids(st) {
    var W = st.clientWidth, H = st.clientHeight; if (!W || !H) return;
    var ox = org ? org[0] / 100 * W : W / 2, oy = org ? org[1] / 100 * H : H / 2;
    Array.prototype.forEach.call(st.children, function (c) {
      if (c.matches(UI)) { c.classList.remove('r12-z'); return; }
      c.classList.add('r12-z');
      // 자식마다 자기 상자 기준이라, 무대 기준 창 가운데로 맞춰 줌(.scene 처럼 translateX(-50%)가 있어도 그대로 유지)
      c.style.transformOrigin = (ox - c.offsetLeft).toFixed(1) + 'px ' + (oy - c.offsetTop).toFixed(1) + 'px';
    });
  }
  function setNear(on) {
    var st = $('#cStage'); if (!st) return;
    near = !!on;
    var r = curRoom(st), b = boxOf(r);
    if (near && !b) near = false;
    org = b ? [b[0] + b[2] / 2, b[1] + b[3] / 2] : null;
    zoomKids(st);
    st.classList.toggle('r12-near', near);
    labels(st, r);
    var bt = $('.r12-nearbtn', st); if (bt) { bt.textContent = near ? '방 전체로 보기' : '창가로 다가가기'; bt.setAttribute('aria-pressed', near ? 'true' : 'false'); }
  }
  function labels(st, r) {
    var w = $('.r12-panes', st);
    var three = near && org && r && /거실/.test(r.name || '') && r.panes && r.panes.length === 3;
    if (!three) { if (w) w.parentNode.removeChild(w); return; }
    if (!w) { w = el('div', 'r12-panes'); w.setAttribute('aria-hidden', 'true'); st.appendChild(w); }
    var small = st.clientWidth < 520, names = small ? ['여는 창', '픽스창', '여는 창'] : ['여는 창', '가운데 픽스창', '여는 창'];
    var at = function (v, o) { return o + Z * (v - o); };   // 확대 뒤 화면 위치(%)
    w.innerHTML = '';
    r.panes.forEach(function (p, i) {
      var x = at(p[0] + p[2] / 2, org[0]), y = at(p[1] + p[3], org[1]);
      if (x < 4 || x > 96 || y > 84) return;   // 사진 밖·아래 단추 자리는 안 씀
      var s = el('span', '', names[i]);
      s.style.left = x.toFixed(2) + '%'; s.style.top = y.toFixed(2) + '%';
      w.appendChild(s);
    });
  }
  function nearBtn() {
    var st = $('#cStage'); if (!st) return;
    if (!$('.r12-nearbtn', st)) {
      var b = el('button', 'r12-nearbtn', '창가로 다가가기'); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
      b.onclick = function (e) { e.stopPropagation(); setNear(!near); };
      st.appendChild(b);
    }
    if (near) setNear(true);   // 방을 바꾸면 그 방 창 위치로 다시
    else zoomKids(st);
  }

  // 다른 층이 다시 그려도 다시 얹음
  var t = 0;

  // ───── ④ 암막 닫으면 커튼 둘레로 빛 샘(직원 지적 3). 원래 빛 테두리(.s-leak) 자리를 그대로 따라감, 또렷한 줄 없이 번지는 빛만 ─────
  function glow() {
    var st = $('#cStage'); if (!st) return;
    var lk = $('.s-leak', st), g = $('.r12-glow', st);
    var on = !!(lk && lk.style.display === 'block' && lk.style.opacity === '1' && !st.classList.contains('isreal'));
    if (!g) { if (!on) return; g = el('div', 'r12-glow'); st.appendChild(g); }
    if (on) { ['left', 'top', 'width', 'height'].forEach(function (k) { g.style[k] = lk.style[k]; }); if (near) zoomKids(st); }
    g.classList.toggle('on', on);
  }
  // ───── ⑤ 블라인드 + 속지: 방별 보기(거실·안방·작은방)에 있으면 속지를 골라도 사진이 안 바뀌던 것(직원 지적 4) ─────
  //  속지 색을 누르면 '속지 맞춤' 보기로 돌아가서 고른 속지가 사진에 바로 보이게 + 바뀐 사진 한 번 반짝
  function sheerFix() {
    var w = $('#fb12-bs'); if (!w || w.dataset.r12) return; w.dataset.r12 = '1';
    w.addEventListener('click', function (e) {
      var c = e.target.closest && e.target.closest('.fb12-bs-sw .fb12-chip'); if (!c) return;
      setTimeout(function () {
        var v = $('.fb12-bs-vw button', w); if (v && !v.classList.contains('on')) v.click();
        var fr = $('.fb12-bs-fr', w); if (fr) { fr.classList.remove('r12-flash'); void fr.offsetWidth; fr.classList.add('r12-flash'); }
      }, 0);
    }, true);
  }
  // ───── ⑥ 원단 결 차이(직원 지적 2): 링클프리·시그니쳐·끌림은 사진 위에 결 한 겹(색은 그대로) ─────
  var TEX = { '링클프리': 'wf', '시그니쳐': 'sig', '끌림': 'kl' };
  function texture() {
    var st = $('#cStage'), F = window.FB1208; if (!st || !F) return;
    var it = F.sel && F.sel.item, one = it && TEX[it.l], out = F.dsel && F.dsel.out && TEX[F.dsel.out.l], dbl = !!(F.sel && F.sel.sid === 'double');
    var k = dbl ? out : one; if (k) st.dataset.r12tex = k; else delete st.dataset.r12tex;
    st.classList.toggle('r12-texo', !!(dbl && out));
  }
  // ───── ⑦ 첫 화면: 방을 한 번도 안 눌렀으면 방 카드가 살짝 숨쉬듯 + 한 줄 안내 ─────
  var picked = false;
  try { picked = sessionStorage.getItem('r1212.room') === '1'; } catch (e) {}
  function firstHint() {
    var sd = $('#fb12-side'); if (!sd) return;
    var on = !picked && sd.dataset.wz === '1';
    document.documentElement.classList.toggle('r12-first', on);
    var row = $('#fb12-steps .fb12-st-row', sd), h = $('.r12-first-tip', sd);
    if (on && row && !h) { h = el('p', 'r12-first-tip', '방을 누르면 큰 사진이 그 방으로 바뀌어요'); row.parentNode.insertBefore(h, row); }
    if (!on && h) h.parentNode.removeChild(h);
    if (!sd.dataset.r12f) { sd.dataset.r12f = '1'; sd.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.fb12-st-row .fb12-st')) { picked = true; try { sessionStorage.setItem('r1212.room', '1'); } catch (x) {} setTimeout(firstHint, 50); } }, true); }
  }
  function tick() { t = 0; document.documentElement.classList.toggle('r12-s4', step() === 4); holdColor(); dressBar(); glow(); nearBtn(); sheerFix(); texture(); firstHint(); }
  function later() { if (!t) t = setTimeout(tick, 120); }
  function boot() {
    if (!$('#cStage')) return setTimeout(boot, 300);
    document.documentElement.classList.add('r1212');
    tick();
    var sd = document.body; new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) { var n = ms[i].target; if (n && n.closest && (n.closest('.r12-panes') || n.closest('.r12-nearbtn') || n.closest('.r12-tip') || n.closest('.r12-glow') || n.closest('.r12-first-tip'))) continue; later(); return; }
    }).observe(sd, { childList: true, subtree: true });
    window.addEventListener('resize', function () { if (near) setNear(true); });
    document.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('#fb12-side, .pmm, #cTypes, #cOps, #cOps2, #fb12-bs')) setTimeout(tick, 420); }, true);
  }
  api.near = setNear; api.tick = tick;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

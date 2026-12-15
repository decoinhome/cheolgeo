/* r1213 — 전·후 번갈아 보기(토탈 플래너 기능을 체험관에). 원본 위에 얹기만. 끄기: localStorage 'r1213' = '0' */
(function () {
  'use strict';
  try { if (localStorage.getItem('r1213') === '0') return; } catch (e) {}
  var on = false;
  function put() {
    var st = document.getElementById('cStage'); if (!st || st.querySelector('.r13-babtn')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'r13-babtn'; b.setAttribute('aria-pressed', 'false');
    [['off', '전·후 번갈아 보기'], ['af', '시공 후 ▸ 끄기'], ['b4', '시공 전 ▸ 끄기']].forEach(function (x) { var t = document.createElement('span'); t.className = x[0]; t.textContent = x[1]; b.appendChild(t); });
    b.setAttribute('aria-label', '시공 전·후 번갈아 보기');
    b.onclick = function () { on = !on; st.classList.toggle('r13-ba', on); b.setAttribute('aria-pressed', String(on)); };
    st.appendChild(b); st.classList.toggle('r13-ba', on);
  }
  setInterval(put, 800); // shortcut: 무대가 다시 그려지면 버튼이 사라져 0.8초마다 확인, 무대 그리기에 이벤트가 생기면 그걸로 바꿈
})();

// 원단 시공 사진은 공개 저장소에 두지 않고 데코인홈 서버에서 불러옴. 터널 주소가 바뀌면 이 한 줄만 고칠 것.
window.DECO_PH_BASE = 'https://sensors-monte-pleased-porcelain.trycloudflare.com/modelhouse/e/customer/ours/fb1208-fabric/ph/';
// v145 12/15: 고객 시공 사진(전시실·시공 사례)은 공개 저장소에 두지 않고 같은 서버에서 불러옴 — 위 주소 한 줄만 고치면 같이 바뀜
window.DECO_SRV_BASE = window.DECO_PH_BASE.replace(/ours\/fb1208-fabric\/ph\/$/, '');
// v145: 서버가 꺼져 고객 시공 사진을 못 받으면 깨진 그림 대신 안내 그림
(function () {
  var origin = ''; try { origin = new URL(window.DECO_SRV_BASE).origin; } catch (e) {}
  var svg = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320"><rect width="100%" height="100%" fill="#f3eee6"/><text x="50%" y="44%" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#6b5f53">시공 사진 서버</text><text x="50%" y="56%" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#6b5f53">연결 안 됨</text><text x="50%" y="70%" text-anchor="middle" font-family="sans-serif" font-size="19" fill="#8a7d70">잠시 뒤 다시 열어 주세요</text></svg>');
  window.addEventListener('error', function (e) {
    var t = e.target;
    if (!origin || !t || t.tagName !== 'IMG' || t.dataset.srvOff || String(t.currentSrc || t.src).indexOf(origin) !== 0) return;
    t.dataset.srvOff = '1'; t.removeAttribute('srcset'); t.src = svg;
  }, true);
})();

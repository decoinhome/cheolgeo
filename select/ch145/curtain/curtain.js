// 데코인홈 커튼·블라인드 체험관 — 화면 동작 (금액·견적은 다루지 않습니다)
(function () {
  'use strict';
  var CFG = window.CURTAIN_CFG || {};
  var BG = CFG.BG || {};
  function $(id) { return document.getElementById(id); }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  // ───────── 제품 정보 ─────────
  var CURTAINS = [
    { id: 'chiffon', name: '쉬폰 커튼', cls: 'sheerlook chiffon', op: .86, fw: '4.5%', fd: .09, fl: .20, dark: .14,
      colors: [['화이트', '#faf8f3'], ['아이보리', '#f1e8d6'], ['그레이지', '#ddd5c9']],
      desc: '<b>쉬폰 커튼</b> — 매끄럽고 차르르 부드럽게 떨어지는 원단입니다. 닫으면 햇빛은 부드럽게 퍼져 들어와 공간은 밝으면서도 사생활이 지켜집니다.' },
    { id: 'blackout', name: '암막 커튼', op: 1, fw: '9%', fd: .20, fl: .08, dark: .66,
      // 암막률: [이름, 방이 어두워지는 정도, 원단 불투명도]
      levels: [['빛 차단 약간', .46, .985], ['빛 차단 중간', .66, .995], ['빛 차단 높음', .9, 1]]   /* 11/15: 단계마다 10% 더 어둡게 */,
      colors: [['차콜', '#4b4845'], ['그레이지', '#8f857a'], ['네이비', '#3b4352'], ['베이지', '#b9a68a']],
      desc: '<b>암막 커튼</b> — 빛을 막아 주는 두꺼운 원단입니다. 닫기를 눌러 보세요. 방이 어두워지는 정도를 직접 확인할 수 있습니다. 안방·아이방에 많이 씁니다.' },
    { id: 'shape', name: '형상기억 커튼', op: 1, fw: '10%', fd: .26, fl: .16, dark: .32,
      colors: [['베이지', '#d9c7aa'], ['크림', '#ede3d0'], ['모카', '#9c8370']],
      desc: '<b>형상기억 커튼</b> — 주름이 일정한 물결 모양으로 고정되어, 열고 닫아도 늘 반듯하고 단정합니다. 호텔·모델하우스 같은 깔끔한 느낌.' },
    { id: 'linen', name: '린넨 커튼', cls: 'linen', op: .7, fw: '11%', fd: .12, fl: .06, dark: .07,
      tex: 'repeating-linear-gradient(0deg,rgba(90,70,40,.16) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(90,70,40,.12) 0 1px,transparent 1px 5px,rgba(255,255,255,.10) 5px 6px,transparent 6px 9px)',
      colors: [['내추럴', '#cfc0a6'], ['오트밀', '#ddd1bb'], ['올리브', '#9d9a7e']],
      desc: '<b>린넨 커튼</b> — 굵은 실 결이 그대로 보이는 성근 원단이라 <b>쉬폰보다 조금 더 비칩니다</b>. 닫아도 바깥 풍경이 은은하게 보이고, 수채화 같은 은은한 채광으로 내추럴한 매력을 더해 주는 커튼입니다.' },
    { id: 'double', name: '이중커튼', cls: 'double', op: 1, fw: '9%', fd: .18, fl: .09, dark: .5,
      colors: [['베이지', '#c9b597'], ['브라운', '#7d6650'], ['그레이', '#9a948c']],
      desc: '<b>이중커튼</b><br>속지와 겉지를 겹쳐 사용하는 커튼입니다.<br><br>• 속지만 치면 빛이 은은하게 들어와 공간이 한층 넓고 환해 보이고<br>• 겉지까지 닫으면 포근하고 아늑한 분위기로 바뀝니다.<br><br>✅ 하나의 창으로 두 가지 분위기를 연출할 수 있습니다.' },
    { id: 'hotel', name: '호텔식 커튼', cls: 'hotel', op: 1, fw: '12%', fd: .28, fl: .12, dark: .64,
      colors: [['토프', '#8a7a6a'], ['샴페인', '#cbb89a'], ['다크브라운', '#4e3e33']],
      desc: '<b>호텔식 커튼</b> — 천장 커튼박스(가림판) 안에 깊은 주름으로 바닥까지 넉넉하게 떨어지는 고급형입니다. 레일이 보이지 않아 정돈된 느낌.' }
  ];
  // 비암막: 두께감은 있지만 빛이 은은하게 들어오는 일반 겉커튼
  CURTAINS.push({ id: 'nonblackout', name: '비암막 커튼', op: .9, fw: '9%', fd: .18, fl: .09, dark: .22,
    colors: [['아이보리', '#e9dfcb'], ['베이지', '#cdbb9c'], ['그레이지', '#a99f93']],
    desc: '<b>비암막 커튼</b> — 도톰한 겉커튼이지만 빛을 완전히 막지 않아, 닫아도 방이 어둡지 않고 은은하게 밝습니다. 거실 분위기용으로 많이 씁니다.' });
  // 체험 화면에 보여 줄 순서
  CURTAINS = ['chiffon', 'linen', 'blackout', 'nonblackout', 'double'].map(function (id) { return CURTAINS.filter(function (x) { return x.id === id; })[0]; });
  var C_STATE = { open: .17, half: .55, close: 1 };          // 한쪽 커튼이 펼쳐진 정도
  var C_LABEL = { open: '열림', half: '반만 열림', close: '닫힘' };

  var BLINDS = [
    { id: 'combi', name: '콤비 블라인드', kind: 'combi', modes: ['빛 들임', '빛 줄임'], trans: [.75, .3], boTrans: [.55, .02],
      colors: [['아이보리', '#efe7d8', '#d8ccb6'], ['베이지', '#d9c9ae', '#bba98b'], ['그레이', '#b9b4ab', '#99938a']],
      desc: '<b>콤비 블라인드</b> — 막힌 줄과 비치는 줄이 두 겹으로 겹쳐 있습니다. <b>채광 조절</b>을 누르면 원단이 교차로 움직이며 <b>시야 확보</b>와 <b>차단감</b>을 자유롭게 조절할 수 있습니다.' +
        '<br><span class="dnote">⚠️ <b>콤비 암막 참고</b><br>• 콤비 블라인드 특성상 줄과 줄이 겹치는 구조라 <b>빛을 완전히 차단하기는 어렵습니다.</b><br>• 원단과 원단 사이 틈, 블라인드 양옆·아래쪽으로 가는 빛이 조금 들어올 수 있습니다.<br><span class="dtip">✅ 완전한 빛 차단은 <b>롤스크린 암막</b> 또는 <b>암막 커튼</b>을 추천합니다.<br><small>(침실·영상실 등 빛을 완전히 막아야 하는 공간)</small></span></span>' },
    { id: 'wood', name: '우드 블라인드', kind: 'venetian', modes: ['열림', '닫힘'], angles: [74, 4], trans: [.85, .08], n: 15,
      colors: [['내추럴 오크', '#b48a5c', '#8a6640'], ['월넛', '#6b4a32', '#4d3322'], ['화이트 우드', '#efe9df', '#cfc6b8'], ['믹스 (화이트+오크)', '#efe9df', '#cfc6b8', '#b48a5c']],
      desc: '<b>우드 블라인드</b> — 원목 날개(슬랫)가 따뜻하고 묵직한 느낌을 줍니다. <b>채광 조절</b>을 누르면 날개 각도가 바뀌어 빛의 양이 달라집니다.' },
    { id: 'aluminum', name: '알루미늄 블라인드', kind: 'venetian', modes: ['열림', '닫힘'], angles: [76, 4], trans: [.88, .1], n: 24,
      colors: [['실버', '#c9ccd0', '#9da1a6'], ['화이트', '#f1f1ef', '#cfcfcc'], ['샴페인골드', '#cdb98f', '#a8936a'], ['믹스 (화이트+그레이)', '#f1f1ef', '#cfcfcc', '#8f949a']],
      desc: '<b>알루미늄 블라인드</b> — 얇은 금속 날개로 물·기름에 강해 주방·욕실에 좋습니다. <b>채광 조절</b>로 날개 각도를 바꿔 보세요.' },
    { id: 'honeycomb', name: '허니콤 블라인드', kind: 'honeycomb', topdown: true, modes: ['기본'], trans: [.35], boTrans: [.03],
      colors: [['화이트', '#f4f1ea', '#d9d2c6'], ['라떼', '#d9c8ae', '#b49f80'], ['그레이', '#b3afa8', '#86827c']],
      desc: '<b>허니콤 블라인드</b> — 벌집 모양 공기층이 있어 단열·보온에 좋습니다.<br><b>추천 고객</b> — 냉난방 효율이 신경 쓰이는 집, 외풍이 있는 방, 저층이나 맞은편 건물이 가까워 사생활이 신경 쓰이는 집.<br><b>원코드 탑다운</b> 옵션 선택이 가능합니다. 줄 하나로 위 레일이 내려와, 윗부분으로 햇빛은 들이고 아래는 가려 사생활을 지킬 수 있습니다. (위의 <b>원코드 탑다운</b> 버튼으로 확인해 보세요.)' },   /* 11/17 저녁: 대표님 — 추천 고객 추가, 탑다운 옵션 가능 안내, 탑다운은 줄을 바꿔서 */
    { id: 'roller', name: '롤스크린', kind: 'roll', modes: ['기본'], trans: [.35], boTrans: [.03],
      colors: [['화이트', '#f2efe8', '#d6d1c6'], ['베이지', '#dccbb0', '#bba98b'], ['차콜', '#5a5753', '#3e3c39']],
      desc: '<b>롤스크린</b> — 한 장의 원단이 말려 올라가는 가장 깔끔한 형태입니다. 올리기·내리기·중간 높이로 원하는 만큼 가려 보세요.' },
    { id: 'motor', sim: 'roller', name: '전동 블라인드', kind: 'roll', motor: true, modes: ['기본'], trans: [.35],
      colors: [['그레이', '#bfbab2', '#9b958c'], ['아이보리', '#ece4d4', '#cfc4b0'], ['차콜', '#55524e', '#3a3835']],
      desc: '<b>전동 블라인드</b> — 리모컨·스마트폰으로 버튼 하나에 모터가 천천히 올리고 내립니다. 올리기·내리기를 눌러 모터 작동을 확인해 보세요. (높은 창, 큰 거실 창에 좋습니다)' }
  ];
  var fabricCopy = {"chiffon":["쉬폰 커튼","얇고 부드러운 천이에요. 닫아도 햇빛이 은은하게 들어오고 밖의 윤곽이 비쳐요."],"linen":["린넨 커튼","실의 결이 보이는 얇은 천이에요. 닫아도 빛이 들어오고 바깥 풍경이 흐릿하게 보여요."],"blackout":["암막 커튼","빛을 많이 가리는 두꺼운 천이에요. 아래에서 빛을 막는 정도를 골라 보세요."],"nonblackout":["비암막 커튼","도톰하지만 햇빛을 조금 들이는 겉커튼이에요. 닫아도 방에 은은한 빛이 남아요."],"double":["이중 커튼","얇은 속커튼과 도톰한 겉커튼을 겹쳐요. 속만 닫으면 빛이 들어오고 겉까지 닫으면 더 어두워져요."],"shape":["형상기억 커튼","열고 닫을 때도 물결처럼 고른 주름을 유지하기 쉬운 커튼이에요."],"hotel":["호텔식 커튼","깊은 주름이 바닥까지 내려와요. 천장 가림판 안에 레일이 가려져요."],"combi":["콤비 블라인드","빛이 드는 줄과 빛을 가리는 줄이 겹쳐요. 채광 조절 버튼으로 줄을 움직여 빛을 조절해 보세요. 암막 원단을 골라도 줄 사이로 빛이 조금 들어올 수 있어요."],"wood":["우드 블라인드","나무 날개를 기울여 빛을 조절해요. 날개를 닫아도 틈새로 빛이 조금 들어올 수 있어요."],"aluminum":["알루미늄 블라인드","얇은 금속 날개를 움직여 빛을 조절해요. 날개를 닫아도 틈새로 빛이 조금 들어올 수 있어요."],"honeycomb":["허니콤 블라인드","벌집 모양으로 접힌 원단 안에 공기층이 있어요. 윗부분 열기 기능을 쓰면 아래는 가린 채 위로 빛을 들일 수 있어요."],"roller":["롤스크린","천 한 장이 위로 말려 올라가요. 중간 높이에서 멈춰 원하는 만큼 창을 가릴 수 있어요."],"motor":["전동 블라인드","모터로 원단을 올리고 내려요. 체험 화면의 올리기와 내리기 버튼으로 움직임을 확인할 수 있어요."]};
  function describe(target, product, blind) {
    var copy = fabricCopy[product.id];
    if (!copy) return;
    var text = copy[1] + (blind && product.id !== "combi" && product.kind !== "venetian" ? " 창 양옆과 아래쪽으로 빛이 조금 들어올 수 있어요." : "");
    if (target.dataset.product === product.id) return;
    target.dataset.product = product.id;
    var title = document.createElement("b");
    title.textContent = copy[0];
    target.replaceChildren(title, document.createTextNode(" " + text));
  }
  var B_POS = { up: .1, mid: .5, down: 1 };
  var B_LABEL = { up: '올림', mid: '중간 높이', down: '내림' };

  var ROOMS = [
    { id: 'living', name: '거실', items: ['chiffon', 'linen', 'blackout', 'nonblackout', 'double', 'wood', 'combi', 'aluminum', 'honeycomb', 'roller'] }
    // 지금은 거실 전시실만 운영 (안방·작은방·주방은 사진 준비 후 아래 주석을 풀어 추가)
    // { id: 'master', name: '안방', items: ['blackout', 'linen', 'combi'] },
    // { id: 'small', name: '작은방', items: ['roller', 'combi', 'honeycomb'] },
    // { id: 'kitchen', name: '주방', items: ['aluminum', 'wood', 'roller'] }
  ];
  var SPACES = ['거실', '안방', '작은방', '주방', '아이방', '서재·기타'];
  var PNAME = { chiffon: '쉬폰 커튼', blackout: '암막 커튼', double: '이중커튼', nonblackout: '비암막(생활차단) 커튼', linen: '린넨 커튼', shape: '형상기억 커튼', hotel: '호텔식 커튼',
    combi: '콤비 블라인드', wood: '우드 블라인드', aluminum: '알루미늄 블라인드', honeycomb: '허니콤 블라인드', roller: '롤스크린', motor: '전동 블라인드' };

  var S = { view: 'curtain', space: '거실', c: 0, cc: 0, cs: 'close', cl: 1, dOuter: 1, dSheer: 0, b: 0, bc: 0, bp: 'down', bl: 0, bf: 0, td: 0,
    room: 0, prod: 0, idx: 0, kc: 0 };

  // ───────── 공통: 선택 버튼 그리기 ─────────
  function seg(el, items, cur, fn) {
    var focus = el.contains(document.activeElement) ? document.activeElement.dataset.i : undefined;
    el.innerHTML = items.map(function (t, i) { return '<button type="button" data-i="' + i + '"' + (i === cur ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + E(t) + '</button>'; }).join('');
    if (focus !== undefined) el.children[focus]?.focus({ preventScroll: true });
    el.onclick = function (e) { var b = e.target.closest('button'); if (!b || !el.contains(b)) return; fn(+b.dataset.i); };
  }
  function swatch(el, colors, cur, fn) {
    var focus = el.contains(document.activeElement) ? document.activeElement.dataset.i : undefined;
    el.innerHTML = colors.map(function (c, i) { return '<button type="button" data-i="' + i + '"' + (i === cur ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '><i style="background:' + (typeof c[3] === 'string' ? 'linear-gradient(180deg,' + c[1] + ' 0 75%,' + c[3] + ' 75% 100%)' : c[1]) + '"></i>' + E(c[0]) + '</button>'; }).join('');
    if (focus !== undefined) el.children[focus]?.focus({ preventScroll: true });
    el.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; fn(+b.dataset.i); };
  }
  function mark(el, attr, val) { each(el.querySelectorAll('button'), function (b) { if (b.classList.contains('covebtn')) return; /* 12/19 B16: 간접조명 버튼은 열기·닫기와 따로(닫기 눌러도 켜짐 유지) */ b.classList.toggle('on', b.dataset[attr] === val); }); }

  // 배경 사진 (등록한 사진이 없으면 기존 시공 사진 사용)
  function setBg(img, stage, conf) {
    conf = conf || {};
    if (conf.ratio) stage.style.setProperty('--r', String(conf.ratio));
    sceneImage(img, conf.src || 'img/living-cove.jpg');
    img.onerror = function () { if (img.src.indexOf('img/living-cove.jpg') < 0) img.src = 'img/living-cove.jpg'; };
  }
  function place(el, z) { z = z || {}; el.style.left = z.left + '%'; el.style.top = z.top + '%'; el.style.width = z.width + '%'; el.style.height = z.height + '%'; }

  // ───────── 실제 시공 사진 모드 (같은 현장의 열림/닫힘 사진 두 장) ─────────
  // a = 열린 사진(아래), b = 닫힌 사진(위, 밀려 들어옴)
  var REAL = {
    // 우드 블라인드는 '끝까지 올린' 실제 사진이 없어 가상 화면 사용 (올린 사진이 생기면 여기에 추가)
    // wood: { ratio: 700 / 1046, a: 'img/curtain/real/wood-open.jpg', b: 'img/curtain/real/wood-closed.jpg', kind: 'blind' }
  };
  function addRealv(stage) {
    var d = document.createElement('div'); d.className = 'realv'; d.innerHTML = '<img class="r0" alt="실제 시공 사진(열림)" decoding="async"><img class="r1" alt="실제 시공 사진(닫힘)" decoding="async">';
    stage.appendChild(d);
    var tg = document.createElement('span'); tg.className = 'realtag'; tg.textContent = '데코인홈 실제 시공 사진'; stage.appendChild(tg);
  }
  function applyReal(stage, r, clip) {
    if (!r) { stage.classList.remove('isreal'); return false; }
    stage.classList.add('isreal'); stage.style.setProperty('--rr', r.ratio);
    var i0 = stage.querySelector('.realv .r0'), i1 = stage.querySelector('.realv .r1');
    if (i0.getAttribute('src') !== r.a) i0.setAttribute('src', r.a);
    if (i1.getAttribute('src') !== r.b) i1.setAttribute('src', r.b);
    stage.style.setProperty('--rc', clip);
    return true;
  }
  // 커튼: 닫힌 사진이 오른쪽에서 왼쪽으로 밀려 들어옴 / 블라인드: 닫힌 사진이 위에서 아래로 내려옴
  var R_CURTAIN = { open: '0 0 0 100%', half: '0 0 0 62%', close: '0 0 0 0' };
  var R_BLIND = { up: '0 0 100% 0', mid: '0 0 50% 0', down: '0 0 0 0' };

  // ───────── 실제 사진 장면: 닫힌 실제 시공 사진의 픽셀이 그대로 접히고 올라감 ─────────
  //  <id>.jpg = 닫힌 실제 사진(제품을 반듯하게 편 것), <id>-open.jpg = 제품 자리에 창이 보이는 판
  //  rect = 사진 안에서 제품이 차지하는 사각형 [왼쪽, 위, 너비, 높이] (0~1)
  //  colors = [이름, 견본색, 입힐 색, 세기, 밝기] — 첫 번째는 사진 속 실제 원단색
  var SIM = {
    // 쉬폰: 거실 실제 사진(정면으로 편 것). 에어컨·소파는 커튼 앞에 보이게 함
    chiffon: { kind: 'curtain', wct: 'brightness(1.03)',   /* 11/15: 누런 아이보리 → 화이트(방 톤 보정 안 씀) */ sbright: 1.1, wimg: 'chiffon-wide.png', tw: [.30, .62], ty: [.3, .8], hem: 'soft', pk: .85, flat: .08,   /* 11/15: 좁은 띠 반복(합성 티) 대신 실제 커튼 넓은 면을 그대로 */   /* 주름 촘촘·밑단 실제 주름(11/14) */ wsat: .15, wb: 1.1, plain: false, wop: .78, soft: true,   /* 린넨: 쉬폰(.95)보다 더 비침 */ ratio: 1440 / 1040, rect: [.1424, .2567, .684, .5298],   /* 11/15: 같은 현장을 더 멀리서 찍은 사진으로 교체(거실 중간에서 보는 거리) */ wr: [.40, .1775, .50, .5988], fgImg: 'chiffon-fg', halfImg: 'chiffon-half', pose: { open: [.5, .5, 0, 0], half: [.72, .72, 0, 0], close: [1, 1, 1, 1] },   /* 11/14 새 시공 사진(거실 소파·에어컨) */   /* 11/14 양끝 겉지 지우고 속지만 벽 끝까지 */
      fg: [[0.7667, 0.3577], [0.7764, 0.3481], [0.8299, 0.3481], [0.8375, 0.3577], [0.8375, 0.8269], [0.7667, 0.8269], [0.7667, 0.6596], [0.7535, 0.6596], [0.7361, 0.6558], [0.7278, 0.6471], [0.7465, 0.6385], [0.7639, 0.6423], [0.7667, 0.6462], [0.7667, 0.6231], [0.7604, 0.6154], [0.7556, 0.5885], [0.7667, 0.5827]],   // 에어컨·화분만 커튼 앞에(소파는 지움, 11/14)
      colors: [['화이트 (실제 원단)', '#f4f2ec'], ['아이보리 (색감 예시)', '#efe4cc', '#ead9b5', 1], ['베이지 (색감 예시)', '#ddc8a4', '#cfb184', 1], ['그레이 (색감 예시)', '#cfcdc8', '#aeaca7', 1]] },   /* 11/18 대표님: 색상 고르기 — 첫 색만 실제 원단, 나머지는 같은 원단에 색을 입힌 예시 */   // 11/14 대표님: 린넨 설정(톤·기장·주름) 그대로, 쉬폰은 비침만 조금 덜하게
    // 린넨: 실제 사진 한 장(왼쪽 닫힘·오른쪽 열림)을 좌우 대칭으로 구성
    linen: { kind: 'curtain', photo3: { open: 'linen3-open', half: 'linen3-half', close: 'linen3-close' },   /* 11/17: 시공 현장 사진 = 새 현장 실제 사진 3장(scratchpad ln2\Ln2.cs 로 만듦) */ wct: 'brightness(1.03)',   /* 11/15: 더 화이트로(투명도는 그대로), 모든 방 동일 */ sbright: 1.1, wimg: 'chiffon-wide.png', tw: [.30, .62], ty: [.3, .8], hem: 'soft', pk: .85, flat: .08,   /* 11/15: 좁은 띠 반복(합성 티) 대신 실제 커튼 넓은 면을 그대로 */   /* 주름 촘촘·밑단 실제 주름(11/14) */ wsat: .15, wb: 1.1, plain: false, wop: .62,   /* 11/15 밤: 린넨은 항상 쉬폰(.78)보다 더 비침 */  soft: true,   /* 린넨: 쉬폰(.95)보다 더 비침 */ ratio: 1000 / 845, rect: [.038, .1775, .962, .5988], wr: [.40, .1775, .50, .5988], fgImg: 'linen-fg', halfImg: 'linen-half', closeImg: 'linen-closed',   /* 11/16: 반만 열기·닫기용 바닥(창 모양대로 든 빛) */   /* 11/14 양끝 겉지 지우고 속지만 벽 끝까지 */
      fg: [[0, 0.5893], [0.044, 0.5456], [0.085, 0.5266], [0.132, 0.5337], [0.153, 0.5846], [0.158, 0.6308], [0.179, 0.6426], [0.233, 0.6604], [0.282, 0.6722], [0.295, 0.7018], [0.316, 0.7053], [0.365, 0.6994], [0.399, 0.716], [0.401, 0.7385], [0.384, 0.7657], [0.36, 0.7751], [0.36, 0.9775], [0.325, 0.9775], [0.325, 0.7763], [0.305, 0.7716], [0.292, 0.7538], [0.29, 0.7964], [0.274, 0.845], [0.243, 0.9124], [0.223, 0.9775], [0.935, 0.9775], [0.935, 0.598], [1, 0.598], [1, 0.8545], [0.9352, 0.8083], [0.9352, 0.9775], [0, 0.9775]]   /* 11/16: 서랍장 아래 바닥은 다각형에서 뺌(새 바닥 빛과 맞게) */,   // 의자 + 오른쪽 서랍장
      colors: [['화이트 (실제 원단)', '#f1efe9'], ['내추럴 (색감 예시)', '#d8c8aa', '#cdb58e', 1], ['그레이지 (색감 예시)', '#cbc3b6', '#b6ac9c', 1], ['세이지 (색감 예시)', '#c3c9b2', '#adb895', 1]] },
    // 암막: 같은 거실의 실제 사진 2장(열림 / 닫힘 — 닫힌 커튼은 정면으로 펴서 맞춤)
    blackout: { kind: 'curtain', even: true,   /* 11/16 오후: 암막은 빛이 안 비치므로 원단 밝기 얼룩·조명 음영 없이 한 톤 */ wimg: 'blackout-wide', tw: [.17, .48], ty: [.345, .755], pk: .85, plain: true, hem: 'soft', wtone: 'sepia(.32) saturate(1.3) brightness(1.04)', wdim: .5,   // 방 전체로 보기: 대표님이 고른 베이지 암막 실제 시공 사진(11/14)
       ratio: 1496 / 1000, rect: [.1103, .192, .7621, .57], fgImg: 'blackout-fg', halfImg: 'blackout-half', closeImg: 'blackout-closed',   /* 11/15: 닫으면 닫힌 실제 사진 전체(바닥 햇빛 없음)를 깔아 줌 */ pose: { open: [.5, .5, 0, 0], half: [.72, .72, 0, 0], close: [1, 1, 1, 1] },   /* 11/14 대표님 새 시공 사진(베이지 암막 거실) */
      fg: [[0, 0.748], [0.1751, 0.748], [0.1985, 0.59], [0.2005, 0.585], [0.2807, 0.596], [0.4011, 0.597], [0.4225, 0.586], [0.4258, 0.59], [0.4211, 0.662], [0.4586, 0.668], [0.486, 0.675], [0.5134, 0.677], [0.5695, 0.675], [0.6136, 0.67], [0.6417, 0.663], [0.6584, 0.659], [0.6645, 0.656], [0.6678, 0.664], [0.6711, 0.68], [0.6952, 0.81], [0.6952, 0.955], [0.7152, 0.968], [0.869, 1], [0, 1]],   // 소파가 커튼 앞에
      colors: [['베이지 (실제 원단)', '#cbbfae'], ['그레이 (색감 예시)', '#a9a8a5', '#c4c3c1', 1], ['차콜 (색감 예시)', '#5d5b59', '#86847f', 1], ['네이비 (색감 예시)', '#4d5670', '#8a93ab', 1]] },
    // 이중커튼: 속지(왼쪽 실제 속지를 좌우 대칭으로) + 겉지(오른쪽 실제 겉지를 좌우 대칭으로), 같은 현장 사진 2장
    double: { kind: 'curtain', hxk: 0, sbright: 1.1, wimg: 'double-wide', wop: .7, ty: [.2155, .685], hem: 'soft',   /* 11/15: 속지 비침 70%, 밑단 한 줄 */   /* 밑단 창틀 그림자 절반만(11/14) */ tw: [.43, .57], flat: .1, wsat: .2, wb: 1.15, ratio: 1000 / 673, rect: [.207, .2155, .538, .4948], wr: [.34, .2155, .405, .4948], fgImg: 'double-fg',
      fg: [[0, .6925], [.07, .664], [.183, .602], [.202, .593], [.311, .593], [.32, .6], [.323, .6122], [.323, .7786], [.318, .7935], [.3, .8351], [.255, .9242], [.218, 1], [0, 1]],   /* 11/15: 소파 가장자리의 밝은 테두리가 안 보이게 안쪽으로 */   // 11/14 소파 윤곽 다시 땀
      colors: [['베이지 겉지 + 화이트 속지 (실제 원단)', '#cfc5b8']],
      outer: { img: 'double-outer', rect: [.132, .2155, .692, .4948], wr: [.34, .2155, .48, .4948], tw: [.36, .47], plain: true, flat: .25, wtone: 'grayscale(.4) sepia(.6) saturate(1.05) brightness(1.12)', tb: 1 } },
    // ── 블라인드 (닫힌 실제 사진이 올라가고 내려감) ──
    combi: { kind: 'blind', per: .0505, sbright: 1.14, tv: [[0, .464], [.164, .452], [.164, .656], [0, .775]], wp: [[.02, .37], [.41, .99], [.02, .37]], wy: [0, .86], ratio: 1000 / 900,   /* wy: 줄 간격 약 0.5cm씩 넓게(11/14) */ rect: [.279, .212, .484, .4875], wr: [.279, .212, .385, .4875], head: .055, alt: 'combi-dark', fgImg: 'combi-fg', flit: [[.285, .648], [.648, .648], [.70, .83], [.19, .83]],
      fg: [[.652, .6578], [.653, .6478], [.658, .6428], [.668, .6411], [.7, .6456], [.726, .6511], [.732, .6411], [.741, .6256], [.752, .6089], [.763, .5961], [.79, .6044], [.821, .6111], [.827, .6011], [.836, .5878], [1, .6533], [1, 1], [.742, 1], [.712, .8244], [.703, .7678], [.68, .7378], [.656, .7078], [.653, .6833]]   /* 11/17 저녁: 소파 윤곽을 더 촘촘히(팔걸이 둥근 모서리·쿠션). 열린 사진(combi-open.jpg)에도 같은 소파를 넣어 둘이 어긋나지 않게 함 */,   /* 11/16: 팔걸이 둥근 모서리·쿠션 윤곽에 다시 맞춤 */   /* 11/15: 소파·쿠션 윤곽에 맞춤 */
      colors: [['화이트 (실제 원단)', '#f1f1ee']] },
    'combi-bo': { kind: 'blind', wp: [[.03, .24], [.28, .72], [.76, .97]], ratio: 1000 / 700, rect: [.208, .2214, .602, .4829], head: .05, alt: 'combi-bo-dark', fgImg: 'combi-bo-fg',
      fg: [[.2065, .72], [.2065, .583], [.217, .591], [.226, .601], [.234, .611], [.226, .619], [.217, .624], [.208, .626], [.208, .705], [.60, .705], [.60, .669], [.72, .641], [.82, .639], [.82, .72]],   /* 11/15 밤: 소파 윗선에 맞춤 */
      colors: [['베이지 암막 (실제 원단)', '#cfc3b0']] },
    // 우드: 거실 창 전체 실제 사진. 채광 조절 = 날개 열림/닫힘
    wood: { kind: 'blind', wspan: .7,   /* 살 두께 약 2cm 더 굵게(알루미늄처럼 촘촘해 보이던 것) */ tv: [[0, .36], [.056, .357], [.056, .86], [0, .86]], wp: [[.025, .265], [.30, .49], [.745, .91]], ratio: 1000 / 700, rect: [.131, .1214, .744, .7],   /* 11/17 밤: 대표님 — 블라인드 왼쪽 옆 유격(창틀 그늘 7px)을 블라인드로 채움(.138 → .131) */ wr: [.138, .1214, .737, .56], head: .03, slat: { p: 0.01837, v: [.42, 1] }, fgImg: 'wood-fg',
      fg: [[.8215, .277], [.917, .266], [.929, .27], [.929, .69], [1, .66], [1, 1], [.598, 1], [.598, .986], [.601, .955], [.600, .936], [.596, .9], [.593, .874], [.593, .699], [.595, .694], [.600, .692], [.608, .689], [.660, .689], [.668, .691], [.674, .696], [.680, .705], [.685, .697], [.690, .692], [.697, .688], [.752, .688], [.764, .691], [.772, .693], [.780, .698], [.788, .704], [.796, .708], [.804, .715], [.816, .717], [.8215, .717]],   /* 11/17 밤: 의자 윤곽을 실제 의자 선대로(왼쪽에 흰 블라인드 조각이 딸려 나오던 누끼, 윗선 5px 잘림) — 올림 바탕 사진의 의자도 같은 의자로 */   /* 11/15: 소파 윗선에 딱 맞게 */
      colors: [['화이트 우드 (실제 제품)', '#efe9df'], ['믹스 예시 (화이트 + 하단 블랙 배색)', '#efe9df', null, '#2f2f33']] },
    // 알루미늄: 같은 거실의 실제 사진 2장(날개 닫힘 / 날개 열림)
    aluminum: { kind: 'blind', wp: [[.18, .33], [.35, .50], [.64, .77]], ratio: 1000 / 760, rect: [.067, .1684, .864, .5908], wr: [.36, .1684, .571, .5908], head: .03, slat: { p: .01817, v: [1, 1] }, alt: 'aluminum-slat', altOn: 0, clean: true, fgImg: 'aluminum-fg', sun: [[.44, .868], [.89, .868], [.89, .924], [.44, .924]],   /* 11/17 밤: 바닥 빛을 창 아래 은은한 띠로 바꿈(사진도 같이) */   /* 바닥 햇빛 자리(날개 열림이면 살 모양 줄무늬) */
      fg: [[0, .654], [.018, .641], [.022, .632], [.033, .630], [.040, .634], [.047, .639], [.062, .649], [.076, .664], [.086, .679], [.088, .686], [.083, .695], [.077, .701], [.092, .711], [.101, .718], [.104, .728], [.101, .739], [.095, .746], [.108, .759], [.124, .770], [.18, .771], [.36, .7684], [.36, .8158], [0, .8158]],   /* 11/15: 팬더 인형 윤곽에 맞춤 */
      colors: [['화이트 (실제 제품)', '#eef0f0'], ['믹스 예시 (화이트 + 하단 차콜 배색)', '#eef0f0', null, '#6f757d']] },
    // 허니콤: 거실 창 실제 사진(가운데 블라인드)
    // 허니콤: 블라인드 3개(양옆+가운데)가 함께 움직임
    honeycomb: { kind: 'blind', cells: .017, wtone: 'brightness(.9) sepia(.5) hue-rotate(-16deg) saturate(1.2) contrast(.96)', wp: [[.01, .24], [.27, .73], [.76, .99]], wy: [.43, .99], ratio: 1000 / 1000, rect: [.036, .23, .922, .541], head: .025, fgImg: 'honeycomb-fg',
      ftone: 'sepia(.5) hue-rotate(-16deg) saturate(1.25) brightness(.9)',   /* 11/15: 대표님 실제 제품 사진의 로즈 베이지 색으로 */
      fg: [[0, 1], [0, .713], [.148, .712],   /* 11/15: 스탠드 지움 */ [.160, .716], [.166, .724], [.168, .80], [.172, .80], [.18, .775], [.19, .74], [.197, .716], [.206, .708], [.438, .706], [.444, .711], [.446, .72], [.446, .779], [0.893, 0.779], [0.893, 0.690], [0.911, 0.686],   /* 11/15: 소파 윗선에 맞춤 */ [0.911, 0.623], [0.983, 0.623], [0.983, 0.564], [1, 0.564], [1, 1]],
      colors: [['로즈 베이지 (실제 원단)', '#cdb3a6']] },
    'honeycomb-bo': { kind: 'blind', cells: .0158, wtone: 'brightness(.88) sepia(.14) saturate(.85)', ratio: 1000 / 647, rect: [.1227, .0943, .7263, .7457], head: .03, fgImg: 'honeycomb-bo-fg',
      fg: [[0.385, 1], [0.413, 0.8393], [0.42, 0.8068], [0.595, 0.8068], [0.602, 0.8393], [0.63, 1], [0.73, 1], [0.725, 0.8485], [0.712, 0.7836], [0.709, 0.6399], [0.725, 0.6244], [0.854, 0.6198], [0.88, 0.4714], [1, 0.4606], [1, 1]],
      colors: [['베이지 암막 (실제 원단)', '#b7a583']] },
    'roller-bo': { kind: 'blind', wp: [[.01, .48], [.52, .99], [.01, .48]], ratio: 1000 / 750, rect: [.096, .164, .79, .56], head: .05,
      colors: [['화이트 암막 (실제 원단)', '#efece4']] },
    // 롤스크린: 거실 실제 사진(정면으로 편 것)
    roller: { kind: 'blind', wp: [[.01, .48], [.52, .99], [.01, .48]], ratio: 1000 / 750, rect: [.096, .164, .79, .56], head: .05,
      colors: [['화이트 (실제 원단)', '#f2efe8']] },
    // 비암막 커튼: 같은 거실의 실제 사진 2장(겉지 열림 / 겉지 닫힘)
    nonblackout: { kind: 'curtain', hxk: .5, sbright: 1.1, tw: [.25, .55], flat: .06, lift: true,   /* 원단 톤 얼룩 없이 한 톤으로(11/14) */   /* 아래쪽 어두운 그늘을 밝게 */ ratio: 1000 / 750, rect: [.143, .247, .692, .589],
      pose: { open: [.22, .22, 0, 0], half: [.6, .6, 1, 1], close: [1, 1, 1, 1] }, fgImg: 'nonblackout-open',
      fg: [[.757, .345], [.763, .333], [.848, .329], [.853, .337], [.864, .89], [.772, .89], [.772, .857], [.757, .857]],   /* 11/15: 에어컨 전체가 커튼 앞에 */   // 에어컨 윤곽에 딱 맞게(11/14)
      colors: [['베이지 (실제 원단)', '#d9c7b0'], ['그레이 (색감 예시)', '#b9b8b4', '#d3d2cf', 1], ['브라운 (색감 예시)', '#a4876b', '#c9ab8d', 1]] }
  };
  function absUrl(p) { return new URL(p, location.href).href; }
  function addSimv(stage) {
    var d = document.createElement('div'); d.className = 'simv';
    d.innerHTML = '<img class="s-base" alt="" decoding="async"><img class="s-base2" alt="" decoding="async"><img class="s-base3" alt="" decoding="async"><img class="s-base4" alt="" decoding="async"><img class="s-base5" alt="" decoding="async"><img class="s-base6" alt="" decoding="async"><img class="s-base7" alt="" decoding="async"><div class="s-rect"><div class="s-pnl l"></div><div class="s-pnl r"></div>' +
      '<div class="s-win"><div class="s-fab"><div class="s-fab2"></div><div class="s-lines"></div><div class="s-mix"></div><div class="s-sun"></div></div><div class="s-trail"></div></div><div class="s-head"></div></div><div class="s-rect2"><div class="s-pnl l"></div><div class="s-pnl r"></div></div><div class="s-fg"></div><div class="s-tv"></div><div class="s-bpanes"></div>';
    stage.appendChild(d);
  }
  // el 이 사진의 (x,y,w,h) 부분을 정확히 그 자리 그대로 보여 주게 함
  function piece(el, x, y, w, h, url) {
    var caseTexture = window.ModelhouseA?.texture(el, url);
    if (caseTexture) { url = caseTexture.src; x = y = 0; w = h = 1; }
    el.style.backgroundImage = 'url("' + url + '")';
    el.style.backgroundSize = caseTexture ? 'auto 100%' : (100 / w) + '% ' + (100 / h) + '%';
    el.style.backgroundPosition = (w < 1 ? x / (1 - w) * 100 : 0) + '% ' + (h < 1 ? y / (1 - h) * 100 : 0) + '%';
  }
  // 방 전체로 보기(커튼): 원단 사진을 넓게 늘리면 주름 간격이 넓어져 가짜 티가 남(11/14) → 원단 조각을 원래 비율대로(k 로 살짝 촘촘하게) 옆으로 반복해 붙임
  var TILE = {};
  function tilePiece(el, x, y, w, h, url, k, plain, flat, flat2) {
    var caseTexture = window.ModelhouseA?.texture(el, url);
    if (caseTexture) { x = y = 0; w = h = 1; k = caseTexture.scale; plain = flat = flat2 = false; }
    var key = url + '|' + [x, y, w, h, k, plain ? 1 : 0, flat || 0, flat2 ? 1 : 0].join(',') + (caseTexture ? '|' + caseTexture.key : '');
    el.dataset.tile = key;
    function apply(d) { if (el.dataset.tile !== key) return; var sh = el.dataset.shade || '', p0 = el.classList.contains('r') ? '100% 0' : '0 0'; el.style.backgroundImage = (sh ? sh + ',' : '') + 'url("' + d.src + '")'; el.style.backgroundSize = sh ? '100% 100%,100% 100%,auto 100%' : 'auto 100%'; el.style.backgroundRepeat = sh ? 'no-repeat,no-repeat,repeat-x' : 'repeat-x'; el.style.backgroundPosition = sh ? '0 0,0 0,' + p0 : p0; el.dataset.tileReady = key; }   // 방 조명 음영(shade)을 원단 위에 겹침
    var d = TILE[key];
    if (d) { if (d.src) apply(d); else d.q.push(apply); return; }
    d = TILE[key] = { q: [apply] };
    var im = new Image();
    im.onload = function () {
      var c = document.createElement('canvas'), sw = Math.max(1, Math.round(im.naturalWidth * w)), sh = Math.max(1, Math.round(im.naturalHeight * h));
      var tw = Math.max(1, Math.round(sw * (k || 1))), g = c.getContext('2d');
      c.width = plain ? tw : tw * 2; c.height = sh;
      g.drawImage(im, im.naturalWidth * x, im.naturalHeight * y, sw, sh, 0, 0, tw, sh);
      if (!plain) { g.save(); g.translate(tw * 2, 0); g.scale(-1, 1); g.drawImage(im, im.naturalWidth * x, im.naturalHeight * y, sw, sh, 0, 0, tw, sh); g.restore(); }
      if (flat) {   // 세로 밝기 띠(창살·유리 비침)를 지워 한 장처럼 고르게 — 주름(가는 줄)은 남김
        var cw = c.width, id = g.getImageData(0, 0, cw, sh), D = id.data, col = new Float64Array(cw), sm = new Float64Array(cw), tot = 0;
        for (var xx = 0; xx < cw; xx++) { var s2 = 0; for (var yy = 0; yy < sh; yy += 2) { var o = (yy * cw + xx) * 4; s2 += D[o] + D[o + 1] + D[o + 2]; } col[xx] = s2; tot += s2; }
        tot /= cw; var rr = Math.max(4, Math.round(flat * tw));
        for (xx = 0; xx < cw; xx++) { var a2 = 0, n2 = 0; for (var q = -rr; q <= rr; q++) { var j = (xx + q + cw) % cw; a2 += col[j]; n2++; } sm[xx] = a2 / n2; }
        for (yy = 0; yy < sh; yy++) for (xx = 0; xx < cw; xx++) { var f = tot / (sm[xx] || 1), o2 = (yy * cw + xx) * 4; D[o2] = Math.min(255, D[o2] * f); D[o2 + 1] = Math.min(255, D[o2 + 1] * f); D[o2 + 2] = Math.min(255, D[o2 + 2] * f); }
        g.putImageData(id, 0, 0);
      }
      if (flat2) { try {   // 11/15: 원단 사진에 찍혀 있던 창 빛·커튼박스 그늘(넓은 밝기 얼룩)을 지움 — 주름·밑단 결은 남김. 방의 실제 창 위치와 어긋나 합성 티가 나던 원인
        var cw4 = c.width, id4 = g.getImageData(0, 0, cw4, sh), D4 = id4.data, gx = 14, gy = 9, M4 = [], t4 = 0, n4 = 0, i4, j4;
        for (j4 = 0; j4 < gy; j4++) for (i4 = 0; i4 < gx; i4++) { var s4 = 0, q4 = 0, xa = Math.floor(i4 * cw4 / gx), xb = Math.floor((i4 + 1) * cw4 / gx), ya = Math.floor(j4 * sh / gy), yb = Math.floor((j4 + 1) * sh / gy);
          for (var y4 = ya; y4 < yb; y4 += 2) for (var x4 = xa; x4 < xb; x4 += 2) { var o4 = (y4 * cw4 + x4) * 4; if (D4[o4 + 3] > 200) { s4 += D4[o4] + D4[o4 + 1] + D4[o4 + 2]; q4++; } }
          M4.push(q4 > 20 ? s4 / q4 : -1); if (q4 > 20) { t4 += s4 / q4; n4++; } }
        t4 /= (n4 || 1); for (i4 = 0; i4 < M4.length; i4++) if (M4[i4] < 0) M4[i4] = t4;
        for (y4 = 0; y4 < sh; y4++) { var fv = (y4 + .5) * gy / sh - .5, v0 = Math.max(0, Math.min(gy - 1, Math.floor(fv))), v1 = Math.min(gy - 1, v0 + 1), tv = Math.max(0, Math.min(1, fv - v0));
          for (x4 = 0; x4 < cw4; x4++) { var fu = (x4 + .5) * gx / cw4 - .5, u0 = ((Math.floor(fu) % gx) + gx) % gx, u1 = (u0 + 1) % gx, tu = fu - Math.floor(fu);
            var m4 = (M4[v0 * gx + u0] * (1 - tu) + M4[v0 * gx + u1] * tu) * (1 - tv) + (M4[v1 * gx + u0] * (1 - tu) + M4[v1 * gx + u1] * tu) * tv, f4 = Math.max(.8, Math.min(1.3, t4 / (m4 || 1))); o4 = (y4 * cw4 + x4) * 4;
            D4[o4] = Math.min(255, D4[o4] * f4); D4[o4 + 1] = Math.min(255, D4[o4 + 1] * f4); D4[o4 + 2] = Math.min(255, D4[o4 + 2] * f4); } }
        g.putImageData(id4, 0, 0); } catch (e4) {} }
      // 원단 사진 아래쪽 빈(투명) 여백을 잘라 밑단이 정확히 커튼 자리 끝에 오게(11/15)
      if (/\.png$/.test(url)) { try { var cw3 = c.width, A3 = g.getImageData(0, 0, cw3, sh).data, bot = sh - 1, need = Math.max(2, cw3 * .04);
        for (; bot > sh * .5; bot--) { var n3 = 0; for (var x3 = 0; x3 < cw3; x3 += 2) if (A3[(bot * cw3 + x3) * 4 + 3] > 96) n3 += 2; if (n3 >= need) break; }
        if (bot < sh - 1) { var c2 = document.createElement('canvas'); c2.width = cw3; c2.height = bot + 1; c2.getContext('2d').drawImage(c, 0, 0); c = c2; } } catch (e3) {} }
      d.src = /\.png$/.test(url) ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .92); d.q.forEach(function (f) { f(d); }); d.q = [];
    };
    im.src = caseTexture ? caseTexture.src : url;
  }
  // 11/13 대표님 "좀 뒤에서 보는 게 좋다, 전체 느낌을 보는 거니까": '방 전체로 보기'(기본) = 실제 원단 사진은 그대로 쓰고,
  // 제품마다 다른 현장 대신 같은 34평 거실(BG)의 커튼·블라인드 자리에 걸어 방 전체를 보여 준다. 끄면 원래 시공 현장 사진
  S.wide = 0;   // 11/14 대표님: 합성 방 대신 실제 시공 사진(실사)이 처음 화면 — '방 전체로 보기'는 버튼으로
  // 방 고르기(CURTAIN_CFG.ROOMS_BG): 같은 원단을 여러 방(34평 거실·실제 현장 거실·안방…)에 걸어 본다. 없으면 BG 한 장
  // 방마다 커튼 자리·블라인드 자리가 따로 있음(드레스룸·부엌·세탁실은 블라인드만) → 커튼/블라인드 화면은 각자 맞는 방만 보여 주고 따로 고름
  var ROOMS_BG = (CFG.ROOMS_BG || []).filter(function (r) { return r && r.src && (r.curtain || r.blind); });
  function roomsOf(k) { return ROOMS_BG.filter(function (r) { return r[k]; }); }
  var BGROOMS = { curtain: roomsOf('curtain'), blind: roomsOf('blind') };
  S.bgi = { curtain: 0, blind: 0 };
  function curRoom(k) { return BGROOMS[k][S.bgi[k]]; }
  var NOLIGHT_SITE = { 'living-34a': 1, 'living-40': 1, 'master': 1, 'small': 1, 'entry-room': 1, 'living-25a': 1, 'living-25b': 1, 'living-29': 1, 'living-34b': 1, 'living-45': 1 };   /* 11/15: 34평 B 는 62%만 섞음, 48평은 바닥 빛을 40% 흐리게 한 사진 */   /* 48평(living-45)은 측면창 햇빛 때문에 아직 못 만듦 */
  function wideConf(s) {
    if (!S.wide) return null;
    var r = curRoom(s.kind); if (r) return { src: r.src, ratio: r.ratio, zone: (s.kind === 'curtain' && S.cw && r.curtainWin) ? r.curtainWin : r[s.kind], panes: s.kind === 'blind' ? r.panes : null, nolight: r.nolight || (NOLIGHT_SITE[r.src.replace(/^.*\//, '').replace(/\.\w+$/, '')] ? r.src.replace(/\.(\w+)$/, '-nolight.$1') : undefined),   /* 11/15: 닫으면 바닥·벽에 든 햇빛이 사라지는 사진 */ chalf: r.chalf, tdlight: r.tdlight, slatlight: r.slatlight, shadelight: r.shadelight, softlight: r.softlight, midlight: s.kind === 'curtain' ? r.chalf : r.midlight, rail: r.rail, tone: r.tone, hx: r.hx, ctone: r.ctone, win: r.blind, bright: r.bright, shade: r.shade, cove: r.cove, czone: r.curtain };
    var b = BG[s.kind]; return b && b.src && b.zone ? b : null; }
  // 측면창(오른쪽 벽의 창 — 비스듬히 보임)에도 같은 제품을 건다(11/15). [좌상, 우상, 우하, 좌하] = 사진 대비 %, cw/bw = 펴 놓았을 때 폭(높이 460/400 기준)
  // 커튼은 창 높이가 아니라 천장선 ~ 바닥에서 1cm 위까지
  var SIDEWIN = {
    'living-34b': { curtain: [[71.8, 36.6], [80.6, 31.9], [80.6, 74.5], [71.8, 67.4]], blind: [[72.6, 37.3], [79.8, 32.6], [79.8, 57.4], [72.6, 55.0]], cw: 320, bw: 300 },
    'living-45': { curtain: [[72.6, 38.7], [87.2, 31.6], [87.2, 71.65], [72.6, 63.95]], blind: [[73.6, 39.0], [86.3, 33.0], [86.3, 69.8], [73.6, 63.5]], cw: 680, bw: 520, split: [0, .3, .63, 1] }
  };
  // 측면 커튼 밑단: 주름마다 살짝 오르내리는 굴곡(옆에서 볼 때 입체감, 11/15). 주름 간격은 --pp 로 음영과 맞춘다
  function sideHem(pn, wpx) {
    var n = Math.max(3, Math.round(wpx / 38)), p = 100 / n, a = 1.5, pts = ['0% 0%', '100% 0%'], i, x0;
    for (i = n; i > 0; i--) { x0 = (i - 1) * p; pts.push((x0 + p).toFixed(2) + '% ' + (100 - a) + '%', (x0 + p * .7).toFixed(2) + '% 99.9%', (x0 + p * .34).toFixed(2) + '% 99.5%', x0.toFixed(2) + '% ' + (100 - a) + '%'); }
    pn.style.clipPath = pn.style.webkitClipPath = 'polygon(' + pts.join(',') + ')'; pn.style.setProperty('--pp', (wpx / n).toFixed(2) + 'px');
  }
  var SIDELIT = {};   /* 11/16: 측면창 바닥 빛 영역 삭제(대표님 지시). 이전 값: 'living-34b': [[71.5, 69.2], [80.5, 76.5], [64, 84], [55, 72.5]] */
  function bgKey(src) { return String(src || '').replace(/^.*\//, '').replace(/\.\w+$/, ''); }
  // el(w×h 직사각형)을 사진 위 네 점(q, %)에 원근으로 맞춤
  function quadCss(el, w, h, q, box) {
    var W0 = box.offsetWidth, H0 = box.offsetHeight; if (!W0 || !H0) return;
    var d = q.map(function (p) { return [p[0] * W0 / 100, p[1] * H0 / 100]; }), sq = [[0, 0], [w, 0], [w, h], [0, h]], A = [], i, j, k;
    for (i = 0; i < 4; i++) { var x = sq[i][0], y = sq[i][1], u = d[i][0], vv = d[i][1]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]); A.push([0, 0, 0, x, y, 1, -vv * x, -vv * y, vv]); }
    for (i = 0; i < 8; i++) { var pv = i; for (j = i + 1; j < 8; j++) if (Math.abs(A[j][i]) > Math.abs(A[pv][i])) pv = j; var t = A[i]; A[i] = A[pv]; A[pv] = t;
      for (j = 0; j < 8; j++) if (j !== i) { var f = A[j][i] / A[i][i]; for (k = i; k < 9; k++) A[j][k] -= f * A[i][k]; } }
    var m = A.map(function (r, n) { return r[8] / r[n]; });
    el.style.left = '0'; el.style.top = '0'; el.style.width = w + 'px'; el.style.height = h + 'px'; el.style.transformOrigin = '0 0';
    el.style.transform = 'matrix3d(' + [m[0], m[3], 0, m[6], m[1], m[4], 0, m[7], 0, 0, 1, 0, m[2], m[5], 0, 1].join(',') + ')';
  }
  window.addEventListener('resize', function () { each(document.querySelectorAll('.simv'), function (q) { if (q._sideQ) q._sideQ(); if (q._tvQ) q._tvQ(); if (q._bfQ) q._bfQ(); }); });
  // 11/15 변경: 커튼 밑단 = 걸레받이(몰딩)를 가리고 바닥에서 1cm 위. 값 = 사진에서 잰 커튼 벽면의 바닥선(세로 %)
  var CURTAIN_MOLD = { 'living-34a': 62.18, 'living-34b': 64.58, 'living-25a': 66.95, 'living-25b': 67.41, 'living-29': 62.51, 'living-40': 64.86, 'living-45': 62.63, 'master': 65.88, 'small': 66.17, 'entry-room': 69.69 };
  // 쉬폰·린넨(화이트): 방마다 벽 밝기·색에 맞춘 톤(11/15). 벽이 어두운 방에서 커튼만 하얗게 뜨지 않게
  var SHEER_TONE = { 'living-34a': 'brightness(.95) sepia(.04)', 'living-34b': 'brightness(.94) sepia(.16) saturate(1.15)',   /* 11/16: 노란 기 10% 줄임 */   /* 따뜻한 조명 색에 맞춤 */ 'living-25a': 'brightness(.97) sepia(.03)',   /* 11/15: 새 사진이 흰 방이라 누런 기 뺌 */ 'living-25b': 'brightness(.95) sepia(.06) saturate(1.1)', 'living-29': 'brightness(.93) sepia(.14) saturate(1.2)', 'living-40': 'brightness(.99) sepia(.05) saturate(1.1)', 'living-45': 'brightness(1.02) sepia(.05) saturate(1.1)', 'master': 'brightness(.97) sepia(.06) saturate(1.1)', 'small': 'brightness(.98) sepia(.04)', 'entry-room': 'brightness(1) sepia(.03)' };   // 방 조명 색에 살짝만 맞춤(벽 앞 부분이 누렇지 않게 흰 쪽으로, 11/15)
  var NOLIGHT_OP = {};   /* 11/15 밤: 34평 B·48평 바닥 사진을 다시 만들어 전부 그대로 씀 */   // 닫힘 바닥 사진을 덜 섞는 방(보정본이 얼룩지는 곳)
  // 11/15 밤: 콤비 블라인드를 방 조도·조명 색에 맞춤(어두운 방에서 블라인드만 하얗게 뜨지 않게)
  var BLIND_TONE = { 'living-34a': 'brightness(.88) sepia(.06)', 'living-34b': 'brightness(.82) sepia(.22) saturate(1.2)', 'living-25a': 'brightness(.72) sepia(.34) saturate(1.3)', 'living-25b': 'brightness(.86) sepia(.08)', 'living-29': 'brightness(.8) sepia(.24) saturate(1.2)', 'living-40': 'brightness(.9) sepia(.06)', 'living-45': 'brightness(.92) sepia(.05)', 'master': 'brightness(.87) sepia(.08)', 'small': 'brightness(.9) sepia(.05)', 'entry-room': 'brightness(.92) sepia(.04)' };
  var KEEP_ROOM = { 'living-34a': 1 };   // 대표님이 '실사 같다'고 한 방 — 그대로 둠
  var FLIT_ROOMS = {};   /* 11/16: 닫기 모드에는 바닥 빛 없음(대표님 지시) */
  var RIM_ROOMS = { 'living-34a': 1 };
  var BL_EXT = .65;   /* 블라인드를 창 자리보다 더 내리는 양(무대 높이 %) */
  /* 11/16 오후: 사진에 직사광선 조각이 없는 방에 창 칸 모양대로 만들어 넣음 [깊이 %, 퍼짐, 옆으로 쏠림 %] — 대표님 지시로 우선 34평 B */
  var DSUN = { 'living-34b': [2.7, .15, .55] };
  /* 11/16: 비암막 커튼 — 방마다 조명 색·벽에서 반사되는 빛에 맞춘 톤(따뜻한 조명 방은 더 따뜻하게, 밝고 흰 방은 더 밝고 덜 붉게) */
  var NB_TONE = { 'living-34a': 'brightness(1.16) saturate(.6)', 'living-34b': 'sepia(.12) saturate(.95) brightness(1.05)', 'living-25a': 'sepia(.15) saturate(1) brightness(1.03)', 'living-25b': 'brightness(1.15) saturate(.62)', 'living-29': 'sepia(.12) saturate(.95) brightness(1.05)', 'living-40': 'brightness(1.16) saturate(.62)', 'living-45': 'brightness(1.17) saturate(.66)', 'master': 'brightness(1.14) saturate(.6)', 'small': 'brightness(1.15) saturate(.6)', 'entry-room': 'brightness(1.16) saturate(.6)' };   /* 11/17: 대표님 — 비암막이 합성 티가 남(방은 밝은 흰 톤인데 커튼만 진한 카키) → 더 밝고 덜 진하게, 방 톤 쪽으로. 이전 값: { 'living-34a': 'brightness(1.07) saturate(.82)', 'living-34b': 'sepia(.24) saturate(1.25) brightness(.97)', 'living-25a': 'sepia(.3) saturate(1.3) brightness(.95)', 'living-25b': 'brightness(1.06) saturate(.85)', 'living-29': 'sepia(.24) saturate(1.25) brightness(.97)', 'living-40': 'brightness(1.07) saturate(.84)', 'living-45': 'brightness(1.08) saturate(.9) sepia(.05)', 'master': 'brightness(1.04) saturate(.88)', 'small': 'brightness(1.05) saturate(.86)', 'entry-room': 'brightness(1.06) saturate(.86)' }; */
  var CURTAIN_EDGE = { 'living-34a': [33.7, 65.4], 'living-34b': [29.6, 68], 'living-25a': [33.15, 66.2], 'living-25b': [31.75, 68.6], 'living-29': [32.55, 66.6], 'living-40': [28.65, 71.6], 'living-45': [28.9, 63.5], 'master': [28.8, 70.3], 'small': [33, 66.35], 'entry-room': [32.3, 67.7] };
  // 11/15 밤: 콤비 블라인드 줄 간격을 실제 치수로 — 한 칸(불투명 띠 또는 망사 띠) 8cm = 한 쌍 16cm. 방의 천장~바닥(약 230cm)을 기준으로 창 높이를 cm 로 환산
  var BLIND_CM = { 'kitchen-a': 42, 'dress': 95, 'dress-v2': 95, 'kitchen-b': 105, 'laundry': 120 };   // 11/15: 블라인드만 다는 방의 창 높이(cm) 어림 — 띠 간격을 눌러 촘촘하게 하지 않게
  function bandSpan(s, W, hPct, y0, dflt) {
    if (!s.per || !W) return dflt * ((W && s.wspan) || 1);   /* 11/16 오후: wspan = 방 전체 보기에서 원단 사진을 덜 잘라 써서 살을 더 굵게(우드) */
    var rm = curRoom('blind') || {}, fl = CURTAIN_MOLD[bgKey(W.src)], ct = rm.curtain ? rm.curtain.top : null, cm = fl && ct != null ? hPct / (fl - ct) * 230 : (BLIND_CM[bgKey(W.src)] || 110);
    return Math.max(.12, Math.min(1 - y0, cm / 16 * s.per));
  }
  function simSetup(stage, id, s) {
    if (!s) { stage.classList.remove('issim'); return null; }
    var v = stage.querySelector('.simv'), url = absUrl('img/curtain/sim/' + id + '.jpg'), W = wideConf(s); if (W && id === 'combi') url = absUrl('img/curtain/sim/combi-clean.jpg'); if (W && id === 'wood') url = absUrl('img/curtain/sim/wood-wide.jpg'); if (W && id === 'aluminum') url = absUrl('img/curtain/sim/aluminum-wide.jpg');   /* 11/16 오후: 알루미늄은 살을 1.8배 촘촘하게(우드와 바뀐 것처럼 보이던 것) */   /* 11/16: 우드는 얼룩 없이 한 톤(믹스처럼 보이던 것) */   /* 11/15: 방 전체로 보기는 망사 띠 속 다른 현장 창틀·손잡이를 지운 원단 사진 */
    var R = s.rect, Rs = (W && s.wr) || R, Z = W ? [W.zone.left / 100, W.zone.top / 100, W.zone.width / 100, (W.zone.height + (W.hx || 0) * (s.hxk == null ? 1 : s.hxk)) / 100] : R;   // 방별 기장 보정(hx), 비암막은 절반(11/14)
    // 방 전체로 보기: 커튼 밑단 = 커튼 벽면 걸레받이(몰딩) 바로 위(11/15 지시). 값 = 사진에서 잰 걸레받이 윗선(세로 %)
    // 11/15: 커튼 좌우 끝 = 벽 모서리까지(틈으로 간접조명이 보이지 않게). [왼쪽 %, 오른쪽 %] 사진에서 잰 모서리
    var CE = W && s.kind === 'curtain' && W.src ? CURTAIN_EDGE[bgKey(W.src)] : null;
    if (CE && Math.abs(Z[0] * 100 - CE[0]) < 1.5 && Math.abs((Z[0] + Z[2]) * 100 - CE[1]) < 1.5) { Z[0] = CE[0] / 100; Z[2] = (CE[1] - CE[0]) / 100; }
    var MOLD = W && s.kind === 'curtain' && W.src ? CURTAIN_MOLD[W.src.replace(/^.*\//, '').replace(/\.\w+$/, '')] : 0;
    if (MOLD) Z[3] = (MOLD - .1) / 100 - Z[1];
    stage.classList.add('issim'); v.dataset.bg = W ? bgKey(W.src) : ''; v._win = W && W.win ? [W.win.left, W.win.left + W.win.width] : null; v._panes = (W && W.panes) || null; stage.style.setProperty('--rr', W ? W.ratio : s.ratio); stage.classList.toggle('wide', !!W);
    var tg = stage.querySelector('.realtag'); if (tg) tg.textContent = W ? (window.ModelhouseA?.isColorPreview(s.kind) ? '색상 체험 · ' : '실제 원단 사진 · ') + ((curRoom(s.kind) || {}).name || '34평 거실') + '에 걸어 본 모습' : '데코인홈 실제 시공 사진';
    wideLabel();
    var key = id + (W ? '|wide|' + W.src + (W.zone === (curRoom(s.kind) || {}).curtainWin ? '|win' : '') : '');
    if (v.dataset.id !== key) {
      v.dataset.sid = id; v.dataset.id = key; v.className = 'simv ' + s.kind + ' noanim' + (s.soft ? ' noseam' : '');
      v.style.filter = W ? (W.bright ? 'brightness(' + W.bright + ')' : '') : (s.sbright ? 'brightness(' + s.sbright + ')' : '');   // 시공 현장 사진 밝기 보정
      v.style.setProperty('--sat', W && s.wsat ? s.wsat : 1); v.style.setProperty('--wb', W && s.wb ? s.wb : 1);
      sceneImage(v.querySelector('.s-base'), W ? W.src : 'img/curtain/sim/' + id + '-open.jpg');
      var sflN = v.querySelector('.s-softl'), b2N = v.querySelector('.s-base2'); if (!sflN && b2N) { sflN = document.createElement('img'); sflN.className = 's-softl'; sflN.alt = ''; b2N.parentNode.insertBefore(sflN, b2N.nextSibling); }   /* 11/16: 원단을 통과해 번진 바닥 빛(햇빛 든 방 사진을 흐려서 얹음) */
      if (sflN) { var sfOn = !!(W && W.nolight && (s.kind === 'blind' || (s.kind === 'curtain' && (s.soft || s.outer)))); sflN.style.mixBlendMode = s.kind === 'blind' ? 'luminosity' : '';   /* 11/16: 블라인드는 밝기만(무채색) 얹음 — 바닥색·방 조명색은 그대로 */ sflN.style.display = sfOn ? 'block' : 'none'; sflN.style.opacity = 0; if (sfOn && sflN.getAttribute('src') !== W.src) sceneImage(sflN, W.src); }
      var dsn = v.querySelector('.s-dsun'); if (!dsn) { dsn = document.createElement('div'); dsn.className = 's-dsun'; v.insertBefore(dsn, v.querySelector('.s-rect')); }
      var DS = W && DSUN[bgKey(W.src)], rmP = W && (curRoom(s.kind) || {}).panes;
      if (DS && rmP) { var flD = (CURTAIN_MOLD[bgKey(W.src)] || 65) + .45, yD1 = flD + DS[0], yDm = flD + DS[0] * .44; dsn.style.display = 'block'; dsn.dataset.d = DS[0];
        dsn.innerHTML = rmP.map(function (P) { var x0 = P[0] + .3, x1 = P[0] + P[2] - .3; function XD(x) { return (50 + (x - 50) * (1 + DS[1]) + DS[2]).toFixed(2); } return '<i style="clip-path:polygon(' + x0 + '% ' + flD + '%,' + x1 + '% ' + flD + '%,' + XD(x1) + '% ' + yD1 + '%,' + XD(x0) + '% ' + yD1 + '%);background:linear-gradient(180deg,rgba(255,252,244,.9) ' + flD + '%,rgba(255,252,244,.86) ' + (yDm - .13) + '%,rgba(255,252,244,.22) ' + (yDm - .13) + '%,rgba(255,252,244,.22) ' + (yDm + .13) + '%,rgba(255,251,242,.8) ' + (yDm + .13) + '%,rgba(255,250,240,.66) ' + yD1 + '%)"></i>'; }).join(''); } else { dsn.style.display = 'none'; dsn.innerHTML = ''; }
      dsn.style.opacity = 0;
      // 커튼을 닫으면 바닥에 든 햇빛이 사라짐(빛은 커튼에만) — 햇빛 없는 같은 방 사진을 겹쳐서 서서히 바꿈
      var b2 = v.querySelector('.s-base2'); b2.style.display = W && W.nolight ? 'block' : 'none'; if (W && W.nolight) sceneImage(b2, W.nolight); if (!W && s.closeImg) { b2.style.display = 'block'; sceneImage(b2, 'img/curtain/sim/' + s.closeImg + '.jpg'); }
      each([['.s-base3', 'tdlight'], ['.s-base4', 'slatlight'], ['.s-base5', 'shadelight'], ['.s-base6', 'midlight'], ['.s-base7', 'softlight']], function (q) { var im = v.querySelector(q[0]), sr = W && W[q[1]]; im.style.display = sr ? 'block' : 'none'; im.style.opacity = 0; if (sr) sceneImage(im, sr); });
      if (!W && s.halfImg) { var b6h = v.querySelector('.s-base6'); b6h.style.display = 'block'; sceneImage(b6h, 'img/curtain/sim/' + s.halfImg + '.jpg'); }   // 반만 열기: 실제 사진으로 만든 반열림 판을 통째로 겹침(잘라 붙인 티 없이)
      // 방마다 사진 밝기·색이 달라서, 원단을 그 방 톤에 맞춤(합성 티 줄이기, 11/14)
      v.classList.toggle('rail', !!(W && W.rail));
      each(v.querySelectorAll('.s-rect,.s-rect2,.s-bpanes'), function (el) { el.style.filter = W ? ((W.tone || '') + ' ' + (s.kind === 'curtain' && W.ctone ? (s.wct != null ? (SHEER_TONE[bgKey(W.src)] || s.wct) : W.ctone) + ' ' : '') + (s.kind === 'blind' && /^combi/.test(v.dataset.sid || id || '') ? (BLIND_TONE[bgKey(W.src)] || 'brightness(.88)') + ' ' : '') + (id === 'nonblackout' && NB_TONE[bgKey(W.src)] ? NB_TONE[bgKey(W.src)] + ' ' : '') + ((el.classList.contains('s-rect2') && s.outer && s.outer.wtone) || s.wtone || '')).trim() : (s.ftone || ''); });
      var rc = v.querySelector('.s-rect');
      rc.style.left = Z[0] * 100 + '%'; rc.style.top = Z[1] * 100 + '%'; rc.style.width = Z[2] * 100 + '%'; rc.style.height = Z[3] * 100 + '%';
      if (s.kind === 'curtain') {
        // 방 전체로 보기: 원단 사진에서 가구가 가리지 않은 부분(wr)만 떼어 씀
        var hw = Rs[2] * .5015;                                  // 가운데가 벌어져 보이지 않게 아주 조금 겹침
        var put = W ? function (el, a, b, c, d, u) { el.dataset.shade = (W && W.shade && !s.even) ? W.shade.replace('rgba(80,60,42,.13) 100%', 'rgba(80,60,42,.04) 100%').replace('rgba(90,68,48,.05) 60%', 'rgba(90,68,48,.015) 60%').replace('rgba(255,238,215,.06) 0,rgba(255,238,215,0) 25%', 'rgba(255,246,232,.2) 0,rgba(255,246,232,.09) 9%,rgba(255,246,232,0) 22%') : '';   /* 11/17 오후: 대표님 '상단·하단 그림자 줄여' — 진짜 원인은 그림자 층이 아니라 원단에 겹치는 방 조명 음영(photos.js shade: 아래 13% 어둡게)과 원단 사진 윗부분(커튼 박스 그늘). 아래 음영을 1/3 로, 위쪽은 밝게 덧대 상쇄 */ if (s.tw) { a = s.tw[0]; c = s.tw[1] - s.tw[0]; } if (s.ty) { b = s.ty[0]; d = s.ty[1] - s.ty[0]; } tilePiece(el, a, b, c, d, u, s.pk || .7, !!s.plain, s.flat || 0, !!((s.soft && !s.outer && !KEEP_ROOM[bgKey(W.src)]) || s.even)); el.classList.toggle('hem', !!s.hem); el.classList.toggle('hsoft', s.hem === 'soft'); el.classList.toggle('lift', !!s.lift); } : function (el, a, b, c, d, u) { el.dataset.tile = ''; el.dataset.bs0 = ''; el.style.backgroundRepeat = ''; el.classList.remove('hem', 'hsoft', 'lift'); piece(el, a, b, c, d, u); };   // 시공 현장 사진에는 밑단 효과 없이 실제 사진 그대로
        var wurl = W && s.wimg ? absUrl('img/curtain/sim/' + s.wimg + (s.wimg.indexOf('.') < 0 ? '.jpg' : '')) : url;   // 방 전체로 보기에서 다른 원단 사진을 바탕으로 쓸 때(암막 ← 비암막 주름, 11/14)
        put(v.querySelector('.s-pnl.l'), Rs[0], Rs[1], hw, Rs[3], wurl);
        put(v.querySelector('.s-pnl.r'), Rs[0] + Rs[2] - hw, Rs[1], hw, Rs[3], wurl);
      } else if (simBlindSetup) {
        // 방 전체로 보기: 창이 여러 칸이면 칸마다 블라인드 한 조각씩(창틀에 맞춤). 원단 사진에서 이음새 없는 부분(wp)만 떼어 씀
        var sb = Rs === R ? s : Object.assign({}, s, { rect: Rs }), PN = W && W.panes, box = v.querySelector('.s-bpanes'), SWb = W && SIDEWIN[bgKey(W.src)]; v._sideQ = null; if (PN && SWb) { var sps = SWb.split || [0, 1], sq = SWb.blind, sgap = sps.length > 2 ? .012 : 0; for (var si = 0; si < sps.length - 1; si++) { var t0 = sps[si] + (si ? sgap : 0), t1 = sps[si + 1] - (si < sps.length - 2 ? sgap : 0), lp = function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }; PN = PN.concat([{ quad: [lp(sq[0], sq[1], t0), lp(sq[0], sq[1], t1), lp(sq[3], sq[2], t1), lp(sq[3], sq[2], t0)], lw: SWb.bw * (t1 - t0) }]); } }   /* 11/15 밤: 측면창도 창 칸대로 나눔 */
        /* 11/16 15:00: 블라인드 밑단이 창틀 아랫단을 덮게 조금 더 내림 — 블라인드 아래로 창틀이 흰 띠처럼 삐져나와 밑단이 이상해 보이던 것 */
      if (PN) PN = PN.map(function (P) { return P.quad ? P : [P[0], P[1], P[2], P[3] + BL_EXT]; });
      v.classList.toggle('panes', !!PN);
        if (PN) {
          var WP = s.wp || [[.02, .3], [.34, .66], [.7, .98]], WY = s.wy || [0, 1], Q = sb.rect;
          box.innerHTML = PN.map(function () { return '<div class="s-bp"><div class="s-win"><div class="s-fab"><div class="s-fab2"></div><div class="s-lines"></div><div class="s-mix"></div><div class="s-sun"></div></div><div class="s-trail"></div></div><div class="s-head"></div></div>'; }).join('');
          each(box.querySelectorAll('.s-bp'), function (u, k) {
            var P = PN[k], a = WP[k] || WP[0], spB0 = P.quad ? (box._sp || WY[1] - WY[0]) : (box._sp = bandSpan(s, W, P[3], WY[0], WY[1] - WY[0])); var hqB = P.quad ? ((P.quad[3][1] - P.quad[0][1]) + (P.quad[2][1] - P.quad[1][1])) / 2 : 0, fH = PN[0] && PN[0][3]; u.dataset.per = s.per ? (s.per / spB0) : '';   /* 11/15: 측면창은 카메라에 더 가까워 띠도 크게 보이는 게 맞음 — 창 높이 비율 그대로 */
            if (P.quad) { u.classList.add('sq'); var pq0 = v._sideQ; v._sideQ = function () { if (pq0) pq0(); quadCss(u, P.lw, 400, P.quad, v); }; v._sideQ(); setTimeout(v._sideQ, 350); } else { u.style.left = P[0] + '%'; u.style.top = P[1] + '%'; u.style.width = P[2] + '%'; u.style.height = P[3] + '%'; }
            simBlindSetup(u, Object.assign({}, sb, { rect: [Q[0] + Q[2] * a[0], Q[1] + Q[3] * WY[0], Q[2] * (a[1] - a[0]), Q[3] * spB0] }), url);
          });
        } else {
          // 창이 한 칸(드레스룸·부엌·세탁실 등): 블라인드 한 장 — 원단 사진의 이음새(세로선) 없는 가장 넓은 부분만 씀
          box.innerHTML = '';
          if (W && s.wp) { var W1 = s.wp.reduce(function (m, x) { return x[1] - x[0] > m[1] - m[0] ? x : m; }), Y1 = s.wy || [0, 1], Q1 = sb.rect;
            sb = Object.assign({}, sb, { rect: [Q1[0] + Q1[2] * W1[0], Q1[1] + Q1[3] * Y1[0], Q1[2] * (W1[1] - W1[0]), Q1[3] * bandSpan(s, W, W.zone.height, Y1[0], Y1[1] - Y1[0])] }); v.dataset.per = s.per ? (s.per / bandSpan(s, W, W.zone.height, Y1[0], Y1[1] - Y1[0])) : ''; }
          simBlindSetup(v, sb, url);
        }
      }
      // 앞에 놓인 가구(소파 등)는 커튼보다 앞에 보이게 — 열린 사진에서 그 부분만 다시 덮음
      // 이중커튼: 속지(안쪽) 위에 겉지(바깥쪽) 한 겹 더
      var r2 = v.querySelector('.s-rect2');
      if (s.outer) { var O = (W && s.outer.wr) || s.outer.rect, ourl = absUrl('img/curtain/sim/' + s.outer.img + '.jpg'), ow = O[2] * .5015;
        // 방 전체로 보기: 겉지도 같은 커튼 자리(벽 끝~끝)에, 가구가 가리지 않은 부분만 떼어 씀
        var OZ = W ? Z : O;
        r2.style.display = 'block'; r2.style.left = OZ[0] * 100 + '%'; r2.style.top = OZ[1] * 100 + '%'; r2.style.width = OZ[2] * 100 + '%'; r2.style.height = OZ[3] * 100 + '%';
        if (W) { var OT = s.outer.tw; tilePiece(r2.querySelector('.s-pnl.l'), OT ? OT[0] : O[0], O[1], OT ? OT[1] - OT[0] : ow, O[3], ourl, s.outer.pk || .7, !!s.outer.plain, s.outer.flat || 0); tilePiece(r2.querySelector('.s-pnl.r'), OT ? OT[0] : O[0] + O[2] - ow, O[1], OT ? OT[1] - OT[0] : ow, O[3], ourl, s.outer.pk || .7, !!s.outer.plain, s.outer.flat || 0); }
        else { each(r2.querySelectorAll('.s-pnl'), function (el) { el.dataset.tile = ''; el.style.backgroundRepeat = ''; }); piece(r2.querySelector('.s-pnl.l'), O[0], O[1], ow, O[3], ourl); piece(r2.querySelector('.s-pnl.r'), O[0] + O[2] - ow, O[1], ow, O[3], ourl); }
        r2.style.setProperty('--tb', s.outer.tb || 1); } else r2.style.display = 'none';
      var SWc = W && s.kind === 'curtain' ? SIDEWIN[bgKey(W.src)] : null, sd = v.querySelector('.s-side'), sd2 = v.querySelector('.s-side2');
      if (!sd) { sd = document.createElement('div'); sd.className = 's-rect s-side'; sd.innerHTML = '<div class="s-pnl l"><u class="pl"></u></div><div class="s-pnl r"><u class="pl"></u><u class="eg"></u></div>';   /* pl = 주름 음영(입체감), eg = 가까운 쪽 가장자리 말림 */ sd2 = document.createElement('div'); sd2.className = 's-rect2 s-side2'; sd2.innerHTML = sd.innerHTML; var fgN = v.querySelector('.s-fg'); v.insertBefore(sd, fgN); v.insertBefore(sd2, fgN); }
      if (SWc) {
        sd.style.display = 'block'; sd.style.opacity = sd2.style.opacity = 1;   /* 11/15 밤: 너무 비쳐서 다시 10% 덜 비치게 */ each(sd.querySelectorAll('.s-pnl'), function (pn) { pn.dataset.side = '1'; });   /* 11/15: 측면 커튼 10% 더 비치게 */ var dsh = ' brightness(1.03) drop-shadow(13px 3px 6px rgba(45,32,20,.27))';   /* 11/15 밤: 그림자는 오른쪽 것만 */   /* 11/15 밤: 그림자 더 연하게 */   /* 9시 방향(왼쪽)으로도 옅은 그림자 = 벽에서 떠 있는 두께감 */   /* 그림자 15% 더 옅게 */   /* 11/15: 그림자 절반 */ sd.style.filter = (rc.style.filter || '') + dsh; sd2.style.filter = (r2.style.filter || '') + dsh;   /* 11/15: 옆에서 보이므로 벽에서 떨어진 두께감 */
        /* 11/16: 측면 커튼이 벽에 그려진 것처럼 보이지 않게 — 벽에서 방 쪽으로 약 10cm 띄움(가까운 쪽일수록 더 많이 밀림) + 벽에 드리우는 그림자 */
        var sq10 = SWc.curtain.map(function (pt, qi) { var hh = (qi === 1 || qi === 2) ? SWc.curtain[2][1] - SWc.curtain[1][1] : SWc.curtain[3][1] - SWc.curtain[0][1]; return [pt[0] - hh * (10 / 235) / (W.ratio || 1.5), pt[1]]; });
        v._sideQ = function () { quadCss(sd, SWc.cw, 460, sq10, v); quadCss(sd2, SWc.cw, 460, sq10, v); }; v._sideQ(); setTimeout(v._sideQ, 350);
        // 11/15 밤: 측면 커튼을 열어 모으면 벽에 붙은 납작한 띠가 아니라 방 쪽(9시 방향)으로 불룩 나온 원단 뭉치로 — 화면 좌표에 따로 그림
        v._vol = function (st, ps, col, wideV) {
          v._va = [st, ps, col, wideV];
          var isOpen = st === 'open', on = wideV && (isOpen || st === 'half') && !s.outer, q = SWc.curtain, wfr = .5015 * (ps ? ps[0] : .16), asp = (v.offsetWidth || 3) / (v.offsetHeight || 2);
          function L(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
          var pn0 = sd.querySelector('.s-pnl'), ms = ((pn0 && pn0.style.backgroundImage) || '').match(/url\([^)]*\)/g), fab = ms ? ms[ms.length - 1] : '';
          var SHADE = 'linear-gradient(90deg,rgba(40,30,20,.16) 0,rgba(255,255,255,.03) 14%,rgba(255,255,255,.06) 32%,rgba(255,255,255,0) 58%,rgba(40,30,20,.1) 80%,rgba(40,30,20,.28) 100%),linear-gradient(rgba(0,0,0,0),rgba(0,0,0,0))';   /* 11/16: 흰 하이라이트를 줄여 앞 창 커튼과 같은 색으로('엿가락 같다') */   /* 주름선은 그리지 않음 — 실제 원단을 눌러서 보여 줌 */
          each([0, 1], function (i) {
            var el = v.querySelector('.s-vol.v' + i); if (!el) { el = document.createElement('div'); el.className = 's-vol v' + i; v.insertBefore(el, v.querySelector('.s-fg')); }
            if (!on) { el.style.transitionDelay = '0s'; el.style.opacity = 0; return; }
            var u0 = i ? 1 - wfr : 0, u1 = i ? 1 : wfr, A = L(q[0], q[1], u0), B = L(q[0], q[1], u1), C = L(q[3], q[2], u1), D = L(q[3], q[2], u0);
            var sw = B[0] - A[0], d = (isOpen ? Math.max(1.15, sw * 1.7) : Math.max(1.1, sw * .3)) * .95,   /* 11/16: 볼륨 5% 줄임 */ x0 = A[0] - d, x1 = B[0] + .1, yT = Math.min(A[1], B[1]), dip = d * .4 * asp, yB = Math.max(C[1], D[1]) + dip, bw = x1 - x0, bh = yB - yT, k;
            function P(x, y) { return ((x - x0) / bw * 100).toFixed(1) + '% ' + ((y - yT) / bh * 100).toFixed(1) + '%'; }
            var pts = [P(x0, A[1] + .15), P(x1, B[1]), P(x1, C[1])];
            for (k = 1; k <= 7; k++) { var t = k / 8; pts.push(P(x1 + (x0 - x1) * t, C[1] + (D[1] - C[1]) * t + dip * Math.sin(Math.PI * t))); }   // 밑단: 둥근 뭉치라 가운데가 아래로 처진 곡선
            pts.push(P(x0, D[1] + .1));
            el.style.display = 'block'; el.style.left = x0 + '%'; el.style.top = yT + '%'; el.style.width = bw + '%'; el.style.height = bh + '%';
            el.style.clipPath = el.style.webkitClipPath = 'polygon(' + pts.join(',') + ')';
            el.style.backgroundColor = s.soft ? 'rgba(240,238,232,.38)' : ((col && col[1]) || '#ece9e2');   /* 11/16 오후: 쉬폰·린넨 측면 뭉치가 앞 창 커튼보다 새하얗게 떠 보임 → 같은 비침·같은 톤으로 */
            el.style.backgroundImage = SHADE + (fab ? ',' + fab : ''); el.style.backgroundSize = '100% 100%,100% 100%' + (fab ? (isOpen ? ',26% 100%' : ',12% 100%') : ''); el.style.backgroundRepeat = 'no-repeat,no-repeat' + (fab ? ',repeat-x' : '');
            var pf0 = v.querySelector('.s-rect:not(.s-side) > .s-pnl'), pfs = pf0 ? getComputedStyle(pf0).filter : ''; el.style.filter = ((rc.style.filter || '').replace(/\s*brightness\(1\.05\)$/, '') + (pfs && pfs !== 'none' ? ' ' + pfs : '')).trim();   /* 11/16: 앞 창 커튼 판과 같은 보정을 그대로 → 같은 색 */ el.style.transitionDelay = '.85s'; if (s.soft) el.style.filter += ' brightness(.9)'; el.style.opacity = s.soft ? (s.wop || .8) : 1;
            var sh2 = v.querySelector('.s-volsh.v' + i); if (!sh2) { sh2 = document.createElement('div'); sh2.className = 's-volsh v' + i; v.insertBefore(sh2, el); }   // 뭉치가 벽·바닥에 드리우는 그림자
            sh2.style.display = 'block'; sh2.style.left = (x1 - .15) + '%'; sh2.style.top = (yT + bh * .03) + '%'; sh2.style.width = (d * 1.1) + '%'; sh2.style.height = (bh * .96) + '%';   /* 그림자는 오른쪽(벽 쪽)만 */
          });
          each(v.querySelectorAll('.s-volsh'), function (e) { e.style.transitionDelay = on ? '.85s' : '0s'; e.style.opacity = on ? 1 : 0; });
        };
        put(sd.querySelector('.s-pnl.l'), Rs[0], Rs[1], hw, Rs[3], wurl); put(sd.querySelector('.s-pnl.r'), Rs[0] + Rs[2] - hw, Rs[1], hw, Rs[3], wurl); each(sd.querySelectorAll('.s-pnl'), function (pn) { sideHem(pn, SWc.cw * .5015); }); each(sd2.querySelectorAll('.s-pnl'), function (pn) { sideHem(pn, SWc.cw * .5015); });
        if (s.outer) { var O2 = s.outer.wr || s.outer.rect, OT2 = s.outer.tw, ow2 = O2[2] * .5015, ourl2 = absUrl('img/curtain/sim/' + s.outer.img + '.jpg'); sd2.style.display = 'block'; sd2.style.setProperty('--tb', s.outer.tb || 1);
          tilePiece(sd2.querySelector('.s-pnl.l'), OT2 ? OT2[0] : O2[0], O2[1], OT2 ? OT2[1] - OT2[0] : ow2, O2[3], ourl2, s.outer.pk || .7, !!s.outer.plain, s.outer.flat || 0); tilePiece(sd2.querySelector('.s-pnl.r'), OT2 ? OT2[0] : O2[0] + O2[2] - ow2, O2[1], OT2 ? OT2[1] - OT2[0] : ow2, O2[3], ourl2, s.outer.pk || .7, !!s.outer.plain, s.outer.flat || 0); } else sd2.style.display = 'none';
      } else { sd.style.display = 'none'; sd2.style.display = 'none'; if (s.kind === 'curtain') v._sideQ = null; v._vol = null; each(v.querySelectorAll('.s-vol,.s-volsh'), function (e) { e.style.display = 'none'; }); }
      // TV 화면에 비친 블라인드: 차광으로 바꾸면 반사도 어둡게(11/14)
      var tvEl = v.querySelector('.s-tv');
      if (s.tv && !W) { tvEl.style.display = 'block'; tvEl.style.clipPath = tvEl.style.webkitClipPath = ''; var tvq = s.tv.map(function (q) { return [q[0] * 100, q[1] * 100]; }); v._tvQ = function () { quadCss(tvEl, 300, 300, tvq, v); }; v._tvQ(); setTimeout(v._tvQ, 350); }   /* 11/15 밤: TV 화면 기울기(원근)대로 비침 */
      else { tvEl.style.display = 'none'; v._tvQ = null; }
      // 방 전체로 보기: 창문 뒤에서 비치는 빛(실사처럼 창 자리만 원단이 환하게, 11/14)
      // 측면창으로 들어와 바닥에 떨어지는 빛(11/15): 커튼을 열면 보이고 닫으면 사라짐. 값 = 바닥 위 네 점(사진 대비 %)
      var slt = v.querySelector('.s-sidelit'); if (!slt) { slt = document.createElement('div'); slt.className = 's-sidelit'; v.insertBefore(slt, v.querySelector('.s-rect')); }
      var SLq = W && s.kind === 'curtain' ? SIDELIT[bgKey(W.src)] : null;
      if (SLq) { slt.style.display = 'block'; slt.style.clipPath = slt.style.webkitClipPath = 'polygon(' + SLq.map(function (q) { return q[0] + '% ' + q[1] + '%'; }).join(',') + ')'; var sly = SLq.map(function (q) { return q[0]; }), sl0 = Math.min.apply(null, sly), sl1 = Math.max.apply(null, sly); slt.style.maskImage = slt.style.webkitMaskImage = 'linear-gradient(90deg,transparent ' + (sl0 + (sl1 - sl0) * .05) + '%,#000 ' + (sl0 + (sl1 - sl0) * .8) + '%)';   /* 11/15: 9시 방향(왼쪽)으로 */   /* 위쪽(창에서 먼 쪽)은 서서히 사라지게 */ } else slt.style.display = 'none';
      // 11/15: 쉬폰·린넨을 닫아도 창 폭만큼 바닥에 은은한 빛(주름 결)이 깔림 — 대표님 참고 사진. 우선 48평만
      var flt = v.querySelector('.s-flit'); if (!flt) { flt = document.createElement('div'); flt.className = 's-flit'; v.insertBefore(flt, v.querySelector('.s-rect')); }
      if (W && W.win && s.kind === 'curtain' && s.soft && !s.outer && FLIT_ROOMS[bgKey(W.src)]) { var fsp = 5, fw0 = W.win.width + fsp * 2; flt.style.display = 'block'; flt.style.left = (W.win.left - fsp) + '%'; flt.style.width = fw0 + '%'; flt.style.top = ((Z[1] + Z[3]) * 100 + .5) + '%'; flt.style.height = '10%';
        flt.style.clipPath = flt.style.webkitClipPath = 'polygon(' + (fsp / fw0 * 100) + '% 0,' + (100 - fsp / fw0 * 100) + '% 0,100% 100%,0 100%)'; } else flt.style.display = 'none';
      var dfw = v.querySelectorAll('.s-dif'); if (!dfw.length) { each(['l', 'r'], function (sd0) { var dd = document.createElement('div'); dd.className = 's-dif ' + sd0; v.insertBefore(dd, v.querySelector('.s-rect')); }); dfw = v.querySelectorAll('.s-dif'); }
      v._dif = !!(W && s.kind === 'curtain' && s.soft && !s.outer && !KEEP_ROOM[bgKey(W.src)]); each(dfw, function (dd) { dd.style.display = v._dif ? 'block' : 'none'; dd.style.top = Z[1] * 100 + '%'; dd.style.height = Z[3] * 100 + '%'; });
      var gl = v.querySelector('.s-glow'); if (!gl) { gl = document.createElement('div'); gl.className = 's-glow'; v.insertBefore(gl, v.querySelector('.s-fg')); }
      if (W && W.win && s.kind === 'curtain') { var wz = W.win; gl.style.display = 'block'; var gx = s.soft && !s.outer ? 9 : 3, gy = s.soft && !s.outer ? 4 : 2;   /* 쉬폰·린넨: 창 빛이 벽 앞 원단으로 넓게 번지며 사라지게(11/15) */ gl.style.left = (wz.left - gx) + '%'; gl.style.top = (wz.top - gy) + '%'; gl.style.width = (wz.width + gx * 2) + '%'; gl.style.height = (wz.height + gy * 2) + '%'; gl.dataset.k = s.outer ? 'dbl' : (s.soft ? 'sheer' : (s.wdim >= .4 ? 'bo' : 'mid')); } else gl.style.display = 'none';
      // 창문만 가린 암막: 커튼 오른쪽 끝(창 쪽 틈)으로 새는 빛 테두리(11/14)
      var hl = v.querySelector('.s-hemlit'); if (!hl) { hl = document.createElement('div'); hl.className = 's-hemlit'; v.insertBefore(hl, v.querySelector('.s-fg')); }   // 비암막: 밑단 아래로 새는 빛(얇은 가로 띠, 11/14)
      if (W && s.kind === 'curtain' && !s.soft && !s.outer && (s.wdim || 0) < .4) { hl.style.display = 'block'; hl.style.left = (Z[0] + Z[2] * .05) * 100 + '%'; hl.style.width = Z[2] * 90 + '%'; hl.style.top = (Z[1] + Z[3]) * 100 - .2 + '%'; hl.style.height = '1.8%'; } else hl.style.display = 'none';
      // 11/15: 암막 커튼 둘레로 새는 빛 테두리(약 3cm). 우선 34평 A 만 — 확인 후 다른 방에도
      var rim = stage.querySelector('.s-rim'); if (!rim) { rim = document.createElement('div'); rim.className = 's-rim'; stage.appendChild(rim); }
      if (W && s.kind === 'curtain' && !s.soft && !s.outer && (s.wdim || 0) >= .4 && RIM_ROOMS[bgKey(W.src)]) { rim.style.display = 'block'; rim.style.left = Z[0] * 100 + '%'; rim.style.top = Z[1] * 100 + '%'; rim.style.width = Z[2] * 100 + '%'; rim.style.height = Z[3] * 100 + '%'; rim.style.clipPath = rim.style.webkitClipPath = ''; rim.classList.remove('site'); }
      else if (!W && id === 'blackout' && s.fg) {   /* 11/16: 암막 현장 사진에도 사각형 빛 테두리(소파 뒤로 가려짐) */
        var rz = [.1116, .197, .7605, .552]; rim.style.display = 'block'; rim.style.left = rz[0] * 100 + '%'; rim.style.top = rz[1] * 100 + '%'; rim.style.width = rz[2] * 100 + '%'; rim.style.height = rz[3] * 100 + '%';
        var rcp = 'polygon(evenodd,-12% .3%,112% .3%,112% 112%,-12% 112%,-12% .3%,' + s.fg.concat([s.fg[0]]).map(function (q) { return ((q[0] - rz[0]) / rz[2] * 100).toFixed(2) + '% ' + ((q[1] - rz[1]) / rz[3] * 100).toFixed(2) + '%'; }).join(',') + ')'; rim.style.clipPath = rim.style.webkitClipPath = rcp; rim.classList.add('site'); }
      else rim.style.display = 'none';
      var lk = stage.querySelector('.s-leak'); if (!lk) { lk = document.createElement('div'); lk.className = 's-leak'; lk.innerHTML = '<i></i>'; stage.appendChild(lk); }   // 어둡게 덮는 층 위에 둠: 암막률이 바뀌어도 새는 빛 밝기는 그대로(11/14)
      var isWin = !!(W && W.zone === (curRoom('curtain') || {}).curtainWin);
      if (isWin && s.kind === 'curtain' && s.wdim >= .4) { lk.style.display = 'block'; lk.classList.add('box'); lk.style.left = Z[0] * 100 + '%'; lk.style.top = Z[1] * 100 + '%'; lk.style.width = Z[2] * 100 + '%';   /* 11/17: 대표님 — 빛 테두리는 오른쪽 한 줄이 아니라 커튼 사각형 둘레 + 가운데 만나는 선(가운데는 둘레 밝기의 40%). 안방 '창문만'에서 확인 후 다른 방에 적용 예정 */   /* 11/15 밤: 옆으로 새는 빛 폭 1/3 */   /* 11/15: 옆으로 새는 빛 폭 절반 */ lk.style.height = Z[3] * 100 + '%'; } else lk.style.display = 'none';
      var fg = v.querySelector('.s-fg');
      if (s.fg && !W) { fg.style.display = 'block'; fg.style.backgroundImage = 'url("' + absUrl('img/curtain/sim/' + (s.fgImg || id) + '.jpg') + '")';
        var poly = 'polygon(' + s.fg.map(function (q) { return (q[0] * 100).toFixed(2) + '% ' + (q[1] * 100).toFixed(2) + '%'; }).join(',') + ')';
        fg.style.clipPath = poly; fg.style.webkitClipPath = poly; } else fg.style.display = 'none';
      // 블라인드 차광: 창 크기만큼 블라인드 뒤가 환하게 비침(방 어둡게 덮는 층보다 위, 11/14 대표님 참고 사진)
      var wg = stage.querySelector('.wglow');
      if (!wg) { wg = document.createElement('div'); wg.className = 'wglow'; stage.appendChild(wg); }
      if (W && s.kind === 'blind') {
        var GZ = (W.panes || [[W.zone.left, W.zone.top, W.zone.width, W.zone.height]]).map(function (P) { return [P[0], P[1], P[2], P[3] + (W.panes ? BL_EXT : 0)]; });
        var Zb = W.zone;
        wg.innerHTML = '<u style="left:' + Zb.left + '%;top:' + Zb.top + '%;width:' + Zb.width + '%;height:' + Zb.height + '%"></u>' +
          GZ.map(function (P) { return '<i style="left:' + P[0] + '%;top:' + P[1] + '%;width:' + P[2] + '%;height:' + P[3] + '%"><b></b></i>'; }).join('');
        wg.style.display = 'block';
        /* 11/16: 측면창 블라인드에도 같은 창 빛(앞 창과 색이 다르게 보이던 것) */
        if (typeof PN !== 'undefined' && PN) each(PN, function (P) { if (!P || !P.quad) return; var gi = document.createElement('i'); gi.className = 'sq'; gi.innerHTML = '<b></b>'; wg.appendChild(gi); var gq0 = v._sideQ; v._sideQ = function () { if (gq0) gq0(); quadCss(gi, P.lw, 400, P.quad, v); }; v._sideQ(); });
      } else { wg.innerHTML = ''; wg.style.display = 'none'; }
      // 데코인홈 간접조명(전기 공사 없이 커튼박스 안에 설치하는 LED): 커튼·블라인드 자리 윗선에서 아래로 은은하게 퍼지는 빛
      var cv = stage.querySelector('.cove');
      if (!cv) { cv = document.createElement('div'); cv.className = 'cove'; cv.innerHTML = '<i></i>'; stage.appendChild(cv); }
      var CB = W && ((W.zone === (curRoom('curtain') || {}).curtainWin && s.kind === 'curtain') ? W.zone : (W.czone || W.zone)), CZ = W ? [CB.left, CB.top, CB.width, CB.height] : (function () { var Q = s.coveR || (s.outer ? s.outer.rect : R), pd = s.kind === 'curtain' ? -1.5 : 2; return [Q[0] * 100 - pd, Q[1] * 100, Q[2] * 100 + pd * 2, Q[3] * 100]; })();   /* 커튼박스 = 벽 끝에서 끝까지(이중커튼은 겉지 폭) */   /* 시공 현장 사진: 커튼·블라인드가 걸린 커튼박스 윗선 */   // 간접조명은 커튼박스(천장선, 벽 끝~끝) 전체에
      var ci = cv.firstChild; ci.style.left = (CZ[0] - 1.5) + '%'; ci.style.width = (CZ[2] + 3) + '%'; ci.style.top = (CZ[1] - .6) + '%'; ci.style.height = (CZ[3] * .55 * (W && W.cove ? W.cove[1] : 1)) + '%'; cv.style.setProperty('--cvo', W && W.cove ? W.cove[0] : .62);   // 방마다 간접조명 세기·면적(작은방 11/14)
      // 측면창에도 커튼 폭만큼 간접조명(11/15)
      var ci2 = cv.querySelector('.cv2'); if (!ci2) { ci2 = document.createElement('i'); ci2.className = 'cv2'; cv.appendChild(ci2); }
      var SWv = W && SIDEWIN[bgKey(W.src)];
      if (SWv) { var cq = SWv.curtain, cf = .55, cQ = [[cq[0][0], cq[0][1] - .4], [cq[1][0], cq[1][1] - .5], [cq[1][0], cq[1][1] + (cq[2][1] - cq[1][1]) * cf], [cq[0][0], cq[0][1] + (cq[3][1] - cq[0][1]) * cf]], sq0 = v._sideQ;
        ci2.style.display = 'block'; v._sideQ = function () { if (sq0) sq0(); quadCss(ci2, SWv.cw, 250, cQ, v); }; v._sideQ(); setTimeout(v._sideQ, 350); } else ci2.style.display = 'none';
      setTimeout(function () { v.classList.remove('noanim'); }, 90);          // 사진을 바꿀 때는 움직임 없이 바로 교체
    }
    return v;
  }
  var simBlindSetup = function (v, s, url) {
    var R = s.rect, hh = s.head || .05, fab = v.querySelector('.s-fab'), fab2 = v.querySelector('.s-fab2'), head = v.querySelector('.s-head'), tr = v.querySelector('.s-trail');
    piece(fab, R[0], R[1], R[2], R[3], url);
    head.style.height = hh * 100 + '%'; piece(head, R[0], R[1], R[2], R[3] * hh, url);
    tr.style.height = hh * 60 + '%'; piece(tr, R[0], R[1], R[2], R[3] * hh * .6, url);
    if (s.alt) { fab2.style.display = 'block'; piece(fab2, R[0], R[1], R[2], R[3], absUrl('img/curtain/sim/' + s.alt + (/aluminum-wide/.test(url) ? '-wide' : '') + '.jpg')); } else fab2.style.display = 'none';
  };
  // p = 가린 비율(0~1), mode = 채광 단계, td = 탑다운으로 위가 열린 비율
  function simBlind(v, s, p, mode, td, col) {
    // TV 반사: 차광·닫힘이면 어둡게, 날개를 연(열림) 우드·알루미늄이면 여리고 밝게
    var tvEl = v.querySelector('.s-tv'), tvLite = !S.shade && !S.bf;   /* 11/15 밤: TV 비침은 투광(날개 열림)일 때만 */
    if (tvEl) { if (v._tvQ) v._tvQ(); tvEl.classList.toggle('lite', tvLite); tvEl.dataset.k = s.slat ? 'slat' : 'combi'; var tvOn = tvLite, tvm = '';
      if (tvOn && !td && s.tv && p > .02 && p < .98) { var cutT = p * 100; tvm = 'linear-gradient(180deg,#000 0,#000 ' + cutT.toFixed(1) + '%,transparent ' + (cutT + 1.2).toFixed(1) + '%)'; }   // 11/15: 중간 높이면 TV 에도 내린 만큼만 비침
      tvEl.style.webkitMaskImage = tvm; tvEl.style.maskImage = tvm; tvEl.style.opacity = tvOn ? ((td ? 1 - td : (tvm ? 1 : p)) * (tvLite ? .5 : .85)).toFixed(3) : 0; }   /* 11/16: TV 비침 선명도 10% 낮춤 */
    // 블라인드를 내리면 방 안(바닥·벽) 햇빛은 사라지고, 햇빛은 블라인드 원단에만 창 크기대로 비침(11/14 대표님 참고 사진)
    // 내림: 방 안 햇빛은 사라지고 — 날개(콤비·우드·알루미늄)를 투광으로 내리면 바닥에 가로 줄무늬 햇빛, 탑다운은 위로 든 햇빛(창살 없음)
    var b2 = v.querySelector('.s-base2'), b3 = v.querySelector('.s-base3'), b4 = v.querySelector('.s-base4'), bt = BLINDS[S.b] || {};
    var slatLit = !td && !S.shade && !S.bf && (bt.kind === 'combi' || bt.kind === 'venetian');
    // 중간 높이: 위 절반만 가려서 창 아래쪽 절반으로 든 빛만 바닥에 남음(11/14)
    var b6 = v.querySelector('.s-base6'), half = !td && p > .3 && p < .8 && b6 && b6.style.display === 'block';
    var hasB4 = b4 && b4.style.display === 'block', thruK = 1,   /* 11/15: 투광이어도 원래 바닥 빛은 지우고 줄무늬 빛만 */ b2mB = '', b2op = td || half ? 1 : p;
    if (!td && !half && p > .08 && p < .97 && v.dataset.bg) { var flB = CURTAIN_MOLD[v.dataset.bg] || 65, DpB = ({ 'living-34a': 2.6, 'living-40': 2.9, 'master': 1.6 })[v.dataset.bg] || 0; if (DpB) { var cutB = flB + .3 + DpB * Math.pow(1 - p, 1.3), pfB = 'rgba(0,0,0,' + p.toFixed(2) + ')'; b2mB = 'linear-gradient(180deg,' + pfB + ' 0,' + pfB + ' ' + (cutB - .3) + '%,#000 ' + (cutB + .4) + '%,#000 ' + (flB + DpB + .7) + '%,' + pfB + ' ' + (flB + DpB + 2.6) + '%,' + pfB + ' 100%)'; b2op = 1; } }   /* 11/16 오후: 올림 상태에서 바닥 빛이 통째로 사라지던 것 고침 */   /* 11/16: 가린 만큼 햇빛 조각의 먼 쪽 칸(창 위쪽으로 든 빛)이 사라짐 — 중간 높이면 창 아래 칸으로 든 빛 한 줄만 */
    if (b2) { b2.style.webkitMaskImage = b2mB; b2.style.maskImage = b2mB; b2.style.opacity = (b2op * thruK).toFixed(3); }
    /* 11/16: 블라인드를 내려도 원단을 통과한 빛이 바닥에 은은하게 번짐(대표님 참고 사진) — 햇빛 든 방 사진을 흐려 밝기만 얹음 */
    var sflB = v.querySelector('.s-softl'); if (sflB && sflB.style.display === 'block' && v.dataset.bg && CURTAIN_MOLD[v.dataset.bg]) { var flS = CURTAIN_MOLD[v.dataset.bg] || 65, kT = S.bf ? 0 : (S.shade ? .28 : (bt.kind === 'venetian' ? .61 : .94)),   /* 11/17: 대표님 — 우드·알루미늄 살 열림 바닥 채광 밝기·선명도 15% 더(.53 → .61, 흐림 15% 줄임) */   /* 11/16 14:30: 10% 더 */   /* 11/16 오후: 투광 시 바닥 빛 15% 더 또렷하게 */ mkS = 'linear-gradient(180deg,transparent ' + (flS - .2) + '%,#000 ' + (flS + 1.5) + '%,#000 ' + (flS + 18) + '%,transparent ' + (flS + 36) + '%)';
      sflB.style.webkitMaskImage = mkS; sflB.style.maskImage = mkS; sflB.style.webkitMaskComposite = ''; sflB.style.maskComposite = ''; var k45B = v.dataset.bg === 'living-45'; sflB.style.filter = 'blur(' + (k45B ? 4 : Math.max(bt.kind === 'venetian' && !S.shade ? 3.4 : 4, (v.offsetWidth || 900) * (S.shade ? .016 : bt.kind === 'venetian' ? .0104 : .0122))).toFixed(1) + 'px)'; sflB.style.opacity = td || k45B ? 0 : (p * kT).toFixed(3); }   /* 11/16 Claude: 48평은 이 층이 햇빛 든 원본을 흐려 얹어 코너 하부에 넓은 번짐을 다시 만들어서 끔(GPT 8·11차 지적) */   /* 11/16: 48평은 바닥이 넓어 마루 결이 뭉개짐 — 흐림·진하기 낮춤 */
    var dsB = v.querySelector('.s-dsun'); if (dsB && dsB.style.display === 'block' && v.dataset.bg) { var flQ = (CURTAIN_MOLD[v.dataset.bg] || 65) + .45, cQ = flQ + (+dsB.dataset.d) * Math.pow(1 - p, 1.3), mQ = 'linear-gradient(180deg,#000 ' + (cQ - .2) + '%,transparent ' + (cQ + .25) + '%)'; dsB.style.webkitMaskImage = dsB.style.maskImage = mQ; dsB.style.opacity = td || p >= .97 ? 0 : 1; }   /* 만든 직사광선 조각: 블라인드가 가린 만큼 먼 쪽부터 사라짐 */
    if (b6) b6.style.opacity = half ? 1 : 0;
    if (b3) b3.style.opacity = td ? 1 : 0;
    if (b4) b4.style.opacity = slatLit ? p.toFixed(3) : 0;
    // 차광(암막 아님)으로 내려도 큰 창틀 모양만큼은 빛이 은은하게 샘(완전 암막처럼 보이지 않게, 11/14)
    var b5 = v.querySelector('.s-base5'); if (b5) b5.style.opacity = 0;
    // 11/15: 콤비 투광 = 가로 줄대로 바닥에 줄무늬 빛 / 차광 = 창 앞 바닥 반사를 더 흐리게
    var bfl = v.querySelector('.s-bflit'), bvl = v.querySelector('.s-bveil'), flB2 = v.dataset.bg && CURTAIN_MOLD[v.dataset.bg];
    if (!bfl) { bvl = document.createElement('div'); bvl.className = 's-bveil'; bfl = document.createElement('div'); bfl.className = 's-bflit'; var anc = v.querySelector('.s-rect'); v.insertBefore(bvl, anc); v.insertBefore(bfl, anc); }
    if (flB2 && v._win) { var spB = 4, w0B = v._win[1] - v._win[0] + spB * 2, bL = v._win[0], bR = v._win[1], bT = flB2 + .7, bSp = 3.5;   /* 11/15 GPT 3차: 바닥 빛이 벽까지 번지지 않게 좁힘 */
      bfl.style.display = 'block'; bfl.style.clipPath = bfl.style.webkitClipPath = ''; bfl.dataset.k = bt.kind || ''; bfl.style.opacity = slatLit ? (p * .186).toFixed(3) : 0;   /* 11/17: 대표님 — 콤비 투광 바닥 빛: 줄무늬 유지, 밝기 20% 더(.155 → .186, 번진 빛 .78 → .94) */   /* 11/16: 참고 사진처럼 번진 빛이 주가 되게 줄무늬는 아주 옅게 */   /* 바닥 빛도 줄임 */
      v._bfQ = function () { quadCss(bfl, 400, 110, [[bL, bT], [bR, bT], [bR + bSp, bT + 8], [bL - bSp, bT + 8]], v); }; v._bfQ();   // 11/15 밤: 6시 방향으로 넓어지는 사다리꼴
      var vfB = 'linear-gradient(180deg,transparent 0,#000 12%,#000 40%,transparent 100%)', hmB = '';
      if (v._panes && v._panes.length) { var stB = []; each(v._panes, function (P) { var a0 = ((P[0] - bL) / (bR - bL) * 100).toFixed(2), b0 = ((P[0] + P[2] - bL) / (bR - bL) * 100).toFixed(2); var fe = 2.2; stB.push('transparent ' + (+a0) + '%,#000 ' + (+a0 + fe).toFixed(2) + '%,#000 ' + (b0 - fe).toFixed(2) + '%,transparent ' + (+b0) + '%'); }); hmB = 'linear-gradient(90deg,' + stB.join(',') + ')'; }   /* 11/15: 줄무늬 빛 좌우 끝을 칼같이 자르지 않고 부드럽게 */
      else hmB = 'linear-gradient(90deg,transparent 0,#000 6%,#000 94%,transparent 100%)';   // 창 칸(창틀 사이)대로 줄무늬가 끊김
      var mB = hmB ? vfB + ',' + hmB : vfB; bfl.style.webkitMaskImage = mB; bfl.style.maskImage = mB; bfl.style.webkitMaskComposite = hmB ? 'source-in' : ''; bfl.style.maskComposite = hmB ? 'intersect' : '';
      bvl.style.display = 'block'; bvl.style.left = (v._win[0] - 18) + '%'; bvl.style.width = (w0B + 28) + '%'; bvl.style.top = (flB2 + .4) + '%'; bvl.style.height = '26%'; bvl.style.opacity = (S.shade || S.bf) && !td ? p.toFixed(3) : 0;
    } else if (s.flit && !v.dataset.bg) { v._bfQ = null; bfl.style.transform = '';   /* 현장 사진에서만(부엌처럼 창 아래가 바닥이 아닌 방에는 그리지 않음) */   // 11/15 밤: 시공 현장 사진(콤비) — 투광이면 바닥에 블라인드 가로 줄 모양대로 빛 줄기
      var fxs = s.flit.map(function (q) { return q[0]; }), fys = s.flit.map(function (q) { return q[1]; }), fx0 = Math.min.apply(null, fxs), fx1 = Math.max.apply(null, fxs), fy0 = Math.min.apply(null, fys), fy1 = Math.max.apply(null, fys);
      bfl.style.display = 'block'; bfl.dataset.k = bt.kind || ''; bfl.style.left = fx0 * 100 + '%'; bfl.style.top = fy0 * 100 + '%'; bfl.style.width = (fx1 - fx0) * 100 + '%'; bfl.style.height = (fy1 - fy0) * 100 + '%';
      bfl.style.clipPath = bfl.style.webkitClipPath = 'polygon(' + s.flit.map(function (q) { return ((q[0] - fx0) / (fx1 - fx0) * 100).toFixed(1) + '% ' + ((q[1] - fy0) / (fy1 - fy0) * 100).toFixed(1) + '%'; }).join(',') + ')';
      bfl.style.webkitMaskImage = bfl.style.maskImage = 'linear-gradient(180deg,#000 0,#000 55%,transparent 100%)'; bfl.style.opacity = slatLit ? (p * .95).toFixed(3) : 0; bvl.style.display = 'none';
    } else { bfl.style.display = 'none'; bvl.style.display = 'none'; }
    var sll = v.querySelector('.s-slatlit'); if (!sll) { sll = document.createElement('div'); sll.className = 's-slatlit'; v.insertBefore(sll, v.querySelector('.s-fg') || null); }
    if (s.sun && !flB2 && !v.dataset.bg) {   /* 11/17: 현장 사진용 바닥 햇빛 자리 — 방 전체로 보기(드레스룸·부엌·세탁실)에서는 바닥에 어두운 띠로 나오던 것 */ var sxs = s.sun.map(function (q) { return q[0]; }), sys = s.sun.map(function (q) { return q[1]; }), sx0 = Math.min.apply(null, sxs), sx1 = Math.max.apply(null, sxs), sy0 = Math.min.apply(null, sys), sy1 = Math.max.apply(null, sys);
      sll.style.display = 'block'; sll.style.left = sx0 * 100 + '%'; sll.style.top = sy0 * 100 + '%'; sll.style.width = (sx1 - sx0) * 100 + '%'; sll.style.height = (sy1 - sy0) * 100 + '%';
      sll.style.clipPath = sll.style.webkitClipPath = 'polygon(' + s.sun.map(function (q) { return ((q[0] - sx0) / (sx1 - sx0) * 100).toFixed(1) + '% ' + ((q[1] - sy0) / (sy1 - sy0) * 100).toFixed(1) + '%'; }).join(',') + ')';
      sll.dataset.m = s.clean && s.alt && mode === s.altOn ? 'open' : 'closed'; sll.style.opacity = !td ? p.toFixed(3) : 0;   /* 11/15: 날개 닫고 다 내리면 바닥 햇빛 없음, 열림이면 살 모양 줄무늬 */ } else sll.style.display = 'none';
    var bdm = v.querySelector('.s-bdim'); if (!bdm) { bdm = document.createElement('div'); bdm.className = 's-bdim'; v.insertBefore(bdm, v.querySelector('.s-rect')); }
    bdm.style.opacity = flB2 && !td && (bt.kind === 'combi' || bt.kind === 'venetian') && (S.shade || S.bf) ? (p * (S.bf ? .32 : .15)).toFixed(3) : 0;   // 차광으로 내리면 방이 살짝 어두워짐
    var us = v.classList.contains('panes') ? v.querySelectorAll('.s-bp') : [v];
    each(us, function (u) { simBlind1(u, s, p, mode, td, col); });
    /* 11/17 밤(대표님: 암막 블라인드에도 빛 테두리, 광선검 금지 — 암막 커튼에 만든 대로): 방 어둠 층 위에 따로 얹는 흐린 빛.
       내린 블라인드 양옆·아래 둘레 + 블라인드끼리 만나는 자리(둘레 밝기의 40%). 줄 없이 번지기만 함. 시공 현장 사진·방 전체 보기 공통 */
    var stgR = v.parentNode, brim = stgR && stgR.querySelector('.s-brim');
    if (stgR && !brim) { brim = document.createElement('div'); brim.className = 's-brim'; stgR.appendChild(brim); }
    if (brim) { var brOn = !!S.bf && !td && p > .02, brFit = function () {
        var sR = stgR.getBoundingClientRect(), vR = v.getBoundingClientRect(), ws = [];
        each(v.querySelectorAll('.s-win'), function (w) { if (w.closest('.sq')) return; var r = w.getBoundingClientRect(); if (r.width > 2 && r.height > 2) ws.push(r); });
        if (!ws.length || !sR.width) { brim.style.opacity = 0; return; }
        ws.sort(function (a, b) { return a.left - b.left; });
        var L = Math.min.apply(null, ws.map(function (r) { return r.left; })), R2 = Math.max.apply(null, ws.map(function (r) { return r.right; })), T = Math.min.apply(null, ws.map(function (r) { return r.top; })), B = Math.max.apply(null, ws.map(function (r) { return r.bottom; })), sx = [];
        for (var k = 0; k < ws.length - 1; k++) sx.push(((ws[k].right + ws[k + 1].left) / 2 - L) / (R2 - L));
        if (ws.length === 1 && s.wp && !v.dataset.bg) for (var q = 0; q < s.wp.length - 1; q++) if (s.wp[q + 1][0] > s.wp[q][1]) sx.push((s.wp[q][1] + s.wp[q + 1][0]) / 2);   /* 현장 사진: 원단 사진 속 블라인드 이음 자리 */
        brim.style.left = (L - sR.left) / sR.width * 100 + '%'; brim.style.top = (T - sR.top) / sR.height * 100 + '%'; brim.style.width = (R2 - L) / sR.width * 100 + '%'; brim.style.height = (B - T) / sR.height * 100 + '%';
        brim.style.setProperty('--bk', Math.max(.45, Math.min(1, (R2 - L) / sR.width * 1.25)).toFixed(2));
        brim.innerHTML = sx.map(function (x) { return '<i style="left:' + (x * 100).toFixed(2) + '%"></i>'; }).join('');
        var cp = 'inset(0 -60px -60px -60px)';
        if (!v.dataset.bg && s.fg && vR.width) { var z0 = (L - vR.left) / vR.width, z1 = (T - vR.top) / vR.height, z2 = (R2 - L) / vR.width, z3 = (B - T) / vR.height;   /* 현장 사진: 앞 가구(소파 등)에 가려지게 */
          cp = 'polygon(evenodd,-15% 0%,115% 0%,115% 115%,-15% 115%,-15% 0%,' + s.fg.concat([s.fg[0]]).map(function (g) { return ((g[0] - z0) / z2 * 100).toFixed(2) + '% ' + ((g[1] - z1) / z3 * 100).toFixed(2) + '%'; }).join(',') + ')'; }
        brim.style.clipPath = brim.style.webkitClipPath = cp;
        brim.style.opacity = (p * p * p).toFixed(3); };
      clearTimeout(brim._t); if (brOn) { brFit(); brim._t = setTimeout(brFit, 500); } else brim.style.opacity = 0; }
  }
  function simBlind1(v, s, p, mode, td, col) {
    // 믹스(예시): 블라인드 아래쪽 1/4 에 다른 색을 넣는 배색
    var mx = v.querySelector('.s-mix');
    mx.style.mixBlendMode = ''; mx.style.maskImage = mx.style.webkitMaskImage = ''; mx.style.filter = s.alt === 'aluminum-slat' ? 'saturate(1.6) brightness(.86)' : '';   /* 11/17: 대표님 — 알루미늄 믹스 배색 채도(진하기) 15% 더 */ if (col && col[3] && s.slat) {                      // 아래쪽 1/4 만 다른 색(배색)
      mx.style.background = 'linear-gradient(180deg,transparent 0,transparent 75%,' + col[3] + ' 75%,' + col[3] + ' 100%)';
      mx.style.opacity = .92; } else mx.style.opacity = 0;
    var fab = v.querySelector('.s-fab'), fab2 = v.querySelector('.s-fab2'), tr = v.querySelector('.s-trail'), hh = s.head || .05;
    var sun = v.querySelector('.s-sun'), wideS = ((v.closest('.simv') || v).dataset.id || '').indexOf('|wide|') >= 0;
    var cmbS = (BLINDS[S.b] || {}).kind === 'combi'; if (sun) sun.style.opacity = wideS ? (S.bf ? .08 : S.shade ? (cmbS ? .18 : .35) : (cmbS ? .1 : .6)) : 0;   /* 콤비: 원단에 번지는 햇빛도 줄임 */
    fab.style.transform = 'translateY(' + (td ? 0 : -(1 - p) * 100) + '%)';
    var clip = td ? 'inset(' + (td * 100) + '% 0 0 0)' : 'inset(0 0 0 0)';
    fab.style.clipPath = clip; fab.style.webkitClipPath = clip;
    var simvB = v.closest('.simv') || v, thruB = (simvB.dataset.id || '').indexOf('|wide|') >= 0 && (BLINDS[S.b] || {}).kind === 'combi' && (S.bf ? (mode === 0 && simvB.dataset.bg === 'master') : !S.shade),   /* 암막 원단은 S.shade 가 항상 참이라 채광 단계(mode 0 = 투광)로 판단 */   /* 11/17 저녁: 대표님 — 콤비 암막도 투광이면 망사 줄로 밖이 보여야 함. 우선 안방만(확인 후 다른 방) */ combiW = (simvB.dataset.id || '').indexOf('|wide|') >= 0 && (BLINDS[S.b] || {}).kind === 'combi', PCb = Math.max(6, Math.round(.085 * (fab.offsetHeight || 120))), hB = Math.round(PCb * .5);
    var perB = parseFloat(v.dataset.per) * 100 || (thruB && S.bf ? 7.57 : NaN), dprB = window.devicePixelRatio || 1, fhB = fab.offsetHeight || 0, perPx = perB && fhB ? Math.max(4 / dprB, Math.round(perB / 100 * fhB * dprB) / dprB) : 0, meshPx = perPx ? Math.max(1 / dprB, Math.round(perPx * .42 * dprB) / dprB) : 0, uM = perPx ? meshPx + 'px' : (perB * .42).toFixed(3) + '%', uP = perPx ? perPx + 'px' : perB.toFixed(3) + '%',   /* 11/17: 대표님 '줄 두께가 안 맞는다' — 줄 간격이 소수점 픽셀이라 휴대폰에서 줄마다 굵기가 달라 보였음 → 화면 픽셀 단위로 맞춤 */ mkB = !thruB ? '' : perB ? 'repeating-linear-gradient(180deg,rgba(0,0,0,.2) 0,rgba(0,0,0,.2) ' + uM + ',#000 ' + uM + ',#000 ' + uP + ')' : 'repeating-linear-gradient(180deg,#000 0,#000 ' + hB + 'px,rgba(0,0,0,.2) ' + hB + 'px,rgba(0,0,0,.2) ' + PCb + 'px)';   /* 망사 줄을 실제 줄 위치·간격에 맞춤 */ if (mkB && v.classList.contains('sq')) mkB = mkB.replace(/rgba\(0,0,0,\.2\)/g, 'rgba(0,0,0,.66)');   /* 11/16: 측면창은 창밖이 어두워 망사 줄이 진한 회색으로 보임 → 덜 비치게 해서 앞 창과 비슷한 색으로 */ if (mkB) mkB += ',linear-gradient(180deg,transparent calc(100% - max(2px,1.1%)),#000 calc(100% - max(2px,1.1%)))'; var hzW = v.querySelector('.s-win'); if (hzW) { hzW.classList.toggle('thru', !!mkB); hzW.style.setProperty('--h0', (td || 0).toFixed(3)); hzW.style.setProperty('--h1', (td ? 1 : p).toFixed(3)); hzW.style.setProperty('--mon', mkB && perB ? 1 : 0); if (perB) { hzW.style.setProperty('--mper', uP); hzW.style.setProperty('--mmesh', uM); hzW.style.setProperty('--mbl', Math.max(2.5, fhB * .075).toFixed(1) + 'px');   /* 11/17 저녁: 망사 줄 뒤 창틀(세로선)이 안 보이게 흐림 세기 — 창 크기에 비례 */ } }   /* 11/16 15:00: 망사 줄에 옅은 회색 막(--mon/--mper) — 창틀 앞에서도 망사 줄이 불투명 줄과 구분되게(밑단이 두꺼운 띠처럼 뭉쳐 보이던 것) */   /* 11/15: 망사 띠 = 원단 사진 대신 고른 반투명 막(사진 속 창틀·역광이 비치지 않게) */   /* 11/15: 하단바는 망사 마스크에서 빼서 또렷하게 */ fab.style.webkitMaskImage = mkB; fab.style.maskImage = mkB; /* 11/17 저녁: 망사 뒤를 흐리는 층(.s-bdif)은 대표님이 '모자이크 같다, 풍경이 이어지게'라고 해서 뺌 — 망사 줄로는 실제 창밖이 그대로 비침 */ each(simvB.querySelectorAll('.s-bdif'), function (e) { e.parentNode.removeChild(e); }); if (combiW) (function () { var cur = fab.style.backgroundImage || '', iu = cur.indexOf('url('), base = iu >= 0 ? cur.slice(iu) : cur; if (base) fab.style.backgroundImage = (thruB ? (S.bf ? 'linear-gradient(rgba(178,176,172,.84),rgba(178,176,172,.84)),' : 'linear-gradient(rgba(240,241,236,.84),rgba(240,241,236,.84)),') : '') + base; })();   /* 투광: 원단 사진에 찍힌 줄(간격이 미세하게 달라 겹치면 굵기가 들쭉날쭉)을 고른 원단색으로 덮고 줄은 마스크로만 */ fab.style.filter = combiW ? (thruB ? 'brightness(.9)' : S.bf ? 'brightness(.76)' : 'brightness(.83)') : '';   /* 11/15 밤: 블라인드 밝기 10% 낮춤 */   /* 11/15: 투광 = 망사 줄로 밖이 비침 */
    if (wideS && (simvB.dataset.sid || '') === 'aluminum') { var _sw = simvB.offsetWidth, _fh = fab.offsetHeight, _bh = fab.getBoundingClientRect().height, _sc = _sw / (simvB.getBoundingClientRect().width || _sw); if (_bh > 0) _fh = Math.min(_fh, _bh * _sc);   /* 측면창(기울어진 창)은 화면에 보이는 높이 기준 — 줄이 너무 촘촘해 물결무늬가 생기지 않게 */ if (_sw > 0 && _fh > 0) { var _sn = Math.max(10, Math.min(44, Math.round(_fh / Math.max(_sw * .00361, fab.closest('.sq') ? 0 : 1.4)))), _dp = window.devicePixelRatio || 1; if (fab.closest('.sq')) fab.style.removeProperty('--sp'); else fab.style.setProperty('--sp', Math.max(2, Math.round(_fh / _sn * _dp)) / _dp + 'px');   /* 11/17: 살 한 개 높이를 화면 픽셀 단위로(굵기 들쭉날쭉·검은 줄 방지) */ } if (_sw > 0 && _fh > 0) fab.style.setProperty('--sn', _sn   /* 11/17 오후: 대표님 — 살 두께 1.5cm 더 가늘게(큰 창 34줄 → 44줄, 휴대폰 최소 간격 1.8 → 1.4px) */); }   /* 11/17: 알루미늄 살은 화면에서 직접 그림(css ::before) — 큰 창은 34줄 = 우드(21줄) 살 두께의 약 60%(대표님: 우드의 절반보다 조금 굵게). 낮은 창은 휴대폰에서 살이 뭉개지지 않게 줄 간격이 화면에서 1.8px 아래로 내려가지 않게 줄 수를 줄임(휴대폰: 34평 A 25줄, 34평 B 30줄, 안방 34줄) */
    tr.style.top = (td * 100) + '%'; tr.style.opacity = td ? 1 : 0;
    if (s.alt) fab2.style.opacity = (s.altOn != null ? mode === s.altOn : mode > 0) ? 1 : 0;
    // 날개 열림(알루미늄): 창밖이 20% 더 비치게 하고, 날개는 화면 픽셀에 딱 맞는 가는 줄로 깔끔하게
    var ln = v.querySelector('.s-lines'), cleanOpen = !!(s.clean && s.alt && mode === s.altOn);
    fab.classList.toggle('seethru', cleanOpen);
    var wideB = ((v.closest('.simv') || v).dataset.id || '').indexOf('|wide|') >= 0;
    /* 11/17 밤(대표님: 측면창 블라인드 빗살 선명하게): 측면창은 300x400 판을 화면에서 폭 25px 안팎으로 줄여 그림 → 살 줄(1px)이 0.1px 로 줄어 뭉개짐. 화면에 실제 보이는 높이(visS)를 재서 살 간격·굵기를 화면 픽셀 기준으로 잡고 판 크기로 되돌려(kS배) 그림 */
    var sqS = !!fab.closest('.sq'), visS = 0, kS = 1; if (sqS && wideB) { var svS = v.closest('.simv') || v, scS = svS.offsetWidth / (svS.getBoundingClientRect().width || svS.offsetWidth || 1); visS = fab.getBoundingClientRect().height * scS; if (visS > 6 && fab.offsetHeight) kS = fab.offsetHeight / visS; else visS = 0; }
    if (cleanOpen) {   /* 11/17 밤: 시공 현장 사진도 같은 방식 — 다른 사진(살 연 사진)을 겹치지 않고 가는 살 줄만 그려 뒤(창·벽)가 그대로 보이게 */
      // 방 전체로 보기(11/14): 다른 현장의 날개 사진은 빼고, 창밖이 보이게 또렷한 가는 가로선(날개 옆면)만 그림
      var PW = Math.max(2.6, s.slat.p * .95 * (fab.offsetHeight || 300)), LW = Math.min(1.2, PW * .42), dprL = window.devicePixelRatio || 1; PW = Math.round(PW * dprL) / dprL; LW = Math.max(1, Math.round(LW * dprL)) / dprL; if (visS) { var PWs = Math.round(Math.max(3, s.slat.p * .95 * visS) * dprL) / dprL; PW = PWs * kS; LW = Math.max(1, Math.round(1.2 * dprL) / dprL) * kS; }   /* 11/17: 대표님 '두 줄씩 구역이 나뉜다' — 살 간격을 화면 픽셀 단위로 맞춰 모든 살이 같은 간격·굵기 */   /* 11/16 오후: 알루미늄은 살이 가늘고 촘촘함 — 최소 6px 간격(우드처럼 넓어 보임)을 없애고 약 2.5cm 간격으로 */
      fab2.style.opacity = 0;
      ln.style.background = /* 11/17 밤: 대표님 — 알루미늄은 하단바 없음. 아래쪽 흰 막(하단바처럼 보이던 것)을 빼서 뒤가 보이게 */ 'linear-gradient(180deg,rgba(255,255,255,.10),rgba(255,255,255,.10)),repeating-linear-gradient(180deg,rgba(252,252,250,.92) 0,rgba(252,252,250,.92) ' + LW.toFixed(2) + 'px,transparent ' + LW.toFixed(2) + 'px,transparent ' + PW.toFixed(2) + 'px)'; if (col && col[3]) {   /* 11/17: 대표님 — 믹스 배색 부분도 살을 열면 위쪽처럼 뒤 공간이 보이게(통짜 색 막 → 배색 색의 가는 살 줄) */ var LWm = Math.max(1, Math.round(Math.min(PW * .6, LW * 1.35) * dprL)) / dprL; mx.style.background = 'repeating-linear-gradient(180deg,' + col[3] + ' 0,' + col[3] + ' ' + LWm.toFixed(2) + 'px,transparent ' + LWm.toFixed(2) + 'px,transparent ' + PW.toFixed(2) + 'px)'; mx.style.mixBlendMode = 'normal'; mx.style.opacity = 1; mx.style.maskImage = mx.style.webkitMaskImage = 'linear-gradient(180deg,transparent 75%,#000 75%)'; }
      ln.style.opacity = 1;
    } else if (s.cells) {   // 허니콤: 민자가 아니라 셀(주름) 가로줄이 보이게(11/14) — 11/15 밤: 시공 현장 사진에도, 실제 사진처럼 주름마다 밝은 윗면·그늘진 아랫면
      var dprC = window.devicePixelRatio || 1, PC = Math.max(3, Math.round(s.cells * (fab.offsetHeight || 300) * 10) / 10), kL = wideB ? 1 : 1.275;   /* 11/17 밤: 대표님 — 시공 현장 사진의 가로 줄 선명도 15% 낮춤(1.5 → 1.275) */   /* 11/17: 대표님 — 줄 간격 30% 줄임 + 오후에 1.5cm 더(최소 5px → 3.5 → 3px, cells 도 같은 비율) */
      if (!wideB) PC = Math.max(3, Math.round(PC * dprC) / dprC);   /* 줄 간격을 화면 픽셀 단위로 — 소수점 간격이면 휴대폰에서 줄 굵기가 들쭉날쭉해 띠(색 구간)처럼 보임 */
      ln.style.background = 'repeating-linear-gradient(180deg,rgba(255,255,255,' + (.35 * kL).toFixed(2) + ') 0,rgba(255,255,255,0) ' + (PC * .3).toFixed(1) + 'px,rgba(90,80,70,0) ' + (PC * .55).toFixed(1) + 'px,rgba(90,80,70,' + (.12 * kL).toFixed(2) + ') ' + Math.max(PC * .6, PC - 1.5).toFixed(1) + 'px,rgba(80,70,60,' + (.26 * kL).toFixed(2) + ') ' + (PC - .5).toFixed(1) + 'px,rgba(80,70,60,' + (.26 * kL).toFixed(2) + ') ' + PC + 'px)' + (wideB ? '' : ',linear-gradient(rgba(0,0,0,.1),rgba(0,0,0,.1))');   /* 현장 사진: 원단 밝기(.9)는 이 층에서 — 하단 바는 상단 바와 같은 밝기로 남게 */
      ln.style.opacity = 1;
    } else if (cleanOpen) { var PP = Math.max(5, Math.round(s.slat.p * (fab.offsetHeight || 300)));
      fab2.style.opacity = .78;
      ln.style.background ='repeating-linear-gradient(180deg,rgba(255,255,255,.82) 0,rgba(255,255,255,.82) 1px,rgba(70,80,92,.2) 1px,rgba(70,80,92,.2) 2px,transparent 2px,transparent ' + PP + 'px)';
      ln.style.opacity = 1; } else ln.style.opacity = 0;
    // 우드·알루미늄: 닫힌 실제 사진의 날개 사이를 틈으로 비워 각도 조절을 표현
    var m = 'none';
    if (s.slat && s.slat.v[mode] < 1) { var bszY = wideB ? parseFloat(((fab.style.backgroundSize || '').split(' ')[1]) || '') : 0, P = bszY ? s.slat.p * bszY : s.slat.p * 100 * (wideB ? .88 : 1), a = P * s.slat.v[mode];   /* 11/16 오후: 방 전체 보기는 살 틈 간격을 실제 원단 사진의 살 간격에 그대로 맞춤(우드가 알루미늄처럼 촘촘해 보이던 것) */
      m = 'repeating-linear-gradient(180deg,#000 0,#000 ' + a.toFixed(3) + '%,transparent ' + a.toFixed(3) + '%,transparent ' + P.toFixed(3) + '%)';
      if (visS) { var dpW = window.devicePixelRatio || 1, PsW = Math.round(Math.max(3.5, P / 100 * visS) * dpW) / dpW, asW = Math.max(1.5, Math.round(PsW * s.slat.v[mode] * dpW) / dpW); m = 'repeating-linear-gradient(180deg,#000 0,#000 ' + (asW * kS).toFixed(2) + 'px,transparent ' + (asW * kS).toFixed(2) + 'px,transparent ' + (PsW * kS).toFixed(2) + 'px)'; }   /* 측면창: 화면 픽셀 기준 살 간격 */ }
    if (m !== 'none' || !mkB) { fab.style.maskImage = m; fab.style.webkitMaskImage = m; }   /* 11/15: 콤비 투광 망사 마스크를 지우지 않게 */
  }
  function bSimId(t) { var id = t.sim || t.id; return (t.boTrans && S.bf && SIM[id + '-bo']) ? id + '-bo' : id; }
  function bColors(t) { return (SIM[bSimId(t)] || t).colors; }
  var SIM_C = { open: .16, half: .52, close: 1 };
  // pose = { open/half/close: [왼쪽 폭, 오른쪽 폭, 왼쪽 보임, 오른쪽 보임] } — 실제 '열린 사진'이 있는 장면은 다 열면 그 사진이 그대로 보이게 함
  function simCurtain(v, s, st, col, opacity) {
    // 방 전체로 보기에서는 '열린 사진'이 없으므로 열어도 사라지지 않고 양 끝에 주름져 모임(pose 는 시공 현장 사진에서만)
    var wideV = (v.dataset.id || '').indexOf('|wide|') >= 0;
    var ps = (!wideV && (s.pose || {})[st]) || [SIM_C[st], SIM_C[st], 1, 1];
    var b2 = v.querySelector('.s-base2'), b6c = v.querySelector('.s-base6'), hasHalf = wideV && b6c && b6c.style.display === 'block', cov = { open: 0, half: hasHalf ? 1 : .5, close: 1 }[st] || 0; if (s.outer && !S.dOuter) cov = 1; if (!wideV && s.closeImg) cov = st === 'close' ? 1 : 0; var b7 = v.querySelector('.s-base7'), soft = wideV && s.soft && st === 'close' && b7 && b7.style.display === 'block';
    var hll = v.querySelector('.s-hemlit'); if (hll) hll.style.opacity = 0;   /* 11/15: 비암막을 닫으면 바닥에 비침 없음 */
    var lkk = (v.parentNode || v).querySelector('.s-leak'); if (lkk) lkk.style.opacity = st === 'close' ? 1 : 0; var rmm = (v.parentNode || v).querySelector('.s-rim'); if (rmm) rmm.style.opacity = st === 'close' ? 1 : 0;
    var glw = v.querySelector('.s-glow'); if (glw) glw.style.opacity = st === 'open' ? 0 : ({ sheer: 1, mid: .55, dbl: .5, bo: 0 }[glw.dataset.k] || 0) * (st === 'half' ? .55 : 1);
    // 11/15: 반만 열기(방 전체 보기) — 커튼이 쳐진 폭만큼만 바닥 빛을 지움(가운데 열린 폭은 그대로), 쉬폰·린넨은 70%만
    var b2m = '', nlk = NOLIGHT_OP[v.dataset.bg || ''] || 1;
    if (wideV && st === 'half' && !hasHalf && !(s.outer && !S.dOuter)) { var rq2 = v.querySelector('.s-rect').style, zl2 = parseFloat(rq2.left), zw2 = parseFloat(rq2.width), cvw = zw2 * .5015 * ps[0], a1 = zl2 + cvw, a2 = zl2 + zw2 - cvw;
      b2m = 'linear-gradient(90deg,#000 0,#000 ' + (a1 - 7) + '%,transparent ' + (a1 + 1) + '%,transparent ' + (a2 - 1) + '%,#000 ' + (a2 + 7) + '%,#000 100%)'; cov = 1;   /* 커튼이 가린 쪽 바닥 빛만 지우고, 열린 폭은 그대로 */ }
    /* 11/16: 쉬폰·린넨·이중커튼 속지 — 닫으면 또렷한 햇빛 조각은 지우고(cov 1), 원단을 통과해 번진 빛만 흐리게 남김(창틀 경계가 안 보일 만큼). 속지는 열림의 20% */
    var sheerOnly = wideV && (s.soft || s.outer) && !(s.outer && !S.dOuter), sop = sheerOnly && st !== 'open' ? (s.outer ? .4 : (s.wop && s.wop < .7 ? .8 : .7)) : 0;   /* 11/16 낮: 이중커튼 속지 닫힘 = 열림 빛의 40%(60% 줄임) */
    var sfl = v.querySelector('.s-softl'); if (sfl) { var rqs = v.querySelector('.s-rect').style, zbs = parseFloat(rqs.top) + parseFloat(rqs.height), fmk = 'linear-gradient(180deg,transparent ' + (zbs - .3) + '%,#000 ' + (zbs + 1) + '%,#000 ' + (zbs + 12) + '%,transparent ' + (zbs + 27) + '%)', smk = b2m ? b2m + ',' + fmk : fmk;
      sfl.style.webkitMaskImage = smk; sfl.style.maskImage = smk; sfl.style.webkitMaskComposite = 'source-in'; sfl.style.maskComposite = 'intersect'; var k45C = v.dataset.bg === 'living-45'; sfl.style.filter = 'blur(' + (k45C ? 3 : Math.max(3.45, (v.offsetWidth || 900) * .0086)).toFixed(1) + 'px)';   /* 11/17: 대표님 — 커튼 닫힘 바닥 번진 빛 15% 더 흐리게(양옆이 너무 또렷) */ sfl.style.opacity = sfl.style.display === 'block' && !k45C ? sop : 0; }   /* 11/16 Claude: 48평 커튼 모드도 끔(같은 이유) */   /* 11/16: 48평 마루 결 살림 */
    if (b2) { b2.style.webkitMaskImage = b2m; b2.style.maskImage = b2m; b2.style.opacity = cov * nlk; } var dsC = v.querySelector('.s-dsun'); if (dsC && dsC.style.display === 'block') { var dOn = wideV && st !== 'close' && !(s.outer && !S.dOuter), dmk = ''; if (dOn && st === 'half' && typeof a1 === 'number') dmk = 'linear-gradient(90deg,transparent ' + a1 + '%,#000 ' + (a1 + 1.5) + '%,#000 ' + (a2 - 1.5) + '%,transparent ' + a2 + '%)'; dsC.style.webkitMaskImage = dsC.style.maskImage = dmk; dsC.style.opacity = dOn ? 1 : 0; }   /* 만든 직사광선 조각: 열린 폭만큼만 */ var flt2 = v.querySelector('.s-flit'); if (flt2) flt2.style.opacity = wideV ? (st === 'close' ? 1 : st === 'half' ? .55 : 0) : 0; var slt2 = v.querySelector('.s-sidelit'); if (slt2) slt2.style.opacity = wideV ? (sop ? (st === 'close' ? sop * .5 : .55) : Math.max(0, 1 - cov)) : 0; if (b7) { b7.style.opacity = 0;   /* 11/16: 닫기 모드 바닥 빛 삭제 */   /* 11/15 밤: 닫힘 바닥 빛은 10%만 */   /* 11/15: 바닥 빛 40%로 */ if (soft) { var rq = v.querySelector('.s-rect').style, zl = parseFloat(rq.left), zr = zl + parseFloat(rq.width), zb = parseFloat(rq.top) + parseFloat(rq.height);
      var mk = 'linear-gradient(90deg,transparent ' + (zl + 1) + '%,#000 ' + (zl + 4) + '%,#000 ' + (zr - 4) + '%,transparent ' + (zr - 1) + '%),linear-gradient(180deg,transparent ' + (zb - 1) + '%,#000 ' + zb + '%,#000 ' + (zb + 1.5) + '%,transparent ' + (zb + 5) + '%)';
      b7.style.webkitMaskImage = mk; b7.style.maskImage = mk; b7.style.webkitMaskComposite = 'source-in'; b7.style.maskComposite = 'intersect'; } }   /* 11/14 쉬폰 밑 빛: 커튼 폭 안, 밑단 바로 아래 좁게, 절반 세기 */ if (b6c) b6c.classList.toggle('cmask', !!hasHalf); if (b6c) b6c.style.opacity = (hasHalf && st === 'half' && !s.outer) || (!wideV && s.halfImg && st === 'half') ? 1 : 0;   // 쉬폰 닫힘: 창살 없이 끝단 앞 빛만 / 반만 열기: 열린 폭만큼 바닥 빛
    // 시공 현장 사진: 커튼을 열어 모으면 창 빛 없이 원단만(벽 쪽 원단 판으로 바꿈, 11/14)
    if (wideV) each(v.querySelectorAll('.s-rect > .s-pnl'), function (p) { p.classList.remove('gW', 'gR', 'dkB'); var le0 = p.querySelector('.litedge'); if (le0) le0.style.opacity = 0; });   /* 11/15: 현장 사진용 덧칠이 방 전체 보기에 남던 것 */
    if (wideV) each(v.querySelectorAll('.s-rect'), function (rcE) { var DSa = ' drop-shadow(0 3px 2px rgba(30,22,14,.035))', DSs = ' drop-shadow(0 3px 2px rgba(30,22,14,.02))',   /* 11/17 오후: 대표님 — 하단 그림자 더 줄임(절반) */   /* 11/16 Claude: GPT 10차 — .s-cfx 접지 그림자와 겹쳐 밑단이 테두리처럼 진해서 연하게(.42/.2 → .16, 옆 번짐 빼서). 패턴은 0 3px 2px 그대로 두어야 아래 지우는 정규식에 걸려 누적 안 됨 */ f0 = (rcE.style.filter || '').split(DSa).join('').split(DSs).join('').replace(/\s*drop-shadow\((?:rgba\(30,\s*22,\s*14,\s*[\d.]+\)\s*)?0(?:px)?\s+(?:3px\s+2px|1px\s+[67]px)(?:\s*rgba\(30,\s*22,\s*14,\s*[\d.]+\))?\)/g, '').replace(/\s*brightness\(1\.05\)$/, '');   /* 11/16 Claude: 브라우저가 filter 글자를 'drop-shadow(rgba(30, 22, 14, 0.42) 0px 3px 2px)' 꼴로 바꿔 저장해서 위 split 이 안 맞아 그릴 때마다 그림자가 계속 쌓여 화면이 멈췄음 → 바뀐 꼴도 지움 */ rcE.style.filter = f0 + (s.soft && !s.outer && st === 'close' ? ' brightness(1.05)' : '') + (s.soft && !s.outer ? DSs : DSa); });   /* 11/16 GPT 8차: 옆끝·밑단 그림자 — 패널은 밑단 마스크 때문에 바깥 그림자가 잘려서, 부모 층에 drop-shadow */   /* 11/16: 쉬폰·린넨은 닫으면 방 감광 때문에 원단이 어두워 보여서 닫기 모드만 5% 밝게 */
    var vid = v.dataset.sid || ''; if (!wideV && vid !== 'linen') each(v.querySelectorAll('.s-rect > .s-pnl'), function (p) { if (vid !== 'chiffon') p.classList.remove('gW', 'gR', 'dkB'); var le1 = p.querySelector('.litedge'); if (le1) le1.style.opacity = 0; });   /* 11/16: 린넨용 '창 쪽 빛' 덧칠이 다른 커튼(비암막 등)에 남던 버그 */
    if (!wideV && (vid === 'linen' || vid === 'chiffon')) each(v.querySelectorAll('.s-rect > .s-pnl'), function (p, pk) { var bi = p.style.backgroundImage || ''; var useFlat = vid === 'linen' && (st === 'open' || (st === 'half' && pk === 0)), want = useFlat ? vid + '-flat.jpg' : vid + '.jpg'; p.classList.toggle('gW', useFlat);   /* 11/15: 린넨 모은 커튼 = 창 빛 없는 원단(톱니 무늬 지움) + 창 쪽 가장자리에 빛 그라데이션. 쉬폰은 실제 사진 그대로 */ p.style.filter = ''; p.classList.toggle('gR', false); p.classList.toggle('dkB', st === 'open');   /* 다 열면 양쪽 모두 창 빛 없이(11/14) */   /* 11/14: 다 열면 원래 원단에 색만 진하게, 반만 열기 왼쪽은 창 빛 없이 */   /* 반만 열기: 왼쪽은 창 빛 없이, 오른쪽(창 앞)은 빛 그대로 */   /* 반만 열기도 창 빛 없이(11/14) */ p.style.backgroundImage = bi.replace(/(linen|chiffon)(-flat)?\.jpg/, want);
      if (vid === 'linen') { var b0s = p.dataset.bs0 || (p.dataset.bs0 = p.style.backgroundSize), prs = b0s.split(' '); if (st === 'open') { p.style.backgroundSize = (parseFloat(prs[0]) * 2.6) + '% ' + prs[1]; p.style.backgroundRepeat = 'no-repeat'; }   /* 11/16: 너무 눌러 실선처럼 보이던 것(합성 티) → 실제 원단 주름이 살아 있게 2.4배만 좁힘 */ else { p.style.backgroundSize = b0s; p.style.backgroundRepeat = ''; } }   /* 11/15 밤: 다 열면 실제 원단을 더 눌러 주름 간격이 좁아짐 */
      // 11/15: 린넨 반만 열기 왼쪽 커튼 — 창과 만나는 가장자리만 오른쪽 커튼처럼 실제 빛 받은 원단으로(가장자리로 갈수록 진하게)
      if (vid === 'linen' && pk === 0) { var le = p.querySelector('.litedge'); if (!le) { le = document.createElement('i'); le.className = 'litedge'; p.appendChild(le); }
        le.style.backgroundImage = bi.replace(/(linen|chiffon)(-flat)?\.jpg/, 'linen.jpg');   /* 창 빛을 받은 실제 원단(주름 그대로) */   /* 주름이 살아 있는 원단을 밝게(세로 이음선 없음) */ le.style.backgroundSize = p.style.backgroundSize; le.style.backgroundPosition = p.style.backgroundPosition; le.style.opacity = st === 'half' ? 1 : 0; }
    });
    if (v._dif) { var rq3 = v.querySelector('.s-rect').style, zl3 = parseFloat(rq3.left), zw3 = parseFloat(rq3.width); each(v.querySelectorAll('.s-dif'), function (dd, di) { var ww = zw3 * .5015 * ps[di]; dd.style.width = ww + '%'; dd.style.left = (di ? zl3 + zw3 - ww : zl3) + '%'; }); }
    each(v.querySelectorAll('.s-rect > .s-pnl'), function (p, k) {
      k = k % 2;   /* 측면창 커튼(2장 더)도 같은 동작 */ p.style.transform = 'scaleX(' + ps[k] + ')'; p.style.opacity = opacity * ps[k + 2] * (wideV && s.wop ? s.wop   /* 린넨 측면은 15% 더 비치게(.95 → .7), 쉬폰 측면은 덜 비치게 */ : 1);   /* 측면 커튼은 덜 비치게(11/15 밤) */
      p.classList.toggle('sh', st !== 'close');
    });
    /* 11/16 Claude(대표님 지시): 방 전체 보기 정면 커튼 — 밑단 아래 접지 그림자 · 안쪽 옆끝 접힌 두께 · 옆끝 바깥 짧은 그림자. 커튼 상태가 바뀔 때만 계산(매 프레임 X) */
    (function () {
      var rqm = v.querySelector('.s-rect:not(.s-side)'), cfx = v.querySelector('.s-cfx');
      if (!cfx && rqm) { cfx = document.createElement('div'); cfx.className = 's-cfx'; cfx.innerHTML = '<i class="fl l"></i><i class="fl r"></i><i class="in l"></i><i class="in r"></i><i class="ou l"></i><i class="ou r"></i>'; v.insertBefore(cfx, rqm); }
      if (!cfx) return;
      var on = wideV && rqm && !s.outer && rqm.style.display !== 'none';
      cfx.style.display = on ? 'block' : 'none'; if (!on) return;
      cfx.classList.toggle('sheer', !!s.soft || /chiffon|linen/.test(v.dataset.sid || ''));
      var R = rqm.style, zl = parseFloat(R.left), zt = parseFloat(R.top), zw = parseFloat(R.width), zh = parseFloat(R.height);
      if (!(zw > 0 && zh > 0)) { cfx.style.display = 'none'; return; }
      ['l', 'r'].forEach(function (sd, i) {
        var pw = zw * .5015 * ps[i], x0 = i ? zl + zw - pw : zl, inner = i ? x0 : x0 + pw, outer = i ? x0 + pw : x0, vis = opacity * ps[i + 2];
        var fh = Math.max(zh * .04, .7);
        var fl = cfx.querySelector('.fl.' + sd); fl.style.left = (x0 - pw * .03) + '%'; fl.style.width = (pw * 1.06) + '%'; fl.style.top = (zt + zh - fh * .25) + '%'; fl.style.height = fh + '%'; fl.style.opacity = vis;
        var iw = Math.max(.25, Math.min(pw * .08, .7)), ow = Math.max(.3, Math.min(pw * .10, .9));
        var ie = cfx.querySelector('.in.' + sd); ie.style.left = (i ? inner - iw : inner) + '%'; ie.style.width = iw + '%'; ie.style.top = (zt + zh * .02) + '%'; ie.style.height = (zh * .98) + '%'; ie.style.opacity = vis;
        var oe = cfx.querySelector('.ou.' + sd); oe.style.left = (i ? outer : outer - ow) + '%'; oe.style.width = ow + '%'; oe.style.top = (zt + zh * .03) + '%'; oe.style.height = (zh * .97) + '%'; oe.style.opacity = vis;
      });
      each(rqm.querySelectorAll(':scope > .s-pnl'), function (p) { if (!p.querySelector(':scope > .cret')) { var b = document.createElement('b'); b.className = 'cret'; p.appendChild(b); } if (!p.querySelector(':scope > .cret2')) { var b2c = document.createElement('b'); b2c.className = 'cret2'; p.appendChild(b2c); } if (!p.querySelector(':scope > .nbl')) { var nb = document.createElement('b'); nb.className = 'nbl'; p.appendChild(nb); } });   /* 12/16 대표 피드백 20: 비암막 빛은 원단이 덮은 자리에만(.nbl, fb1208.css) */
    })();
    if (v._vol) { v._vol(st, ps, col, wideV); setTimeout(function () { if (v._vol && v._va) v._vol.apply(null, v._va); }, 700); }
    if (s.outer) each(v.querySelectorAll('.s-rect2 > .s-pnl'), function (p) { p.style.transform = 'scaleX(' + (S.dOuter ? (wideV ? .15 : .22) : 1) + ')';   /* 겉지 묶음이 창틀 틈까지 덮게(11/14) */ p.style.opacity = S.dOuter && !wideV ? 0 : 1; p.classList.toggle('sh', !!S.dOuter && wideV); });
    v.style.setProperty('--tint', col[2] || 'transparent'); v.style.setProperty('--tinta', col[3] || 0); v.style.setProperty('--tb', col[4] || 1);
    if (col[2] && col[3]) v.style.setProperty('--sat', 1);   /* 11/18: 색감 예시는 원단 채도 낮춤(wsat)을 풀어야 색이 보임 */
  }
  function cColors(t) { return (SIM[t.id] || t).colors; }

  // 방 전체로 보기 ↔ 시공 현장 사진 (커튼·블라인드 공통)
  function addWideBtn(stage, kind) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'widebtn';
    b.onclick = function () { S.wide = S.wide ? 0 : 1; renderCurtain(); renderBlind(); };
    stage.appendChild(b);
    var list = BGROOMS[kind] || [];
    if (list.length > 1) {   // 사진 위 방 버튼(많으면 옆으로 밀어서 봄)
      var g = document.createElement('div'); g.className = 'roomseg'; g.dataset.k = kind; g.setAttribute('role', 'group'); g.setAttribute('aria-label', '방 고르기');
      g.innerHTML = list.map(function (r, i) { return '<button type="button" data-r="' + i + '">' + E(r.name) + '</button>'; }).join('');
      g.onclick = function (e) { var x = e.target.closest('button[data-r]'); if (!x) return; S.bgi[kind] = +x.dataset.r;
        if (kind === 'curtain') renderCurtain(); else renderBlind();
        x.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); };
      stage.appendChild(g);
    }
    return b;
  }
  function wideLabel() { if (typeof cwSync === 'function') cwSync();
    each(document.querySelectorAll('.widebtn'), function (b) { b.textContent = S.wide ? '시공 현장 사진으로 보기' : '방 전체로 보기'; b.setAttribute('aria-pressed', S.wide ? 'true' : 'false'); });
    each(document.querySelectorAll('.roomseg button'), function (b) { var on = +b.dataset.r === S.bgi[b.parentNode.dataset.k]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }

  // ───────── ① 커튼 ─────────
  var cZone = $('cZone');
  // 이중커튼 전용 조작: 겉지·속지를 따로 열고 닫음
  (function () {
    var o = document.createElement('div'); o.id = 'cOps2'; o.className = 'ops2'; o.hidden = true;
    o.innerHTML = '<div class="grp"><b>겉지 (겉커튼)</b><div class="ops two"><button type="button" data-d="o1">◀ ▶<b>겉지 열기</b></button><button type="button" data-d="o0">▶ ◀<b>겉지 닫기</b></button></div></div>' +
      '<div class="grp"><b>속지 (속커튼)</b><div class="ops two"><button type="button" data-d="s1">◀ ▶<b>속지 열기</b></button><button type="button" data-d="s0">▶ ◀<b>속지 닫기</b></button></div></div>';
    $('cOps').parentNode.insertBefore(o, $('cOps').nextSibling);
    o.addEventListener('click', function (e) { var b = e.target.closest('button[data-d]'); if (!b) return; var d = b.dataset.d;
      if (d[0] === 'o') S.dOuter = +d[1]; else S.dSheer = +d[1]; renderCurtain(); refreshConsult(); });
  })();
  function paintCurtain(zone, t, color) {
    zone.className = 'cz' + (t.cls ? ' ' + t.cls : '');
    zone.style.setProperty('--col', color);
    zone.style.setProperty('--op', t.op);
    zone.style.setProperty('--fw', t.fw);
    zone.style.setProperty('--fd', t.fd);
    zone.style.setProperty('--fl', t.fl);
    zone.style.setProperty('--tex', t.tex || 'none');
    // 쉬폰·린넨 = 얇은 원단 사진, 나머지 = 두꺼운 원단 사진
    var texUrl = new URL('img/curtain/tex/' + (/sheerlook|linen/.test(t.cls || '') ? 'sheer' : 'heavy') + '.jpg', location.href).href;
    zone.style.setProperty('--img', 'url("' + texUrl + '")');
  }
  function curtainPose(zone, t, st) {
    var s = C_STATE[st], inner = t.cls === 'double';
    each(zone.querySelectorAll('.pnl.main'), function (p) { p.style.transform = 'scaleX(' + (inner && st === 'half' ? C_STATE.open : s) + ')'; });
    // 속커튼: 열기=열림, 반만 열기=닫힌 채(겉커튼만 열림), 닫기=닫힘
    each(zone.querySelectorAll('.pnl.sheer'), function (p) { p.style.transform = 'scaleX(' + (st === 'open' ? C_STATE.open : 1) + ')'; });
  }
  function renderCurtain() {
    var t = CURTAINS[S.c], sim = SIM[t.id], colors = cColors(t), col = colors[S.cc] || colors[0];
    /* 12/16 대표 피드백 18: 이중커튼 — 열기·반만 열기·닫기 단추와 겉지·속지 상태를 하나로 맞춤(열기=겉지·속지 열림, 반만=겉지 열림·속지 닫힘, 닫기=겉지·속지 닫힘) */
    if (sim && sim.outer) S.cs = S.dOuter ? (S.dSheer ? 'open' : 'half') : 'close';
    var lv = t.levels ? t.levels[S.cl] : null;
    paintCurtain(cZone, t, col[1]);
    if (lv) cZone.style.setProperty('--op', lv[2]);
    $('cLvRow').hidden = !lv;
    if (lv) seg($('cLv'), t.levels.map(function (x) { return x[0]; }), S.cl, function (i) { S.cl = i; if (S.cs === 'open') S.cs = 'close'; renderCurtain(); refreshConsult(); });
    curtainPose(cZone, t, S.cs);
    var cover = S.cs === 'close' ? 1 : S.cs === 'half' ? (t.cls === 'double' ? .2 : .45) : 0;
    $('cDim').style.opacity = (cover * (lv ? lv[1] : t.dark)).toFixed(3);
    if (S.wide) $('cDim').style.opacity = Math.min(+$('cDim').style.opacity, (sim && sim.wdim ? sim.wdim : .2) * (lv ? lv[1] / .56 : 1)).toFixed(3); if (S.wide && lv && S.cs !== 'open') $('cDim').style.opacity = (1 - (1 - $('cDim').style.opacity) * .81).toFixed(3);   /* 암막 3단계 10%씩 더(11/14 2차) */   /* 11/14 암막 3단계 모두 10% 더 어둡게 */ if (S.wide && lv && S.cs !== 'open' && S.cl === 2) $('cDim').style.opacity = (1 - (1 - $('cDim').style.opacity) * .9).toFixed(3); if (S.wide && lv && S.cs !== 'open' && S.cl < 2) $('cDim').style.opacity = (1 - (1 - $('cDim').style.opacity) * (S.cl === 1 ? .765 : .85)).toFixed(3);   /* 11/17 오후: 암막(80~90)은 10% 더 */   /* 11/17: 대표님 — 세미 암막(60~70)·암막(80~90)은 방 밝기 15% 더 낮춤(완전 암막은 그대로) → 단계 사이 차이가 덜 벌어지게 */   /* 100%만 10% 더 */   /* 암막 단계별로 어둡기 차이(100%가 확실히 더 어둡게, 11/14) */   // 방 전체로 보기: 닫아도 방은 살짝만 어둡게(커튼끼리 통일감, 11/14)
    $('cTag').textContent = t.name + (lv ? ' ' + lv[0] : '') + ' · ' + col[0] + ' · ' + C_LABEL[S.cs];
    describe($('cDesc'), t);
    var rc = applyReal($('cStage'), REAL[t.id], R_CURTAIN[S.cs]);
    var sv = simSetup($('cStage'), t.id, sim);
    if (sv) simCurtain(sv, sim, sim.outer ? (S.dSheer ? 'open' : 'close') : S.cs, col, lv ? lv[2] : 1);
    // 11/17(대표님: 린넨 시공 현장 사진을 새 현장으로 교체): 실제 사진 3장(열림·반열림·닫힘)을 그대로 겹쳐 놓고 서서히 바꿈 — 그린 커튼·그린 벽 대신 실제 사진
    (function () { var svp = $('cStage').querySelector('.simv'), ph = svp && svp.querySelector('.s-ph3'), P3 = !S.wide && sim && sim.photo3; if (!svp) return; if (!P3) { if (ph) ph.style.display = 'none'; return; }
      if (!ph) { ph = document.createElement('div'); ph.className = 's-ph3'; ph.innerHTML = '<img data-k="close" alt=""><img data-k="half" alt=""><img data-k="open" alt="">'; svp.appendChild(ph); }
      each(ph.querySelectorAll('img'), function (im) { var k = im.dataset.k, u = absUrl('img/curtain/sim/' + P3[k] + '.jpg'); if (im.src !== u) im.src = u; im.style.opacity = (k === 'close' || (k === 'half' && S.cs !== 'close') || (k === 'open' && S.cs === 'open')) ? 1 : 0; });
      ph.style.display = 'block'; $('cDim').style.opacity = 0; })();
    var dbl = !!(sim && sim.outer);
    $('cOps').hidden = dbl; $('cOps2').hidden = !dbl;
    if (dbl) {
      each($('cOps2').querySelectorAll('button'), function (b) { var d = b.dataset.d; b.classList.toggle('on', d === (S.dOuter ? 'o1' : 'o0') || d === (S.dSheer ? 's1' : 's0')); });
      $('cDim').style.opacity = S.dOuter ? (S.dSheer ? 0 : .04) : (S.wide ? .3 : .5);
      $('cTag').textContent = t.name + ' · 겉지 ' + (S.dOuter ? '열림' : '닫힘') + ' · 속지 ' + (S.dSheer ? '열림' : '닫힘');
    }
    // 11/16 GPT 4차: 방 전체로 보기 감광을 화면 전체 회색 막이 아니라 — 열린 창(창 가운데)과 천장 조명 쪽은 덜 어둡게
    (function () { var dm = $('cDim'), mk = '', rmD = S.wide ? curRoom('curtain') : null, wz = rmD && rmD.blind, cz = rmD && rmD.curtain;
      if (wz && cz) { var hole = S.cs === 'close' && !(dbl && S.dOuter) ? 1 : .25;
        var hrx = wz.width * .5; if (sim && sim.kind === 'curtain' && !sim.soft && !sim.outer && (sim.wdim || 0) >= .4 && S.cs !== 'close') hrx = Math.min(hrx, cz.width * (1 - 1.003 * SIM_C[S.cs]) * .5);   /* 11/16: 암막은 빛이 커튼에 스며들지 않게 — 덜 어두운 구역을 열린 폭 안으로만 */
        /* 11/16 오후: 빛이 들어오는 자리를 원형이 아니라 창문 모양(사각형) 그대로 — 암막·비암막은 커튼이 열린 폭만큼만 */
        var hx0 = wz.left, hx1 = wz.left + wz.width, hy0 = wz.top, hy1 = wz.top + wz.height;
        if (sim && sim.kind === 'curtain' && !sim.soft && !sim.outer && S.cs !== 'close') { var cvD = cz.width * .5015 * SIM_C[S.cs]; hx0 = Math.max(hx0, cz.left + cvD); hx1 = Math.min(hx1, cz.left + cz.width - cvD); }
        var hA = 'rgba(0,0,0,' + hole + ')', hB = 'rgba(0,0,0,' + Math.min(1, hole + .45).toFixed(2) + ')';
        /* 11/16 오후(대표님): 커튼을 닫으면 천장 전체가 밝게 남으면 안 됨 — 닫힘이면 천장도 같이 어둡게(간접등을 켜면 간접등 빛만 내려옴) */
        mk = (hole === 1 ? 'linear-gradient(#000,#000),' : 'linear-gradient(180deg,rgba(0,0,0,.45) 0,rgba(0,0,0,.75) ' + (cz.top * .7).toFixed(1) + '%,#000 ' + cz.top.toFixed(1) + '%),') +
          'linear-gradient(90deg,#000 ' + (hx0 - 5).toFixed(2) + '%,' + hB + ' ' + (hx0 - .6).toFixed(2) + '%,' + hA + ' ' + (hx0 + .3).toFixed(2) + '%,' + hA + ' ' + (hx1 - .3).toFixed(2) + '%,' + hB + ' ' + (hx1 + .6).toFixed(2) + '%,#000 ' + (hx1 + 5).toFixed(2) + '%),' +
          'linear-gradient(180deg,#000 ' + (hy0 - 5).toFixed(2) + '%,rgba(0,0,0,.45) ' + (hy0 - .8).toFixed(2) + '%,transparent ' + (hy0 + .4).toFixed(2) + '%,transparent ' + (hy1 - .4).toFixed(2) + '%,rgba(0,0,0,.45) ' + (hy1 + .8).toFixed(2) + '%,#000 ' + (hy1 + 7).toFixed(2) + '%)'; }
      dm.style.webkitMaskImage = dm.style.maskImage = mk; dm.style.webkitMaskComposite = mk ? 'source-in, source-over' : ''; dm.style.maskComposite = mk ? 'intersect, add' : ''; })();
    $('cColors').closest('.row').classList.toggle('realhide', rc || colors.length < 2);
    mark($('cOps'), 'c', S.cs);
    seg($('cTypes'), CURTAINS.map(function (x) { return x.name; }), S.c, function (i) { S.c = i; S.cc = 0; renderCurtain(); refreshConsult(); });
    swatch($('cColors'), colors, S.cc, function (i) { S.cc = i; renderCurtain(); refreshConsult(); });
  }
  // 간접조명 켜기/끄기 버튼: 커튼(일반·이중커튼)·블라인드 조작 줄에 한 칸씩 추가
  S.cove = 0; S.covek = 0;
  // 조명 색 3가지(블로그: 3000K 전구색 / 4000K 주백색 / 6500K 주광색)
  var COVE_K = [['전구색 3000K', 'k3'], ['주백색 4000K', 'k4'], ['주광색 6500K', 'k6']];
  // 안방 전용: 커튼을 '벽 전체' 또는 '창문만' 가리기(창문이 한쪽으로 치우친 집, 11/14 대표님)
  S.cw = 0;
  function cwSync() {
    var r = curRoom('curtain'), show = !!(S.wide && r && r.curtainWin), b = document.querySelector('#cOps .cwbtn');
    if (!b) return; b.hidden = !show; $('cOps').classList.toggle('five', show); $('cOps').classList.toggle('four', !show);
    each(document.querySelectorAll('.cwbtn'), function (x) { x.classList.toggle('on', !!S.cw); x.querySelector('small').textContent = S.cw ? '창문만' : '벽 전체'; x.hidden = !show; var gp = x.closest('.grp'); if (gp) gp.hidden = !show; });   // 이중커튼 조작판에도 같은 버튼(11/14)
  }
  function coveBtn() { var b = document.createElement('button'); b.type = 'button'; b.className = 'covebtn'; b.innerHTML = '💡<b>간접조명</b><small>끄기</small>'; return b; }
  function coveSync() {
    each(document.querySelectorAll('.covebtn'), function (b) { b.classList.toggle('on', !!S.cove); b.querySelector('small').textContent = S.cove ? COVE_K[S.covek][0] : '꺼짐'; });
    each(document.querySelectorAll('.stage .cove'), function (c) { c.classList.toggle('lit', !!S.cove); c.dataset.k = COVE_K[S.covek][1]; });

  }
  (function () {
    var cwb = document.createElement('button'); cwb.type = 'button'; cwb.className = 'cwbtn'; cwb.hidden = true; cwb.innerHTML = '↔<b>커튼 범위</b><small>벽 전체</small>';
    cwb.onclick = function () { S.cw = S.cw ? 0 : 1; renderCurtain(); refreshConsult(); };
    $('cOps').appendChild(cwb);
    if ($('cOps2')) { var g2 = document.createElement('div'); g2.className = 'grp'; g2.hidden = true; g2.innerHTML = '<b>커튼 범위</b><div class="ops one"></div>'; var cwb2 = cwb.cloneNode(true); cwb2.onclick = cwb.onclick; g2.lastChild.appendChild(cwb2); $('cOps2').appendChild(g2); }
    var c1 = coveBtn(); $('cOps').appendChild(c1); $('cOps').classList.add('four');
    var g = document.createElement('div'); g.className = 'grp'; g.innerHTML = '<b>간접조명</b><div class="ops one"></div>'; g.lastChild.appendChild(coveBtn());
    if ($('cOps2')) $('cOps2').appendChild(g);
    var bl = $('bOps').querySelector('[data-b=td]'); $('bOps').insertBefore(coveBtn(), bl);
    // 원단(블라인드)·색상(커튼) 줄 아래에 '조명 색' 줄 추가
    function kRow(after) { var r = document.createElement('div'); r.className = 'row'; r.innerHTML = '<b>조명 색</b><div class="seg covek"></div>'; after.parentNode.insertBefore(r, after.nextSibling); }
    // 누를 때마다: 꺼짐 → 전구색 → 주백색 → 주광색 → 꺼짐 (11/14 대표님: 색 줄 따로 두지 않음)
    // 간접조명 안내(블로그 '데코인홈 간접조명 런칭 안내' 내용): 커튼·블라인드 설명 바로 아래, 모든 제품 공통
    var CN = '<b>💡 데코인홈 간접조명</b><br>커튼박스 안에서 은은하게 빛을 더하는 간접조명입니다.' +
      '<br>• 커튼 위에서 아래로 빛이 퍼집니다.' +
      '<br>• 조명을 켜고 끄며 분위기를 비교할 수 있습니다.' +
      '<br>• 3가지 빛 색으로 바꿀 수 있어 공간과 분위기에 맞춰 연출 가능';
    each([$('cDesc'), $('bDesc')], function (d) { var p = document.createElement('p'); p.className = 'desc cnote'; p.innerHTML = CN; d.parentNode.insertBefore(p, d.nextSibling); });    document.addEventListener('click', function (e) { if (!e.target.closest('.covebtn')) return; if (!S.cove) { S.cove = 1; S.covek = 0; } else if (S.covek < COVE_K.length - 1) S.covek++; else S.cove = 0; coveSync(); });
    coveSync();
  })();
  $('cOps').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-c]'); if (!b) return;
    S.cs = b.dataset.c; { var sm = SIM[CURTAINS[S.c].id]; if (sm && sm.outer) { S.dOuter = S.cs === 'close' ? 0 : 1; S.dSheer = S.cs === 'open' ? 1 : 0; } } renderCurtain(); refreshConsult();
  });

  // ───────── ② 블라인드 ─────────
  var bZone = $('bZone'), motorTimer = 0;
  function buildSlats(n) {
    var box = bZone.querySelector('.slats');
    if (box.childElementCount !== n) box.innerHTML = new Array(n + 1).join('<i></i>');
  }
  function renderBlind(moved) {
    var t = BLINDS[S.b], bcols = bColors(t), col = bcols[S.bc] || bcols[0], mode = Math.min(S.bl, t.modes.length - 1), bo = !!(t.boTrans && S.bf);
    bZone.className = 'bz ' + t.id + ' ' + t.kind + (t.kind === 'venetian' ? ' venetian' : '') + (t.motor ? ' motorized' : '') + (t.kind !== 'venetian' && mode > 0 ? ' shade' : '') + (bo ? ' bo' : '');
    bZone.style.setProperty('--col', col[1]);
    bZone.style.setProperty('--col2', col[2]);
    if (t.kind === 'venetian') {
      buildSlats(t.n);
      var wood = t.id === 'wood';
      bZone.style.setProperty('--slat', wood ? 'repeating-linear-gradient(90deg,rgba(0,0,0,.05) 0 2px,transparent 2px 9px),' + col[1] : 'linear-gradient(90deg,rgba(255,255,255,.25),rgba(255,255,255,0) 40%,rgba(255,255,255,.2)),' + col[1]);
      each(bZone.querySelectorAll('.slats i'), function (s, k) {
        s.style.transform = 'rotateX(' + t.angles[mode] + 'deg)';
        // 믹스: 슬랫 3장마다 1장을 다른 색으로
        if (col[3] && k >= Math.floor(t.n * .75)) s.style.setProperty('--slat', (wood ? 'repeating-linear-gradient(90deg,rgba(0,0,0,.05) 0 2px,transparent 2px 9px),' : '') + col[3]); else s.style.removeProperty('--slat');
      });
    }
    var p = B_POS[S.bp], td = t.topdown && S.td ? .45 : 0;
    bZone.style.setProperty('--td', (td * 100) + '%');
    if (td) p = 1 - td;   // 덮는 비율(밝기 계산용)
    bZone.querySelector('.fab').style.transform = 'translateY(' + (td ? 0 : -(1 - p) * 100) + '%)';
    var tr = bo ? t.boTrans[mode] : t.trans[mode];
    $('bDim').style.opacity = (p * (1 - tr) * (bo ? .78 : .62)).toFixed(3);
    $('bTag').textContent = t.name + (bo ? ' (암막)' : '') + ' · ' + col[0] + ' · ' + (td ? '원코드 탑다운' : B_LABEL[S.bp]);
    // 원단: 일반 / 암막 (콤비·허니콤·롤스크린)
    $('bFabRow').hidden = !t.boTrans;
    if (t.boTrans) seg($('bFabs'), ['일반 원단', '암막 원단'], S.bf, function (i) { S.bf = i; if (S.bp === 'up') S.bp = 'down'; renderBlind(false); refreshConsult(); });
    $('bLight').textContent = t.modes[mode];
    // 채광 조절이 없는 제품(롤스크린)은 버튼을 숨김
    var noLight = t.modes.length < 2;
    $('bOps').querySelector('[data-b=light]').hidden = noLight;
    var tdBtn = $('bOps').querySelector('[data-b=td]');
    tdBtn.hidden = !t.topdown; $('bTd').textContent = td ? '윗부분 열림' : '';
    $('bOps').style.setProperty('--n', 4 + (noLight ? 0 : 1) + (t.topdown ? 1 : 0));
    describe($('bDesc'), t, true);
    $('bNote').hidden = !(t.id === 'wood' || t.id === 'aluminum');
    var rb = applyReal($('bStage'), REAL[t.id], td ? R_BLIND.mid : R_BLIND[S.bp]);
    var bsim = SIM[bSimId(t)], bv = simSetup($('bStage'), bSimId(t), bsim && bsim.kind === 'blind' ? bsim : null);
    S.shade = bo || /차광|빛 줄임|닫힘/.test(t.modes[mode] || '');
    if (bv) { simBlind(bv, bsim, B_POS[S.bp], mode, td, col); rb = bcols.length < 2;
      var wg = $('bStage').querySelector('.wglow'), gp = td ? 1 - td : B_POS[S.bp];
      // 일반 원단(콤비·허니콤·롤스크린·전동)은 암막이 아니라 내리면 창 면적만큼 빛이 비쳐 보임(11/14 대표님 참고 사진)
      var fab = !bo && /^(combi|honeycomb|roll)$/.test(t.kind);
      if (wg) { wg.classList.toggle('fab', fab); wg.classList.toggle('rim', bo || t.kind === 'venetian');   /* 우드·알루미늄: 날개가 빛을 막으니 창틀 테두리 빛만 */ var bgW = (($('bStage').querySelector('.simv') || {}).dataset || {}).bg; wg.style.opacity = gp > 0 ? (S.wide && t.kind === 'combi' && !bo && bgW ? (!S.shade && !S.bf ? .58 : .74) : .9)   /* 11/16 오후: 콤비 투광·차광 톤 차이가 너무 커서 둘을 중간 쪽으로(투광 .4→.58, 차광 .9→.74) */ : 0;   /* 11/16 오후: 콤비 투광은 창 빛 번짐을 줄여 망사 줄이 더 비쳐 보이게 — 34평 A 확인 후 모든 방에 적용 */   // 내리면 블라인드 종류 상관없이 우드와 같은 창틀 빛 테두리(11/14)   // 암막 원단: 원단은 막고 창틀 테두리로만 빛이 샘
        each(wg.querySelectorAll('b'), function (e) { e.style.top = (td ? td * 100 : 0) + '%'; e.style.height = (gp * 100) + '%'; }); }
      $('bDim').style.opacity = ((td ? 1 - td : B_POS[S.bp]) * (bo ? (bsim.alt && !bsim.slat && mode === 0 ? .04 : .2) : 0) + (S.shade ? (bo ? .55 : .15) * (td ? 1 - td : B_POS[S.bp]) : 0)).toFixed(3);   // 암막 원단 차광은 20% 더 어둡게(11/14)
      if (fab && !S.shade) $('bDim').style.opacity = (+$('bDim').style.opacity + .14 * (td ? 1 - td : B_POS[S.bp])).toFixed(3); if (td) $('bDim').style.opacity = (+$('bDim').style.opacity * .6).toFixed(3); if (td && bo) $('bDim').style.opacity = Math.max(0, 1 - (1 - $('bDim').style.opacity) * 1.1).toFixed(3); if (t.kind === 'combi' && !bo) $('bDim').style.opacity = Math.max(0, 1 - (1 - $('bDim').style.opacity) * 1.1).toFixed(3); if (t.kind === 'combi' && bo && mode === 0) { $('bDim').style.opacity = Math.max(0, 1 - (1 - $('bDim').style.opacity) * 1.15).toFixed(3); if ((($('bStage').querySelector('.simv') || {}).dataset || {}).bg === 'master') $('bDim').style.opacity = Math.min(+$('bDim').style.opacity, .4).toFixed(3);   /* 안방: 망사 줄로 밖이 보이게 하면서 방도 덜 어둡게(시야 확보) */ }   /* 11/17 저녁: 대표님 — 콤비 암막도 투광이면 방 밝기 15% 더 */   /* 11/17 저녁: 대표님 — 콤비 일반 원단은 암막이 아니라 방이 더 밝아야 함(방 밝기 10% 더) */   /* 11/17 저녁: 대표님 — 암막 원단이어도 탑다운이면 위로 빛이 드니 방 밝기 10% 더 */   /* 11/17: 대표님 — 원코드 탑다운은 빛이 위에서 들어와 중간 높이보다 밝아야 함(방 20% 더 밝게) */ }   // 차광으로 내리면 방 전체 약 20% 어둡게(11/14)
    $('bStage').classList.toggle('motorslow', !!t.motor);
    $('bColors').closest('.row').classList.toggle('realhide', rb);
    mark($('bOps'), 'b', td ? 'td' : S.bp);
    // 전동: 모터 작동 표시 (반복해서 눌러도 타이머를 새로 잡아 꼬이지 않게)
    clearTimeout(motorTimer);
    if (t.motor && moved) {
      bZone.classList.add('running'); $('bBadge').hidden = false;
      motorTimer = setTimeout(function () { bZone.classList.remove('running'); $('bBadge').hidden = true; }, 3200);
    } else { bZone.classList.remove('running'); $('bBadge').hidden = true; }
    seg($('bTypes'), BLINDS.map(function (x) { return x.name; }), S.b, function (i) { S.b = i; S.bc = 0; S.bf = 0; S.td = 0; S.bp = 'down'; var sm = SIM[BLINDS[i].sim || BLINDS[i].id]; S.bl = sm && sm.slat ? BLINDS[i].modes.length - 1 : 0; renderBlind(); refreshConsult(); });
    swatch($('bColors'), bcols, S.bc, function (i) { S.bc = i; renderBlind(); refreshConsult(); });
  }
  $('bOps').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-b]'); if (!b) return;
    var t = BLINDS[S.b];
    if (b.dataset.b === 'light' && REAL[t.id]) {
      S.bp = S.bp === 'down' ? 'up' : 'down'; renderBlind(true);   // 실제 사진: 날개 닫힘 ↔ 열림
    } else if (b.dataset.b === 'light') {
      S.bl = (Math.min(S.bl, t.modes.length - 1) + 1) % t.modes.length;
      if (S.bp === 'up') S.bp = 'down';                // 올려 둔 상태면 내려서 채광 차이가 보이게
      renderBlind(false);
    } else if (b.dataset.b === 'td') {
      S.td = S.td ? 0 : 1; S.bp = 'down'; renderBlind(true);
    } else {
      var moved = S.bp !== b.dataset.b || S.td; S.td = 0; S.bp = b.dataset.b; renderBlind(moved);
    }
    refreshConsult();
  });

  // ───────── 사진 넘기기 (전시실·크게 보기 공통) ─────────
  function Slider(view, track, prev, next, cnt, onChange) {
    var me = { i: 0, n: 0 };
    function go(i, quiet) {
      me.i = Math.max(0, Math.min(me.n - 1, i)); track.style.transform = 'translateX(' + (-me.i * 100) + '%)';
      prev.disabled = me.i <= 0; next.disabled = me.i >= me.n - 1;
      cnt.textContent = me.n ? (me.i + 1) + ' / ' + me.n : ''; cnt.hidden = me.n < 2;
      prev.hidden = next.hidden = me.n < 2;
      // 보이는 사진과 옆 사진만 불러오기
      each(track.querySelectorAll('img[data-src]'), function (im) { var k = +im.closest('.slide').dataset.k; if (Math.abs(k - me.i) <= 1) { im.src = im.dataset.src; im.removeAttribute('data-src'); } });
      if (!quiet && onChange) onChange(me.i);
    }
    me.go = go;
    me.set = function (html, n, start) { track.innerHTML = html; me.n = n; go(start || 0, true); };
    prev.onclick = function () { go(me.i - 1); };
    next.onclick = function () { go(me.i + 1); };
    // 손가락·마우스로 밀기
    var x0 = null, y0 = 0, dx = 0, w = 1, horiz = null, pid = null;
    view.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button') || me.n < 2) return;
      x0 = e.clientX; y0 = e.clientY; dx = 0; horiz = null; pid = e.pointerId; w = view.clientWidth || 1;
    });
    view.addEventListener('pointermove', function (e) {
      if (x0 == null || e.pointerId !== pid) return;
      var mx = e.clientX - x0, my = e.clientY - y0;
      if (horiz == null && (Math.abs(mx) > 6 || Math.abs(my) > 6)) { horiz = Math.abs(mx) > Math.abs(my); if (horiz) { try { view.setPointerCapture(pid); } catch (er) {} track.classList.add('drag'); } }
      if (!horiz) return;
      dx = mx; var edge = (me.i === 0 && dx > 0) || (me.i === me.n - 1 && dx < 0) ? .35 : 1;
      track.style.transform = 'translateX(calc(' + (-me.i * 100) + '% + ' + (dx * edge) + 'px))';
    });
    function end(e) {
      if (x0 == null || (e && e.pointerId !== pid)) return;
      track.classList.remove('drag');
      if (horiz && Math.abs(dx) > Math.min(60, w * .15)) go(me.i + (dx < 0 ? 1 : -1)); else go(me.i, true);
      x0 = null; horiz = null;
    }
    view.addEventListener('pointerup', end); view.addEventListener('pointercancel', end);
    return me;
  }

  // ───────── ③ 실제 시공 전시실 ─────────
  var PHOTO_CACHE = {};
  function probe(base, max, cb) {      // base-1.jpg, base-2.jpg … 처음 없는 번호에서 멈춤
    if (PHOTO_CACHE[base]) return cb(PHOTO_CACHE[base]);
    var found = [], n = 1;
    (function step() {
      if (n > max) return done();
      var im = new Image(), src = base + '-' + n + '.jpg';
      im.onload = function () { found.push(src); n++; step(); };
      im.onerror = done;
      im.src = src;
    })();
    function done() { PHOTO_CACHE[base] = found; cb(found); }
  }
  var gal = Slider($('gView'), $('gTrack'), $('gPrev'), $('gNext'), $('gCnt'), function (i) { S.idx = i; galCaption(); markThumb(); refreshConsult(); });
  var galPhotos = [], galToken = 0;
  function galKey() { var r = ROOMS[S.room]; return r.id + '/' + r.items[S.prod]; }
  function galCaption() {
    var r = ROOMS[S.room], pid = r.items[S.prod];
    if (!galPhotos.length) { $('gCap').textContent = r.name + ' 전시실 · ' + PNAME[pid] + ' — 시공 사진 준비 중'; return; }
    var key = galKey() + '-' + (S.idx + 1), c = (CFG.CAPTIONS || {})[key];
    $('gCap').textContent = r.name + ' 전시실 · ' + PNAME[pid] + (c ? ' — ' + c : ' — 데코인홈 실제 시공');
  }
  function markThumb() { each($('gThumbs').querySelectorAll('button'), function (b) { b.classList.toggle('on', +b.dataset.i === S.idx); }); var on = $('gThumbs').querySelector('.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  function renderGallery() {
    var r = ROOMS[S.room];
    $('gRooms').hidden = ROOMS.length < 2;
    seg($('gRooms'), ROOMS.map(function (x) { return x.name + ' 전시실'; }), S.room, function (i) { S.room = i; S.prod = 0; S.space = ROOMS[i].name; renderSpace(); renderGallery(); refreshConsult(); });
    seg($('gProds'), r.items.map(function (id) { return PNAME[id]; }), S.prod, function (i) { S.prod = i; renderGallery(); refreshConsult(); });
    var key = galKey(), my = ++galToken, path = (window.DECO_SRV_BASE || '') + 'img/curtain/gallery/' + key;   // v145: 전시실 사진은 데코인홈 서버에서
    gal.set('<div class="slide"><span class="loading">사진을 불러오는 중…</span></div>', 1);
    $('gFull').hidden = true; $('gThumbs').innerHTML = '';
    probe(path, CFG.MAX_PHOTOS || 12, function (list) {
      if (my !== galToken) return;                      // 그 사이 다른 것을 골랐으면 무시
      galPhotos = list; S.idx = 0;
      if (!list.length) {
        gal.set('<div class="slide"><span class="loading">준비된 사진이 없습니다.</span></div>', 1);
        if (window.DECO_SRV_BASE) { var ping = new Image(); ping.onload = function () { if (my === galToken) $('gCap').textContent = r.name + ' 전시실 · ' + PNAME[r.items[S.prod]] + ' — 이 제품 시공 사진은 준비 중입니다'; };   // v145: 서버가 꺼졌는지 / 사진이 없는지 구분
          ping.onerror = function () { if (my === galToken) gal.set('<div class="slide"><span class="loading">시공 사진 서버에 연결되지 않았어요. 잠시 뒤 다시 열어 주세요. · 상담 010-9582-2143</span></div>', 1); };
          ping.src = window.DECO_SRV_BASE + 'ours/modelhouse20-c/small/bg-site/living-34a.jpg?ping=' + Date.now(); }
      } else {
        gal.set(list.map(function (src, k) { return '<div class="slide" data-k="' + k + '"><img data-src="' + E(src) + '" alt="' + E(r.name + ' ' + PNAME[r.items[S.prod]] + ' 시공 사진 ' + (k + 1)) + '" decoding="async"></div>'; }).join(''), list.length);
    $('gThumbs').innerHTML = list.length > 1 ? list.map(function (src, k) {
      var size = /^\/modelhouse\/(?:staff|e)\//.test(location.pathname) && /^img\/curtain\/(?:gallery|compare)\//.test(src)
        ? ' srcset="' + E(src) + '?preview=tile 1x"' : '';
      return '<button type="button" data-i="' + k + '" aria-label="' + (k + 1) + '번째 사진"><img loading="lazy" decoding="async"' + size + ' src="' + E(src) + '" alt=""></button>';
    }).join('') : '';
        $('gFull').hidden = false;
      }
      galCaption(); markThumb(); refreshConsult();
    });
  }
  window.ModelhouseA?.gallery(Slider, ROOMS_BG);
  $('gThumbs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) gal.go(+b.dataset.i); });
  // 크게 보기
  var lb = Slider($('lb'), $('lbTrack'), $('lbPrev'), $('lbNext'), $('lbCnt'), function (i) { gal.go(i); });
  $('gFull').onclick = function () {
    if (!galPhotos.length) return;
    lb.set(galPhotos.map(function (src, k) { return '<div class="slide" data-k="' + k + '"><img data-src="' + E(src) + '" alt="시공 사진 크게 보기 ' + (k + 1) + '"></div>'; }).join(''), galPhotos.length, gal.i);
    $('lb').hidden = false; document.body.style.overflow = 'hidden';
  };
  function closeLb() { $('lb').hidden = true; document.body.style.overflow = ''; }
  $('lbX').onclick = closeLb;
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeLb(); closeSheet(); }
    if (!$('lb').hidden) { if (e.key === 'ArrowLeft') lb.go(lb.i - 1); if (e.key === 'ArrowRight') lb.go(lb.i + 1); }
    else if (S.view === 'gallery' && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) { if (e.key === 'ArrowLeft') gal.go(gal.i - 1); if (e.key === 'ArrowRight') gal.go(gal.i + 1); }
  });

  // ───────── ④ 시공 전·후 비교 (제품별 · 거실) ─────────
  // 실제 사진: img/curtain/compare/<제품>-before.jpg + <제품>-after.jpg 를 올리면 그 사진이 나오고,
  // 없으면 같은 거실 사진에 가상 제품을 얹은 '체험용 예시'를 보여 줌
  var K_PRODS = ['chiffon', 'linen', 'blackout', 'double', 'wood', 'combi', 'aluminum', 'roller'];
  var PAIR = {}, ba = $('ba'), baR = $('baRange');
  function findPair(id, cb) {
    if (id in PAIR) return cb(PAIR[id]);
    var b = 'img/curtain/compare/' + id + '-before.jpg', a = 'img/curtain/compare/' + id + '-after.jpg', ok = 0, bad = 0;
    [b, a].forEach(function (src) { var im = new Image(); im.onload = function () { ok++; chk(); }; im.onerror = function () { bad++; chk(); }; im.src = src; });
    function chk() { if (ok + bad < 2) return; PAIR[id] = bad ? null : { before: b, after: a, cap: (CFG.COMPARE_CAPTIONS || {})[id] }; cb(PAIR[id]); }
  }
  function byId(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function setPos(v) { v = Math.max(0, Math.min(100, +v)); baR.value = v; ba.style.setProperty('--pos', v + '%'); }
  var kToken = 0;
  function renderCompare() {
    var id = K_PRODS[S.kc], my = ++kToken;
    seg($('kCases'), K_PRODS.map(function (x) { return PNAME[x]; }), S.kc, function (i) { S.kc = i; renderCompare(); refreshConsult(); });
    if (window.DecoModelComparison) {
      window.DecoModelComparison.product(id, PNAME[id], SIM[id], setPos);
      return;
    }
    findPair(id, function (pair) {
      if (my !== kToken) return;
      var bImg = $('baB'), aImg = $('baAimg'), dc = $('baDemo'), db = $('baDemoB'); aImg.style.filter = (!pair && id === 'blackout') ? 'brightness(.34)' : '';   /* 11/17: 대표님 — 암막 전·후 비교의 AFTER 는 암실(암막 80~90% 단계 밝기, 현장 사진 모드와 같은 값) */
      dc.hidden = db.hidden = true;
      if (pair) {
        bImg.onload = function () { if (bImg.naturalWidth) ba.style.aspectRatio = bImg.naturalWidth + '/' + bImg.naturalHeight; };
        bImg.src = pair.before; aImg.src = pair.after;
        $('kCap').textContent = '거실 · ' + PNAME[id] + (pair.cap ? ' — ' + pair.cap : '') + ' — 데코인홈 실제 시공 전·후';
      } else {
        if (SIM[id]) {   // 체험 화면과 같은 실제 시공 사진으로 비교
          var sm = SIM[id]; bImg.onload = null;
          var CX = { wood: ['wood-cmp-before', 'wood-cmp-after'], blackout: [null, 'blackout-closed'], linen: ['linen3-open', 'linen3-close'] }[id] || [];   /* 11/17: 린넨 — BEFORE 에 안마의자가 지워져 있던 것(열린 사진 + 안마의자 합친 사진), AFTER 는 실제 시공 사진 */
          bImg.src = 'img/curtain/sim/' + (CX[0] || id + '-open') + '.jpg';
          aImg.src = 'img/curtain/sim/' + (CX[1] || (sm.outer ? sm.outer.img : (sm.kind === 'curtain' ? (sm.closeImg || id) : (sm.fgImg && sm.fgImg !== id + '-open' ? sm.fgImg : id)))   /* 11/17: 대표님 — 커튼은 AFTER 가 '닫힌 사진'이어야 함(가구 누끼용 -fg 사진이 나오던 것) */) + '.jpg';
          ba.style.aspectRatio = String(sm.ratio);
          $('kCap').innerHTML = '거실 · <b>' + E(PNAME[id]) + '</b> — AFTER는 데코인홈 실제 시공 사진입니다. <small>BEFORE는 같은 현장에서 제품을 걷어 낸 모습이며, 일부는 합성한 화면입니다.</small>';
          setPos(50); refreshConsult(); return;
        }
        var conf = BG.curtain || {}, ct = byId(CURTAINS, id), bt = byId(BLINDS, id);
        bImg.onload = null; bImg.src = aImg.src = conf.src || 'img/living-cove.jpg';
        ba.style.aspectRatio = String(conf.ratio || 1200 / 676);
        if (ct) {
          dc.hidden = false; place(dc, conf.zone);
          if (!dc.childElementCount) dc.innerHTML = cZone.innerHTML;
          paintCurtain(dc, ct, ct.colors[0][1]); dc.className += ' demo-cz';
          if (ct.levels) dc.style.setProperty('--op', ct.levels[1][2]);
          curtainPose(dc, ct, ct.id === 'blackout' || ct.id === 'double' ? 'half' : 'close');
        } else if (bt) {
          var bz = BG.blind || {};
          db.hidden = false; place(db, bz.zone);
          db.innerHTML = bZone.innerHTML.replace(/ id="[^"]*"/g, '');
          db.className = 'bz ' + bt.id + ' ' + bt.kind + (bt.kind === 'venetian' ? ' venetian' : '');
          db.style.setProperty('--col', bt.colors[0][1]); db.style.setProperty('--col2', bt.colors[0][2]);
          db.style.removeProperty('--td');
          db.querySelector('.fab').style.transform = 'translateY(0)';
          if (bt.kind === 'venetian') {
            db.querySelector('.slats').innerHTML = new Array(bt.n + 1).join('<i></i>');
            db.style.setProperty('--slat', (bt.id === 'wood' ? 'repeating-linear-gradient(90deg,rgba(0,0,0,.05) 0 2px,transparent 2px 9px),' : 'linear-gradient(90deg,rgba(255,255,255,.25),rgba(255,255,255,0) 40%,rgba(255,255,255,.2)),') + bt.colors[0][1]);
            each(db.querySelectorAll('.slats i'), function (s) { s.style.transform = 'rotateX(' + bt.angles[1] + 'deg)'; });
          }
        }
        $('kCap').innerHTML = '※ <b>체험용 예시</b>입니다 — 같은 거실 사진에 가상 ' + E(PNAME[id]) + '을(를) 얹은 화면이며 실제 시공 전·후 사진이 아닙니다.<br><small>실제 사진 등록 위치: <code>img/curtain/compare/' + id + '-before.jpg</code> + <code>' + id + '-after.jpg</code></small>';
      }
      setPos(50);
      refreshConsult();
    });
  }  baR.addEventListener('input', function () { setPos(baR.value); });
  // 사진 아무 곳이나 눌러 끌어도 움직이도록 (마우스·터치 공통)
  (function () {
    if (window.ModelhouseA?.compare(ba, baR, setPos)) return;
    var on = false, x0 = 0, y0 = 0, decided = false, pid = null;
    function at(e) { var r = ba.getBoundingClientRect(); setPos((e.clientX - r.left) / r.width * 100); }
    ba.addEventListener('pointerdown', function (e) {
      on = true; pid = e.pointerId; x0 = e.clientX; y0 = e.clientY;
      decided = e.pointerType === 'mouse';
      if (decided) { try { ba.setPointerCapture(pid); } catch (er) {} at(e); e.preventDefault(); }
    });
    ba.addEventListener('pointermove', function (e) {
      if (!on || e.pointerId !== pid) return;
      if (!decided) {
        var mx = Math.abs(e.clientX - x0), my = Math.abs(e.clientY - y0);
        if (mx < 5 && my < 5) return;
        if (my > mx) { on = false; return; }          // 세로로 밀면 화면 스크롤
        decided = true; try { ba.setPointerCapture(pid); } catch (er) {}
      }
      at(e);
    });
    function up(e) { if (on && e.pointerId === pid && !decided && e.type === 'pointerup') at(e); on = false; }
    ba.addEventListener('pointerup', up); ba.addEventListener('pointercancel', up);
  })();

  // ───────── 상담 연결 (기존 e모델하우스와 같은 전화·문자 방식) ─────────
  var SET = (window.DECO && window.DECO.settings) ? window.DECO.settings() : {};
  var PHONE = String(SET.phone || '010-5854-2143'), TEL = PHONE.replace(/[^\d]/g, ''),
      CALL = '1566-2143', CALL_TEL = '15662143',   // 데코인홈 전화 상담 대표번호
      IOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
  var VIEW_NAME = { curtain: '커튼 체험', blind: '블라인드 체험', gallery: '실제 시공 전시실', compare: '시공 전·후 비교' };
  function interest(view) {
    view = view || S.view;
    if (view === 'curtain') { var t = CURTAINS[S.c]; return t.name + (t.levels ? ' ' + t.levels[S.cl][0] : '') + ' (' + (cColors(t)[S.cc] || cColors(t)[0])[0] + ')'; }
    if (view === 'blind') { var b = BLINDS[S.b]; return b.name + (b.boTrans && S.bf ? ' 암막' : '') + ' (' + (bColors(b)[S.bc] || bColors(b)[0])[0] + ')'; }
    if (view === 'gallery') { var r = ROOMS[S.room]; return PNAME[r.items[S.prod]] + ' — ' + r.name + ' 전시실' + (galPhotos.length ? ' 사진 ' + (S.idx + 1) + '번' : ''); }
    if (view === 'compare') { var kid = K_PRODS[S.kc]; return PNAME[kid] + (PAIR[kid] ? ' (전·후 비교)' : ' (전·후 비교 예시)'); }
    return '';
  }
  // ── 고른 제품 목록: 마음에 드는 제품을 여러 개 담아 한 번에 견적·상담 요청 (이 기기에만 저장) ──
  var PICK_KEY = 'dih-curtain-picks', PICKS = [];
  try { PICKS = JSON.parse(localStorage.getItem(PICK_KEY) || '[]'); if (!Array.isArray(PICKS)) PICKS = []; } catch (e) { PICKS = []; }
  function savePicks() { try { localStorage.setItem(PICK_KEY, JSON.stringify(PICKS)); } catch (e) {} }
  function pickList() { return PICKS.length ? PICKS : [interest()]; }      // 담은 것이 없으면 지금 보는 제품 하나
  function message(extra) {
    var L = pickList();
    return ['[커튼·블라인드 체험관 견적·상담 요청]', '고른 제품 (' + L.length + '개)'].concat(L.map(function (x, i) { return (i + 1) + '. ' + x; }))
      .concat(['공간: ' + S.space]).concat(extra || []).concat(['견적과 상담 부탁드립니다.']).join('\n');
  }
  function smsHref(t) { return 'sms:' + TEL + (IOS ? '&' : '?') + 'body=' + encodeURIComponent(t); }
  each(document.querySelectorAll('.consult'), function (box) {
    box.innerHTML = '<div class="now"><span>지금 보는 제품<b class="it"></b></span><button type="button" class="add" data-act="add"></button></div>' +
      '<div class="picks"><p class="ph2">고른 제품 목록 <b class="pn"></b><button type="button" class="clr" data-act="clear">모두 지우기</button></p><ul class="pl"></ul>' +
      '<p class="pe">아직 담은 제품이 없습니다. 마음에 드는 제품에서 <b>「＋ 목록에 담기」</b>를 눌러 모아 보세요.</p></div>' +
      '<div class="btns"><button type="button" class="main" data-act="sheet">💛 고른 제품 견적·상담 요청</button>' +
      '<a class="tel" href="tel:' + CALL_TEL + '">📞 전화 상담</a><a class="sms" href="#">💬 문자 상담</a></div>';
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b) return;
      var act = b.dataset.act, cur = interest(box.dataset.from);
      if (act === 'sheet') return openSheet();
      if (act === 'add') { var k = PICKS.indexOf(cur); if (k < 0) PICKS.push(cur); else PICKS.splice(k, 1); }
      if (act === 'del') PICKS.splice(+b.dataset.i, 1);
      if (act === 'clear') PICKS = [];
      savePicks(); refreshConsult();
    });
  });
  function refreshConsult() {
    each(document.querySelectorAll('.consult'), function (box) {
      var v = box.dataset.from, cur = interest(v), has = PICKS.indexOf(cur) >= 0, add = box.querySelector('.add');
      box.querySelector('.it').textContent = cur;
      add.textContent = has ? '✓ 담았습니다' : '＋ 목록에 담기'; add.classList.toggle('on', has);
      box.querySelector('.pn').textContent = PICKS.length ? PICKS.length + '개' : '';
      box.querySelector('.pl').innerHTML = PICKS.map(function (x, i) { return '<li><span>' + (i + 1) + '. ' + E(x) + '</span><button type="button" data-act="del" data-i="' + i + '" aria-label="목록에서 빼기">✕</button></li>'; }).join('');
      box.querySelector('.pe').hidden = PICKS.length > 0; box.querySelector('.clr').hidden = PICKS.length < 2;
      if (v === S.view) box.querySelector('.sms').href = smsHref(message());
    });
    if (!$('sheet').hidden) fillSheet();
  }
  function sheetExtra() {
    function v(id) { return $(id).value.trim(); }
    return [v('shNm') ? '성함: ' + v('shNm') : '', v('shAd') ? '사는 곳: ' + v('shAd') : '', v('shWh') ? '희망 시기: ' + v('shWh') : '', v('shTm') ? '통화 편한 시간: ' + v('shTm') : '', v('shMemo') ? '메모: ' + v('shMemo') : ''].filter(Boolean);
  }
  function fillSheet() { var L = pickList(); $('shT').textContent = '고른 제품 견적·상담 요청';
    $('shPick').textContent = '고른 제품 (' + L.length + '개)\n' + L.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n') + '\n공간: ' + S.space; }
  function openSheet() { fillSheet(); $('shMsg').textContent = ''; $('sheet').hidden = false; document.body.style.overflow = 'hidden'; setTimeout(function () { $('shNm').focus(); }, 50); }
  function closeSheet() { $('sheet').hidden = true; if ($('lb').hidden) document.body.style.overflow = ''; }
  $('shX').onclick = closeSheet;
  $('sheet').addEventListener('click', function (e) { if (e.target === $('sheet')) closeSheet(); });
  $('shSms').onclick = function () {
    this.href = smsHref(message(sheetExtra()));
    $('shMsg').className = 'msg'; $('shMsg').textContent = '문자 창이 열리면 「보내기」를 눌러 주세요. 문자 창이 안 열리면 ' + CALL + ' 으로 전화 주세요.';
  };
  $('shCopy').onclick = function () {
    var t = message(sheetExtra()), m = $('shMsg');
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { m.className = 'msg'; m.textContent = '복사했습니다. 카카오톡·문자에 붙여넣어 보내 주세요.'; }, function () { m.className = 'msg'; m.textContent = t; });
  };

  // ───────── 우리 집 공간 ─────────
  function renderSpace() { var i = SPACES.indexOf(S.space); seg($('spaceSeg'), SPACES, i, function (k) { S.space = SPACES[k]; renderSpace(); refreshConsult(); }); }

  // 메신저의 작은 화면에서만 축소본을 고른다. 확대 창은 src의 원본을 사용한다.
  function sceneImage(image, src) {
    if (window.ModelhouseC?.sceneImage(image, src)) return;
    var staffPage = /^\/modelhouse\/(?:staff|e)\//.test(location.pathname);
    if (staffPage) {
      const preloadedRoom = image.matches('#cStage .s-base') && src === 'img/curtain/bg-site/living-34a.jpg';
      image.loading = preloadedRoom ? 'eager' : 'lazy';
      image.fetchPriority = preloadedRoom ? 'high' : 'auto';
      image.decoding = 'async';
      if (matchMedia('(max-width: 760px)').matches && /^img\/curtain\/bg-site\/[a-z\d_/-]+\.jpg$/i.test(src))
        image.srcset = src + '?preview=scene 1x';
      else image.removeAttribute('srcset');
    }
    image.src = src;
  }

  // ───────── 화면 전환 (주소 #curtain #blind #gallery #compare) ─────────
  var VIEWS = ['curtain', 'blind', 'gallery', 'compare'], started = {};
  function show(v, push) {
    if (VIEWS.indexOf(v) < 0) v = 'curtain';
    S.view = v;
    each(document.querySelectorAll('[data-panel]'), function (p) { p.hidden = p.dataset.panel !== v; });
    each(document.querySelectorAll('[data-go]'), function (b) { var on = b.dataset.go === v; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    if (!started[v]) { started[v] = 1; if (v === 'gallery') renderGallery(); if (v === 'compare') renderCompare(); }
    if (push && location.hash !== '#' + v) history.replaceState(null, '', '#' + v);
    refreshConsult();
  }
  each(document.querySelectorAll('[data-go]'), function (b) {
    b.addEventListener('click', function () {
      show(b.dataset.go, true);
      var p = $('p-' + b.dataset.go); if (p && b.closest('.bnav')) p.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  window.addEventListener('hashchange', function () { show(location.hash.slice(1)); });

  // ───────── 시작 ─────────
  addRealv($('cStage')); addRealv($('bStage')); addSimv($('cStage')); addSimv($('bStage')); addWideBtn($('cStage'), 'curtain'); addWideBtn($('bStage'), 'blind');
  setBg($('cBg'), $('cStage'), BG.curtain); place(cZone, (BG.curtain || {}).zone);
  setBg($('bBg'), $('bStage'), BG.blind); place(bZone, (BG.blind || {}).zone);
  renderSpace(); renderCurtain(); renderBlind();
  show(location.hash.slice(1) || 'curtain');
  // 처음 들어오면 커튼이 한 번 스르륵 열리는 모습을 보여 줌
  setTimeout(function () { if (S.cs === 'close' && S.view === 'curtain') { S.cs = 'half'; renderCurtain(); refreshConsult(); } }, 900);
if (window.R132Scene && typeof SIM === "object" && typeof S === "object" && typeof renderCurtain === "function" && typeof renderBlind === "function" && typeof CURTAINS === "object" && typeof BLINDS === "object" && typeof piece === "function") ({ renderCurtain, renderBlind } = window.R132Scene.connect({ SIM, S, renderCurtain, renderBlind, CURTAINS, BLINDS, piece }));
  if (window.ModelhouseA) window.ModelhouseA.redraw = kind => kind === 'curtain' ? renderCurtain() : renderBlind();
})();

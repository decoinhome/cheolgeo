// 데코인홈 체험관 — 평면도에서 방 누르면 그 방 사진으로 이동 (11/15, Claude 추가 · 지연씨 작업 파일은 건드리지 않음)
// 평면도 그림: img/curtain/plan/plan-<타입>.jpg  · 방 자리(%)는 평면도 원본(plans.py)에서 자동 계산
// go = photos.js ROOMS_BG 의 name 과 같아야 함(커튼 방 목록에 있으면 커튼, 없으면 블라인드 화면으로 이동)
window.PLANMAP = [
 {
  "id": "59A",
  "label": "25평 A",
  "img": "img/curtain/plan/plan-59a.jpg",
  "ratio": 1.2414,
  "rooms": [
   {
    "n": "침실 3",
    "go": "입구방",
    "r": [
     [
      16.86,
      14.48,
      18.56,
      24.69
     ]
    ]
   },
   {
    "n": "주방·식당",
    "go": "부엌 A",
    "r": [
     [
      47.35,
      14.48,
      19.89,
      19.75
     ],
     [
      35.42,
      34.23,
      25.19,
      18.1
     ]
    ]
   },
   {
    "n": "다용도실",
    "go": "세탁실",
    "r": [
     [
      67.23,
      14.48,
      15.91,
      19.75
     ]
    ]
   },
   {
    "n": "드레스룸",
    "go": "드레스룸",
    "r": [
     [
      60.61,
      34.23,
      11.93,
      18.1
     ]
    ]
   },
   {
    "n": "침실 2",
    "go": "작은방",
    "r": [
     [
      16.86,
      52.34,
      18.56,
      34.56
     ]
    ]
   },
   {
    "n": "거실",
    "go": "25평 A 거실",
    "r": [
     [
      35.42,
      52.34,
      25.19,
      34.56
     ]
    ]
   },
   {
    "n": "안방",
    "go": "안방",
    "r": [
     [
      60.61,
      52.34,
      22.54,
      34.56
     ]
    ]
   }
  ]
 },
 {
  "id": "59B",
  "label": "25평 B",
  "img": "img/curtain/plan/plan-59b.jpg",
  "ratio": 1.2414,
  "rooms": [
   {
    "n": "침실 2",
    "go": "작은방",
    "r": [
     [
      29.89,
      14.48,
      14.08,
      19.98
     ]
    ]
   },
   {
    "n": "침실 3",
    "go": "입구방",
    "r": [
     [
      52.01,
      14.48,
      18.1,
      18.73
     ]
    ]
   },
   {
    "n": "다용도실",
    "go": "세탁실",
    "r": [
     [
      29.89,
      34.46,
      7.54,
      9.99
     ]
    ]
   },
   {
    "n": "주방·식당",
    "go": "부엌 B",
    "r": [
     [
      29.89,
      44.45,
      22.13,
      16.23
     ]
    ]
   },
   {
    "n": "드레스룸",
    "go": "드레스룸",
    "r": [
     [
      52.01,
      43.2,
      9.05,
      17.48
     ]
    ]
   },
   {
    "n": "거실",
    "go": "25평 B 거실",
    "r": [
     [
      29.89,
      60.68,
      22.13,
      26.22
     ]
    ]
   },
   {
    "n": "안방",
    "go": "안방",
    "r": [
     [
      52.01,
      60.68,
      18.1,
      26.22
     ]
    ]
   }
  ]
 },
 {
  "id": "72",
  "label": "29평",
  "img": "img/curtain/plan/plan-72.jpg",
  "ratio": 1.2414,
  "rooms": [
   {
    "n": "침실 3",
    "go": "입구방",
    "r": [
     [
      15.25,
      14.48,
      18.62,
      24.65
     ]
    ]
   },
   {
    "n": "주방·식당",
    "go": "부엌 A",
    "r": [
     [
      45.04,
      14.48,
      19.86,
      20.03
     ],
     [
      33.87,
      34.51,
      27.3,
      18.49
     ]
    ]
   },
   {
    "n": "다용도실",
    "go": "세탁실",
    "r": [
     [
      64.89,
      14.48,
      19.86,
      20.03
     ]
    ]
   },
   {
    "n": "드레스룸",
    "go": "드레스룸",
    "r": [
     [
      61.17,
      34.51,
      12.41,
      18.49
     ]
    ]
   },
   {
    "n": "침실 2",
    "go": "작은방",
    "r": [
     [
      15.25,
      53.0,
      18.62,
      33.9
     ]
    ]
   },
   {
    "n": "거실",
    "go": "29평 거실",
    "r": [
     [
      33.87,
      53.0,
      27.3,
      33.9
     ]
    ]
   },
   {
    "n": "안방",
    "go": "안방",
    "r": [
     [
      61.17,
      53.0,
      23.58,
      33.9
     ]
    ]
   }
  ]
 },
 {
  "id": "84A",
  "label": "34평 A",
  "img": "img/curtain/plan/plan-84a.jpg",
  "ratio": 1.2414,
  "rooms": [
   {
    "n": "주방·식당",
    "go": "부엌 A",
    "r": [
     [
      44.64,
      14.48,
      26.19,
      19.21
     ],
     [
      44.64,
      33.69,
      26.19,
      20.69
     ]
    ]
   },
   {
    "n": "다용도실",
    "go": "세탁실",
    "r": [
     [
      70.83,
      14.48,
      19.05,
      17.73
     ]
    ]
   },
   {
    "n": "드레스룸",
    "go": "드레스룸",
    "r": [
     [
      70.83,
      32.22,
      9.52,
      22.17
     ]
    ]
   },
   {
    "n": "침실 2",
    "go": "작은방",
    "r": [
     [
      10.12,
      54.38,
      17.26,
      32.51
     ]
    ]
   },
   {
    "n": "침실 3",
    "go": "입구방",
    "r": [
     [
      27.38,
      54.38,
      17.26,
      32.51
     ]
    ]
   },
   {
    "n": "거실",
    "go": "34평 A 거실",
    "r": [
     [
      44.64,
      54.38,
      26.19,
      32.51
     ]
    ]
   },
   {
    "n": "안방",
    "go": "안방",
    "r": [
     [
      70.83,
      54.38,
      19.05,
      32.51
     ]
    ]
   }
  ]
 },
 {
  "id": "84B",
  "label": "34평 B",
  "img": "img/curtain/plan/plan-84b.jpg",
  "ratio": 1.2414,
  "rooms": [
   {
    "n": "다용도실",
    "go": "세탁실",
    "r": [
     [
      18.23,
      14.48,
      10.42,
      15.52
     ]
    ]
   },
   {
    "n": "주방·식당",
    "go": "부엌 B",
    "r": [
     [
      28.65,
      14.48,
      17.71,
      15.52
     ],
     [
      18.23,
      30.0,
      28.13,
      21.98
     ]
    ]
   },
   {
    "n": "침실 3",
    "go": "입구방",
    "r": [
     [
      54.69,
      14.48,
      13.54,
      23.28
     ]
    ]
   },
   {
    "n": "침실 2",
    "go": "작은방",
    "r": [
     [
      68.23,
      14.48,
      13.54,
      23.28
     ]
    ]
   },
   {
    "n": "거실",
    "go": "34평 B 타워형",
    "r": [
     [
      18.23,
      51.98,
      28.13,
      34.91
     ]
    ]
   },
   {
    "n": "안방",
    "go": "안방",
    "r": [
     [
      46.35,
      59.74,
      20.83,
      27.16
     ]
    ]
   },
   {
    "n": "드레스룸",
    "go": "드레스룸",
    "r": [
     [
      67.19,
      59.74,
      14.58,
      11.64
     ]
    ]
   }
  ]
 },
 {
  "id": "114",
  "label": "40평",
  "img": "img/curtain/plan/plan-114.jpg",
  "ratio": 1.2414,
  "rooms": [
   {
    "n": "알파룸",
    "go": "입구방",
    "r": [
     [
      30.74,
      14.48,
      13.21,
      31.42
     ]
    ]
   },
   {
    "n": "주방·식당",
    "go": "부엌 A",
    "r": [
     [
      43.95,
      14.48,
      19.81,
      19.13
     ],
     [
      43.95,
      33.61,
      27.52,
      20.49
     ]
    ]
   },
   {
    "n": "다용도실",
    "go": "세탁실",
    "r": [
     [
      63.76,
      14.48,
      7.7,
      19.13
     ]
    ]
   },
   {
    "n": "드레스룸",
    "go": "드레스룸",
    "r": [
     [
      71.46,
      14.48,
      11.01,
      39.62
     ]
    ]
   },
   {
    "n": "침실 2",
    "go": "작은방",
    "r": [
     [
      8.73,
      54.11,
      17.61,
      32.79
     ]
    ]
   },
   {
    "n": "침실 3",
    "go": "입구방",
    "r": [
     [
      26.34,
      54.11,
      17.61,
      32.79
     ]
    ]
   },
   {
    "n": "거실",
    "go": "40평 거실",
    "r": [
     [
      43.95,
      54.11,
      27.52,
      32.79
     ]
    ]
   },
   {
    "n": "안방",
    "go": "안방",
    "r": [
     [
      71.46,
      54.11,
      19.81,
      32.79
     ]
    ]
   }
  ]
 },
 {
  "id": "161",
  "label": "48평",
  "img": "img/curtain/plan/plan-161.jpg",
  "ratio": 1.2414,
  "rooms": [
   {
    "n": "드레스룸",
    "go": "드레스룸",
    "r": [
     [
      28.12,
      14.48,
      12.5,
      18.1
     ]
    ]
   },
   {
    "n": "서재",
    "go": "입구방",
    "r": [
     [
      28.12,
      32.59,
      12.5,
      15.52
     ]
    ]
   },
   {
    "n": "안방",
    "go": "안방",
    "r": [
     [
      40.62,
      14.48,
      22.92,
      23.28
     ]
    ]
   },
   {
    "n": "거실",
    "go": "48평 거실",
    "r": [
     [
      9.38,
      48.1,
      31.25,
      38.79
     ]
    ]
   },
   {
    "n": "주방·식당",
    "go": "부엌 B",
    "r": [
     [
      40.62,
      55.86,
      9.38,
      19.4
     ],
     [
      50.0,
      55.86,
      9.38,
      31.03
     ]
    ]
   },
   {
    "n": "다용도실",
    "go": "세탁실",
    "r": [
     [
      40.62,
      75.26,
      9.38,
      11.64
     ]
    ]
   },
   {
    "n": "침실 2",
    "go": "작은방",
    "r": [
     [
      59.38,
      55.86,
      15.62,
      27.16
     ]
    ]
   },
   {
    "n": "침실 3",
    "go": "입구방",
    "r": [
     [
      75.0,
      55.86,
      15.62,
      27.16
     ]
    ]
   }
  ]
 }
];
(function () {
  /* 11/16 다시 씀(대표님 지시): 커튼·블라인드 체험의 메인 화면이 평면도 — 평면도에서 방의 점을 누르면 그 방 사진으로 넘어감.
     사진 위 '평면도에서 방 고르기' 버튼(또는 위쪽 ①② 카드·아래 탭)을 누르면 다시 평면도로 돌아옴. 팝업 창은 없앰. */
  var D = window.PLANMAP; if (!D || !D.length) return;
  var css = '.pm-open{position:absolute;right:12px;bottom:58px;z-index:6;border:0;border-radius:999px;padding:9px 16px;font:600 13px/1 inherit;background:rgba(47,42,37,.86);color:#fff;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.18)}'
    + '.pm-open:hover{background:#2f2a25}'
    + '.pm{background:#faf8f4;border:1px solid #eadfce;border-radius:18px;padding:14px 16px 16px;margin:0 0 14px}'
    + '.pm-top{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px;margin-bottom:10px}.pm-top b{font-size:17px;color:#2f2a25}.pm-top span{font-size:13px;color:#8a7f73;flex:1;min-width:180px}'
    + '.pm-tabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:8px}.pm-tabs button{flex:none;border:1px solid #ddd2c2;background:#fff;border-radius:999px;padding:8px 14px;font:600 13.5px/1 inherit;color:#5a5047;cursor:pointer}'
    + '.pm-tabs button.on{background:#2f2a25;color:#fff;border-color:#2f2a25}'
    + '.pm-map{position:relative;width:100%;margin:0 auto;visibility:hidden}.pm-map.ok{visibility:visible}'
    + '.pm-hs{border:0;padding:0;margin:0;appearance:none;-webkit-appearance:none}.pm-map img{display:block;width:100%;height:auto;border-radius:10px}'
    + '.pm-hs{position:absolute;border-radius:6px;cursor:pointer;background:rgba(201,169,110,0);outline:2px solid rgba(201,169,110,0);transition:background .15s,outline-color .15s}'
    + '.pm-hs:hover,.pm-hs:focus{background:rgba(201,169,110,.28);outline-color:rgba(176,141,87,.9)}'
    + '.pm-dot{position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:#b08d57;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.3);pointer-events:none;animation:pmp 1.6s infinite}'
    + '@keyframes pmp{0%{box-shadow:0 0 0 0 rgba(176,141,87,.6)}70%{box-shadow:0 0 0 12px rgba(176,141,87,0)}100%{box-shadow:0 0 0 0 rgba(176,141,87,0)}}'
    + '@media (max-width:620px){.pm-open{bottom:auto;top:44px;right:6px;padding:6px 11px;font-size:11px}.pm{padding:10px 10px 12px}.pm-dot{width:22px;height:22px;margin:-11px 0 0 -11px}}'
    + '.pm-tip{font-size:12.5px;color:#8a7f73;margin-top:8px;text-align:center}'
    /* 11/18 대표님: 메인은 방 사진이 먼저, 평면도는 사진 오른쪽 아래 작은 지도(모델하우스 VR처럼) */
    + '.pm-open{display:none !important}'
    + '.pmm{display:flex;gap:14px;align-items:flex-start;background:#faf8f4;border:1px solid #eadfce;border-radius:14px;padding:10px;margin:10px 0 6px}'
    + '.pmm-map{position:relative;flex:0 0 min(440px,55%)}.pmm-map img{display:block;width:100%;height:auto;border-radius:8px}'
    + '.pmm-side{flex:1;min-width:0;display:flex;flex-direction:column;gap:9px}.pmm-side b{font-size:15px;color:#2f2a25}.pmm-side small{font-size:12.5px;color:#8a7f73}'
    + '.pmm-hd{display:flex;gap:6px;align-items:center}.pmm-hd select{flex:1;min-width:0;max-width:220px;font:600 13px/1.2 inherit;color:#2f2a25;border:1px solid #ddd2c2;border-radius:8px;padding:7px 8px;background:#fff}'
    + '.pmm-hd button{flex:none;border:0;background:#2f2a25;color:#fff;border-radius:8px;font:600 12.5px/1 inherit;padding:8px 11px;cursor:pointer}'
    + '.pmm-rooms{display:flex;flex-wrap:wrap;gap:6px}.pmm-rooms button{border:1px solid #ddd2c2;background:#fff;border-radius:999px;padding:8px 13px;font:600 13px/1 inherit;color:#5a5047;cursor:pointer}.pmm-rooms button.on{background:#e8742c;border-color:#e8742c;color:#fff}'
    + '.pmm-dot{position:absolute;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:#fff;border:2px solid #8a7f73;padding:0;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.3)}.pmm-dot:hover{border-color:#2f2a25}'
    + '.pmm-dot.on{background:#e8742c;border-color:#fff;box-shadow:0 0 0 4px rgba(232,116,44,.35);animation:pmp2 1.6s infinite}'
    + '@keyframes pmp2{0%{box-shadow:0 0 0 0 rgba(232,116,44,.55)}70%{box-shadow:0 0 0 9px rgba(232,116,44,0)}100%{box-shadow:0 0 0 0 rgba(232,116,44,0)}}'
    /* 11/18 대표님: 커튼·블라인드 체험 합치기 — 사진 위 '커튼 | 블라인드' 전환, ② 카드·아래 탭의 블라인드는 숨김 */
    + '.pmsw{display:flex;gap:4px;background:#efe8dd;border-radius:999px;padding:4px;margin:0 0 10px;width:max-content}.pmsw button{border:0;background:transparent;padding:10px 22px;border-radius:999px;font:700 15px/1 inherit;color:#5a5047;cursor:pointer}.pmsw button.on{background:#2f2a25;color:#fff}'
    + '.simv.curtain .s-pnl::after{mix-blend-mode:multiply}'   /* 11/18: 커튼 색감 예시 — 흰 원단에도 색이 보이게 곱하기로 입힘 */
    + '#cStage.cmotor .simv,#cStage.cmotor .simv *{transition-duration:3.2s !important;transition-timing-function:cubic-bezier(.35,.05,.35,1) !important}'
    + '.pmmotor{position:absolute;left:50%;top:14px;transform:translateX(-50%);z-index:8;white-space:nowrap;display:none;align-items:center;gap:6px;background:rgba(29,23,20,.86);color:#fff;border-radius:999px;padding:7px 14px;font:700 13px/1 inherit;box-shadow:0 4px 12px rgba(0,0,0,.25)}.pmmotor i{font-style:normal;display:inline-block;animation:pmgear 1s linear infinite}.pmmotor b{width:7px;height:7px;border-radius:50%;background:#3ee07a;box-shadow:0 0 6px #3ee07a}'
    + '#cStage.crun .pmmotor{display:flex}@keyframes pmgear{to{transform:rotate(360deg)}}'
    + '.pmmnote{font-size:13.5px;color:#5a5047;background:#faf8f4;border:1px solid #eadfce;border-radius:10px;padding:9px 12px;margin:6px 0 2px;line-height:1.55}'
    + '.cmenu [data-go="blind"],.bnav [data-go="blind"],.topnav a[href="house.html"]{display:none !important}.cmenu{grid-template-columns:repeat(3,minmax(0,1fr)) !important}.bnav{grid-template-columns:repeat(3,1fr) !important}'
    + '@media (max-width:620px){.pmm{flex-direction:column;gap:8px;padding:8px;border-radius:12px}.pmm-map{flex:none;width:100%}.pmm-side{gap:6px}.pmm-side b{font-size:13.5px}.pmm-side small{display:none}.pmm-hd select{font-size:12px;padding:5px}.pmm-hd button{font-size:11.5px;padding:6px 8px}.pmm-rooms button{padding:6px 9px;font-size:12px}.pmm-dot{width:16px;height:16px;margin:-8px 0 0 -8px}.pmsw button{padding:9px 18px;font-size:14px}.panel > .ops{grid-template-columns:none !important;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:5px;margin:8px 0 6px}.panel > .ops button{min-height:58px;padding:5px 2px;border-radius:10px;gap:1px}.panel > .ops button b{font-size:12.5px !important;line-height:1.2;text-align:center;word-break:keep-all}.panel > .ops button small{font-size:10.5px}.panel .ctl .seg.types{display:flex !important;flex-wrap:wrap;gap:6px}.panel .ctl .seg.types button{flex:0 0 auto !important;width:auto !important;min-height:0 !important;padding:9px 13px !important;font-size:14px !important;border-radius:999px}#cColors{gap:6px}#cColors button{padding:6px 11px 6px 6px !important;font-size:12.5px !important}#cColors button i{width:22px !important;height:22px !important}.pmmotor{top:42px;padding:6px 11px;font-size:12px}}'   /* 평면도는 사진 밖(바로 아래)으로 — 장면을 가리지 않게 */
    + '.roomseg[data-k="curtain"],.roomseg[data-k="blind"]{display:none !important}'      /* 방 이름 띠 대신 평면도에서 고름 */
    + '.panel .pm{display:none}.panel.pm-picking .pm{display:block}.panel.pm-picking > *:not(.ph):not(.pm){display:none !important}';   /* 평면도를 고르는 동안에는 평면도만 */
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var TXT = { curtain: ['커튼 체험 · 평면도에서 방 고르기', '평수를 고르고, 커튼을 걸어 볼 방의 점을 눌러 주세요'], blind: ['블라인드 체험 · 평면도에서 방 고르기', '평수를 고르고, 블라인드를 달아 볼 방의 점을 눌러 주세요'] };
  var V = {}, inGo = false;
  function names(k) { return [].map.call(document.querySelectorAll('.roomseg[data-k="' + k + '"] button'), function (b) { return b.textContent; }); }
  function make(kind) {
    var panel = document.querySelector('[data-panel="' + kind + '"]'); if (!panel || V[kind]) return V[kind];
    var stage = panel.querySelector('.stage'); if (!stage) return null;
    var box = document.createElement('div'); box.className = 'pm'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', TXT[kind][0]);
    box.innerHTML = '<div class="pm-top"><b>' + TXT[kind][0] + '</b><span>' + TXT[kind][1] + '</span></div><div class="pm-tabs"></div><div class="pm-map"><img alt=""></div><div class="pm-tip">가상 체험용 평면 · 방 사진은 같은 톤의 대표 사진으로 보여 드립니다</div>';
    panel.insertBefore(box, stage);
    var v = V[kind] = { kind: kind, panel: panel, stage: stage, box: box, tabs: box.querySelector('.pm-tabs'), map: box.querySelector('.pm-map'), cur: -1 };
    v.img = v.map.querySelector('img');
    v.tabs.innerHTML = D.map(function (t, i) { return '<button type="button" data-i="' + i + '">' + t.label + ' <small style="opacity:.7">' + t.id + '</small></button>'; }).join('');
    v.tabs.onclick = function (e) { var b = e.target.closest('button[data-i]'); if (b) draw(v, +b.dataset.i); };
    return v;
  }
  function draw(v, i) {
    v.cur = i; var t = D[i], map = v.map, img = v.img;
    [].forEach.call(v.tabs.children, function (b, j) { b.classList.toggle('on', j === i); });
    map.classList.remove('ok'); map.style.maxWidth = 'calc(82vh * ' + t.ratio + ')'; img.onload = function () { if (v.cur === i) map.classList.add('ok'); }; img.src = t.img; if (img.complete && img.naturalWidth) map.classList.add('ok');
    [].forEach.call(map.querySelectorAll('.pm-hs,.pm-dot'), function (e) { e.remove(); });
    var ok = names(v.kind);                       // 그 체험에서 볼 수 있는 방만 점으로
    t.rooms.forEach(function (rm) {
      if (ok.length && ok.indexOf(rm.go) < 0) return;
      var big = rm.r.reduce(function (m, q) { return q[2] * q[3] > m[2] * m[3] ? q : m; });
      rm.r.forEach(function (q) {
        var h = document.createElement('button'); h.type = 'button'; h.className = 'pm-hs'; h.title = rm.n + ' → ' + rm.go;
        h.setAttribute('aria-label', rm.n + ' 사진 보기');
        h.style.left = q[0] + '%'; h.style.top = q[1] + '%'; h.style.width = q[2] + '%'; h.style.height = q[3] + '%';
        h.onclick = function () { go(v, rm.go); }; map.appendChild(h);
      });
      var d = document.createElement('i'); d.className = 'pm-dot'; d.style.left = (big[0] + big[2] / 2) + '%'; d.style.top = (big[1] + big[3] * .72) + '%'; map.appendChild(d);
    });
  }
  function pick(kind, scroll) {                   // 평면도 화면으로
    var v = make(kind); if (!v) return;
    var i = v.cur;
    if (i < 0) { i = 0; var onB = document.querySelector('.roomseg[data-k="' + kind + '"] button.on'), nm = onB && onB.textContent; if (nm) for (var j = 0; j < D.length; j++) if (D[j].rooms.some(function (rm) { return rm.go === nm; })) { i = j; break; } }
    v.panel.classList.add('pm-picking'); draw(v, i);
    if (scroll) v.panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function go(v, name, noScroll) {                // 방을 골랐을 때: 사진 화면으로
    var btns = document.querySelectorAll('.roomseg[data-k="' + v.kind + '"] button');
    for (var m = 0; m < btns.length; m++) if (btns[m].textContent === name) {
      v.panel.classList.remove('pm-picking');       // 먼저 사진 무대를 보이게 한 뒤(크기 계산이 필요) 방을 바꿈
      var wb = v.stage.querySelector('.widebtn'); if (wb && wb.getAttribute('aria-pressed') !== 'true') wb.click();
      btns[m].click(); v.room = name; v.pending = null; mini(v);
      if (!noScroll) v.stage.scrollIntoView({ behavior: 'smooth', block: 'center' }); return;
    }
  }
  // 사진 바로 아래 평면도 띠(11/18: 사진을 가리지 않게 밖으로 뺌): 평면도 그림 + 방 점(지금 방은 주황) + 평형 고르기 + 방 이름 버튼 + '평면도 크게'
  function mini(v) {
    if (!v || !v.stage) return;
    var box = v.panel.querySelector('.pmm');
    if (!box) {
      box = document.createElement('div'); box.className = 'pmm';
      box.innerHTML = '<div class="pmm-map"><img alt="평면도"></div><div class="pmm-side"><div><b>평면도에서 방 고르기</b> <small>점이나 방 이름을 누르면 그 방으로 바뀝니다</small></div><div class="pmm-hd"><select aria-label="평형 고르기">' + D.map(function (t, i) { return '<option value="' + i + '">' + t.label + ' (' + t.id + ')</option>'; }).join('') + '</select><button type="button">평면도 크게</button></div><div class="pmm-rooms"></div></div>';
      box.querySelector('select').onchange = function () { v.cur = +this.value; mini(v); };
      box.querySelector('.pmm-hd button').onclick = function () { pick(v.kind, true); };
      place(v, box);
    }
    sw(v);
    if (v.cur < 0) v.cur = DEF;
    var t = D[v.cur], map = box.querySelector('.pmm-map'), img = map.querySelector('img'), ok = names(v.kind), rl = box.querySelector('.pmm-rooms');
    box.querySelector('select').value = v.cur;
    if (img.getAttribute('src') !== t.img) img.src = t.img;
    [].forEach.call(map.querySelectorAll('.pmm-dot'), function (e) { e.remove(); });
    rl.innerHTML = '';
    t.rooms.forEach(function (rm) {
      if (ok.length && ok.indexOf(rm.go) < 0) return;
      var on = rm.go === v.room && (v.pickGo !== v.room || v.pickN === rm.n);   // v145: 같은 사진을 쓰는 두 방(주방·식당 등)은 누른 것만 표시
      var big = rm.r.reduce(function (m, q) { return q[2] * q[3] > m[2] * m[3] ? q : m; });
      var d = document.createElement('button'); d.type = 'button'; d.className = 'pmm-dot' + (on ? ' on' : '');
      d.title = rm.n; d.setAttribute('aria-label', rm.n + ' 사진 보기');
      d.style.left = (big[0] + big[2] / 2) + '%'; d.style.top = (big[1] + big[3] * .6) + '%';
      d.onclick = function () { v.pickN = rm.n; v.pickGo = rm.go; go(v, rm.go, true); }; map.appendChild(d);
      var c = document.createElement('button'); c.type = 'button'; c.textContent = rm.n; if (on) c.className = 'on';
      c.onclick = function () { v.pickN = rm.n; v.pickGo = rm.go; go(v, rm.go, true); }; rl.appendChild(c);
    });
  }
  var MQ = window.matchMedia('(max-width:620px)');
  function place(v, box) {                        // 11/18 대표님: 휴대폰은 조작 버튼이 사진 바로 밑에 오게 — 평면도는 제품 종류 아래로
    box = box || v.panel.querySelector('.pmm'); if (!box) return;
    var ops2 = v.panel.querySelector(':scope > .ops2'), ops = v.panel.querySelector(':scope > .ops');
    var after = MQ.matches ? (v.panel.querySelector(':scope > .ctl') || ops) : ((ops2 && ops2.offsetHeight ? ops2 : ops) || v.stage);   /* PC: 사진 → 조작 버튼 → 평면도 → 제품 종류 */
    if (after && after.nextSibling !== box) after.parentNode.insertBefore(box, after.nextSibling);
  }
  (MQ.addEventListener ? MQ.addEventListener.bind(MQ, 'change') : MQ.addListener.bind(MQ))(function () { ['curtain', 'blind'].forEach(function (k) { if (V[k]) place(V[k]); }); });
  // 사진 위 '커튼 | 블라인드' 전환: 같은 평형·같은 방 그대로(그 체험에 없는 방이면 거실)
  function sw(v) {
    var bar = v.panel.querySelector('.pmsw');
    if (!bar) {
      bar = document.createElement('div'); bar.className = 'pmsw'; bar.setAttribute('role', 'tablist');
      bar.innerHTML = '<button type="button" data-k="curtain">커튼</button><button type="button" data-k="blind">블라인드</button>';
      bar.onclick = function (e) { var b = e.target.closest('button[data-k]'); if (!b || b.dataset.k === v.kind) return; flip(v, b.dataset.k); };
      v.stage.parentNode.insertBefore(bar, v.stage);
    }
    [].forEach.call(bar.children, function (b) { b.classList.toggle('on', b.dataset.k === v.kind); });
  }
  function flip(from, kind) {
    var to = make(kind); if (!to) return;
    to.cur = from.cur < 0 ? DEF : from.cur;
    var ok = names(kind), t = D[to.cur];
    var want = (from.room && ok.indexOf(from.room) >= 0 && t.rooms.some(function (r) { return r.go === from.room; })) ? from.room : (t.rooms.filter(function (r) { return r.n === '거실'; })[0] || {}).go;
    to.pending = want; to.room = null;
    var nav = document.querySelector('.bnav [data-go="' + kind + '"]') || document.querySelector('[data-go="' + kind + '"]'); if (nav) nav.click();
    setTimeout(function () { var el = to.panel.querySelector('.pmsw') || to.stage, r = el.getBoundingClientRect(); window.scrollBy(0, r.top - 8); }, 450);
  }
  var DEF = 0; for (var di = 0; di < D.length; di++) if (D[di].id === '84A') { DEF = di; break; }
  function visible(v) { return v && v.panel && v.panel.offsetParent !== null; }
  function start(kind) {                           // 처음 들어오면 평면도 대신 방 사진(34평 A 거실)부터
    var v = make(kind); if (!v) return;
    if (v.cur < 0) v.cur = DEF;
    var nm = (D[v.cur].rooms.filter(function (r) { return r.n === '거실'; })[0] || {}).go;
    if (!v.room && nm) { if (visible(v)) { go(v, nm, true); [450, 1200].forEach(function (ms) { setTimeout(function () { var el = v.panel.querySelector('.pmsw') || v.stage, r = el.getBoundingClientRect(); window.scrollBy(0, r.top - 8); }, ms); }); } else v.pending = nm; }   /* 처음 열면 사진 전체가 화면 맨 위에 보이게 */
    else mini(v);
  }
  function addBtns() {
    ['curtain', 'blind'].forEach(function (kind) {
      var v = make(kind); if (!v || v.stage.querySelector('.pm-open')) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pm-open'; b.textContent = '평면도에서 방 고르기'; b.onclick = function () { pick(kind, true); }; v.stage.appendChild(b);
    });
  }
  // ①② 카드·아래 탭으로 커튼/블라인드 체험에 들어오면 방 사진부터(11/18: 평면도는 오른쪽 아래 작은 지도)
  document.addEventListener('click', function (e) { var tg = e.target.closest && e.target.closest('[data-go="curtain"],[data-go="blind"]'); if (!tg || inGo) return; var kd = tg.getAttribute('data-go'); setTimeout(function () { var v = make(kd); if (!v) return; v.panel.classList.remove('pm-picking'); if (v.pending) go(v, v.pending, true); else start(kd); }, 60); });
  function labels() {                             // 11/18 합치기: ① 카드·제목·아래 탭 이름, 번호 당기기(③→②, ④→③)
    var c = document.querySelector('.cmenu [data-go="curtain"]'); if (c) { var b = c.querySelector('b'), sp = c.querySelector('span'); if (b) b.textContent = '커튼·블라인드 체험'; if (sp) sp.textContent = '방 사진에서 바꿔 보기'; }
    [['gallery', '②'], ['compare', '③']].forEach(function (x) { var i = document.querySelector('.cmenu [data-go="' + x[0] + '"] i'); if (i) i.textContent = x[1]; var h = document.querySelector('[data-panel="' + x[0] + '"] .ph'); if (h) h.textContent = h.textContent.replace(/^[①②③④]/, x[1]); });
    ['curtain', 'blind'].forEach(function (k) { var h = document.querySelector('[data-panel="' + k + '"] .ph'); if (h) h.textContent = '① 커튼·블라인드 체험하기'; });
    var bn = document.querySelector('.bnav [data-go="curtain"]'); if (bn && !bn.dataset.relabel) { bn.dataset.relabel = 1; bn.lastChild.textContent = '커튼·블라인드'; }
  }
  document.addEventListener('click', function () { setTimeout(function () { var bp = document.querySelector('[data-panel="blind"]'); if (bp && !bp.hidden && bp.offsetParent !== null) [].forEach.call(document.querySelectorAll('[data-go="curtain"]'), function (b) { b.classList.add('on'); }); }, 120); });
  // 11/18 대표님: '커튼 종류' 밑에 블라인드 종류도 — 어느 제품을 눌러도 같은 방에서 바로 바뀌게(블라인드 화면에서는 커튼 종류가 위에)
  function mirror() {
    [['curtain', 'blind', '#bTypes', '블라인드 종류', 1], ['blind', 'curtain', '#cTypes', '커튼 종류', 0]].forEach(function (x) {
      var v = make(x[0]); if (!v || v.panel.querySelector('.pmx')) return;
      var src = document.querySelector(x[2]), own = v.panel.querySelector(x[0] === 'curtain' ? '#cTypes' : '#bTypes');
      if (!src || !src.children.length || !own) return;
      var ownRow = own.closest('.row'); if (!ownRow) return;
      var row = document.createElement('div'); row.className = 'row pmx'; row.innerHTML = '<b>' + x[3] + '</b><div class="seg types"></div>';
      var seg = row.lastChild;
      [].forEach.call(src.querySelectorAll('button'), function (b) {
        var nb = document.createElement('button'); nb.type = 'button'; nb.innerHTML = b.innerHTML; var label = b.textContent;
        nb.onclick = function () {
          flip(v, x[1]);
          setTimeout(function () { var real = [].filter.call(document.querySelectorAll(x[2] + ' button'), function (r) { return r.textContent === label; })[0]; if (real) real.click(); }, 350);
        };
        seg.appendChild(nb);
      });
      ownRow.parentNode.insertBefore(row, x[4] ? ownRow.nextSibling : ownRow);
    });
  }
  // 11/18 대표님: 커튼에도 전동 — 원단은 그대로, 레일에 모터를 단 '전동 커튼'(리모컨으로 천천히 열고 닫힘)
  function motor() {
    var own = document.getElementById('cTypes'), st = document.getElementById('cStage'), ops = document.getElementById('cOps');
    if (!own || !st || document.querySelector('.pmmrow')) return;
    var row = document.createElement('div'); row.className = 'row pmmrow'; row.innerHTML = '<b>작동 방식</b><div class="seg types"><button type="button" data-m="0" class="on">수동 커튼</button><button type="button" data-m="1">전동 커튼</button></div>';
    var note = document.createElement('p'); note.className = 'pmmnote'; note.hidden = true;
    note.innerHTML = '<b>전동 커튼</b> — 커튼 레일에 모터를 달아 리모컨·스마트폰으로 버튼 하나에 천천히 열고 닫습니다. 위의 원단 모두 전동으로 시공할 수 있습니다. (높은 창, 넓은 거실 창에 좋습니다) <br>열기·반만·닫기를 눌러 모터 작동을 확인해 보세요.';
    var ownRow = own.closest('.row'); ownRow.parentNode.insertBefore(row, ownRow.nextSibling); row.parentNode.insertBefore(note, row.nextSibling);
    var badge = document.createElement('span'); badge.className = 'pmmotor'; badge.innerHTML = '<b></b><i>⚙</i> 전동 모터 작동 중…'; st.appendChild(badge);
    var tm = 0;
    row.onclick = function (e) { var b = e.target.closest('button[data-m]'); if (!b) return; var on = b.dataset.m === '1'; [].forEach.call(row.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); }); st.classList.toggle('cmotor', on); note.hidden = !on; };
    if (ops) ops.addEventListener('click', function (e) { if (!st.classList.contains('cmotor')) return; var b = e.target.closest('button'); if (!b || /간접|범위/.test(b.textContent)) return; clearTimeout(tm); st.classList.add('crun'); tm = setTimeout(function () { st.classList.remove('crun'); }, 3300); });
  }
  function order() {                             // 커튼 쪽 줄 순서: 커튼 종류 → (암막률) → 색상 → 작동 방식 → 블라인드 종류
    var ctl = document.querySelector('[data-panel="curtain"] .ctl'), cc = document.getElementById('cColors'); if (!ctl || !cc) return;
    var cRow = cc.closest('.row'), mRow = ctl.querySelector('.pmmrow'), note = ctl.querySelector('.pmmnote'), bRow = ctl.querySelector('.pmx');
    [cRow, mRow, note, bRow].forEach(function (e) { if (e && e.parentNode === ctl) ctl.appendChild(e); });
  }
  /* 12/16 대표님: 플래너에서 E-모델하우스를 열면 지금 보던 방으로 바로(같은 평형) — 부모 창이 PMGO('84A','주방·식당') 처럼 부름. 커튼 방이 아니면(주방 등) 블라인드 화면으로 */
  window.PMGO = function (planId, rn) {
    var pi = DEF; for (var i = 0; i < D.length; i++) if (D[i].id === planId) { pi = i; break; }
    var t = D[pi], AL = { '작은방': ['작은방', '침실 2'], '주방·식당': ['주방·식당', '주방', '식당'] }, want = AL[rn] || [rn], rm = null;
    for (var a = 0; a < want.length && !rm; a++) rm = t.rooms.filter(function (r) { return r.n === want[a]; })[0];
    rm = rm || t.rooms.filter(function (r) { return r.n === '거실'; })[0]; if (!rm) return false;
    var kind = names('curtain').indexOf(rm.go) >= 0 ? 'curtain' : (names('blind').indexOf(rm.go) >= 0 ? 'blind' : null); if (!kind) return false;
    var v = make(kind); if (!v) return false;
    v.cur = pi; v.pickN = rm.n; v.pickGo = rm.go; v.pending = rm.go; v.room = null;
    var nav = document.querySelector('.bnav [data-go="' + kind + '"]') || document.querySelector('[data-go="' + kind + '"]'); if (nav) nav.click(); else go(v, rm.go, true);
    [500, 1300].forEach(function (ms) { setTimeout(function () { var el = v.panel.querySelector('.pmsw') || v.stage; if (el) { var r = el.getBoundingClientRect(); window.scrollBy(0, r.top - 8); } }, ms); });
    return kind + ':' + rm.go;
  };
  function init() { addBtns(); labels(); start('curtain'); start('blind'); mirror(); motor(); order(); }
  init(); new MutationObserver(function () { addBtns(); ['curtain', 'blind'].forEach(function (k) { var v = V[k]; if (v && v.stage && !v.panel.querySelector('.pmm') && v.room) mini(v); }); }).observe(document.body, { childList: true, subtree: true });
})();

// 데코인홈 커튼·블라인드 체험관 — 사진 등록표
// ─────────────────────────────────────────────────────────────
// ★ 사진만 정해진 폴더에 정해진 이름으로 올리면 자동으로 화면에 나옵니다. (이 파일은 고치지 않아도 됩니다)
//
// 1) 실제 시공 전시실 사진
//    img/curtain/gallery/<공간>/<제품>-<번호>.jpg      (번호는 1부터 차례로, 최대 12장)
//    공간: living(거실) master(안방) small(작은방) kitchen(주방)
//    제품: chiffon(쉬폰) blackout(암막) double(속지+겉지) linen(린넨) shape(형상기억) hotel(호텔식)
//          combi(콤비) wood(우드) aluminum(알루미늄) honeycomb(허니콤) roller(롤스크린) motor(전동)
//    예) img/curtain/gallery/living/chiffon-1.jpg , img/curtain/gallery/living/chiffon-2.jpg
//
// 2) 시공 전·후 비교 사진
//    img/curtain/compare/<번호>-before.jpg  +  img/curtain/compare/<번호>-after.jpg   (번호 1부터, 최대 10쌍)
//    같은 자리·같은 각도에서 찍은 사진이어야 비교가 자연스럽습니다.
//
// 3) 체험 화면 배경 사진 (선택) — 창문이 정면에 보이는 실제 공간 사진
//    아래 BG 의 src 를 바꾸고, 창문(커튼·블라인드가 걸릴 자리)의 위치를 % 로 맞춥니다.
//
// 사진 설명(현장명 등)을 붙이고 싶을 때만 아래 CAPTIONS / COMPARE_CAPTIONS 에 적습니다.
// 금액·견적은 이 화면에 넣지 않습니다.
// ─────────────────────────────────────────────────────────────
window.CURTAIN_CFG = {
  // 체험 화면 배경: 34평 A 거실(가구·커튼 없는 완전 정면 실사, 1536×1024) — 대표님 지시 11/13, 뒤에서 본 구도로 교체
  // 예전 배경: img/curtain/bg/living.jpg (1200×676, curtain zone 19.5/41.0/53.0/57.5 · blind zone 27.3/41.2/37.6/47.8)
  BG: {
    curtain: { src: 'img/curtain/bg-site/living-34a.jpg', ratio: 3840 / 2560,
      zone: { left: 33.7, top: 40.5, width: 31.6, height: 21.5 } },   // 11/14 현장기반 4K로 교체(예전: bg/living-34a.jpg 19.1/30.3/61.8/44.6)    // 커튼이 걸리는 자리(천장선~바닥, 양쪽 벽 끝까지)
    blind: { src: 'img/curtain/bg-site/living-34a.jpg', ratio: 3840 / 2560,
      zone: { left: 36.7, top: 41.0, width: 25.3, height: 19.0 } }   // 예전: 23.7/32.0/52.1/39.0     // 블라인드가 달리는 창(창틀 바깥선)
  },
  // '방 전체로 보기'에서 고를 수 있는 방들 (첫 번째가 처음 화면). 사진을 img/curtain/bg/ 에 올리고 한 줄씩 추가하면 사진 위 방 버튼이 늘어납니다.
  // zone = 커튼이 걸리는 자리(천장선~바닥, %) / 블라인드가 달리는 창(창틀 바깥선, %)
  // bright = 방 사진 밝기(11/14: 거실(실제 현장) 외 방은 5%씩 더 밝게)
  // 11/14 대표님 지시: 현장기반 4K 실사 13장(img/curtain/bg-site/, 3840×2560)으로 교체. 예전 목록은 아래 ROOMS_BG_OLD 에 그대로 보관(화면에는 안 쓰임).
  // 예전 사진용 조명 변형(nolight 등)은 새 사진에 맞지 않아 뺐음 — 필요하면 새 사진으로 다시 만들어 추가.
  ROOMS_BG: [
    { name: '34평 A 거실', src: 'img/curtain/bg-site/living-34a.jpg', ratio: 3840 / 2560, rail: true, ctone: 'sepia(.16) saturate(.9) brightness(.94)', shade: 'linear-gradient(180deg,rgba(255,238,215,.06) 0,rgba(255,238,215,0) 25%,rgba(90,68,48,.05) 60%,rgba(80,60,42,.13) 100%),linear-gradient(90deg,rgba(90,68,48,.12),rgba(90,68,48,0) 13%,rgba(90,68,48,0) 87%,rgba(90,68,48,.12))',
      curtain: { left: 33.7, top: 40.5, width: 31.6, height: 21.5 }, blind: { left: 36.7, top: 41.0, width: 25.3, height: 19.0 },
      panes: [[36.7, 41.0, 6.8, 19.0], [43.5, 41.0, 12.0, 19.0], [55.5, 41.0, 6.5, 19.0]] },
    { name: '34평 B 타워형', src: 'img/curtain/bg-site/living-34b.jpg', nolight: 'img/curtain/bg-site/living-34b-nolight2.jpg', ratio: 3840 / 2560, rail: true, ctone: 'sepia(.16) saturate(.9) brightness(.94)', shade: 'linear-gradient(180deg,rgba(255,238,215,.06) 0,rgba(255,238,215,0) 25%,rgba(90,68,48,.05) 60%,rgba(80,60,42,.13) 100%),linear-gradient(90deg,rgba(90,68,48,.12),rgba(90,68,48,0) 13%,rgba(90,68,48,0) 87%,rgba(90,68,48,.12))',
      curtain: { left: 30.0, top: 38.5, width: 38.0, height: 25.5 }, blind: { left: 34.0, top: 39.8, width: 26.7, height: 22.7 },
      panes: [[34.0, 39.8, 7.8, 22.7], [41.8, 39.8, 11.9, 22.7], [53.7, 39.8, 7.0, 22.7]] },   // 오른쪽 측면창(원근): 72.2/33.5/7.3/24.0 — 아직 미적용
    { name: '25평 A 거실', src: 'img/curtain/bg-site/living-25a.jpg', nolight: 'img/curtain/bg-site/living-25a-nolight2.jpg', ratio: 3840 / 2560, rail: true, ctone: 'sepia(.16) saturate(.9) brightness(.94)', shade: 'linear-gradient(180deg,rgba(255,238,215,.06) 0,rgba(255,238,215,0) 25%,rgba(90,68,48,.05) 60%,rgba(80,60,42,.13) 100%),linear-gradient(90deg,rgba(90,68,48,.12),rgba(90,68,48,0) 13%,rgba(90,68,48,0) 87%,rgba(90,68,48,.12))',
      curtain: { left: 33.3, top: 41.0, width: 32.4, height: 25.5 }, blind: { left: 38.0, top: 41.8, width: 22.7, height: 22.2 },
      panes: [[38.0, 41.8, 11.8, 22.2], [49.8, 41.8, 10.9, 22.2]] },
    { name: '25평 B 거실', src: 'img/curtain/bg-site/living-25b.jpg', ratio: 3840 / 2560, rail: true, ctone: 'sepia(.16) saturate(.9) brightness(.94)', shade: 'linear-gradient(180deg,rgba(255,238,215,.06) 0,rgba(255,238,215,0) 25%,rgba(90,68,48,.05) 60%,rgba(80,60,42,.13) 100%),linear-gradient(90deg,rgba(90,68,48,.12),rgba(90,68,48,0) 13%,rgba(90,68,48,0) 87%,rgba(90,68,48,.12))',
      curtain: { left: 32.0, top: 33.0, width: 36.3, height: 33.5 }, blind: { left: 36.0, top: 33.5, width: 27.7, height: 31.5 },
      panes: [[36.0, 33.5, 10.5, 31.5], [46.5, 33.5, 17.2, 31.5]] },
    { name: '29평 거실', src: 'img/curtain/bg-site/living-29.jpg', nolight: 'img/curtain/bg-site/living-29-nolight2.jpg', ratio: 3840 / 2560, rail: true, ctone: 'sepia(.16) saturate(.9) brightness(.94)', shade: 'linear-gradient(180deg,rgba(255,238,215,.06) 0,rgba(255,238,215,0) 25%,rgba(90,68,48,.05) 60%,rgba(80,60,42,.13) 100%),linear-gradient(90deg,rgba(90,68,48,.12),rgba(90,68,48,0) 13%,rgba(90,68,48,0) 87%,rgba(90,68,48,.12))',
      curtain: { left: 32.7, top: 39.0, width: 33.6, height: 23.0 }, blind: { left: 38.7, top: 40.0, width: 22.3, height: 20.5 },
      panes: [[38.7, 40.0, 7.3, 20.5], [46.0, 40.0, 15.0, 20.5]] },
    { name: '40평 거실', src: 'img/curtain/bg-site/living-40.jpg', ratio: 3840 / 2560, rail: true, ctone: 'sepia(.16) saturate(.9) brightness(.94)', shade: 'linear-gradient(180deg,rgba(255,238,215,.06) 0,rgba(255,238,215,0) 25%,rgba(90,68,48,.05) 60%,rgba(80,60,42,.13) 100%),linear-gradient(90deg,rgba(90,68,48,.12),rgba(90,68,48,0) 13%,rgba(90,68,48,0) 87%,rgba(90,68,48,.12))',
      curtain: { left: 29.0, top: 40.5, width: 42.1, height: 24.5 }, blind: { left: 29.95, top: 41.2, width: 39.7, height: 21.5 },
      panes: [[29.95, 41.2, 12.5, 21.5], [42.45, 41.2, 15.0, 21.5], [57.45, 41.2, 12.25, 21.5]] },   // 11/15 Claude: 34평 사진 기준 40평 거실(3짝 창) — 구역은 도상 측정값, 지연씨 확인 필요
    { name: '48평 거실', src: 'img/curtain/bg-site/living-45.jpg', nolight: 'img/curtain/bg-site/living-45-nolight5.jpg', ratio: 3840 / 2560, rail: true, ctone: 'sepia(.16) saturate(.9) brightness(.94)', shade: 'linear-gradient(180deg,rgba(255,238,215,.06) 0,rgba(255,238,215,0) 25%,rgba(90,68,48,.05) 60%,rgba(80,60,42,.13) 100%),linear-gradient(90deg,rgba(90,68,48,.12),rgba(90,68,48,0) 13%,rgba(90,68,48,0) 87%,rgba(90,68,48,.12))',
      curtain: { left: 29.0, top: 40.0, width: 34.5, height: 22.5 }, blind: { left: 34.3, top: 41.0, width: 26.7, height: 20.5 },
      panes: [[34.3, 41.0, 6.4, 20.5], [40.7, 41.0, 14.6, 20.5], [55.3, 41.0, 5.7, 20.5]] },   // 11/15 대표님: 45평→48평(메트로시티2단지 161타입 참고). 사진 파일은 그대로. 오른쪽 측면창(원근): 73.5/34.0/12.8/35.0 — 아직 미적용
    { name: '안방', src: 'img/curtain/bg-site/dl/master.jpg', nolight: 'img/curtain/bg-site/dl/master-nolight.jpg', ratio: 3840 / 2560,   /* 11/17 대표님: 실링팬 있는 방은 다운라이트도 — 입구방 실제 다운라이트를 원근에 맞춰 4개. 파일명(master)은 그대로 두어 방별 설정 키 유지 */ ctone: 'sepia(.16) saturate(.9) brightness(.94)', shade: 'linear-gradient(180deg,rgba(255,238,215,.06) 0,rgba(255,238,215,0) 25%,rgba(90,68,48,.05) 60%,rgba(80,60,42,.13) 100%),linear-gradient(90deg,rgba(90,68,48,.12),rgba(90,68,48,0) 13%,rgba(90,68,48,0) 87%,rgba(90,68,48,.12))',
      curtain: { left: 29.0, top: 32.0, width: 41.0, height: 33.5 }, blind: { left: 33.0, top: 34.5, width: 20.7, height: 30.5 },
      curtainWin: { left: 29.0, top: 32.0, width: 26.0, height: 33.5 },   // '창문만': 왼쪽 벽 모서리~창 끝
      panes: [[33.0, 34.5, 11.0, 30.5], [44.0, 34.5, 9.7, 30.5]] },
    { name: '작은방', src: 'img/curtain/bg-site/dl/small.jpg', nolight: 'img/curtain/bg-site/dl/small-nolight.jpg', ratio: 3840 / 2560, rail: true, ctone: 'sepia(.16) saturate(.9) brightness(.94)', shade: 'linear-gradient(180deg,rgba(255,238,215,.06) 0,rgba(255,238,215,0) 25%,rgba(90,68,48,.05) 60%,rgba(80,60,42,.13) 100%),linear-gradient(90deg,rgba(90,68,48,.12),rgba(90,68,48,0) 13%,rgba(90,68,48,0) 87%,rgba(90,68,48,.12))',
      curtain: { left: 33.0, top: 35.0, width: 33.0, height: 30.5 }, blind: { left: 39.0, top: 36.5, width: 21.7, height: 26.0 },
      panes: [[39.0, 36.5, 11.0, 26.0], [50.0, 36.5, 10.7, 26.0]] },
    { name: '입구방', src: 'img/curtain/bg-site/entry-room.jpg', ratio: 3840 / 2560, ctone: 'sepia(.16) saturate(.9) brightness(.94)', shade: 'linear-gradient(180deg,rgba(255,238,215,.06) 0,rgba(255,238,215,0) 25%,rgba(90,68,48,.05) 60%,rgba(80,60,42,.13) 100%),linear-gradient(90deg,rgba(90,68,48,.12),rgba(90,68,48,0) 13%,rgba(90,68,48,0) 87%,rgba(90,68,48,.12))',
      curtain: { left: 32.3, top: 35.0, width: 35.4, height: 34.0 }, blind: { left: 37.8, top: 36.0, width: 24.4, height: 30.5 },
      panes: [[37.8, 36.0, 12.4, 30.5], [50.2, 36.0, 12.0, 30.5]] },
    // 아래는 블라인드만 (커튼 화면에는 안 나옴)
    { name: '드레스룸', src: 'img/curtain/bg-site/dress-v2.jpg', ratio: 3840 / 2560, blind: { left: 42.5, top: 30.0, width: 14.8, height: 23.8 } },
    { name: '부엌 A', src: 'img/curtain/bg-site/kitchen-a.jpg', ratio: 3840 / 2560, blind: { left: 38.7, top: 46.0, width: 23.0, height: 10.1 },
      panes: [[38.7, 46.0, 17.0, 10.1], [55.7, 46.0, 6.0, 10.1]] },
    { name: '부엌 B', src: 'img/curtain/bg-site/kitchen-b.jpg', ratio: 3840 / 2560, blind: { left: 36.0, top: 31.0, width: 27.5, height: 23.0 },
      panes: [[36.0, 31.0, 13.8, 23.0], [49.8, 31.0, 13.7, 23.0]] },
    { name: '세탁실', src: 'img/curtain/bg-site/laundry.jpg', nolight: 'img/curtain/bg-site/laundry-nolight.jpg', ratio: 3840 / 2560, blind: { left: 34.3, top: 20.7, width: 30.2, height: 35.1 },
      panes: [[34.3, 20.7, 15.4, 35.1], [49.7, 20.7, 14.8, 35.1]] }
  ],
  ROOMS_BG_OLD: [
    { name: '34평 거실', src: 'img/curtain/bg/living-34a.jpg', bright: 1.155, ctone: 'sepia(.16) saturate(.9) brightness(.94)', shade: 'linear-gradient(180deg,rgba(255,238,215,.06) 0,rgba(255,238,215,0) 25%,rgba(90,68,48,.05) 60%,rgba(80,60,42,.13) 100%),linear-gradient(90deg,rgba(90,68,48,.12),rgba(90,68,48,0) 13%,rgba(90,68,48,0) 87%,rgba(90,68,48,.12))',   /* 커튼을 따뜻한 벽 톤·방 조명에 맞춤(11/14) */ ratio: 1536 / 1024, nolight: 'img/curtain/bg/living-34a-nolight.jpg', chalf: 'img/curtain/bg/living-34a-chalf.jpg', softlight: 'img/curtain/bg/living-34a-soft.jpg', tdlight: 'img/curtain/bg/living-34a-tdlight.jpg', slatlight: 'img/curtain/bg/living-34a-slatlight.jpg', shadelight: 'img/curtain/bg/living-34a-shadelight.jpg', midlight: 'img/curtain/bg/living-34a-midlight.jpg', rail: true,
      curtain: { left: 19.1, top: 30.3, width: 61.8, height: 46.5 }, blind: { left: 23.7, top: 32.0, width: 52.1, height: 39.0 },
      // 창 3칸(왼쪽·가운데 큰 창·오른쪽)마다 블라인드 한 조각 [왼쪽, 위, 너비, 높이] (%) — 창틀 세로선에 맞춤
      panes: [[23.83, 32.23, 12.70, 38.28], [36.78, 32.23, 26.30, 38.28], [63.35, 32.23, 12.30, 38.28]] },
    { name: '거실 (실제 현장)', src: 'img/curtain/bg/living-site.jpg', ratio: 1200 / 646, bright: 1.26, tone: 'brightness(.84) saturate(.18) contrast(.96)', shade: 'linear-gradient(180deg,rgba(255,255,255,.10) 0,rgba(255,255,255,0) 22%,rgba(60,60,66,.06) 55%,rgba(50,50,56,.07) 88%,rgba(40,40,46,.09) 100%),linear-gradient(90deg,rgba(50,50,56,.14),rgba(50,50,56,0) 14%,rgba(50,50,56,0) 86%,rgba(50,50,56,.14))',   /* 천장 조명 아래 밝고 바닥·벽 끝으로 갈수록 어둡게 — 방 빛과 같이 */   /* 차가운 회백색 방에 맞춰 원단 노란기·밝기 낮춤(11/14) */   // 천장을 줄이고 바닥을 살려 커튼이 사진 가운데 오게(11/14)
      curtain: { left: 17.2, top: 19.7, width: 57.7, height: 60.2 }, blind: { left: 25.5, top: 20.4, width: 41.25, height: 52.0 },
      panes: [[25.5, 20.4, 20.6, 52.0], [46.1, 20.4, 20.65, 52.0]] }   /* 11/14 흰 2짝 샷시로 교체 */   // 가운데 창틀에서 2칸
    ,{ name: '안방', src: 'img/curtain/bg/master.jpg', bright: 1.05, hx: 3, ctone: 'sepia(.16) saturate(.9) brightness(.94)', shade: 'linear-gradient(180deg,rgba(255,238,215,.06) 0,rgba(255,238,215,0) 25%,rgba(90,68,48,.05) 60%,rgba(80,60,42,.13) 100%),linear-gradient(90deg,rgba(90,68,48,.12),rgba(90,68,48,0) 13%,rgba(90,68,48,0) 87%,rgba(90,68,48,.12))',   /* 커튼을 따뜻한 벽 톤·방 조명에 맞춤(11/14) */ ratio: 1536 / 1024, nolight: 'img/curtain/bg/master-nolight.jpg',
      curtain: { left: 16.7, top: 23.7, width: 65.5, height: 54.4 }, blind: { left: 24.6, top: 28.0, width: 30.9, height: 50.1 },
      curtainWin: { left: 16.7, top: 23.7, width: 41.6, height: 54.4 },   // '창문만': 커튼박스가 왼쪽 벽 모서리~창문 끝까지(대표님 참고 사진)
      panes: [[24.6, 28.0, 15.8, 50.1], [40.6, 28.0, 14.9, 50.1]] },   // 가운데 창틀에서 2칸
    { name: '작은방', src: 'img/curtain/bg/small.jpg', bright: 1.05, hx: 3, ctone: 'sepia(.16) saturate(.9) brightness(.94)', shade: 'linear-gradient(180deg,rgba(255,238,215,.06) 0,rgba(255,238,215,0) 25%,rgba(90,68,48,.05) 60%,rgba(80,60,42,.13) 100%),linear-gradient(90deg,rgba(90,68,48,.12),rgba(90,68,48,0) 13%,rgba(90,68,48,0) 87%,rgba(90,68,48,.12))',   /* 커튼을 따뜻한 벽 톤·방 조명에 맞춤(11/14) */ ratio: 1536 / 1024, rail: true, cove: [.68, 1.15],   /* 간접조명 5% 더 선명·면적 조금 넓게(11/14) */ nolight: 'img/curtain/bg/small-nolight.jpg',
      curtain: { left: 18.0, top: 15.6, width: 63.7, height: 69.3 }, blind: { left: 31.1, top: 21.8, width: 37.1, height: 53.3 } },
    { name: '입구방', src: 'img/curtain/bg/entry-room.jpg', bright: 1.05, hx: 3, ctone: 'sepia(.16) saturate(.9) brightness(.94)', shade: 'linear-gradient(180deg,rgba(255,238,215,.06) 0,rgba(255,238,215,0) 25%,rgba(90,68,48,.05) 60%,rgba(80,60,42,.13) 100%),linear-gradient(90deg,rgba(90,68,48,.12),rgba(90,68,48,0) 13%,rgba(90,68,48,0) 87%,rgba(90,68,48,.12))',   /* 커튼을 따뜻한 벽 톤·방 조명에 맞춤(11/14) */ ratio: 1536 / 1024, nolight: 'img/curtain/bg/entry-room-nolight.jpg',
      curtain: { left: 19.9, top: 14.9, width: 60.2, height: 71.8 }, blind: { left: 32.0, top: 21.7, width: 35.8, height: 51.5 } },
    // 아래는 블라인드만 (커튼 화면에는 안 나옴)
    { name: '드레스룸', src: 'img/curtain/bg/dress.jpg', ratio: 1536 / 1024, nolight: 'img/curtain/bg/dress-nolight.jpg', blind: { left: 41.9, top: 27.5, width: 15.6, height: 27.7 } },
    { name: '부엌 A', src: 'img/curtain/bg/kitchen-1.jpg', ratio: 1536 / 1024, blind: { left: 35.7, top: 47.3, width: 26.8, height: 11.0 } },
    { name: '부엌 B', src: 'img/curtain/bg/kitchen-2.jpg', ratio: 1536 / 1024, nolight: 'img/curtain/bg/kitchen-2-nolight.jpg', blind: { left: 34.0, top: 26.6, width: 29.7, height: 29.3 } },
    { name: '세탁실', src: 'img/curtain/bg/laundry.jpg', ratio: 1536 / 1024, nolight: 'img/curtain/bg/laundry-nolight.jpg', blind: { left: 34.6, top: 21.2, width: 29.1, height: 33.3 } }
  ],
  MAX_PHOTOS: 12,
  MAX_COMPARE: 10,
  // 사진 설명 — 키: '<공간>/<제품>-<번호>'
  CAPTIONS: {
    // 'living/chiffon-1': '창원 ○○아파트 34평 거실 · 쉬폰 커튼',
  },
  // 전·후 비교 설명 — 키: 번호
  COMPARE_CAPTIONS: {
    // 1: '김해 ○○아파트 거실 · 속지+겉지 커튼',
  }
};

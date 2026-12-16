/* fb1201 — 전후 비교 공용 그리기(대표님 빈 방 사진 14장).
   대표님 지시(12/1): "화분 쓰지 마, 실제 비포 애프터로" — 전(시공 전) = 대표님이 준 빈 방 사진(커튼·블라인드·화분 없음),
   후(시공 후) = 같은 사진의 창 자리에 고른 제품(커튼·블라인드)을 그려 입힌 체험 화면.
   - 사진: ours/fb1201-before/photos/fb1201-<방>.jpg (원본 4K 를 1800×1200 으로 줄이고 메타데이터를 뺀 사본). 고를 때만 불러옴.
   - 창 자리(%)는 지연판 curtain/photos.js 의 ROOMS_BG 값(같은 사진 구도)을 옮겨 적음. 원본 파일은 고치지 않음.
   - 캔버스에 직접 그림(그림자 필터 없음). 직원 GPT판·직원 지연판·고객용·독립 E 내보내기가 함께 씀. */
(() => {
  'use strict';
  if (window.FB1201Core) return;
  const here = (document.currentScript && document.currentScript.src) || '';
  const BASE = here ? here.replace(/[^/]*(?:\?.*)?$/, '') + 'photos/' : 'ours/fb1201-before/photos/';

  // [id, 이름, 파일, 커튼 자리, 블라인드 창, 창 칸들] — 값은 % (왼쪽, 위, 너비, 높이)
  const ROOMS = [
    ['living-25a', '거실 25평 A', { left: 33.3, top: 41.0, width: 32.4, height: 25.5 }, { left: 38.0, top: 41.8, width: 22.7, height: 22.2 }, [[38.0, 41.8, 11.8, 22.2], [49.8, 41.8, 10.9, 22.2]]],
    ['living-25b', '거실 25평 B', { left: 32.0, top: 33.0, width: 36.3, height: 33.5 }, { left: 36.0, top: 33.5, width: 27.7, height: 31.5 }, [[36.0, 33.5, 10.5, 31.5], [46.5, 33.5, 17.2, 31.5]]],
    ['living-29', '거실 29평', { left: 32.7, top: 39.0, width: 33.6, height: 23.0 }, { left: 38.7, top: 40.0, width: 22.3, height: 20.5 }, [[38.7, 40.0, 7.3, 20.5], [46.0, 40.0, 15.0, 20.5]]],
    ['living-34a', '거실 34평 A 판상형', { left: 33.7, top: 40.5, width: 31.6, height: 21.5 }, { left: 36.7, top: 41.0, width: 25.3, height: 19.0 }, [[36.7, 41.0, 6.8, 19.0], [43.5, 41.0, 12.0, 19.0], [55.5, 41.0, 6.5, 19.0]]],
    ['living-34b', '거실 34평 B 타워형', { left: 30.0, top: 38.5, width: 38.0, height: 25.5 }, { left: 34.0, top: 39.8, width: 26.7, height: 22.7 }, [[34.0, 39.8, 7.8, 22.7], [41.8, 39.8, 11.9, 22.7], [53.7, 39.8, 7.0, 22.7]]],
    ['living-40', '거실 40평', { left: 29.0, top: 40.5, width: 42.1, height: 24.5 }, { left: 29.95, top: 41.2, width: 39.7, height: 21.5 }, [[29.95, 41.2, 12.5, 21.5], [42.45, 41.2, 15.0, 21.5], [57.45, 41.2, 12.25, 21.5]]],
    ['living-48', '거실 48평', { left: 29.0, top: 40.0, width: 34.5, height: 22.5 }, { left: 34.3, top: 41.0, width: 26.7, height: 20.5 }, [[34.3, 41.0, 6.4, 20.5], [40.7, 41.0, 14.6, 20.5], [55.3, 41.0, 5.7, 20.5]]],
    ['master', '안방', { left: 29.0, top: 32.0, width: 41.0, height: 33.5 }, { left: 33.0, top: 34.5, width: 20.7, height: 30.5 }, [[33.0, 34.5, 11.0, 30.5], [44.0, 34.5, 9.7, 30.5]]],
    ['small', '작은방', { left: 33.0, top: 35.0, width: 33.0, height: 30.5 }, { left: 39.0, top: 36.5, width: 21.7, height: 26.0 }, [[39.0, 36.5, 11.0, 26.0], [50.0, 36.5, 10.7, 26.0]]],
    ['entry', '입구방', { left: 32.3, top: 35.0, width: 35.4, height: 34.0 }, { left: 37.8, top: 36.0, width: 24.4, height: 30.5 }, [[37.8, 36.0, 12.4, 30.5], [50.2, 36.0, 12.0, 30.5]]],
    ['dress', '드레스룸', null, { left: 42.5, top: 30.0, width: 14.8, height: 23.8 }, null],
    ['kitchen-a', '부엌 A', null, { left: 38.7, top: 46.0, width: 23.0, height: 10.1 }, [[38.7, 46.0, 17.0, 10.1], [55.7, 46.0, 6.0, 10.1]]],
    ['kitchen-b', '부엌 B', null, { left: 36.0, top: 31.0, width: 27.5, height: 23.0 }, [[36.0, 31.0, 13.8, 23.0], [49.8, 31.0, 13.7, 23.0]]],
    ['laundry', '세탁실', null, { left: 34.3, top: 20.7, width: 30.2, height: 35.1 }, [[34.3, 20.7, 15.4, 35.1], [49.7, 20.7, 14.8, 35.1]]]
  ].map(([id, name, curtain, blind, panes]) => ({ id, name, file: 'fb1201-' + id + '.jpg', curtain, blind, panes }));
  const FIRST = 'living-34a';

  // 제품: 지연판 ④ 의 제품 이름(id)과 GPT판 장면 종류(t)를 같은 그리기로 모음
  const PRODUCTS = {
    chiffon: { name: '쉬폰 커튼', draw: 'sheer', color: '#f4f1ea' },
    sheer: { name: '속지 커튼', draw: 'sheer', color: '#f4f1ea' },
    linen: { name: '린넨 커튼', draw: 'linen', color: '#e6dccb' },
    blackout: { name: '암막 커튼', draw: 'drape', color: '#8f8577', alpha: 0.98 },
    nonblackout: { name: '생활차단 커튼', draw: 'drape', color: '#cbbda6', alpha: 0.94 },
    drape: { name: '겉지 커튼', draw: 'drape', color: '#cbbda6', alpha: 0.95 },
    double: { name: '이중커튼', draw: 'double', color: '#b9a88f', color2: '#f4f1ea' },
    shape: { name: '형상기억 커튼', draw: 'drape', color: '#d8ccb8', alpha: 0.95 },
    hotel: { name: '호텔식 커튼', draw: 'drape', color: '#a99a84', alpha: 0.97 },
    roller: { name: '롤스크린', draw: 'roller', color: '#ece7dd' },
    combi: { name: '콤비 블라인드', draw: 'combi', color: '#e9e4da' },
    triple: { name: '트리플 블라인드', draw: 'combi', color: '#e4ded2' },
    wood: { name: '우드 블라인드', draw: 'slat', color: '#b38a5e', pitch: 16 },
    aluminum: { name: '알루미늄 블라인드', draw: 'slat', color: '#d9d9d6', pitch: 26 },
    honeycomb: { name: '허니콤 블라인드', draw: 'honey', color: '#efe9de' },
    vertical: { name: '버티컬 블라인드', draw: 'vertical', color: '#ece6da' },
    motor: { name: '전동 커튼', draw: 'drape', color: '#b9a88f', alpha: 0.96 }
  };
  const ALIAS = { bo: 'blackout', nbo: 'nonblackout', alu: 'aluminum', honey: 'honeycomb', roll: 'roller', roman: 'roller' };
  const COLORS = {
    fabric: [['화이트', '#f3f1ec'], ['아이보리', '#ece3cf'], ['베이지', '#cdbb9e'], ['그레이', '#9a9a96'], ['차콜', '#5b5853']],
    wood: [['내추럴', '#c49a6c'], ['월넛', '#7a5536'], ['화이트', '#ece7de'], ['그레이', '#9b958c']]
  };
  const product = id => PRODUCTS[ALIAS[id] || id] || null;
  const isBlind = p => !!p && /^(roller|combi|slat|honey|vertical)$/.test(p.draw);

  const cache = new Map();
  function load(id) {
    const room = ROOMS.find(r => r.id === id) || ROOMS.find(r => r.id === FIRST);
    if (!cache.has(room.id)) {
      cache.set(room.id, new Promise((resolve, reject) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => resolve(img);
        img.onerror = () => { cache.delete(room.id); reject(new Error('사진을 불러오지 못했습니다.')); };
        img.src = BASE + room.file;
      }));
    }
    return cache.get(room.id);
  }

  // ── 색 도우미
  const hex = c => { const m = /^#?([\da-f]{6})$/i.exec(String(c || '').trim()); const n = parseInt(m ? m[1] : 'e9e4da', 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  // 방 조명에 맞춰 원단 색을 살짝 따뜻하고 차분하게(지연판 ctone 'sepia(.16) brightness(.94)' 정도)
  const tone = rgb => rgb.map((v, i) => Math.round((v * 0.86 + [200, 182, 156][i] * 0.14) * 0.95));
  const rgba = (rgb, k, a) => 'rgba(' + rgb.map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join(',') + ',' + a + ')';

  function panel(ctx, x, y, w, h, rgb, alpha, foldPx, phase = 0) {
    if (w < 1 || h < 1) return;
    const folds = Math.max(3, Math.round(w / foldPx));
    if (alpha >= 1) { ctx.fillStyle = rgba(rgb, 0.89, 1); ctx.fillRect(x, y, w, h); }   // 12/16 피드백 19: 1px 주름 줄 사이 틈(반쯤 덮인 픽셀)으로 창이 비치지 않게 밑판을 먼저 깜
    for (let i = 0; i < w; i += 1) {
      const s = Math.sin((i / w * folds + phase) * Math.PI * 2);
      const k = 0.84 + 0.1 * (s * 0.5 + 0.5) + (s > 0.85 ? 0.05 : 0);
      ctx.fillStyle = rgba(rgb, k, alpha);
      ctx.fillRect(x + i, y, 1.15, h);
    }
    const g = ctx.createLinearGradient(0, y, 0, y + h); // 아래로 갈수록 조금 어둡게(방 빛)
    g.addColorStop(0, 'rgba(255,248,236,' + 0.06 * alpha + ')'); g.addColorStop(0.55, 'rgba(70,55,40,0)'); g.addColorStop(1, 'rgba(70,55,40,' + 0.12 * alpha + ')');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = rgba(rgb, 0.7, Math.min(1, alpha + 0.1)); // 밑단
    ctx.fillRect(x, y + h - Math.max(1, h * 0.008), w, Math.max(1, h * 0.008));
  }

  function curtainZone(room) {
    if (room.curtain) return room.curtain;
    const b = room.blind; // 블라인드만 다는 공간: 창 둘레에 '창문만' 커튼 자리
    return { left: b.left - b.width * 0.18, top: b.top - b.height * 0.12, width: b.width * 1.36, height: b.height * 1.24 };
  }

  function drawCurtain(ctx, W, H, room, p, color, color2) {
    const z = curtainZone(room);
    const x = z.left / 100 * W, y = z.top / 100 * H, w = z.width / 100 * W, h = z.height / 100 * H;
    const fold = Math.max(10, W * 0.012), rgb = tone(hex(color || p.color));
    ctx.fillStyle = 'rgba(70,62,54,.55)'; ctx.fillRect(x, y - Math.max(2, H * 0.003), w, Math.max(2, H * 0.004)); // 레일
    if (p.draw === 'sheer' || p.draw === 'linen') {
      const a = p.draw === 'sheer' ? 0.62 : 0.84;
      panel(ctx, x, y, w / 2, h, rgb, a, fold); panel(ctx, x + w / 2, y, w / 2, h, rgb, a, fold, 0.5);
      return;
    }
    if (p.draw === 'double') {
      const s = tone(hex(color2 || p.color2));
      panel(ctx, x, y, w / 2, h, s, 0.6, fold * 0.8); panel(ctx, x + w / 2, y, w / 2, h, s, 0.6, fold * 0.8, 0.5);
    }
    const side = w * (p.draw === 'double' ? 0.22 : 0.27), a = (p.alpha || 0.97) >= 0.98 ? 1 : (p.alpha || 0.97);   /* 12/16 대표 피드백 19: 암막은 원단 너머 창틀이 비치지 않게 불투명 */
    panel(ctx, x, y, side, h, rgb, a, fold * 1.25); panel(ctx, x + w - side, y, side, h, rgb, a, fold * 1.25, 0.5);
  }

  function drawBlind(ctx, W, H, room, p, color) {
    const panes = room.panes && room.panes.length ? room.panes : [[room.blind.left, room.blind.top, room.blind.width, room.blind.height]];
    const rgb = tone(hex(color || p.color));
    for (const [l, t, wd, ht] of panes) {
      const x = l / 100 * W, y = t / 100 * H, w = wd / 100 * W, h = ht / 100 * H;
      const rail = Math.max(3, h * 0.045);
      ctx.fillStyle = rgba(rgb, 0.82, 1); ctx.fillRect(x - 1, y - rail * 0.4, w + 2, rail);
      const top = y + rail * 0.6;
      if (p.draw === 'roller') {
        const d = (h - rail * 0.6) * 0.72;
        const g = ctx.createLinearGradient(0, top, 0, top + d); g.addColorStop(0, rgba(rgb, 1.02, 0.96)); g.addColorStop(1, rgba(rgb, 0.92, 0.96));
        ctx.fillStyle = g; ctx.fillRect(x, top, w, d);
        ctx.fillStyle = rgba(rgb, 0.65, 1); ctx.fillRect(x, top + d - Math.max(2, h * 0.018), w, Math.max(2, h * 0.018));
      } else if (p.draw === 'combi') {
        const d = h - rail * 0.6, band = Math.max(4, d / 13);
        for (let k = 0, yy = top; yy < top + d; k++, yy += band) {
          const bh = Math.min(band, top + d - yy);
          ctx.fillStyle = k % 2 ? rgba(rgb, 1, 0.42) : rgba(rgb, 0.97, 0.95); ctx.fillRect(x, yy, w, bh);
          if (!(k % 2)) { ctx.fillStyle = rgba(rgb, 0.8, 0.5); ctx.fillRect(x, yy + bh - 1, w, 1); }
        }
        ctx.fillStyle = rgba(rgb, 0.65, 1); ctx.fillRect(x, top + d - Math.max(2, h * 0.015), w, Math.max(2, h * 0.015));
      } else if (p.draw === 'slat') {
        const d = h - rail * 0.6, pitch = d / (p.pitch || 18);
        for (let yy = top; yy < top + d - 1; yy += pitch) {
          const sh = Math.min(pitch * 0.86, top + d - yy);
          const g = ctx.createLinearGradient(0, yy, 0, yy + sh); g.addColorStop(0, rgba(rgb, 1.1, 0.97)); g.addColorStop(1, rgba(rgb, 0.78, 0.97));
          ctx.fillStyle = g; ctx.fillRect(x, yy, w, sh);
        }
        ctx.fillStyle = 'rgba(80,70,60,.35)';
        for (const f of [0.22, 0.78]) ctx.fillRect(x + w * f, top, Math.max(1, W * 0.0008), d);
      } else if (p.draw === 'honey') {
        const d = (h - rail * 0.6) * 0.8, cell = Math.max(4, d / 18);
        ctx.fillStyle = rgba(rgb, 1, 0.9); ctx.fillRect(x, top, w, d);
        ctx.fillStyle = rgba(rgb, 0.8, 0.6);
        for (let yy = top + cell; yy < top + d; yy += cell) ctx.fillRect(x, yy, w, 1);
        ctx.fillStyle = rgba(rgb, 0.7, 1); ctx.fillRect(x, top + d - Math.max(2, h * 0.015), w, Math.max(2, h * 0.015));
      } else { // vertical
        const d = h - rail * 0.6, vane = Math.max(6, w / Math.max(4, Math.round(w / (W * 0.012))));
        for (let xx = x; xx < x + w - 1; xx += vane) {
          const vw = Math.min(vane * 0.92, x + w - xx);
          const g = ctx.createLinearGradient(xx, 0, xx + vw, 0); g.addColorStop(0, rgba(rgb, 0.86, 0.9)); g.addColorStop(0.5, rgba(rgb, 1.04, 0.9)); g.addColorStop(1, rgba(rgb, 0.86, 0.9));
          ctx.fillStyle = g; ctx.fillRect(xx, top, vw, d);
        }
      }
    }
  }


  // v145 12/15 대표님: "설치 전후 바닥 햇빛이 똑같다" → 커튼이 가린 창으로 들어오는 바닥 빛만 원단 투과율만큼 줄임
  //  쉬폰·린넨은 빛이 은은히 퍼지게(번지게), 암막은 직사광 거의 없앰. 가리지 않은 창 칸의 빛은 그대로.
  //  바닥의 밝은 빛 자국 = 사진 밝기 - 주변 바닥 밝기(크게 흐린 값). 바닥 점 → 창 아래끝으로 소실점 방향 투영해서 그 창 자리가 가려졌는지 봄.
  const TRANS = { sheer: 0.55, linen: 0.38, drape: 0.14, roller: 0.3, combi: 0.45, slat: 0.32, honey: 0.35, vertical: 0.3 };
  const DIFFUSE = { sheer: 1, linen: 0.8 };
  function blurBox(src, w, h, r) {
    const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
    for (let y = 0; y < h; y++) { let acc = 0; const o = y * w; for (let x = -r; x <= r; x++) acc += src[o + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) { tmp[o + x] = acc / (2 * r + 1); acc += src[o + Math.min(w - 1, x + r + 1)] - src[o + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let acc = 0; for (let y = -r; y <= r; y++) acc += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) { out[y * w + x] = acc / (2 * r + 1); acc += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]; } }
    return out;
  }
  // 창 가로 자리(0~100%)별 투과율: 제품이 그 칸을 가리면 원단 값, 아니면 1
  function coverage(room, p, xPct) {
    if (isBlind(p)) {
      const panes = room.panes && room.panes.length ? room.panes : [[room.blind.left, room.blind.top, room.blind.width, room.blind.height]];
      const inside = panes.some(([l, , w]) => xPct >= l && xPct <= l + w);
      if (!inside) return 1;
      const t = p.draw === 'roller' ? 0.72 * TRANS.roller + 0.28 : p.draw === 'honey' ? 0.8 * TRANS.honey + 0.2 : TRANS[p.draw] ?? 0.4;
      return t;
    }
    const z = curtainZone(room), u = (xPct - z.left) / z.width;
    if (u < 0 || u > 1) return 1;
    if (p.draw === 'sheer' || p.draw === 'linen') return TRANS[p.draw];
    const a = p.alpha || 0.97, dk = a >= 0.98 ? 0.03 : TRANS.drape;
    const side = p.draw === 'double' ? 0.22 : 0.27, inSide = u < side || u > 1 - side;
    if (p.draw === 'double') return inSide ? TRANS.sheer * dk : TRANS.sheer;
    return inSide ? dk : 1;
  }
  function sunlight(ctx, W, H, room, p) {
    const S = 4, w = Math.max(8, Math.round(W / S)), h = Math.max(8, Math.round(H / S));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const cx = c.getContext('2d', { willReadFrequently: true }); cx.drawImage(ctx.canvas, 0, 0, w, h);
    const d = cx.getImageData(0, 0, w, h).data, lum = new Float32Array(w * h);
    for (let i = 0, j = 0; j < lum.length; i += 4, j++) lum[j] = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    // 주변 바닥 밝기: 밝은 자국을 눌러 가며 세 번 크게 흐림
    const R = Math.max(4, Math.round(w * 0.085));
    let amb = blurBox(lum, w, h, R);
    for (let k = 0; k < 3; k++) { const m = new Float32Array(lum.length); for (let j = 0; j < m.length; j++) m[j] = Math.min(lum[j], amb[j]); amb = blurBox(m, w, h, R); }
    const win = isBlind(p) ? room.blind : (room.curtain || room.blind);
    /* 12/16 대표 피드백 19: 햇빛 든 바닥은 주변(크게 흐린 값)도 같이 밝아 빛 자국이 덜 잡히던 것 — 줄마다 바닥 밝기 하위 35%를 바닥 기준으로 같이 씀 */
    { const yS = Math.floor((win.top + win.height) / 100 * h); for (let y = yS; y < h; y++) { const row = []; for (let x = Math.max(0, Math.floor(w * (win.left - 8) / 100)); x < Math.min(w, Math.ceil(w * (win.left + win.width + 8) / 100)); x++) row.push(lum[y * w + x]); row.sort((a2, b2) => a2 - b2); const q = row[Math.floor(row.length * .1)] || 0; for (let x = 0; x < w; x++) { const j = y * w + x; if (q < amb[j]) amb[j] = q; } } }
    const gw = room.blind || win, yb = Math.min(win.top + win.height, gw.top + gw.height) / 100 * h,   /* 12/16 피드백 19: 빛 자국은 창 유리 바로 아래부터(커튼 자리 아래끝이 아니라) */ vx = (win.left + win.width / 2) / 100 * w, vy = (win.top + win.height * 0.45) / 100 * h;
    const y0 = Math.floor(yb + h * 0.01);
    // 바닥 빛 자국(excess)과 그 자리의 투과율
    const ex = new Float32Array(w * h), tr = new Float32Array(w * h).fill(1);
    let any = false;
    /* 12/16 대표 피드백 19: 창 바로 아래 바닥 빛 자국은 거의 창 바로 밑 — 소실점으로 모으면 가운데로 몰려 가린 칸 빛이 남던 것 → 바로 아래 칸으로 봄 */
    const E0 = new Float32Array(w * h);
    for (let y = y0; y < h; y++) for (let x = 0; x < w; x++) { const j = y * w + x, e = lum[j] - amb[j] - 3; if (e > 0) E0[j] = e; }
    const src = (x, y) => { const k = (yb - vy) / Math.max(1, y - vy); return (vx + (x - vx) * Math.max(k, 0.92)) / w * 100; };
    const blk = !isBlind(p) && (p.alpha || 0) >= 0.98;
    for (let y = y0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const j = y * w + x, e = E0[j];
        if (!e) continue;
        const xw = src(x, y);
        /* 암막: 창 유리 밖으로 잡힌 자국(벽 반사 등)은 그대로, 가린 칸에서 온 빛은 없앰. 가장자리는 부드럽게 */
        let t = coverage(room, p, xw);
        if (blk) { const z = curtainZone(room), sd = 0.27, gl = z.left + z.width * sd, gr = z.left + z.width * (1 - sd), m = 1.2; const u = xw < gl ? Math.max(0, Math.min(1, (xw - (gl - m)) / (2 * m))) : xw > gr ? Math.max(0, Math.min(1, ((gr + m) - xw) / (2 * m))) : 1; /* 가린 칸 = 0, 열린 가운데 = 1, 경계는 부드럽게, 커튼 밖 4%까지(비스듬히 든 빛) */ const dy = (y - yb) / h * 100, xp = x / w * 100, floor = xp >= z.left - 1.2 * dy + 1 && xp <= z.left + z.width + 1.2 * dy - 1;   /* 바닥만(벽 아래쪽 밝은 곳은 그대로) */ const inZ = xw >= z.left && xw <= z.left + z.width, ext = false; if (floor && (inZ || ext)) t = Math.max(0.0, u); else if (!floor) t = 1; }
        if (t >= 0.999) continue;
        ex[j] = blk && t < 0.5 ? e + 9 * (1 - 2 * t) : e; tr[j] = t; any = true;   /* 암막이 가린 칸 빛은 주변 바닥보다 살짝 더 어둡게(그늘) */
      }
    }
    if (!any) return;
    const df = DIFFUSE[p.draw] || (p.draw === 'double' ? 0.9 : 0);
    // 원단을 지난 빛: 투과율만큼 + 쉬폰·린넨은 넓게 번짐(같은 양을 흐려서 퍼뜨림)
    const pass = new Float32Array(w * h); for (let j = 0; j < pass.length; j++) pass[j] = ex[j] * tr[j];
    let spread = pass;
    if (df) { const b = blurBox(pass, w, h, Math.max(2, Math.round(w * 0.03))); spread = new Float32Array(pass.length); for (let j = 0; j < pass.length; j++) spread[j] = pass[j] * (1 - 0.7 * df) + b[j] * 0.7 * df * 1.05; }
    // 사진 밝기 배율 = (사진 - 빛 자국 + 지난 빛) / 사진  → 전체 해상도에 부드럽게 적용
    const f = new Float32Array(w * h).fill(1);
    for (let y = Math.max(0, y0 - 2); y < h; y++) for (let x = 0; x < w; x++) { const j = y * w + x; if (!ex[j] && !spread[j]) continue; const L = Math.max(1, lum[j]); f[j] = Math.max(0.25, (L - ex[j] + spread[j]) / L); }
    const fs = blurBox(f, w, h, 1);
    const top = Math.max(0, Math.floor((y0 - 3) * S));
    const D = ctx.getImageData(0, top, W, H - top), q = D.data;
    for (let Y = top; Y < H; Y++) {
      const gy = Math.min(h - 1, Y / S), y1 = Math.floor(gy), y2 = Math.min(h - 1, y1 + 1), ty = gy - y1;
      for (let X = 0; X < W; X++) {
        const gx = Math.min(w - 1, X / S), x1 = Math.floor(gx), x2 = Math.min(w - 1, x1 + 1), tx = gx - x1;
        const v = (fs[y1 * w + x1] * (1 - tx) + fs[y1 * w + x2] * tx) * (1 - ty) + (fs[y2 * w + x1] * (1 - tx) + fs[y2 * w + x2] * tx) * ty;
        if (v > 0.997 && v < 1.003) continue;
        const i = ((Y - top) * W + X) * 4;
        q[i] = Math.min(255, q[i] * v); q[i + 1] = Math.min(255, q[i + 1] * v); q[i + 2] = Math.min(255, q[i + 2] * v);
      }
    }
    ctx.putImageData(D, 0, top);
  }

  // canvas 에 '시공 후' 그리기: 사진 + 제품. spec = { product: id, color, color2 }
  function draw(canvas, img, roomId, spec) {
    const room = ROOMS.find(r => r.id === roomId) || ROOMS.find(r => r.id === FIRST);
    const W = canvas.width = img.naturalWidth || img.width, H = canvas.height = img.naturalHeight || img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, W, H);
    const p = product(spec && spec.product) || PRODUCTS.chiffon;
    try { if (!spec || spec.sun !== false) sunlight(ctx, W, H, room, p); } catch (e) { /* 빛 계산이 안 되면 사진 그대로 */ }
    if (isBlind(p)) drawBlind(ctx, W, H, room, p, spec && spec.color);
    else drawCurtain(ctx, W, H, room, p, spec && spec.color, spec && spec.color2);
    return canvas;
  }

  // GPT판 평형(25A·34B…)·방 이름을 대표님 사진으로 맞춤(맞는 게 없으면 거실 34평 A)
  function roomFor(type, name) {
    const t = String(type || '').toUpperCase(), n = String(name || '');
    if (/안방/.test(n)) return 'master';
    if (/작은방/.test(n)) return 'small';
    if (/입구|알파/.test(n)) return 'entry';
    if (/드레스/.test(n)) return 'dress';
    if (/주방|부엌|식당/.test(n)) return 'kitchen-a';
    if (/세탁|다용도/.test(n)) return 'laundry';
    if (/^25A/.test(t)) return 'living-25a';
    if (/^25B/.test(t)) return 'living-25b';
    if (/^29/.test(t)) return 'living-29';
    if (/^34B/.test(t)) return 'living-34b';
    if (/^40/.test(t)) return 'living-40';
    if (/^4[5-9]/.test(t)) return 'living-48';
    return FIRST;
  }

  window.FB1201Core = {
    version: 'fb1201-core-1', base: BASE, first: FIRST, rooms: ROOMS, products: PRODUCTS, colors: COLORS,
    product, isBlind, load, draw, roomFor, photoUrl: id => BASE + ((ROOMS.find(r => r.id === id) || ROOMS.find(r => r.id === FIRST)).file),
    note: '제품을 입힌 체험 화면입니다. 실제 색감은 매장에서 확인해 주세요.'
  };
})();

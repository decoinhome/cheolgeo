/* 모델하우스: 원단·색으로 시공 사례 찾기 (Claude2, 2026-11-26)
   - 직원용(/modelhouse/staff/), 고객용(/modelhouse/customer/), E(/modelhouse/e/ · /modelhouse/e/customer/) 모두 같은 화면.
   - 고객용·E 는 서버가 고객 공개 규칙(주소·사람·문서 의심·대표 숨김 제외)을 적용한 목록만 준다.
   - 사진 위(오른쪽 위·아래)에는 아무것도 올리지 않는다. 화면 아래쪽에 별도 구역으로 붙는다. */
(() => {
  'use strict';
  if (window.Claude2Fabric) return;
  const staffPage = /^\/modelhouse\/staff\//u.test(location.pathname);
  const api = staffPage
    ? { search: '/api/v2/claude2/fabric/search', photo: key => '/api/v2/claude2/fabric/photo/' + key, status: '/api/v2/claude2/fabric/status', review: '/api/v2/claude2/fabric/review' }
    : { search: '/modelhouse/customer/claude2/search', photo: key => '/modelhouse/customer/img/claude2/' + key + '.jpg' };
  const examples = ['린넨 아이보리', '암막 그레이', '콤비 화이트', '우드 월넛', 'ㅎㄴㅋ'];
  let status = null;
  let lastFabric = null;

  const el = (tag, props = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
      else if (value !== undefined && value !== null && value !== false) node.setAttribute(key, value === true ? '' : value);
    }
    for (const child of children.flat()) if (child) node.append(child);
    return node;
  };
  const button = (text, action, className = '') => el('button', { type: 'button', class: className, text, onclick: action });
  const photoUrl = (key, size = 't') => api.photo(key) + '?s=' + size;

  async function getJSON(url) {
    const response = await fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' } });
    if (!response.ok) throw Error(response.status === 429 ? '요청이 많습니다. 잠시 뒤 다시 찾아 주세요.' : '목록을 불러오지 못했습니다.');
    return response.json();
  }

  // v145 12/15: GitHub 미리보기(서버 밖)에서는 서버 검색을 부를 수 없어 '목록을 불러오지 못했습니다'가 떴음
  //  → 서버 고객용 목록을 받아 둔 ours/v145/fabric-index.json 으로 같은 규칙(원단·색·제품 번호·초성·붙여 쓰기) 검색. 사진은 데코인홈 서버에서.
  const offServer = !/^\/modelhouse\//u.test(location.pathname);
  if (offServer && !staffPage && window.DECO_SRV_BASE) {
    const origin = new URL(window.DECO_SRV_BASE).origin;
    api.photo = key => origin + '/modelhouse/customer/img/claude2/' + key + '.jpg';
  }
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const norm = t => String(t || '').toLowerCase().replace(/[\s·()\-_/.,]+/gu, '');
  const cho = t => [...String(t || '')].map(ch => { const c = ch.charCodeAt(0) - 0xAC00; return c >= 0 && c < 11172 ? CHO[Math.floor(c / 588)] : ch; }).join('');
  let localIx = null;
  const IX_URL = new URL('../../ours/v145/fabric-index.json', (document.currentScript && document.currentScript.src) || location.href);
  function loadIndex() {
    if (!localIx) {
      localIx = fetch(IX_URL, { credentials: 'same-origin' })
        .then(r => { if (!r.ok) throw Error('목록을 불러오지 못했습니다.'); return r.json(); })
        .then(d => {
          const rows = d.items.map(([key, title, sub, kind, hex, photos, tags]) => {
            const words = [title, sub, ...tags].join(' ');
            return { item: { key, title, sub, kind, hex, group: 'sian', photos }, text: norm(words), chos: words.split(/[\s·()/,]+/u).filter(Boolean).map(w => cho(w)), tags: tags.map(norm) };
          });
          rows.byKey = new Map(rows.map(row => [row.item.key, row]));
          rows.known = d.q || {};   // 서버에서 미리 받아 둔 검색 결과(원단×색, 초성 등 1,000여 가지) — 있으면 그대로
          return rows;
        })
        .catch(e => { localIx = null; throw e; });
    }
    return localIx;
  }
  // 붙여 쓰기(예: 린넨아이보리)는 아는 낱말로 끊어 봄
  function splitJoined(token, vocab) {
    const memo = new Map();
    const go = i => { if (i === token.length) return []; if (memo.has(i)) return memo.get(i); let best = null;
      for (let j = token.length; j > i + 1; j--) { const w = token.slice(i, j); if (!vocab.has(w)) continue; const rest = go(j); if (rest) { best = [w, ...rest]; break; } }
      memo.set(i, best); return best; };
    return go(0);
  }
  async function localSearch(query, offset = 0) {
    const ix = await loadIndex();
    let tokens = String(query || '').trim().split(/\s+/u).map(norm).filter(Boolean);
    if (!tokens.length) return { ready: true, exact: true, total: 0, offset, items: [] };
    const isCho = t => /^[ㄱ-ㅎ]+$/u.test(t);
    const known = ix.known[[...tokens].sort().join(' ')];
    if (known) { const list = known[1].map(k => ix.byKey.get(k)).filter(Boolean).map(row => row.item); return { ready: true, exact: !!known[0], total: list.length, offset, items: list.slice(offset, offset + 24) }; }
    const hit = (row, t) => isCho(t) ? row.chos.some(c => c.startsWith(t)) : (row.text.includes(t) || row.tags.includes(t));
    let rows = ix.filter(row => tokens.every(t => hit(row, t)));
    if (!rows.length && tokens.length === 1 && !isCho(tokens[0])) {
      const vocab = new Set(); ix.forEach(row => row.tags.forEach(w => vocab.add(w)));
      ['린넨', '쉬폰', '암막', '콤비', '우드', '허니콤', '알루미늄', '롤', '속지', '겉지', '커튼', '블라인드'].forEach(w => vocab.add(w));
      const parts = splitJoined(tokens[0], vocab);
      if (parts && parts.length > 1) { tokens = parts; rows = ix.filter(row => tokens.every(t => hit(row, t))); }
    }
    let exact = true;
    if (!rows.length) { exact = false; rows = tokens.length > 1 ? ix.filter(row => hit(row, tokens[0])) : []; }   // 꼭 맞는 게 없으면 첫 낱말(원단)만 맞는 비슷한 사례
    const page = rows.slice(offset, offset + 24).map(row => row.item);
    return { ready: true, exact, total: rows.length, offset, items: page };
  }
  async function search(query, offset = 0) {
    if (offServer && !staffPage) return localSearch(query, offset);
    return getJSON(api.search + '?q=' + encodeURIComponent(query) + '&offset=' + offset);
  }

  // ---------- 방 사진 + 원단 그리기(크게 보기의 '입혀 보기'와 걸어가며 보기 영상이 같이 씀) ----------
  const imageCache = new Map();
  function loadImage(src) {
    if (!imageCache.has(src)) {
      imageCache.set(src, new Promise((resolve, reject) => {
        const image = new Image();
        image.decoding = 'async';
        image.onload = () => resolve(image);
        image.onerror = () => { imageCache.delete(src); reject(Error('사진을 불러오지 못했습니다.')); };
        image.src = src;
      }));
    }
    return imageCache.get(src);
  }

  function rooms() {
    const list = window.CURTAIN_CFG?.ROOMS_BG || [];
    return list.filter(room => room && room.src && (room.curtain || room.blind) && !/다른 사진/u.test(room.name)).map((room, index) => ({
      id: 'r' + index, name: room.name, src: room.src + (staffPage ? '?preview=scene' : ''), curtain: room.curtain, blind: room.blind,
      panes: room.panes, tone: room.ctone || '', ratio: room.ratio || 1.5, group: /거실/u.test(room.name) ? '거실' : room.name
    }));
  }

  // 원단 '느낌'만 만든다: 사례 사진에서는 대표 색(가운데 평균, 창 빛·그림자 제외)만 읽고, 결·주름은 계산으로 그린다.
  // 창에는 사진 조각을 절대 붙이지 않는다(대표님 11/26 지적).
  function texture(image, info = {}) {
    const text = (info.title || '') + ' ' + (info.sub || '');
    let avg = [214, 204, 190];
    if (image) {
      const probe = document.createElement('canvas');
      probe.width = probe.height = 48;
      const p = probe.getContext('2d', { willReadFrequently: true });
      const iw = image.naturalWidth || image.width, ih = image.naturalHeight || image.height;
      const side = Math.min(iw, ih) * .4;
      p.drawImage(image, (iw - side) / 2, (ih - side) * .5, side, side, 0, 0, 48, 48);
      let data;
      try { data = p.getImageData(0, 0, 48, 48).data; } catch (e) { data = null; }   // v145: 서버 사진(다른 주소)은 색을 못 읽으므로 원단 색값(hex)으로
      if (!data) { const m = /^#?([\da-f]{6})$/i.exec(info.hex || ''); const n = parseInt(m ? m[1] : 'd6ccbe', 16); data = new Uint8ClampedArray(48 * 48 * 4).map((_, i) => i % 4 === 3 ? 255 : [n >> 16 & 255, n >> 8 & 255, n & 255][i % 4]); }
      const keep = [];
      for (let i = 0; i < data.length; i += 4) {
        const l = .299 * data[i] + .587 * data[i + 1] + .114 * data[i + 2];
        if (l > 28 && l < 238) keep.push([data[i], data[i + 1], data[i + 2], l]);
      }
      keep.sort((a, b) => a[3] - b[3]);
      const mid = keep.slice(Math.floor(keep.length * .25), Math.ceil(keep.length * .75));
      if (mid.length) avg = [0, 1, 2].map(c => Math.round(mid.reduce((s, v) => s + v[c], 0) / mid.length));
    }
    // 이름에 색이 있으면(블랙·아이보리 등) 그 색을 주로 쓴다. 사진 가운데가 벽·창일 수 있어서.
    const hex = /^#([0-9a-f]{6})$/iu.exec(info.hex || '');
    if (hex) avg = [0, 2, 4].map((at, i) => Math.round(parseInt(hex[1].slice(at, at + 2), 16) * .8 + avg[i] * .2));
    const kind = info.kind === 'blind' ? 'blind' : 'curtain';
    const style = /콤비|트리플|쉐이드/u.test(text) ? 'combi' : /우드|오동/u.test(text) ? 'wood' : /알루미늄/u.test(text) ? 'aluminum' : /허니콤/u.test(text) ? 'honeycomb' : 'roller';
    const blackout = /암막|블랙아웃/u.test(text);
    const sheer = kind === 'curtain' && /쉬폰|속지|시폰|보일/u.test(text);
    // 은은한 짜임(결) 무늬: 사진이 아니라 계산으로 만든 128px 조각
    const size = 128;
    const weave = document.createElement('canvas');
    weave.width = weave.height = size;
    const w = weave.getContext('2d');
    const img = w.createImageData(size, size);
    let seed = (avg[0] * 31 + avg[1] * 17 + avg[2]) | 0;
    const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const linen = /린넨|리넨/u.test(text);
    const rows = Array.from({ length: size }, () => (rand() - .5) * (linen ? 14 : 6));
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const k = (y * size + x) * 4;
      const thread = (x % 3 === 0 ? -1.2 : 0) + (y % 3 === 1 ? -.8 : 0);
      const n = (rand() - .5) * 6 + rows[y] * .6 + thread;
      img.data[k] = Math.max(0, Math.min(255, avg[0] + n));
      img.data[k + 1] = Math.max(0, Math.min(255, avg[1] + n));
      img.data[k + 2] = Math.max(0, Math.min(255, avg[2] + n));
      img.data[k + 3] = 255;
    }
    w.putImageData(img, 0, 0);
    return { canvas: weave, avg, kind, style, sheer, blackout, image };
  }

  const rgba = (c, a, d = 0) => 'rgba(' + c.map(v => Math.max(0, Math.min(255, Math.round(v + d)))).join(',') + ',' + a + ')';

  function drawCurtain(ctx, rect, fabric, open = .16) {
    const pattern = ctx.createPattern(fabric.canvas, 'repeat');
    const panelW = rect.w * (1 - open) / 2;
    const pleats = Math.max(6, Math.round(panelW / (rect.h * .075)));
    const alpha = fabric.sheer ? .62 : fabric.blackout ? 1 : .96;
    for (const side of [0, 1]) {
      const x = side ? rect.x + rect.w - panelW : rect.x;
      ctx.save();
      ctx.translate(x, rect.y);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(panelW, 0);
      for (let i = pleats; i >= 0; i--) ctx.lineTo(panelW * i / pleats, rect.h - (i % 2 ? rect.h * .006 : 0));
      ctx.closePath();
      ctx.clip();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, panelW, rect.h);
      ctx.globalAlpha = 1;
      // 세로 주름: 부드러운 밝음·어두움 반복
      const shade = ctx.createLinearGradient(0, 0, panelW, 0);
      for (let i = 0; i < pleats; i++) {
        const p = i / pleats, q = 1 / pleats;
        shade.addColorStop(p, 'rgba(0,0,0,.16)');
        shade.addColorStop(p + q * .35, 'rgba(255,255,255,.10)');
        shade.addColorStop(p + q * .6, 'rgba(255,255,255,.04)');
      }
      shade.addColorStop(1, 'rgba(0,0,0,.16)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, panelW, rect.h);
      const v = ctx.createLinearGradient(0, 0, 0, rect.h);
      v.addColorStop(0, 'rgba(255,255,255,.05)'); v.addColorStop(.85, 'rgba(0,0,0,.04)'); v.addColorStop(1, 'rgba(0,0,0,.14)');
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, panelW, rect.h);
      const edge = ctx.createLinearGradient(side ? panelW : 0, 0, side ? panelW * .8 : panelW * .2, 0);
      edge.addColorStop(0, 'rgba(0,0,0,.12)'); edge.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = edge;
      ctx.fillRect(0, 0, panelW, rect.h);
      // 빛이 비치는 원단은 창 쪽 끝이 조금 밝게
      if (!fabric.blackout) {
        const glow = ctx.createLinearGradient(side ? 0 : panelW, 0, side ? panelW * .35 : panelW * .65, 0);
        glow.addColorStop(0, 'rgba(255,250,240,' + (fabric.sheer ? .22 : .08) + ')'); glow.addColorStop(1, 'rgba(255,250,240,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, panelW, rect.h);
      }
      ctx.restore();
    }
    const floor = ctx.createLinearGradient(0, rect.y + rect.h * .99, 0, rect.y + rect.h * 1.03);
    floor.addColorStop(0, 'rgba(0,0,0,.14)'); floor.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = floor;
    ctx.fillRect(rect.x, rect.y + rect.h * .99, panelW, rect.h * .04);
    ctx.fillRect(rect.x + rect.w - panelW, rect.y + rect.h * .99, panelW, rect.h * .04);
    ctx.fillStyle = 'rgba(60,54,48,.5)';
    ctx.fillRect(rect.x - rect.w * .005, rect.y - Math.max(2, rect.h * .01), rect.w * 1.01, Math.max(2, rect.h * .01));
  }

  function drawBlind(ctx, rect, fabric, down = .8) {
    const h = rect.h * down;
    const c = fabric.avg;
    const pattern = ctx.createPattern(fabric.canvas, 'repeat');
    ctx.save();
    ctx.beginPath(); ctx.rect(rect.x, rect.y, rect.w, h); ctx.clip();
    if (fabric.style === 'combi') {
      // 가로 띠: 불투명 띠와 비치는 띠가 번갈아
      const step = Math.max(6, rect.h * .075);
      for (let y = rect.y, i = 0; y < rect.y + h; y += step / 2, i++) {
        ctx.globalAlpha = i % 2 ? .4 : .95;
        ctx.fillStyle = pattern;
        ctx.fillRect(rect.x, y, rect.w, step / 2);
        ctx.globalAlpha = 1;
        ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.05)';
        ctx.fillRect(rect.x, y + step / 2 - 1, rect.w, 1);
      }
    } else if (fabric.style === 'wood' || fabric.style === 'aluminum') {
      const step = Math.max(4, rect.h * (fabric.style === 'wood' ? .045 : .03));
      for (let y = rect.y; y < rect.y + h; y += step) {
        ctx.fillStyle = pattern; ctx.fillRect(rect.x, y, rect.w, step * .86);
        const g = ctx.createLinearGradient(0, y, 0, y + step * .86);
        g.addColorStop(0, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(0,0,0,.16)');
        ctx.fillStyle = g; ctx.fillRect(rect.x, y, rect.w, step * .86);
        ctx.fillStyle = 'rgba(255,248,235,.18)'; ctx.fillRect(rect.x, y + step * .86, rect.w, step * .14);
      }
    } else {
      ctx.globalAlpha = fabric.blackout ? 1 : .93;
      ctx.fillStyle = pattern;
      ctx.fillRect(rect.x, rect.y, rect.w, h);
      ctx.globalAlpha = 1;
      if (fabric.style === 'honeycomb') {
        const step = Math.max(4, rect.h * .035);
        for (let y = rect.y; y < rect.y + h; y += step) {
          const g = ctx.createLinearGradient(0, y, 0, y + step);
          g.addColorStop(0, 'rgba(0,0,0,.10)'); g.addColorStop(.5, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(0,0,0,.10)');
          ctx.fillStyle = g; ctx.fillRect(rect.x, y, rect.w, step);
        }
      } else {
        const g = ctx.createLinearGradient(0, rect.y, 0, rect.y + h);
        g.addColorStop(0, 'rgba(255,255,255,.06)'); g.addColorStop(1, 'rgba(0,0,0,.08)');
        ctx.fillStyle = g; ctx.fillRect(rect.x, rect.y, rect.w, h);
      }
    }
    ctx.restore();
    ctx.fillStyle = rgba(c, .95, -25);
    ctx.fillRect(rect.x - 2, rect.y - Math.max(3, rect.h * .03), rect.w + 4, Math.max(3, rect.h * .03));
    ctx.fillStyle = rgba(c, .95, -40);
    ctx.fillRect(rect.x, rect.y + h - Math.max(2, rect.h * .015), rect.w, Math.max(2, rect.h * .015));
  }

  // camera = { scale, cx, cy, ax, ay }: 사진 좌표(0~1) cx,cy 가 화면의 ax,ay 자리에 오게 한다. 캔버스 전체를 채운다.
  function drawRoom(ctx, width, height, image, room, fabric, camera = { scale: 1, cx: .5, cy: .5 }, alpha = 1) {
    const iw = image.naturalWidth || image.width, ih = image.naturalHeight || image.height;
    const cover = Math.max(width / iw, height / ih) * camera.scale;
    const dw = iw * cover, dh = ih * cover;
    let dx = width * (camera.ax ?? .5) - camera.cx * dw, dy = height * (camera.ay ?? .5) - camera.cy * dh;
    dx = Math.min(0, Math.max(width - dw, dx));
    dy = Math.min(0, Math.max(height - dh, dy));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(image, dx, dy, dw, dh);
    const zone = fabric && (fabric.kind === 'curtain' && room.curtain ? room.curtain : room.blind || room.curtain);
    if (fabric && zone) {
      const rect = { x: dx + zone.left / 100 * dw, y: dy + zone.top / 100 * dh, w: zone.width / 100 * dw, h: zone.height / 100 * dh };
      if (fabric.kind === 'curtain' && room.curtain) drawCurtain(ctx, rect, fabric);
      else if (room.panes?.length && zone === room.blind) {
        for (const [left, top, w, h] of room.panes) drawBlind(ctx, { x: dx + left / 100 * dw, y: dy + top / 100 * dh, w: w / 100 * dw, h: h / 100 * dh }, fabric);
      } else drawBlind(ctx, rect, fabric);
    }
    ctx.restore();
    return { dx, dy, dw, dh };
  }

  // 사진 카드 자리(창을 가리지 않게): 가로 화면은 오른쪽 세로 가운데 폭 30%, 세로 화면은 아래 가운데.
  function cardBox(width, height, image) {
    const ratio = image ? (image.naturalHeight || image.height) / (image.naturalWidth || image.width) : 1;
    const portrait = height > width;
    const caption = Math.round(Math.min(width, height) * .062);
    if (!portrait) {
      const w = width * .3;
      const h = Math.min(height * .7, w * ratio);
      return { x: width - w - width * .025, y: (height - h - caption) / 2, w, h, caption, portrait };
    }
    const h = height * .24;
    const w = Math.min(width * .7, h / ratio);
    return { x: (width - w) / 2, y: height - h - caption - height * .045, w, h, caption, portrait };
  }

  // 실제 시공 사진 카드: 둥근 모서리·얇은 흰 테두리·아래 작은 글씨.
  function drawCard(ctx, width, height, image, name, alpha = 1) {
    if (!image || alpha <= 0) return;
    const box = cardBox(width, height, image);
    const r = Math.min(box.w, box.h) * .06;
    const unit = Math.min(width, height) / 720;
    const round = (x, y, w, h, rr) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, rr); else ctx.rect(x, y, w, h); };
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(20,16,12,.55)';
    round(box.x - 6 * unit, box.y - 6 * unit, box.w + 12 * unit, box.h + box.caption + 12 * unit, r + 6 * unit); ctx.fill();
    ctx.save();
    round(box.x, box.y, box.w, box.h, r); ctx.clip();
    const iw = image.naturalWidth || image.width, ih = image.naturalHeight || image.height;
    const s = Math.max(box.w / iw, box.h / ih);
    ctx.drawImage(image, box.x + (box.w - iw * s) / 2, box.y + (box.h - ih * s) / 2, iw * s, ih * s);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.9)';
    ctx.lineWidth = Math.max(1.5, 2 * unit);
    round(box.x, box.y, box.w, box.h, r); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '500 ' + Math.round(19 * unit) + 'px system-ui, "Malgun Gothic", sans-serif';
    let text = '실제 시공 사진 · ' + name;
    while (ctx.measureText(text).width > box.w + 8 * unit && text.length > 12) text = text.slice(0, -2) + '…';
    ctx.fillText(text, box.x + box.w / 2, box.y + box.h + box.caption / 2 + 2 * unit);
    ctx.restore();
  }

  // 카드가 있을 때 창(커튼·블라인드 자리 전체)이 카드와 겹치지 않는 확대 범위를 계산한다.
  // 가로 화면: 창을 왼쪽 35% 자리, 세로 화면: 창을 위쪽 38% 자리. base=처음 배율, max=가장 많이 다가간 배율.
  function framing(width, height, room, withCard) {
    const zones = [room.curtain, room.blind].filter(Boolean);
    const z = zones.length ? { left: Math.min(...zones.map(v => v.left)), top: Math.min(...zones.map(v => v.top)),
      right: Math.max(...zones.map(v => v.left + v.width)), bottom: Math.max(...zones.map(v => v.top + v.height)) } : { left: 35, top: 40, right: 65, bottom: 60 };
    const cx = (z.left + z.right) / 200, cy = (z.top + z.bottom) / 200;
    if (!withCard) return { cx, cy, ax: .5, ay: .5, base: 1.04, max: 1.38 };
    const portrait = height > width;
    const ratio = room.ratio || 1.5;
    const ax = portrait ? .5 : .35, ay = portrait ? .38 : .5;
    const card = cardBox(width, height, null);
    const limit = portrait ? card.y - height * .02 : card.x - width * .02;
    const clear = scale => {
      const dw = Math.max(width, height * ratio) * scale, dh = dw / ratio;
      const dx = Math.min(0, Math.max(width - dw, ax * width - cx * dw)), dy = Math.min(0, Math.max(height - dh, ay * height - cy * dh));
      return portrait ? dy + z.bottom / 100 * dh <= limit : dx + z.right / 100 * dw <= limit && dx + z.left / 100 * dw >= 0;
    };
    const want = portrait ? 1.12 : 1.34;
    const steps = [];
    for (let v = 1; v <= 2.2; v += .01) steps.push(Math.round(v * 100) / 100);
    const okay = steps.filter(clear);
    if (!okay.length) return { cx, cy, ax, ay, base: want, max: want, tight: true };
    const base = okay.reduce((best, v) => Math.abs(v - want) < Math.abs(best - want) ? v : best, okay[0]);
    let max = base;
    while (max + .01 <= base + .28 && clear(Math.round((max + .01) * 100) / 100)) max = Math.round((max + .01) * 100) / 100;
    return { cx, cy, ax, ay, base, max };
  }



  // ---------- 크게 보기 ----------
  let dialog;
  function viewer(item, startIndex = 0) {
    dialog?.remove();
    let index = Math.min(startIndex, item.photos.length - 1);
    let mode = 'photo';
    const big = el('img', { alt: '' });
    const canvas = el('canvas', { width: 1280, height: 853, hidden: true, 'aria-label': '원단을 입힌 방 사진' });
    const count = el('span');
    const thumbs = el('div', { class: 'c2d-thumbs', role: 'list' });
    const roomList = rooms();
    const roomSelect = el('select', { 'aria-label': '입혀 볼 방' }, roomList.map(room => el('option', { value: room.id, text: room.name })));
    const note = el('p', { class: 'c2d-note', 'aria-live': 'polite' });
    const applyButton = button('방 사진에 입혀 보기', () => setMode(mode === 'photo' ? 'room' : 'photo'), 'c2-main');
    const walkButton = button('이 원단으로 걸어가며 보기', () => { dialog.close(); window.Claude2Walk?.open({ fabric: current() }); });
    const extras = el('div', { class: 'c2d-row' });
    const current = () => ({ key: item.key, title: item.title, sub: item.sub, kind: item.kind, hex: item.hex, photo: item.photos[index] });
    function paint() {
      const key = item.photos[index];
      big.src = photoUrl(key, 'v');
      big.alt = item.title + ' 시공 사진 ' + (index + 1);
      count.textContent = (index + 1) + ' / ' + item.photos.length;
      thumbs.querySelectorAll('button').forEach((node, i) => node.setAttribute('aria-current', String(i === index)));
      lastFabric = current();
      if (mode === 'room') drawPreview();
      if (staffPage && status?.admin) {
        const hidden = item.hidden?.find(entry => entry.k === key);
        extras.replaceChildren(el('span', { class: 'c2d-note', text: hidden ? '고객 화면 제외: ' + hidden.reasons.join(', ') : '고객 화면에 보이는 사진입니다.' }),
          button(hidden ? '고객에게 보이기' : '고객에게 숨기기', () => review('photo', key, hidden ? 'show' : 'hide', note)),
          button('자동 판정으로', () => review('photo', key, 'auto', note)));
      }
    }
    async function drawPreview() {
      const room = roomList.find(entry => entry.id === roomSelect.value) || roomList[0];
      if (!room) { note.textContent = '이 화면에는 방 사진이 없습니다.'; return; }
      note.textContent = '방 사진에 원단을 입히는 중입니다.';
      try {
        const [roomImage, fabricImage] = await Promise.all([loadImage(room.src), loadImage(photoUrl(item.photos[index], 'v'))]);
        const fabric = texture(fabricImage, item);
        canvas.width = 1280; canvas.height = 720;
        const ctx = canvas.getContext('2d');
        const view = framing(canvas.width, canvas.height, room, true);
        drawRoom(ctx, canvas.width, canvas.height, roomImage, room, fabric, { scale: view.base, cx: view.cx, cy: view.cy, ax: view.ax, ay: view.ay });
        drawCard(ctx, canvas.width, canvas.height, fabricImage, item.title);
        note.textContent = room.name + '에 원단 느낌을 입혀 본 참고 화면입니다(오른쪽은 실제 시공 사진). 실제 색·결은 원단 견본으로 확인해 주세요.';
      } catch { note.textContent = '입혀 보기를 만들지 못했습니다. 다시 눌러 주세요.'; }
    }
    function setMode(next) {
      mode = next;
      big.hidden = mode !== 'photo';
      canvas.hidden = mode === 'photo';
      roomSelect.hidden = mode === 'photo';
      applyButton.textContent = mode === 'photo' ? '방 사진에 입혀 보기' : '시공 사진으로 돌아가기';
      if (mode === 'room') drawPreview(); else note.textContent = '';
    }
    roomSelect.hidden = true;
    roomSelect.addEventListener('change', drawPreview);
    item.photos.forEach((key, i) => thumbs.append(el('button', { type: 'button', role: 'listitem', 'aria-label': (i + 1) + '번째 사진', onclick: () => { index = i; paint(); } },
      el('img', { src: photoUrl(key), alt: '', loading: 'lazy' }))));
    dialog = el('dialog', { class: 'c2d', 'aria-labelledby': 'c2d-title' },
      el('div', { class: 'c2d-in' },
        el('div', { class: 'c2d-head' }, el('div', {}, el('h3', { id: 'c2d-title', text: item.title }), item.sub ? el('p', { text: item.sub }) : null),
          button('닫기', () => dialog.close())),
        el('div', { class: 'c2d-view' }, big, canvas),
        el('div', { class: 'c2d-nav' }, button('이전 사진', () => { index = (index - 1 + item.photos.length) % item.photos.length; paint(); }), count,
          button('다음 사진', () => { index = (index + 1) % item.photos.length; paint(); })),
        thumbs,
        el('div', { class: 'c2d-row' }, applyButton, roomSelect, walkButton),
        note, extras,
        el('p', { class: 'c2d-copy', text: '© 2026 주식회사 데코인홈' })));
    { const node = dialog; node.addEventListener('close', () => node.remove()); }
    document.body.append(dialog);
    dialog.showModal();
    paint();
    return dialog;
  }

  async function review(target, key, state, note) {
    try {
      const response = await fetch(api.review, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ target, key, state }) });
      if (!response.ok) throw Error();
      note.textContent = state === 'hide' ? '고객 화면에서 숨겼습니다.' : state === 'show' ? '고객 화면에 보이게 했습니다.' : '자동 판정으로 되돌렸습니다.';
    } catch { note.textContent = '바꾸지 못했습니다. 다시 눌러 주세요.'; }
  }

  // ---------- 검색 구역 ----------
  function card(item, open = () => viewer(item)) {
    const node = el('button', { type: 'button', class: 'c2f-card', 'data-key': item.key, onclick: open },
      el('img', { src: photoUrl(item.photos[0]), alt: '', loading: 'lazy', width: 240, height: 240 }),
      el('span', { class: 'c2-t' }, item.hex ? el('span', { class: 'c2-dot', style: 'background:' + item.hex, 'aria-hidden': 'true' }) : null, item.title),
      el('span', { class: 'c2-s', text: [item.sub, '사진 ' + item.photos.length + '장'].filter(Boolean).join(' · ') }),
      staffPage && item.reasons?.length ? el('span', { class: 'c2-badge', text: item.customer ? '일부 사진 고객 제외' : '고객 화면 제외' }) : null);
    return el('li', {}, node);
  }

  function mount() {
    if (document.querySelector('.c2f')) return;
    const input = el('input', { type: 'search', name: 'q', id: 'c2f-q', autocomplete: 'off', enterkeyhint: 'search', placeholder: '예) 린넨 아이보리', 'aria-describedby': 'c2f-help' });
    const statusLine = el('p', { class: 'c2f-status', role: 'status', 'aria-live': 'polite' });
    const grid = el('ul', { class: 'c2f-grid', 'aria-label': '시공 사례 검색 결과' });
    const more = button('더 보기', () => run(state.query, state.offset), '');
    more.hidden = true;
    const state = { query: '', offset: 0, seq: 0 };
    async function run(query, offset = 0) {
      query = String(query || '').trim();
      if (!query) { statusLine.textContent = '원단 이름이나 색을 적어 주세요.'; return; }
      const seq = ++state.seq;
      if (!offset) { grid.replaceChildren(); input.value = query; }
      statusLine.textContent = '찾는 중입니다.';
      more.hidden = true;
      try {
        const result = await search(query, offset);
        if (seq !== state.seq) return;
        state.query = query;
        state.offset = offset + result.items.length;
        grid.append(...result.items.map(item => card(item)));
        statusLine.textContent = !result.total ? `'${query}' 시공 사례를 찾지 못했습니다. 색 이름만 또는 원단 이름만 적어 보세요.`
          : (result.exact ? '' : '꼭 맞는 사례가 없어 비슷한 사례를 보여 드립니다. ') + `시공 사례 ${result.total}건` + (result.ready ? '' : ' (목록 준비 중)');
        more.hidden = state.offset >= result.total;
      } catch (error) { if (seq === state.seq) statusLine.textContent = error.message; }
    }
    const form = el('form', { class: 'c2f-form', role: 'search', onsubmit: event => { event.preventDefault(); run(input.value); } },
      el('label', { for: 'c2f-q', class: 'c2-sr', text: '원단 이름 또는 색', style: 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)' }),
      input, el('button', { type: 'submit', class: 'c2-main', text: '찾기' }));
    const actions = el('div', { class: 'c2f-actions' },
      button('방마다 원단 골라 걸어가며 보기', () => window.Claude2Walk?.open({ fabric: lastFabric }), 'c2-main'));
    const section = el('section', { class: 'c2f', id: 'fabric-search', 'aria-labelledby': 'c2f-h' },
      el('h2', { id: 'c2f-h', text: '원단·색으로 시공 사례 찾기' }),
      el('p', { class: 'c2f-help', id: 'c2f-help', text: '원단 이름, 색, 제품 번호를 적으면 그 원단으로 시공한 사진을 보여 드립니다. 초성(예: ㅎㄴㅋ)이나 붙여 쓰기도 됩니다.' }),
      form,
      el('div', { class: 'c2f-chips', 'aria-label': '예시 검색어' }, examples.map(text => button(text, () => run(text)))),
      statusLine, grid, more, actions,
      el('p', { class: 'c2f-copy', text: '사진은 실제 시공 사례이며, 입혀 보기는 참고용 화면입니다. © 2026 주식회사 데코인홈' }));
    // v29 합본: 지연판 body 는 화면 높이 고정 격자라, 검색 칸을 body 에 두면 375px 에서 사진이 든 .page(스크롤 칸)가 약 172px 로 줄었다.
    // 검색 칸을 .page 스크롤 칸 맨 끝(사진 흐름 아래)에 넣어 사진 높이를 그대로 둔다. 사진 위·옆에는 아무것도 올리지 않는다.
    const pageBox = document.querySelector('.page');
    const anchor = document.querySelector('nav.bnav');
    if (pageBox && !pageBox.closest('#cStage, #bStage')) pageBox.append(section);
    else if (anchor?.parentNode) anchor.parentNode.insertBefore(section, anchor); else document.body.append(section);
    window.Claude2Fabric.run = run;
    if (staffPage) {
      getJSON(api.status).then(value => {
        status = value;
        if (value.admin) actions.append(button('고객 공개 사진 관리', manage));
      }).catch(() => {});
    }
    if (location.hash === '#fabric-search') section.scrollIntoView();
  }

  // 대표: 자동 검사로 빠진 사진·숨긴 폴더 관리
  async function manage() {
    dialog?.remove();
    const list = el('ul', { class: 'c2d-pick' });
    const note = el('p', { class: 'c2d-note', 'aria-live': 'polite', text: '불러오는 중입니다.' });
    dialog = el('dialog', { class: 'c2d', 'aria-labelledby': 'c2m-title' }, el('div', { class: 'c2d-in' },
      el('div', { class: 'c2d-head' }, el('div', {}, el('h3', { id: 'c2m-title', text: '고객 공개 사진 관리' }),
        el('p', { text: '자동 검사(사람·문서 의심)로 고객 화면에서 빠진 사진과 대표가 정한 사진입니다. 사진을 눌러 크게 보고 보이기·숨기기를 정합니다.' })), button('닫기', () => dialog.close())),
      note, list));
    { const node = dialog; node.addEventListener('close', () => node.remove()); }
    document.body.append(dialog);
    dialog.showModal();
    try {
      const data = await getJSON(api.review);
      note.textContent = data.items.length ? `확인할 사례 ${data.items.length}건` : '자동 검사로 빠진 사진이 없습니다.';
      list.replaceChildren(...data.items.map(item => card(item, () => { dialog.close(); viewer(item, Math.max(0, item.photos.indexOf(item.hidden?.[0]?.k))); })));
    } catch (error) { note.textContent = error.message; }
  }

  window.Claude2Fabric = { search, rooms, texture, drawRoom, drawCard, cardBox, framing, loadImage, photoUrl, viewer, get last() { return lastFabric; }, staffPage };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true }); else mount();
})();

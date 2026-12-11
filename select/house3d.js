// 데코인홈 3D 하우스 — 평면도 방 데이터로 벽·문·창을 세우고 가구를 놓아, 위에서 보기·투어·걷기·스타일 3종 (three.js, MIT)
import * as THREE from './lib/three.module.min.js';

const PXM = 0.0185, WALL_H = 2.35, EYE = 1.55, G = 0.1;
const isWet = n => /욕실|화장실/.test(n), isEntry = n => /현관/.test(n), isUtil = n => /다용도|발코니/.test(n), isStore = n => /수납|팬트리|펜트리/.test(n);
const isDress = n => /드레스/.test(n), isPowder = n => /파우더/.test(n), isLiving = n => /거실/.test(n), isKitchen = n => /주방/.test(n);
const isBed = n => /침실|안방/.test(n), isFamily = n => /가족실/.test(n), isHall = n => /복도/.test(n);
const isOpen = n => /거실|복도|주방|가족실/.test(n);
const toM = (px, py) => [px / 100 * 923 * PXM, py / 100 * 676 * PXM];

const STYLES = {
  wood: { cur: '#e9dfcf', door: '#c9a57f', n: '웜 내추럴', floor: '#c9a37b', wall: '#f3eee6', fabric: '#e6dccd', wood: '#b48a62', cab: '#efe8dc', counter: '#f4f1ec', rug: '#d9ccb8', accent: '#9aa58a', tile: '#e9e4dc', sky: '#f4f1ec' },
  white: { cur: '#f6f3ee', door: '#f3efe8', n: '화이트 미니멀', floor: '#e6ddd0', wall: '#fbfaf8', fabric: '#f6f3ee', wood: '#dccbb3', cab: '#fbfaf8', counter: '#ffffff', rug: '#efe9df', accent: '#b8c2b0', tile: '#f4f3f0', sky: '#f7f6f3' },
  gray: { cur: '#d9d8d4', door: '#e6e4df', n: '모던 그레이', floor: '#c9c9c6', wall: '#e9e7e3', fabric: '#c8c9c8', wood: '#d6d2cb', cab: '#eeedea', counter: '#f2f2f0', rug: '#d6d6d3', accent: '#a9b2aa', tile: '#dcdcd9', sky: '#f1f1ef' }
};
const TEX = { wood: 'tex/floor-wood.jpg', white: 'tex/floor-white.jpg', gray: 'tex/floor-gray.jpg', 'w-wood': 'tex/wall-wood.jpg', 'w-white': 'tex/wall-white.jpg', 'w-gray': 'tex/wall-gray.jpg' };

export async function open(opt) {
  const plan = opt.plan; const I = opt.items || {}; const mine = !!(I.floor || I.wall || I.film || I.kitchen || I.curtain); let style = mine ? 'mine' : STYLES[opt.mood] ? opt.mood : 'wood'; const base = STYLES[opt.mood] ? opt.mood : 'wood';
  const swatch = it => { if (!it) return null; const r = (it.rows || []).find(x => x.img && /색상|컬러|패턴|타일|상판/.test(x.l)) || (it.rows || []).find(x => x.img); return r ? r.img : it.img };
  const ov = document.createElement('div'); ov.id = 'h3d';
  ov.innerHTML = `<canvas></canvas>
  <div class="h3-top"><b>3D 하우스 · ${plan.g}</b><button type="button" class="h3-x" aria-label="닫기">닫기</button></div>
  <div class="h3-sty">${mine ? `<button type="button" data-st="mine" class="${style === 'mine' ? 'on' : ''}"><i style="background:${'#eee'}"></i>고른 자재</button>` : ''}${Object.entries(STYLES).map(([k, s]) => `<button type="button" data-st="${k}" class="${k === style ? 'on' : ''}"><i class="mw-${k}"></i>${s.n}</button>`).join('')}</div>
  <div class="h3-big" hidden></div><div class="h3-fade"></div>
  <div class="h3-room" hidden></div>
  <div class="h3-pad" hidden><button type="button" data-mv="1" aria-label="앞으로">▲</button><button type="button" data-mv="-1" aria-label="뒤로">▼</button></div>
  <div class="h3-bot"><button type="button" data-md="top" class="on">위에서 보기</button><button type="button" data-md="tour">투어 30초</button><button type="button" data-md="walk">걸어 보기</button></div>
  <div class="h3-hint">손가락으로 돌려 보고, 두 손가락으로 확대해요</div>
  <small class="h3-note">3D 예시예요 · 실제 치수·가구 배치는 실측 후 확정</small>
  <div class="h3-load"><i></i>우리 집을 3D로 짓는 중…</div>`;
  document.body.appendChild(ov); document.body.style.overflow = 'hidden';
  const $ = s => ov.querySelector(s);
  const cv = ov.querySelector('canvas');
  const mob = matchMedia('(pointer:coarse)').matches;
  const rd = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); rd.setPixelRatio(Math.min(mob ? 1.75 : 2, devicePixelRatio));
  rd.outputColorSpace = THREE.SRGBColorSpace; rd.toneMapping = THREE.ACESFilmicToneMapping; rd.toneMappingExposure = 1.18; rd.shadowMap.enabled = true; rd.shadowMap.type = THREE.PCFSoftShadowMap;
  const sc = new THREE.Scene(); sc.background = new THREE.Color(STYLES[base].sky);
  const cam = new THREE.PerspectiveCamera(45, 1, .05, 200); cam.rotation.order = 'YXZ';
  const size = () => { const w = innerWidth, h = innerHeight; rd.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() }; size(); addEventListener('resize', size);

  // ── 재질 (스타일 바뀌면 색만 바꿈)
  const M = {}; const mk = (k, o) => M[k] = new THREE.MeshStandardMaterial(Object.assign({ roughness: .8 }, o));
  mk('floor', { roughness: .55 }); mk('wall', { roughness: .92 }); mk('fabric', { roughness: .97 }); mk('wood', { roughness: .55 }); mk('cab', { roughness: .45 }); mk('counter', { roughness: .25 }); mk('rug', { roughness: 1 }); mk('accent', { roughness: .9 }); mk('tile', { roughness: .35 });
  mk('white', { color: '#fbfbfa', roughness: .4 }); mk('dark', { color: '#3a3e44', roughness: .3, metalness: .2 }); mk('metal', { color: '#c9ccd0', roughness: .25, metalness: .7 }); mk('leaf', { color: '#7f9c6c', roughness: .9 }); mk('pot', { color: '#efe9e0', roughness: .6 });
  mk('bed', { color: '#f7f5f1', roughness: .97 }); mk('glass', { color: '#e8f3f7', roughness: .05, transparent: true, opacity: .28 }); mk('frame', { color: '#f2f0ec', roughness: .5 }); mk('slab', { color: '#f3f1ed', roughness: .9 });
  mk('door', { roughness: .5 }); mk('cur', { roughness: .95, side: THREE.DoubleSide }); mk('sheer', { color: '#fbf9f5', roughness: .9, transparent: true, opacity: .55, side: THREE.DoubleSide }); mk('lamp', { color: '#fff4df', emissive: '#ffe6bd', emissiveIntensity: .9 }); mk('book', { color: '#d9c7a8', roughness: .8 });
  const texCache = {}; const tl = new THREE.TextureLoader();
  const getTex = k => texCache[k] !== undefined ? Promise.resolve(texCache[k]) : new Promise(r => tl.load(TEX[k], t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; texCache[k] = t; r(t) }, undefined, () => { texCache[k] = null; r(null) }));
  const imgCache = {};
  const loadImg = u => imgCache[u] || (imgCache[u] = new Promise(r => { if (!u) return r(null); const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => r(im); im.onerror = () => r(null); im.src = u }));
  const cropTex = async (u, k = .6) => { const im = await loadImg(u); if (!im) return null; const c = document.createElement('canvas'), s = Math.min(im.width, im.height) * k; c.width = c.height = 512; c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 512, 512); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t };
  const avg = async u => { const im = await loadImg(u); if (!im) return null; const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); x.drawImage(im, im.width * .2, im.height * .2, im.width * .6, im.height * .6, 0, 0, 16, 16); const d = x.getImageData(0, 0, 16, 16).data; let a = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) { a[0] += d[i]; a[1] += d[i + 1]; a[2] += d[i + 2] } return new THREE.Color(`rgb(${a.map(v => Math.round(v / 256)).join(',')})`) };
  const setMap = (m, t, rx, ry) => { if (t) { const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); m.map = c; m.color.set('#ffffff') } else m.map = null; m.needsUpdate = true };
  const floorMats = []; // 방마다 반복 크기가 달라서 따로
  async function applyStyle(k) {
    if (k === 'mine') { await applyStyle(base); const [tf, tw, td, cc, ck, ct, cb] = await Promise.all([cropTex(swatch(I.floor), .5), cropTex(swatch(I.wall), .5), cropTex(swatch(I.film) || swatch(I.door), .5), avg(swatch(I.curtain)), avg(I.kitchen && I.kitchen.img), avg(I.kitchen && (I.kitchen.rows || []).find(r => /상판/.test(r.l)) && I.kitchen.rows.find(r => /상판/.test(r.l)).img), cropTex(swatch(I.bath), .4)]);
      if (tf) floorMats.forEach(([m, w, d]) => setMap(m, tf, w / 1.2, d / 1.2)); if (tw) setMap(M.wall, tw, 2, 1); if (td) { setMap(M.door, td, 1, 2) } if (cc) M.cur.color.copy(cc); if (ck) { M.cab.map = null; M.cab.color.copy(ck) } if (ct) M.counter.color.copy(ct); if (cb) setMap(M.tile, cb, 2, 2); return }
    M.tile.map = null; M.tile.needsUpdate = true; M.door.map = null; M.door.needsUpdate = true;
    const s = STYLES[k]; M.cur.color.set(s.cur); M.door.color.set(s.door); ['wall', 'fabric', 'wood', 'cab', 'counter', 'rug', 'accent', 'tile'].forEach(n => M[n].color.set(s[n])); sc.background.set(s.sky);
    const t = await getTex(k); const wt = await getTex('w-' + k);
    if (wt) { const c = wt.clone(); c.needsUpdate = true; c.repeat.set(2, 1); M.wall.map = c; M.wall.color.set('#ffffff') } else { M.wall.map = null } M.wall.needsUpdate = true;
    floorMats.forEach(([m, w, d]) => { if (t) { const c = t.clone(); c.needsUpdate = true; c.repeat.set(w / 2.0, d / 2.0); m.map = c; m.color.set('#ffffff') } else { m.map = null; m.color.set(s.floor) } m.needsUpdate = true });
  }

  // ── 평면 격자 → 벽·문·창
  const R = []; plan.rooms.forEach(r => r.r.forEach(q => { const [x, z] = toM(q[0], q[1]), [w, d] = toM(q[2], q[3]); R.push({ n: r.n, x, z, w, d }) }));
  const minX = Math.min(...R.map(r => r.x)), minZ = Math.min(...R.map(r => r.z));
  const NX = Math.ceil((Math.max(...R.map(r => r.x + r.w)) - minX) / G) + 2, NZ = Math.ceil((Math.max(...R.map(r => r.z + r.d)) - minZ) / G) + 2;
  const grid = new Int16Array(NX * NZ).fill(-1); const rn = plan.rooms.map(r => r.n);
  plan.rooms.forEach((rm, ri) => rm.r.forEach(q => { const [ax, az] = toM(q[0], q[1]), [bx, bz] = toM(q[0] + q[2], q[1] + q[3]); const x0 = Math.round((ax - minX) / G) + 1, z0 = Math.round((az - minZ) / G) + 1, x1 = Math.round((bx - minX) / G) + 1, z1 = Math.round((bz - minZ) / G) + 1; for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) grid[z * NX + x] = ri }));
  for (let pass = 0; pass < 2; pass++) for (let z = 1; z < NZ - 1; z++) for (let x = 1; x < NX - 1; x++) { const i = z * NX + x; if (grid[i] >= 0) continue; const l = grid[i - 1], r = grid[i + 1], u = grid[i - NX], d = grid[i + NX]; if (l >= 0 && r >= 0) grid[i] = l; else if (u >= 0 && d >= 0) grid[i] = u }
  const at = (x, z) => x < 0 || z < 0 || x >= NX || z >= NZ ? -1 : grid[z * NX + x];
  const openPair = (p, q) => p >= 0 && q >= 0 && (p === q || isOpen(rn[p]) && isOpen(rn[q]));
  const segs = [];
  for (let z = 0; z <= NZ; z++) { let cur = null; for (let x = 0; x <= NX; x++) { const p = at(x, z - 1), q = at(x, z); const wall = x < NX && p !== q && !openPair(p, q) && (p >= 0 || q >= 0); const key = wall ? Math.min(p, q) + ',' + Math.max(p, q) : null; if (cur && cur.key !== key) { segs.push(cur); cur = null } if (wall && !cur) cur = { vert: 0, k: z, s: x, e: x + 1, p, q, key }; else if (cur) cur.e = x + 1 } if (cur) segs.push(cur) }
  for (let x = 0; x <= NX; x++) { let cur = null; for (let z = 0; z <= NZ; z++) { const p = at(x - 1, z), q = at(x, z); const wall = z < NZ && p !== q && !openPair(p, q) && (p >= 0 || q >= 0); const key = wall ? Math.min(p, q) + ',' + Math.max(p, q) : null; if (cur && cur.key !== key) { segs.push(cur); cur = null } if (wall && !cur) cur = { vert: 1, k: x, s: z, e: z + 1, p, q, key }; else if (cur) cur.e = z + 1 } if (cur) segs.push(cur) }
  const best = {}; segs.forEach(sg => { if (sg.p < 0 || sg.q < 0) return; const L = sg.e - sg.s; if (L >= 11 && (!best[sg.key] || L > best[sg.key].e - best[sg.key].s)) best[sg.key] = sg });
  const W2 = (x, z) => [minX + (x - 1) * G, minZ + (z - 1) * G];
  const walls = new THREE.Group(); sc.add(walls); const doors = [];
  const box = (vert, k, s, e, y0, y1, mat, T, grp) => { const len = (e - s) * G; if (len < .04 || y1 - y0 < .01) return; const m = new THREE.Mesh(new THREE.BoxGeometry(vert ? T : len, y1 - y0, vert ? len : T), mat); const [x, z] = vert ? W2(k, s) : W2(s, k); m.position.set(vert ? x : x + len / 2, (y0 + y1) / 2, vert ? z + len / 2 : z); m.castShadow = m.receiveShadow = true; (grp || walls).add(m); return m };
  const wins = []; const winRoom = n => isLiving(n) || isBed(n) || isKitchen(n) || isFamily(n);
  segs.forEach(sg => {
    const ext = sg.p < 0 || sg.q < 0, T = ext ? .2 : .12, own = sg.p >= 0 ? sg.p : sg.q;
    const mat = (sg.p >= 0 && isWet(rn[sg.p])) || (sg.q >= 0 && isWet(rn[sg.q])) ? M.tile : M.wall;
    if (best[sg.key] === sg) {
      const m = Math.round((sg.s + sg.e) / 2), h = 4.5, d0 = m - h, d1 = m + h;
      box(sg.vert, sg.k, sg.s, d0, 0, WALL_H, mat, T); box(sg.vert, sg.k, d1, sg.e, 0, WALL_H, mat, T); box(sg.vert, sg.k, d0, d1, 2.1, WALL_H, mat, T);
      [d0, d1].forEach(dd => box(sg.vert, sg.k, dd - .3, dd + .3, 0, 2.1, M.door, T + .02));
      const [hx, hz] = sg.vert ? W2(sg.k, d0) : W2(d0, sg.k); const leaf = new THREE.Mesh(new THREE.BoxGeometry(.86, 2.05, .04), M.door); leaf.castShadow = true;
      const piv = new THREE.Group(); piv.position.set(hx, 0, hz); leaf.position.set(.43, 1.025, 0); piv.add(leaf);
      const inSide = at(sg.vert ? sg.k : d0 + 1, sg.vert ? d0 + 1 : sg.k) === sg.q ? 1 : -1; piv.rotation.y = (sg.vert ? -Math.PI / 2 : 0) - inSide * Math.PI / 2.4 * (sg.vert ? -1 : 1); walls.add(piv);
      const [cx, cz] = sg.vert ? W2(sg.k, m) : W2(m, sg.k); doors.push([cx, cz]);
    } else if (ext && winRoom(rn[own]) && (sg.e - sg.s) >= 12) {
      const a = sg.s + 3, b = sg.e - 3;
      box(sg.vert, sg.k, sg.s, a, 0, WALL_H, mat, T); box(sg.vert, sg.k, b, sg.e, 0, WALL_H, mat, T);
      const low = isLiving(rn[own]) ? .05 : .8; box(sg.vert, sg.k, a, b, 0, low, mat, T); box(sg.vert, sg.k, a, b, 2.15, WALL_H, mat, T);
      wins.push({ sg, a, b, own }); const gl = box(sg.vert, sg.k, a, b, low, 2.15, M.glass, .03); if (gl) { gl.castShadow = false }
      const n = Math.max(2, Math.round((b - a) * G / 1.2)); for (let i = 0; i <= n; i++) { const p = a + (b - a) * i / n; box(sg.vert, sg.k, p - .3, p + .3, low, 2.15, M.frame, .06) }
      box(sg.vert, sg.k, a, b, low - .02, low + .02, M.frame, .08);
    } else box(sg.vert, sg.k, sg.s, sg.e, 0, WALL_H, mat, T);
  });
  // 커튼: 창마다 양쪽 겉커튼 + 거실은 속커튼
  const curt = new THREE.Group(); sc.add(curt);
  const drape = (w, mat, wave) => { const segs = Math.max(8, Math.round(w * 22)); const g = new THREE.PlaneGeometry(w, 2.25, segs, 1); const ps = g.attributes.position; for (let i = 0; i < ps.count; i++) ps.setZ(i, Math.sin(ps.getX(i) * wave) * .045); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = true; return m };
  wins.forEach(({ sg, a, b, own }) => { const L = (b - a) * G; const mid = (a + b) / 2; const [mx, mz] = sg.vert ? W2(sg.k, mid) : W2(mid, sg.k);
    const probe = (o) => sg.vert ? at(sg.k + o, Math.round(mid)) : at(Math.round(mid), sg.k + o); const dir = probe(0) === own ? 1 : -1; // 방 쪽
    const off = .16 * dir; const put1 = (m, t) => { if (sg.vert) { m.rotation.y = Math.PI / 2; m.position.set(mx + off, 1.18, mz + t) } else m.position.set(mx + t, 1.18, mz + off); curt.add(m) };
    [-1, 1].forEach(s => put1(drape(.62, M.cur, 26), s * (L / 2 - .2)));
    if (isLiving(rn[own])) put1(drape(Math.max(.5, L - .9), M.sheer, 30), 0); });
  // 바닥·기단
  const xs = R.map(r => [r.x, r.x + r.w]).flat(), zs = R.map(r => [r.z, r.z + r.d]).flat();
  const X0 = Math.min(...xs), X1 = Math.max(...xs), Z0 = Math.min(...zs), Z1 = Math.max(...zs), CX = (X0 + X1) / 2, CZ = (Z0 + Z1) / 2, SPAN = Math.max(X1 - X0, Z1 - Z0);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0 + .5, .3, Z1 - Z0 + .5), M.slab); slab.position.set(CX, -.16, CZ); slab.receiveShadow = true; sc.add(slab);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(SPAN * 3, 48), new THREE.ShadowMaterial({ opacity: .12 })); ground.rotation.x = -Math.PI / 2; ground.position.set(CX, -.31, CZ); ground.receiveShadow = true; sc.add(ground);
  R.forEach(r => {
    let mat; if (isWet(r.n)) mat = M.tile; else if (isEntry(r.n) || isUtil(r.n)) mat = M.tile; else { mat = new THREE.MeshStandardMaterial({ roughness: .55 }); floorMats.push([mat, r.w, r.d]) }
    const f = new THREE.Mesh(new THREE.PlaneGeometry(r.w, r.d), mat); f.rotation.x = -Math.PI / 2; f.position.set(r.x + r.w / 2, .002, r.z + r.d / 2); f.receiveShadow = true; sc.add(f);
  });

  // ── 가구
  const furn = new THREE.Group(); sc.add(furn); const solids = [];
  const put = (w, h, d, mat, x, y, z, ry, solid) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); if (ry) m.rotation.y = ry; m.castShadow = m.receiveShadow = true; furn.add(m); if (solid) { const sw = ry && Math.abs(Math.sin(ry)) > .5 ? d : w, sd = ry && Math.abs(Math.sin(ry)) > .5 ? w : d; solids.push([x - sw / 2, z - sd / 2, x + sw / 2, z + sd / 2]) } return m };
  const cyl = (r1, r2, h, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 20), mat); m.position.set(x, y, z); m.castShadow = true; furn.add(m); return m };
  const plant = (x, z, s = 1) => { cyl(.16 * s, .12 * s, .34 * s, M.pot, x, .17 * s, z); const g = new THREE.Mesh(new THREE.IcosahedronGeometry(.32 * s, 1), M.leaf); g.position.set(x, .62 * s, z); g.scale.y = 1.25; g.castShadow = true; furn.add(g); cyl(.015, .02, .3 * s, M.wood, x, .38 * s, z) };
  const doorNear = (x, z, r = 1.0) => doors.some(([a, b]) => Math.hypot(a - x, b - z) < r);
  const big = n => { let b = null; R.forEach(r => { if (r.n === n && (!b || r.w * r.d > b.w * b.d)) b = r }); return b };
  const named = [...new Set(plan.rooms.map(r => r.n))];
  named.forEach(n => {
    const r = big(n); if (!r) return; const { x, z, w, d } = r, cx = x + w / 2, cz = z + d / 2;
    if (isLiving(n)) {
      const tall = d > w * 1.25, zc = tall ? z + d * .64 : cz, L = Math.min(2.6, (tall ? w : d) * .62);
      if (tall || w < d) { // 세로로 긴 거실: TV 왼쪽 벽, 소파 오른쪽
        put(.42, .45, Math.min(2.1, L), M.wood, x + .3, .225, zc, 0, 1); put(.04, .7, 1.25, M.dark, x + .1, 1.25, zc);
        const sx = Math.min(x + 3.7, x + w - .55); put(.9, .42, L, M.fabric, sx, .21, zc, 0, 1); put(.22, .45, L, M.fabric, sx + .34, .62, zc); put(.9, .22, .2, M.fabric, sx, .52, zc - L / 2 + .1); put(.9, .22, .2, M.fabric, sx, .52, zc + L / 2 - .1);
        [-.5, .5].forEach(o => put(.16, .34, .42, M.accent, sx + .12, .58, zc + o * L * .5, 0));
        const mx = (x + .55 + sx - .45) / 2; const rug = new THREE.Mesh(new THREE.PlaneGeometry(Math.max(1, sx - x - 1.2), L * .95), M.rug); rug.rotation.x = -Math.PI / 2; rug.position.set(mx, .008, zc); rug.receiveShadow = true; furn.add(rug);
        put(.8, .3, .55, M.wood, mx, .15, zc, 0, 1); cyl(.09, .07, .14, M.white, mx, .37, zc); plant(x + w - .4, zc + L / 2 + .55 < z + d - .3 ? zc + L / 2 + .55 : z + .5, 1.2);
      } else { // 가로로 긴 거실: TV 위쪽 벽, 소파 아래(창 앞 피해 1m)
        put(Math.min(2.1, L), .45, .42, M.wood, cx, .225, z + .3, 0, 1); put(1.3, .72, .05, M.dark, cx, 1.2, z + .12);
        const sz = Math.min(z + 3.7, z + d - .9); put(L, .42, .9, M.fabric, cx, .21, sz, 0, 1); put(L, .45, .22, M.fabric, cx, .62, sz + .34);
        const mz = (z + .55 + sz - .45) / 2; const rug = new THREE.Mesh(new THREE.PlaneGeometry(L * .95, Math.max(1, sz - z - 1.2)), M.rug); rug.rotation.x = -Math.PI / 2; rug.position.set(cx, .008, mz); furn.add(rug);
        put(.8, .3, .55, M.wood, cx, .15, mz, 0, 1); plant(x + .45, z + .45, 1.2);
      }
      const pl = new THREE.PointLight('#fff1dc', 1.2, 7, 1.6); pl.position.set(cx, WALL_H - .3, zc); sc.add(pl);
    } else if (isKitchen(n)) {
      const len = Math.min(w - .3, 3.8), x0 = x + .15, kx = x0 + len / 2, z0 = z + .1;
      put(len, .86, .6, M.cab, kx, .43, z0 + .3, 0, 1); put(len + .02, .04, .63, M.counter, kx, .88, z0 + .31); put(len, .72, .35, M.cab, kx, 1.88, z0 + .175);
      put(.55, .02, .42, M.metal, kx - len * .22, .905, z0 + .3); put(.6, .02, .5, M.dark, kx + len * .22, .905, z0 + .3);
      if (w > len + .9) put(.75, 1.95, .7, M.cab, x + w - .5, .975, z0 + .35, 0, 1);
      if (d > 2.4) { const tz = z + Math.min(d - 1.1, 2.3), tx = kx; put(1.5, .04, .85, M.wood, tx, .74, tz, 0, 1); [[-.66, -.35], [.66, -.35], [-.66, .35], [.66, .35]].forEach(([a, b]) => put(.04, .72, .04, M.wood, tx + a, .36, tz + b));
        [-.38, .38].forEach(a => [-.62, .62].forEach(b => { put(.42, .04, .42, M.fabric, tx + a, .46, tz + b); put(.42, .42, .04, M.fabric, tx + a, .68, tz + b + (b > 0 ? .2 : -.2)) }));
        cyl(.004, .004, .9, M.dark, tx, WALL_H - .45, tz); const sh = cyl(.18, .26, .2, M.white, tx, WALL_H - .95, tz); const pl = new THREE.PointLight('#ffe7c4', .9, 4, 2); pl.position.set(tx, WALL_H - 1.1, tz); sc.add(pl); sh.material = M.lamp; plant(tx + .1, tz, .35) }
    } else if (isBed(n)) {
      const master = /안방/.test(n), bw = Math.min(master ? 1.6 : 1.1, w - .9), bl = Math.min(2.05, d - .9); if (bw < .85 || bl < 1.6) return;
      let bx = cx, z0 = z + .08; if (doorNear(cx, z, 1.2)) z0 = z + d - bl - .16; const flip = z0 > z + .5 ? -1 : 1, hz = flip > 0 ? z0 : z0 + bl + .08;
      if (!master && w > bw + 1.3) bx = x + .1 + bw / 2 + (doorNear(x + .5, cz, 1.4) ? w - bw - .2 : 0);
      put(bw + .12, 1.0, .08, M.wood, bx, .5, hz + .04 * flip); put(bw, .32, bl, M.wood, bx, .16, z0 + .08 * flip + bl / 2 + (flip < 0 ? .08 : 0), 0, 1);
      put(bw - .04, .2, bl - .1, M.bed, bx, .42, z0 + .1 + bl / 2); put(bw - .1, .1, .38, M.bed, bx, .57, hz + .3 * flip);
      put(bw - .02, .05, bl * .55, M.fabric, bx, .54, z0 + .1 + bl * (flip > 0 ? .7 : .3));
      [-1, 1].forEach(s => { const nx = bx + s * (bw / 2 + .3); if (nx > x + .25 && nx < x + w - .25) { put(.42, .48, .4, M.wood, nx, .24, hz + .25 * flip, 0, 1); cyl(.07, .1, .28, M.lamp, nx, .62, hz + .25 * flip) } });
      const wx = bx > cx ? x + .33 : x + w - .33, wl = Math.min(d - 1.2, master ? 2.4 : 1.6);
      if (Math.abs(wx - bx) > bw / 2 + .75 && !doorNear(wx, z + d - wl / 2 - .2, 1.0)) put(.6, 2.15, wl, M.cab, wx, 1.075, z + d - wl / 2 - .15, 0, 1);
      else if (!master) { put(1.0, .74, .55, M.wood, x + w - .6, .37, z + d - .4, 0, 1); put(.42, .45, .42, M.fabric, x + w - .6, .23, z + d - .9) }
      plant(x + .35, z + d - .35, .8);
    } else if (isFamily(n)) { put(2.0, .42, .85, M.fabric, cx, .21, z + d - .6, 0, 1); put(2.0, .45, .2, M.fabric, cx, .62, z + d - .22); put(1.6, 1.8, .35, M.wood, cx, .9, z + .2, 0, 1); plant(x + .4, z + .4) }
    else if (isDress(n)) { const l = Math.min(d - .3, 2.6); put(.6, 2.15, l, M.cab, x + .32, 1.075, z + .15 + l / 2, 0, 1); if (w > 1.6) put(.6, 2.15, l, M.cab, x + w - .32, 1.075, z + .15 + l / 2, 0, 1) }
    else if (isPowder(n)) { put(Math.min(w - .2, 1.2), .8, .5, M.cab, cx, .4, z + .27, 0, 1); put(Math.min(w - .3, 1.0), .7, .03, M.glass, cx, 1.45, z + .04) }
    else if (isWet(n)) {
      put(.4, .4, .62, M.white, x + .3, .2, z + d - .4, 0, 1); put(.38, .35, .18, M.white, x + .3, .55, z + d - .1);
      put(Math.min(w - .8, .9), .82, .5, M.white, x + w / 2 + .1, .41, z + .28, 0, 1); put(Math.min(w - .9, .8), .7, .03, M.glass, x + w / 2 + .1, 1.45, z + .05);
      if (w * d > 4.2 && w > 1.6) { put(.75, .55, 1.6, M.white, x + w - .42, .275, z + d - .85, 0, 1) } else put(.02, 1.9, .9, M.glass, x + w - .95, .95, z + d - .5);
    } else if (isEntry(n)) { const l = Math.min(d - .2, 1.6); put(.38, 2.15, l, M.cab, x + w - .22, 1.075, z + .1 + l / 2, 0, 1) }
    else if (isUtil(n)) { put(.62, .85, .62, M.white, x + .4, .425, z + .4, 0, 1); put(.62, .85, .62, M.white, x + .4, 1.3, z + .4); cyl(.2, .2, .02, M.glass, x + .4, .55, z + .72) }
    else if (isStore(n)) { const l = Math.min(w - .2, 1.6); for (let i = 0; i < 4; i++) put(l, .03, .4, M.wood, cx, .3 + i * .5, z + .22); put(l, 2.0, .03, M.cab, cx, 1, z + .04) }
  });

  // ── 빛
  const hemi = new THREE.HemisphereLight('#ffffff', '#e6dccb', 1.25); sc.add(hemi);
  const sun = new THREE.DirectionalLight('#fff3df', 1.7); sun.position.set(CX - SPAN * .35, SPAN * 1.1, CZ + SPAN * .8); sun.target.position.set(CX, 0, CZ); sc.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(mob ? 1536 : 2048, mob ? 1536 : 2048); const sh = sun.shadow.camera; sh.left = sh.bottom = -SPAN * .75; sh.right = sh.top = SPAN * .75; sh.near = 1; sh.far = SPAN * 4; sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sun.shadow.radius = 4;
  const fill = new THREE.DirectionalLight('#eef3ff', .35); fill.position.set(CX + SPAN, SPAN * .6, CZ - SPAN); sc.add(fill);

  // ── 방 이름표 (위에서 보기)
  const labels = new THREE.Group(); sc.add(labels);
  named.forEach(n => { if (isStore(n) || isPowder(n)) return; const r = big(n); if (!r || r.w * r.d < 2) return;
    const c = document.createElement('canvas'); c.width = 320; c.height = 96; const g = c.getContext('2d'); g.font = '700 44px Pretendard, "Malgun Gothic", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const tw = Math.min(310, g.measureText(n).width + 44);
    g.fillStyle = 'rgba(255,255,255,.94)'; g.beginPath(); g.roundRect((320 - tw) / 2, 14, tw, 66, 33); g.fill(); g.fillStyle = '#3d4a50'; g.fillText(n, 160, 48);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true })); s.scale.set(2.3, .69, 1); s.position.set(r.x + r.w / 2, 1.9, r.z + r.d / 2); s.renderOrder = 9; labels.add(s) });

  // ── 걷기 판정 (벽은 못 지나가고 문·열린 곳만)
  const cellOf = (x, z) => [Math.floor((x - minX) / G) + 1, Math.floor((z - minZ) / G) + 1];
  const roomAt = (x, z) => { const [a, b] = cellOf(x, z); return at(a, b) };
  const nearDoor = (x, z) => doors.some(([a, b]) => Math.abs(a - x) < .42 && Math.abs(b - z) < .42);
  const free = (x, z) => { const c = roomAt(x, z); if (c < 0) return false; for (const [dx, dz] of [[.2, 0], [-.2, 0], [0, .2], [0, -.2]]) { const n = roomAt(x + dx, z + dz); if (n < 0 || (n !== c && !openPair(n, c) && !nearDoor(x, z))) return false } return !solids.some(([a, b, e, f]) => x > a - .15 && x < e + .15 && z > b - .15 && z < f + .15) };
  // 경로 찾기(투어): 0.2m 격자 BFS
  const S = .2, SX = Math.ceil((X1 - X0) / S) + 1, SZ = Math.ceil((Z1 - Z0) / S) + 1;
  const ok = new Uint8Array(SX * SZ); for (let j = 0; j < SZ; j++) for (let i = 0; i < SX; i++) ok[j * SX + i] = free(X0 + i * S, Z0 + j * S) ? 1 : 0;
  const crossOK = (x0, z0, x1, z1) => { const a = roomAt(x0, z0), b = roomAt(x1, z1); return a === b || openPair(a, b) || nearDoor((x0 + x1) / 2, (z0 + z1) / 2) };
  const near = (x, z) => { const want = roomAt(x, z); let best = null, bd = 1e9; for (let pass = 0; pass < 2 && !best; pass++) for (let j = 0; j < SZ; j++) for (let i = 0; i < SX; i++) if (ok[j * SX + i] && (pass || roomAt(X0 + i * S, Z0 + j * S) === want)) { const d = Math.hypot(X0 + i * S - x, Z0 + j * S - z); if (d < bd) { bd = d; best = [i, j] } } return best };
  function bfs(a, b) { const prev = new Int32Array(SX * SZ).fill(-1); const q = [a[1] * SX + a[0]]; prev[q[0]] = q[0]; for (let h = 0; h < q.length; h++) { const c = q[h], i = c % SX, j = (c / SX) | 0; if (i === b[0] && j === b[1]) break; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= SX || nj >= SZ) continue; const n = nj * SX + ni; if (prev[n] >= 0 || !ok[n] || !crossOK(X0 + i * S, Z0 + j * S, X0 + ni * S, Z0 + nj * S)) continue; prev[n] = c; q.push(n) } }
    const t = b[1] * SX + b[0]; if (prev[t] < 0) return null; const out = []; for (let c = t; ; c = prev[c]) { out.push([X0 + (c % SX) * S, Z0 + ((c / SX) | 0) * S]); if (prev[c] === c) break } return out.reverse() }
  const losOK = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .1); for (let k = 1; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; const px = a[0] + (b[0] - a[0]) * (k - 1) / n, pz = a[1] + (b[1] - a[1]) * (k - 1) / n; if (!free(x, z) || !crossOK(px, pz, x, z)) return false } return true };
  const smooth = p => { if (p.length < 3) return p; const o = [p[0]]; let i = 0; while (i < p.length - 1) { let j = p.length - 1; while (j > i + 1 && !losOK(p[i], p[j])) j--; o.push(p[j]); i = j } return o };
  const order = [/현관/, /거실/, /주방/, /안방/, /침실 2/, /침실 3/, /가족실/];
  const stops = []; order.forEach(re => { const n = named.find(x => re.test(x)); const r = n && big(n); if (r) stops.push({ n, p: [r.x + r.w / 2, r.z + r.d * .42] }) });
  let tourPts = null; window.__h3dbg = () => ({ stops, pts: tourPts, okN: ok.reduce((a, b) => a + b, 0), SX, SZ }); function buildTour() { const pts = []; let cur = near(...stops[0].p); for (let k = 1; k < stops.length; k++) { const t = near(...stops[k].p); if (!cur || !t) continue; const p = bfs(cur, t); if (!p) continue; smooth(p).forEach(v => pts.push(v)); cur = t } return pts }

  // ── 카메라 모드
  let mode = 'top', theta = .55, phi = .95, rad = SPAN * 1.75 / Math.min(1, cam.aspect * 1.3), auto = true, px = CX, pz = CZ, yaw = 0, pitch = -.05, mv = 0, tour = null, fly = null;
  const camTop = () => { walls.scale.y = .52; cam.fov = 40; cam.updateProjectionMatrix(); cam.position.set(CX + Math.sin(theta) * Math.sin(phi) * rad, Math.cos(phi) * rad, CZ + Math.cos(theta) * Math.sin(phi) * rad); cam.lookAt(CX, 0, CZ) };
  const camEye = () => { walls.scale.y = 1; cam.fov = 72; cam.updateProjectionMatrix(); cam.position.set(px, EYE, pz); cam.rotation.set(pitch, yaw, 0) };
  const setMode = md => {
    mode = md; ov.querySelectorAll('[data-md]').forEach(b => b.classList.toggle('on', b.dataset.md === md)); $('.h3-pad').hidden = md !== 'walk'; $('.h3-room').hidden = md === 'top'; labels.visible = md === 'top';
    $('.h3-hint').textContent = md === 'top' ? '손가락으로 돌려 보고, 두 손가락으로 확대해요' : md === 'walk' ? '끌어서 둘러보고 ▲▼로 걸어요 · 바닥을 누르면 그 자리로 가요' : '현관부터 30초 동안 집을 돌아봐요'; $('.h3-hint').style.opacity = 1;
    if (md === 'tour') { tourPts = tourPts || buildTour(); if (!tourPts || tourPts.length < 2) { setMode('top'); return } tour = { t: 0, len: 0, segs: [] }; for (let i = 1; i < tourPts.length; i++) { const L = Math.hypot(tourPts[i][0] - tourPts[i - 1][0], tourPts[i][1] - tourPts[i - 1][1]); tour.segs.push([tour.len, L]); tour.len += L } px = tourPts[0][0]; pz = tourPts[0][1]; const nx = tourPts[1]; yaw = Math.atan2(-(nx[0] - px), -(nx[1] - pz)); pitch = -.05; fly = { t: 0, from: cam.position.clone(), q0: cam.quaternion.clone() } }
    if (md === 'walk') { const fromTop = !tour && mode === 'walk'; tour = null; if (fromTop || !free(px, pz)) { yaw = 0; const lv = named.find(isLiving); const r = lv && big(lv); const p = r && near(r.x + r.w / 2, r.z + r.d * .78); if (p) { px = X0 + p[0] * S; pz = Z0 + p[1] * S } } pitch = -.05; fly = { t: 0, from: cam.position.clone(), q0: cam.quaternion.clone() } }
    if (md === 'top') { tour = null; fly = null; auto = false }
  };
  const posAt = d => { if (!tourPts) return [px, pz]; for (let i = 0; i < tour.segs.length; i++) { const [s, L] = tour.segs[i]; if (d <= s + L || i === tour.segs.length - 1) { const f = L ? Math.min(1, (d - s) / L) : 0; return [tourPts[i][0] + (tourPts[i + 1][0] - tourPts[i][0]) * f, tourPts[i][1] + (tourPts[i + 1][1] - tourPts[i][1]) * f] } } };

  // ── 입력
  const pts = new Map(); let drag = null, pinch = null, tapAt = null;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); auto = false; $('.h3-hint').style.opacity = 0; tapAt = [e.clientX, e.clientY, performance.now()];
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = [Math.hypot(a[0] - b[0], a[1] - b[1]), rad]; drag = null } else drag = [e.clientX, e.clientY, theta, phi, yaw, pitch] });
  cv.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && pts.size === 2) { const [a, b] = [...pts.values()]; rad = Math.max(SPAN * .45, Math.min(SPAN * 2.4, pinch[1] * pinch[0] / Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])))); return }
    if (!drag) return; const dx = e.clientX - drag[0], dy = e.clientY - drag[1];
    if (mode === 'top') { theta = drag[2] - dx * .006; phi = Math.max(.25, Math.min(1.35, drag[3] - dy * .005)) } else if (mode === 'walk') { yaw = drag[4] + dx * .005; pitch = Math.max(-1, Math.min(.8, drag[5] + dy * .004)) } });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) drag = null;
    if (mode === 'walk' && tapAt && Math.hypot(e.clientX - tapAt[0], e.clientY - tapAt[1]) < 8 && performance.now() - tapAt[2] < 350) { const r = cv.getBoundingClientRect(); const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), cam); const p = new THREE.Vector3(); if (ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p) && p.distanceTo(cam.position) < 9) goal = [p.x, p.z] } tapAt = null };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); if (mode === 'top') rad = Math.max(SPAN * .45, Math.min(SPAN * 2.4, rad * (1 + e.deltaY * .001))) }, { passive: false });
  let goal = null; const keys = {}; const kd = e => keys[e.key] = 1, ku = e => keys[e.key] = 0; addEventListener('keydown', kd); addEventListener('keyup', ku);
  ov.querySelectorAll('[data-mv]').forEach(b => { const v = +b.dataset.mv; b.addEventListener('pointerdown', e => { e.preventDefault(); mv = v; goal = null }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, () => mv = 0)) });
  ov.querySelectorAll('[data-md]').forEach(b => b.onclick = () => setMode(b.dataset.md));
  let busy = false;
  ov.querySelectorAll('[data-st]').forEach(b => b.onclick = async () => { const k = b.dataset.st; if (busy || k === style) return; busy = true; style = k; ov.querySelectorAll('[data-st]').forEach(x => x.classList.toggle('on', x === b));
    const f = $('.h3-fade'), big2 = $('.h3-big'); f.classList.add('on'); await new Promise(r => setTimeout(r, 260)); await applyStyle(k); f.classList.remove('on');
    big2.textContent = k === 'mine' ? '고른 자재' : STYLES[k].n; big2.hidden = false; big2.classList.remove('go'); void big2.offsetWidth; big2.classList.add('go'); setTimeout(() => { big2.hidden = true; busy = false }, 2000) });

  // ── 반복
  await applyStyle(style); $('.h3-load').remove();
  let alive = true, last = performance.now(); const tmp = new THREE.Object3D();
  const loop = t => { if (!alive) return; const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (mode === 'top') { if (auto) theta += dt * .12; camTop() }
    else {
      if (mode === 'tour' && tour) { tour.t += dt; const dist = Math.min(tour.len, tour.len * tour.t / 30); [px, pz] = posAt(dist); const ah = posAt(Math.min(tour.len, dist + 2.4)); const want = Math.atan2(-(ah[0] - px), -(ah[1] - pz)); if (Math.hypot(ah[0] - px, ah[1] - pz) > .05) { let df = want - yaw; df = Math.atan2(Math.sin(df), Math.cos(df)); yaw += df * Math.min(1, dt * 1.6) } if (tour.t > 30.5) { setMode('top'); auto = true } }
      if (mode === 'walk') { const m = mv + ((keys.ArrowUp || keys.w) ? 1 : 0) - ((keys.ArrowDown || keys.s) ? 1 : 0); if (keys.ArrowLeft || keys.a) yaw += 1.6 * dt; if (keys.ArrowRight || keys.d) yaw -= 1.6 * dt;
        if (m) { goal = null; const nx = px - Math.sin(yaw) * m * 1.5 * dt, nz = pz - Math.cos(yaw) * m * 1.5 * dt; if (free(nx, nz) && crossOK(px, pz, nx, nz)) { px = nx; pz = nz } else if (free(nx, pz) && crossOK(px, pz, nx, pz)) px = nx; else if (free(px, nz) && crossOK(px, pz, px, nz)) pz = nz }
        else if (goal) { const dx = goal[0] - px, dz = goal[1] - pz, dd = Math.hypot(dx, dz); if (dd < .08) goal = null; else { const st = Math.min(dd, 1.6 * dt), nx = px + dx / dd * st, nz = pz + dz / dd * st; let df = Math.atan2(-dx, -dz) - yaw; df = Math.atan2(Math.sin(df), Math.cos(df)); yaw += df * Math.min(1, dt * 4); if (free(nx, nz) && crossOK(px, pz, nx, nz)) { px = nx; pz = nz } else goal = null } } }
      if (fly) { walls.scale.y = 1; fly.t += dt / 1.4; const k = Math.min(1, fly.t), e = k * k * (3 - 2 * k); tmp.position.set(px, EYE, pz); tmp.rotation.set(pitch, yaw, 0, 'YXZ'); cam.fov = 45 + 27 * e; cam.updateProjectionMatrix(); cam.position.lerpVectors(fly.from, tmp.position, e); cam.quaternion.slerpQuaternions(fly.q0, tmp.quaternion, e); if (k >= 1) fly = null }
      else camEye();
      const rI = roomAt(px, pz); const el = $('.h3-room'); const nm = rI >= 0 ? rn[rI] : ''; if (el.textContent !== nm) el.textContent = nm;
    }
    rd.render(sc, cam); requestAnimationFrame(loop) };
  requestAnimationFrame(loop);
  const close = () => { alive = false; removeEventListener('resize', size); removeEventListener('keydown', kd); removeEventListener('keyup', ku); rd.dispose(); ov.remove(); document.body.style.overflow = '' };
  $('.h3-x').onclick = close;
  if (opt.start) setMode(opt.start);
  return { close, setMode };
}

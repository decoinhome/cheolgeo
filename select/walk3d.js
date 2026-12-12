// 데코인홈 3D 걸어보기 — 평면도의 방 구조를 세우고 고른 자재를 입혀 걸어 다니기 (three.js, MIT)
import * as THREE from './lib/three.module.min.js';

const PXM = 0.0185;            // 평면도 1px(923폭 기준) = 0.0185m
const WALL_H = 2.35, EYE = 1.55;
const tl = new THREE.TextureLoader();
const tex = (src, rx, ry, rot) => new Promise(r => { if (!src) return r(null); const im = new Image(); im.crossOrigin = 'anonymous'; im.onerror = () => r(null); im.onload = () => { const c = document.createElement('canvas'), m = .1, sw = im.width * (1 - 2 * m), sh = im.height * (1 - 2 * m); c.width = Math.min(1024, sw); c.height = c.width * sh / sw; c.getContext('2d').drawImage(im, im.width * m, im.height * m, sw, sh, 0, 0, c.width, c.height); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(rx, ry); if (rot) { t.center.set(.5, .5); t.rotation = rot } t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; r(t) }; im.src = src }); const _unused = (src, rx, ry, rot) => new Promise(r => { if (!src) return r(null); tl.load(src, t => { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(rx, ry); if (rot) t.rotation = rot; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; r(t) }, undefined, () => r(null)) });
const isWet = n => /욕실|화장실/.test(n), isEntry = n => n === '현관', isUtil = n => /다용도|발코니|수납|팬트리|펜트리/.test(n), isDress = n => /드레스|파우더/.test(n);
const isLiving = n => /거실/.test(n), isBed = n => /침실|안방|가족실/.test(n), isOpen = n => /거실|복도|주방/.test(n);

// 문 고르기: 방마다 복도·거실 같은 통로 쪽으로 문 하나만 (침실끼리·침실-욕실 사이엔 문 없음). 그래도 못 들어가는 방이 있을 때만 하나 더
const HUB = m => /복도/.test(m) ? 0 : /거실/.test(m) ? 1 : /가족실/.test(m) ? 2 : /주방/.test(m) ? 3 : /현관/.test(m) ? 4 : 9;
const doorPref = (n, m) => {
  if (/부부욕실|드레스|파우더/.test(n)) return /안방/.test(m) ? 0 : /파우더|드레스/.test(m) ? 1 : /부부욕실/.test(m) ? 2 : 20 + HUB(m);
  if (/다용도|발코니/.test(n)) return /주방/.test(m) ? 0 : /거실/.test(m) ? 1 : HUB(m) < 9 ? 2 + HUB(m) : 40;
  if (/수납|팬트리|펜트리/.test(n)) return /주방/.test(m) ? 0 : /현관/.test(m) ? 1 : HUB(m) < 9 ? 2 + HUB(m) : 40;
  return HUB(m) < 9 ? HUB(m) : 40;
};
function pickDoors(rn, cand, adjOpen, open) {
  const pick = new Set(), byRoom = {}, len = s => s.e - s.s;
  Object.entries(cand).forEach(([k, s]) => { [[s.p, s.q], [s.q, s.p]].forEach(([a, b]) => (byRoom[a] = byRoom[a] || []).push([b, k, len(s)])) });
  rn.forEach((n, i) => { if (open(n) || !byRoom[i]) return; let b = null; byRoom[i].forEach(([o, k, L]) => { const sc = doorPref(n, rn[o]) - L * .001; if (!b || sc < b[0]) b = [sc, k] }); if (b && b[0] < 30) pick.add(b[1]) });
  const par = rn.map((_, i) => i), f = i => par[i] === i ? i : (par[i] = f(par[i])), un = (a, b) => { par[f(a)] = f(b) };
  adjOpen.forEach(([a, b]) => un(a, b)); pick.forEach(k => un(cand[k].p, cand[k].q));
  let root = rn.findIndex(n => /거실/.test(n)); if (root < 0) root = rn.findIndex(n => /현관/.test(n)); if (root < 0) root = 0;
  for (let g = 0; g < rn.length; g++) { const R0 = f(root); let b = null;
    Object.entries(cand).forEach(([k, s]) => { if (pick.has(k)) return; const a = f(s.p) === R0, c = f(s.q) === R0; if (a === c) return; const sc = doorPref(rn[a ? s.q : s.p], rn[a ? s.p : s.q]) - len(s) * .001; if (!b || sc < b[0]) b = [sc, k] });
    if (!b) break; pick.add(b[1]); un(cand[b[1]].p, cand[b[1]].q) }
  return pick;
}
function rectsM(plan) { // 방 사각형을 m 단위로
  const W = 923, H = 676; const out = [];
  plan.rooms.forEach(r => r.r.forEach(q => out.push({ n: r.n, x: q[0] / 100 * W * PXM, z: q[1] / 100 * H * PXM, w: q[2] / 100 * W * PXM, d: q[3] / 100 * H * PXM })));
  return out;
}
function shared(a, b, tol = 0.12) { // 두 사각형이 맞닿은 변 구간
  const segs = [];
  const ov = (a0, a1, b0, b1) => [Math.max(a0, b0), Math.min(a1, b1)];
  if (Math.abs(a.x + a.w - b.x) < tol) { const [s, e] = ov(a.z, a.z + a.d, b.z, b.z + b.d); if (e - s > .3) segs.push({ side: 'r', s, e }) }
  if (Math.abs(b.x + b.w - a.x) < tol) { const [s, e] = ov(a.z, a.z + a.d, b.z, b.z + b.d); if (e - s > .3) segs.push({ side: 'l', s, e }) }
  if (Math.abs(a.z + a.d - b.z) < tol) { const [s, e] = ov(a.x, a.x + a.w, b.x, b.x + b.w); if (e - s > .3) segs.push({ side: 'b', s, e }) }
  if (Math.abs(b.z + b.d - a.z) < tol) { const [s, e] = ov(a.x, a.x + a.w, b.x, b.x + b.w); if (e - s > .3) segs.push({ side: 't', s, e }) }
  return segs;
}
// 한 변(길이 L)에서 구멍(opening) 구간을 빼고 남는 벽 구간들
function cut(L, holes) { let parts = [[0, L]]; holes.forEach(([s, e]) => { parts = parts.flatMap(([a, b]) => e <= a || s >= b ? [[a, b]] : [[a, Math.max(a, s)], [Math.min(b, e), b]].filter(p => p[1] - p[0] > .05)) }); return parts }

export async function open(opt) {
  const plan = opt.plan; const R = rectsM(plan);
  const ov = document.createElement('div'); ov.id = 'w3d';
  ov.innerHTML = `<canvas></canvas><div class="w3-top"><b>3D로 걸어보기 · ${plan.g}</b><button type="button" id="w3x" aria-label="닫기">✕</button></div>
   <div class="w3-hint" id="w3h">끌면 둘러보기 · 바닥을 톡 누르면 그 자리로 가요</div>
   <div class="w3-side"><button type="button" id="w3n">🌙 밤 조명</button><button type="button" id="w3s">📷 사진 저장</button><button type="button" id="w3e" style="background:#167a8c;color:#fff">빠져나오기</button></div><div class="w3-load" id="w3l"><i></i>우리 집 3D로 짓는 중…</div><div class="w3-ctl"><button type="button" id="w3v">위에서 보기</button><div class="w3-pad"><button type="button" id="w3f" aria-label="앞으로">▲</button><button type="button" id="w3b" aria-label="뒤로">▼</button></div><select id="w3r" aria-label="방으로 이동"></select></div>`;
  document.body.appendChild(ov); document.body.style.overflow = 'hidden';
  const cv = ov.querySelector('canvas');
  const rd = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); rd.setPixelRatio(Math.min(2, devicePixelRatio)); rd.outputColorSpace = THREE.SRGBColorSpace; rd.toneMapping = THREE.ACESFilmicToneMapping; rd.toneMappingExposure = 1.05;
  const sc = new THREE.Scene(); sc.background = new THREE.Color('#e9e6e1');
  const cam = new THREE.PerspectiveCamera(80, 1, .05, 100);
  const size = () => { const w = innerWidth, h = innerHeight; rd.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() }; size(); addEventListener('resize', size);

  // 자재
  const [tFloor, tWall, tPanel] = await Promise.all([tex(opt.floor, 1, 1, Math.PI / 2), tex(opt.wall, 1, 1), tex(opt.panel, 1, 1)]);
  const mFloorDef = new THREE.MeshStandardMaterial({ color: '#c99a68', roughness: .7 });
  const floorMat = (n, w, d) => {
    if (isWet(n)) return new THREE.MeshStandardMaterial({ color: '#dfe6ea', roughness: .4 });
    if (isEntry(n)) return new THREE.MeshStandardMaterial({ color: '#d9d6d1', roughness: .5 });
    if (isUtil(n)) return new THREE.MeshStandardMaterial({ color: '#c9c9c9', roughness: .8 });
    if (!tFloor) return mFloorDef;
    const t = tFloor.clone(); t.needsUpdate = true; t.repeat.set(w / 1.2, d / 1.2); return new THREE.MeshStandardMaterial({ map: t, roughness: .55 });
  };
  const wallMat = (n, L) => {
    if (isWet(n)) return new THREE.MeshStandardMaterial({ color: '#eef1f3', roughness: .5 });
    if (!tWall) return new THREE.MeshStandardMaterial({ color: '#f1eee9', roughness: .9 });
    const t = tWall.clone(); t.needsUpdate = true; t.repeat.set(L / 1.0, WALL_H / 1.0); return new THREE.MeshStandardMaterial({ map: t, roughness: .9 });
  };
  const ceilMat = new THREE.MeshStandardMaterial({ color: '#f7f6f3', emissive: '#f1ede6', emissiveIntensity: .62, roughness: 1 });

  // 바닥·천장
  R.forEach(r => {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(r.w, r.d), floorMat(r.n, r.w, r.d)); f.rotation.x = -Math.PI / 2; f.position.set(r.x + r.w / 2, 0, r.z + r.d / 2); sc.add(f);
    const c = new THREE.Mesh(new THREE.PlaneGeometry(r.w, r.d), ceilMat); c.rotation.x = Math.PI / 2; c.position.set(r.x + r.w / 2, WALL_H, r.z + r.d / 2); sc.add(c);
  });
  // 벽: 평면을 10cm 격자로 칠한 뒤 방이 바뀌는 경계에만 벽을 세움. 열린 공간(거실·주방·복도)끼리는 벽 없음, 방과 방 사이엔 문 하나
  const G = .1, minX = Math.min(...R.map(r => r.x)), minZ = Math.min(...R.map(r => r.z));
  const NX = Math.ceil((Math.max(...R.map(r => r.x + r.w)) - minX) / G) + 2, NZ = Math.ceil((Math.max(...R.map(r => r.z + r.d)) - minZ) / G) + 2;
  const grid = new Int16Array(NX * NZ).fill(-1); const rn = plan.rooms.map(r => r.n);
  plan.rooms.forEach((rm, ri) => rm.r.forEach(q => { const x0 = Math.round((q[0] / 100 * 923 * PXM - minX) / G) + 1, z0 = Math.round((q[1] / 100 * 676 * PXM - minZ) / G) + 1, x1 = Math.round(((q[0] + q[2]) / 100 * 923 * PXM - minX) / G) + 1, z1 = Math.round(((q[1] + q[3]) / 100 * 676 * PXM - minZ) / G) + 1; for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) grid[z * NX + x] = ri }));
  // 1칸짜리 틈 메우기(두 방 사이 실선 틈)
  for (let pass = 0; pass < 2; pass++) for (let z = 1; z < NZ - 1; z++) for (let x = 1; x < NX - 1; x++) { const i = z * NX + x; if (grid[i] >= 0) continue; const l = grid[i - 1], r = grid[i + 1], u = grid[i - NX], d = grid[i + NX]; if (l >= 0 && r >= 0) grid[i] = l; else if (u >= 0 && d >= 0) grid[i] = u }
  const at = (x, z) => x < 0 || z < 0 || x >= NX || z >= NZ ? -1 : grid[z * NX + x];
  const openPair = (p, q) => p >= 0 && q >= 0 && (p === q || isOpen(rn[p]) && isOpen(rn[q]));
  const segs = []; // {vert, k(line index), s, e, p, q}
  for (let z = 0; z <= NZ; z++) { let cur = null; for (let x = 0; x <= NX; x++) { const p = at(x, z - 1), q = at(x, z); const wall = x < NX && p !== q && !openPair(p, q) && (p >= 0 || q >= 0); const key = wall ? Math.min(p, q) + ',' + Math.max(p, q) : null; if (cur && cur.key !== key) { segs.push(cur); cur = null } if (wall && !cur) cur = { vert: 0, k: z, s: x, e: x + 1, p, q, key }; else if (cur) cur.e = x + 1 } }
  for (let x = 0; x <= NX; x++) { let cur = null; for (let z = 0; z <= NZ; z++) { const p = at(x - 1, z), q = at(x, z); const wall = z < NZ && p !== q && !openPair(p, q) && (p >= 0 || q >= 0); const key = wall ? Math.min(p, q) + ',' + Math.max(p, q) : null; if (cur && cur.key !== key) { segs.push(cur); cur = null } if (wall && !cur) cur = { vert: 1, k: x, s: z, e: z + 1, p, q, key }; else if (cur) cur.e = z + 1 } }
  // 방 쌍마다 가장 긴 경계 한 곳에 문(0.9m)
  const best = {}; segs.forEach(sg => { if (sg.p < 0 || sg.q < 0) return; const L = sg.e - sg.s; if (L >= 10 && (!best[sg.key] || L > best[sg.key].e - best[sg.key].s)) best[sg.key] = sg });
  const adjOpen = []; { const seen = new Set(); for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) { const a = at(x, z); if (a < 0) continue; for (const b of [at(x + 1, z), at(x, z + 1)]) if (b >= 0 && b !== a && openPair(a, b)) { const k = Math.min(a, b) + ',' + Math.max(a, b); if (!seen.has(k)) { seen.add(k); adjOpen.push([a, b]) } } } }
  const doorKeys = pickDoors(rn, best, adjOpen, isOpen); const isDoor = sg => best[sg.key] === sg && doorKeys.has(sg.key); const doorC = [];
  const doorMat = new THREE.MeshStandardMaterial({ color: '#f3f1ec', roughness: .5 }), frameMat = new THREE.MeshStandardMaterial({ color: '#e6e2da', roughness: .5 });
  const W2 = (x, z) => [minX + (x - 1) * G, minZ + (z - 1) * G];
  const livIdx = rn.findIndex(isLiving); let panelSeg = null;
  if (tPanel && livIdx >= 0) segs.filter(sg => sg.vert && (sg.p === livIdx || sg.q === livIdx)).forEach(sg => { if (!panelSeg || sg.e - sg.s > panelSeg.e - panelSeg.s) panelSeg = sg });
  const box = (vert, k, s, e, y0, y1, mat) => { const len = (e - s) * G; if (len < .04) return; const g = new THREE.BoxGeometry(vert ? T : len, y1 - y0, vert ? len : T); const m = new THREE.Mesh(g, mat); const [x, z] = vert ? W2(k, s) : W2(s, k); m.position.set(vert ? x : x + len / 2, (y0 + y1) / 2, vert ? z + len / 2 : z); sc.add(m) };
  const T = .12;
  segs.forEach(sg => {
    const side = sg.p >= 0 && !isWet(rn[sg.p]) ? sg.p : sg.q >= 0 ? sg.q : sg.p; const L = (sg.e - sg.s) * G;
    let mat = wallMat(rn[side] || '', L);
    if (sg === panelSeg) { const t = tPanel.clone(); t.needsUpdate = true; t.repeat.set(L / 1.2, WALL_H / 1.2); mat = new THREE.MeshStandardMaterial({ map: t, roughness: .6 }) }
    if (isDoor(sg)) { const m = Math.round((sg.s + sg.e) / 2), h = 4.5; const d0 = m - h, d1 = m + h; const [dcx, dcz] = sg.vert ? W2(sg.k, m) : W2(m, sg.k); doorC.push([dcx, dcz, sg.vert]);
      box(sg.vert, sg.k, sg.s, d0, 0, WALL_H, mat); box(sg.vert, sg.k, d1, sg.e, 0, WALL_H, mat); box(sg.vert, sg.k, d0, d1, 2.1, WALL_H, mat);
      // 문틀 + 반쯤 열린 문
      [d0, d1].forEach(dd => box(sg.vert, sg.k, dd - .3, dd + .3, 0, 2.1, frameMat));
      const [hx, hz] = sg.vert ? W2(sg.k, d0) : W2(d0, sg.k); const leaf = new THREE.Mesh(new THREE.BoxGeometry(.86, 2.05, .04), doorMat); const piv = new THREE.Group(); piv.position.set(hx, 0, hz); leaf.position.set(.43, 1.025, 0); piv.add(leaf);
      const inSide = at(sg.vert ? sg.k : d0 + 1, sg.vert ? d0 + 1 : sg.k) === sg.q ? 1 : -1; piv.rotation.y = (sg.vert ? -Math.PI / 2 : 0) - inSide * Math.PI / 3 * (sg.vert ? -1 : 1); sc.add(piv);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(.03, 12, 8), new THREE.MeshStandardMaterial({ color: '#b9b3a8', metalness: .6, roughness: .3 })); knob.position.set(.78, 1, .04); leaf.add(knob) }
    else box(sg.vert, sg.k, sg.s, sg.e, 0, WALL_H, mat);
  });
  // 걸레받이
  const baseMat = new THREE.MeshStandardMaterial({ color: '#efece6', roughness: .6 });
  segs.forEach(sg => { if (isDoor(sg)) return; const len = (sg.e - sg.s) * G; const g = new THREE.BoxGeometry(sg.vert ? T + .02 : len, .08, sg.vert ? len : T + .02); const m = new THREE.Mesh(g, baseMat); const [x, z] = sg.vert ? W2(sg.k, sg.s) : W2(sg.s, sg.k); m.position.set(sg.vert ? x : x + len / 2, .04, sg.vert ? z + len / 2 : z); sc.add(m) });
  // 빛
  const hemi = new THREE.HemisphereLight('#ffffff', '#b9a88f', .75); sc.add(hemi); const lamps = [];
  const sun = new THREE.DirectionalLight('#fff4e0', .6); sun.position.set(5, 10, 12); sc.add(sun);
  const liv = R.filter(r => isLiving(r.n)).sort((p, q) => q.w * q.d - p.w * p.d)[0] || R[0];
  const L = opt.layout && opt.layout.plan === plan.id ? opt.layout.items : [];
  const toM = (px, py) => [px / 100 * 923 * PXM, py / 100 * 676 * PXM];
  const warm = new THREE.MeshBasicMaterial({ color: '#ffe2b0' });
  L.forEach(it => {
    const [x, z] = toM(it.x, it.y);
    if (it.t === 'down') { const d = new THREE.Mesh(new THREE.CircleGeometry(.05, 16), new THREE.MeshBasicMaterial({ color: '#fff7e6' })); d.rotation.x = Math.PI / 2; d.position.set(x, WALL_H - .01, z); sc.add(d); const sp = new THREE.SpotLight('#ffe6c0', 1.2, 4, .6, .6, 1.5); sp.position.set(x, WALL_H - .02, z); sp.target.position.set(x, 0, z); sc.add(sp, sp.target); lamps.push(sp) }
    else if (it.t === 'well') { const [w, d] = [(it.w || 14) / 100 * 923 * PXM, (it.h || 18) / 100 * 676 * PXM]; const g = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color: '#fbf6ee', emissive: '#ffd7a0', emissiveIntensity: .35 })); g.rotation.x = Math.PI / 2; g.position.set(x, WALL_H + .001 - .002, z); sc.add(g);
      [[0, -d / 2, w, .04], [0, d / 2, w, .04], [-w / 2, 0, .04, d], [w / 2, 0, .04, d]].forEach(([dx, dz, ww, dd]) => { const s = new THREE.Mesh(new THREE.BoxGeometry(ww, .02, dd), warm); s.position.set(x + dx, WALL_H - .03, z + dz); sc.add(s) });
      const pl = new THREE.PointLight('#ffcf8a', 2.2, 6, 1.6); pl.position.set(x, WALL_H - .2, z); sc.add(pl); lamps.push(pl) }
    else if (it.t === 'cbox') { const w = (it.w || 18) / 100 * 923 * PXM; const s = new THREE.Mesh(new THREE.BoxGeometry(w, .03, .06), warm); s.position.set(x, WALL_H - .03, z - .15); sc.add(s); const pl = new THREE.PointLight('#ffcf8a', 1.2, 3, 2); pl.position.set(x, WALL_H - .25, z - .2); sc.add(pl); lamps.push(pl) }
    else if (it.t === 'fan') { const g = new THREE.Group(); const hub = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .12, 20), new THREE.MeshStandardMaterial({ color: '#f4f4f4', emissive: '#d8d6d2', emissiveIntensity: .5 })); g.add(hub);
      const bl = new THREE.MeshStandardMaterial({ color: '#f0eeea', emissive: '#cfcac2', emissiveIntensity: .55, roughness: .6 }); for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.6, .015, .11), bl); b.position.x = .34; const p = new THREE.Group(); p.rotation.y = k * Math.PI * 2 / 3; p.add(b); g.add(p) }
      g.position.set(x, WALL_H - .28, z); g.userData.spin = 1; sc.add(g); const rod = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .2), hub.material); rod.position.set(x, WALL_H - .12, z); sc.add(rod) }
  });
  if (!L.length) { const pl = new THREE.PointLight('#fff0d8', 1.4, 8, 1.4); pl.position.set(liv.x + liv.w / 2, WALL_H - .3, liv.z + liv.d / 2); sc.add(pl) }

  // 가구: 거실 소파·TV장, 침실 침대, 주방 싱크대·식탁 (분위기용, 크기는 대략)
  const big = re => { let b = null; plan.rooms.forEach(rm => { if (!re.test(rm.n)) return; rm.r.forEach(q => { const [x, z] = toM(q[0], q[1]), [w, d] = toM(q[2], q[3]); if (!b || w * d > b.w * b.d) b = { x, z, w, d, n: rm.n } }) }); return b };
  const M = (c, r = .7, e) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r }, e || {}));
  const put = (w, h, d, mat, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); if (ry) m.rotation.y = ry; sc.add(m); return m };
  const furn = new THREE.Group(); sc.add(furn); const fput = (...a) => { const m = put(...a); sc.remove(m); furn.add(m); return m };
  { const r = liv; let wallX = panelSeg ? W2(panelSeg.k, 0)[0] : r.x; const sg = wallX > r.x + r.w / 2 ? -1 : 1; const cz = r.z + r.d * .45; const L = Math.min(2.6, r.d * .6); const X = v => wallX + sg * v;
    const tv = M('#efebe4', .5); fput(.42, .45, Math.min(2.2, L), tv, X(.3), .225, cz); fput(.05, .72, 1.25, M('#14161a', .3), X(.1), 1.25, cz);
    const sx = sg > 0 ? Math.min(wallX + 3.6, r.x + r.w - .55) : Math.max(wallX - 3.6, r.x + .55); const sf = M('#d8d0c4', .95);
    fput(.9, .42, L, sf, sx, .21, cz); fput(.22, .45, L, sf, sx + sg * .34, .62, cz); fput(.9, .2, .2, sf, sx, .52, cz - L / 2 + .1); fput(.9, .2, .2, sf, sx, .52, cz + L / 2 - .1);
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(Math.max(1, Math.abs(sx - wallX) - 1.1), L * .9), M('#cfc6b8', 1)); rug.rotation.x = -Math.PI / 2; rug.position.set((X(.5) + sx - sg * .45) / 2, .006, cz); furn.add(rug);
    fput(.9, .32, .55, M('#a98b68', .5), (X(.5) + sx - sg * .45) / 2, .16, cz); window.__sofa = [sx, cz + L * .3, sg] }
  // 침대 머리는 문이 없는 벽에, 발치·옆으로 문 앞 0.9m는 비워 둠 (위·아래·왼쪽·오른쪽 벽 순으로 찾음)
  const hitR = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  const dZone = doorC.map(([cx, cz, v]) => v ? [cx - .9, cz - .5, cx + .9, cz + .5] : [cx - .5, cz - .9, cx + .5, cz + .9]);
  plan.rooms.forEach(rm => { if (!isBed(rm.n) || /가족실/.test(rm.n)) return; const q = rm.r.slice().sort((a, b) => b[2] * b[3] - a[2] * a[3])[0]; const [x, z] = toM(q[0], q[1]), [w, d] = toM(q[2], q[3]);
    const pick = []; ['N', 'S', 'W', 'E'].forEach((dir, di) => { const hz = dir === 'N' || dir === 'S', Lw = hz ? w : d, Dw = hz ? d : w; const line = dir === 'N' ? z : dir === 'S' ? z + d : dir === 'W' ? x : x + w;
      const doorOnWall = doorC.some(([cx, cz, v]) => (v ? 1 : 0) === (hz ? 0 : 1) && Math.abs((hz ? cz : cx) - line) < .25 && (hz ? cx > x - .3 && cx < x + w + .3 : cz > z - .3 && cz < z + d + .3));
      for (const [bw0, bl0] of [[/안방/.test(rm.n) ? 1.6 : 1.1, 2.05], [/안방/.test(rm.n) ? 1.4 : 1.0, 1.95]]) { const bw = Math.min(bw0, Lw - .8), bl = Math.min(bl0, Dw - .9); if (bw < .9 || bl < 1.6) continue;
        const e = Lw / 2 - bw / 2 - .15; [0, -e, e].forEach((o, j) => { const r0 = hz ? [x + w / 2 + o - bw / 2, dir === 'N' ? z + .1 : z + d - .1 - bl - .08, x + w / 2 + o + bw / 2, dir === 'N' ? z + .18 + bl : z + d - .1] : [dir === 'W' ? x + .1 : x + w - .1 - bl - .08, z + d / 2 + o - bw / 2, dir === 'W' ? x + .18 + bl : x + w - .1, z + d / 2 + o + bw / 2];
          pick.push({ dir, bw, bl, o, s: (doorOnWall ? 100 : 0) + (dZone.some(zn => hitR(r0, zn)) ? 1000 : 0) + di + j * .3 }) }); break } });
    pick.sort((a, b) => a.s - b.s); const B = pick[0]; if (!B || B.s >= 1000) return; const { bw, bl, dir, o } = B;
    const g = new THREE.Group(); const ry = { N: 0, S: Math.PI, W: Math.PI / 2, E: -Math.PI / 2 }[dir]; g.rotation.y = ry; g.position.set(dir === 'W' ? x : dir === 'E' ? x + w : x + w / 2 + o, 0, dir === 'N' ? z : dir === 'S' ? z + d : z + d / 2 + o); furn.add(g);
    const gp = (ww, h, dd, mat, lx, y, lz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(ww, h, dd), mat); m.position.set(lx, y, lz); g.add(m) }; const z0 = .1, Lw = dir === 'N' || dir === 'S' ? w : d;
    gp(bw + .1, 1.0, .08, M('#cdbfae', .8), 0, .5, z0 + .04); gp(bw, .35, bl, M('#b9aa96', .8), 0, .175, z0 + .08 + bl / 2); gp(bw - .04, .2, bl - .1, M('#f6f4ef', .95), 0, .45, z0 + .1 + bl / 2);
    gp(bw - .1, .1, .4, M('#ece6dc', .95), 0, .58, z0 + .35); gp(bw - .02, .05, bl * .55, M('#9fa8b3', .95), 0, .56, z0 + .1 + bl * .7);
    [-1, 1].forEach(s => { if (Lw / 2 - Math.abs(o) > bw / 2 + .6) gp(.45, .5, .4, M('#d9cfc2', .6), s * (bw / 2 + .35), .25, z0 + .25) }); window.__w3beds = (window.__w3beds || []).concat([[rm.n, dir]]) });
  { const k = big(/주방/); if (k) { const kc = opt.kitchen ? await tex(opt.kitchen, 1, 1) : null; const door = kc ? new THREE.MeshStandardMaterial({ map: kc, roughness: .5 }) : M('#eeeae3', .5);
    const len = Math.min(k.w - .3, 3.6), x0 = k.x + .15, cx = x0 + len / 2, z0 = k.z + .12;
    fput(len, .85, .6, door, cx, .425, z0 + .3); fput(len + .02, .04, .62, M('#f2f0ec', .3), cx, .87, z0 + .31); fput(len, .7, .35, door, cx, 1.85, z0 + .175);
    fput(.5, .02, .4, M('#c7cacd', .2, { metalness: .6 }), cx - len * .2, .9, z0 + .3);
    if (k.d > 2.6) { const tx = k.x + k.w / 2, tz = k.z + k.d * .68; fput(1.4, .04, .8, M('#d7c3a6', .5), tx, .74, tz); [[-.6, -.33], [.6, -.33], [-.6, .33], [.6, .33]].forEach(([dx, dz]) => fput(.04, .72, .04, M('#3b3b3b', .5), tx + dx, .36, tz + dz));
      [[-.35, -.65], [.35, -.65], [-.35, .65], [.35, .65]].forEach(([dx, dz]) => { fput(.42, .04, .42, M('#e7e1d7', .8), tx + dx, .45, tz + dz); fput(.42, .4, .04, M('#e7e1d7', .8), tx + dx, .67, tz + dz + (dz > 0 ? .2 : -.2)) }) } } }
  // 커튼: 거실·침실의 바깥쪽(아래쪽) 벽에
  if (opt.curtain) {
    const col = new THREE.Color(`rgb(${opt.curtain.col.map(v => v | 0).join(',')})`); const sheer = opt.curtain.kind === 'sheer', blind = opt.curtain.kind === 'blind';
    R.filter(r => isLiving(r.n) || isBed(r.n)).forEach(r => {
      const w = r.w * .86, segs = Math.max(20, Math.round(w * 18)); const geo = new THREE.PlaneGeometry(w, WALL_H - .12, segs, 1);
      if (!blind) { const pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 22) * .035) }
      geo.computeVertexNormals(); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, transparent: sheer, opacity: sheer ? .72 : 1, side: THREE.DoubleSide, roughness: .9 }));
      m.position.set(r.x + r.w / 2, (WALL_H - .12) / 2 + .02, r.z + r.d - .2); sc.add(m);
    });
  }

  // 위에서 보기용 방 이름
  const labels = new THREE.Group(); labels.visible = false; sc.add(labels);
  plan.rooms.forEach(rm => { if (/수납|팬트리|펜트리/.test(rm.n)) return; const q = rm.r.slice().sort((a, b) => b[2] * b[3] - a[2] * a[3])[0]; const [x, z] = toM(q[0] + q[2] / 2, q[1] + q[3] / 2);
    const c = document.createElement('canvas'); c.width = 256; c.height = 80; const g = c.getContext('2d'); g.font = '700 38px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const tw = Math.min(250, g.measureText(rm.n).width + 30);
    g.fillStyle = 'rgba(107,84,64,.88)'; g.beginPath(); g.roundRect((256 - tw) / 2, 12, tw, 56, 28); g.fill(); g.fillStyle = '#fff'; g.fillText(rm.n, 128, 41);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false })); s.scale.set(1.6, .5, 1); s.position.set(x, WALL_H + .6, z); s.renderOrder = 9; labels.add(s) });
  // 이동
  const cell = (x, z) => at(Math.floor((x - minX) / G) + 1, Math.floor((z - minZ) / G) + 1);
  const inside = (x, z) => { const c = cell(x, z); if (c < 0) return false; for (const [dx, dz] of [[.22, 0], [-.22, 0], [0, .22], [0, -.22]]) { const n = cell(x + dx, z + dz); if (n < 0 || n !== c && !openPair(n, c) && !segs.some(sg => isDoor(sg) && near(sg, x, z))) return false } return true };
  const near = (sg, x, z) => { const m = (sg.s + sg.e) / 2; const [cx, cz] = sg.vert ? W2(sg.k, m) : W2(m, sg.k); return Math.abs(x - cx) < (sg.vert ? .4 : .42) && Math.abs(z - cz) < (sg.vert ? .42 : .4) };
  let px, pz, yaw, pitch = .06, top = false;
  const standIn = (x, z, w, d) => { pitch = .02; const ins = Math.min(.55, w / 4, d / 4); const C4 = [[x + ins, z + d - ins], [x + w - ins, z + d - ins], [x + ins, z + ins], [x + w - ins, z + ins]]; for (const [tx, tz] of C4) if (inside(tx, tz)) { px = tx; pz = tz; const ox = x + w - (tx - x), oz = z + d - (tz - z); yaw = Math.atan2(-(ox - px), -(oz - pz)); return } px = x + w / 2; pz = z + d / 2; yaw = Math.PI };
  standIn(liv.x, liv.z, liv.w, liv.d); if (window.__sofa) { const [sx, sz, sg] = window.__sofa; for (const k of [.9, .7, 1.2]) if (inside(sx + sg * k, sz)) { px = sx + sg * k; pz = sz; yaw = sg * Math.PI / 2 - sg * .15; pitch = .02; break } }
  // 방 가운데 가까운 설 수 있는 자리 (가운데부터 바깥으로 넓혀 가며 찾음)
  const spotIn = (x, z, w, d) => { const cx = x + w / 2, cz = z + d / 2; for (let rr = 0; rr < Math.max(w, d); rr += .1) for (let a = 0; a < 16; a++) { const tx = cx + Math.cos(a * Math.PI / 8) * rr, tz = cz + Math.sin(a * Math.PI / 8) * rr; if (tx > x && tx < x + w && tz > z && tz < z + d && inside(tx, tz)) return [tx, tz] } return null };
  const nearFree = (x, z) => { for (let rr = .1; rr < 6; rr += .1) for (let a = 0; a < 24; a++) { const tx = x + Math.cos(a * Math.PI / 12) * rr, tz = z + Math.sin(a * Math.PI / 12) * rr; if (inside(tx, tz)) return [tx, tz] } return null };
  // 빠져나오기: 지금 있는 방(벽 틈이면 가장 가까운 방)의 가운데로
  ov.querySelector('#w3e').onclick = () => { goal = null; top = false; ov.querySelector('#w3v').textContent = '위에서 보기'; const c = cell(px, pz); let rr = null, bd = 1e9; R.forEach(r => { const dd = Math.hypot(Math.max(r.x - px, 0, px - r.x - r.w), Math.max(r.z - pz, 0, pz - r.z - r.d)) + (c >= 0 && r.n === rn[c] ? -1 : 0) - r.w * r.d * 1e-4; if (dd < bd) { bd = dd; rr = r } });
    const p = rr && spotIn(rr.x, rr.z, rr.w, rr.d) || nearFree(px, pz); if (p) { px = p[0]; pz = p[1]; pitch = .02 } };
  const sel = ov.querySelector('#w3r'); const named = []; plan.rooms.forEach(r => { if (!/수납|팬트리|펜트리|발코니/.test(r.n)) named.push(r) });
  sel.innerHTML = '<option value="">방으로 이동</option>' + named.map((r, i) => `<option value="${i}">${r.n}</option>`).join('');
  sel.onchange = () => { const r = named[+sel.value]; if (!r) return; goal = null; const q = r.r.slice().sort((a, b) => b[2] * b[3] - a[2] * a[3])[0]; const [x, z] = toM(q[0], q[1]), [w, d] = toM(q[2], q[3]); standIn(x, z, w, d); top = false; ov.querySelector('#w3v').textContent = '위에서 보기'; sel.value = '' };
  let drag = null; cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, yaw, pitch]; cv.setPointerCapture(e.pointerId); ov.querySelector('#w3h').style.opacity = 0 });
  cv.addEventListener('pointermove', e => { if (!drag) return; yaw = drag[2] + (e.clientX - drag[0]) * .006; pitch = Math.max(-1.2, Math.min(1, drag[3] + (e.clientY - drag[1]) * .004)) });
  let drag0 = null; cv.addEventListener('pointerdown', e => drag0 = [e.clientX, e.clientY]);
  cv.addEventListener('pointerup', () => drag = null);
  let night = false; const ceilE = ceilMat.emissiveIntensity;
  ov.querySelector('#w3n').onclick = () => { night = !night; hemi.intensity = night ? .12 : .75; sun.intensity = night ? 0 : .6; ceilMat.emissiveIntensity = night ? .08 : ceilE; lamps.forEach(l => l.intensity *= night ? 1.8 : 1 / 1.8); sc.background.set(night ? '#1b1c20' : '#e9e6e1'); rd.toneMappingExposure = night ? 1.25 : 1.05; ov.querySelector('#w3n').textContent = night ? '☀ 낮' : '🌙 밤 조명' };
  ov.querySelector('#w3s').onclick = () => { rd.render(sc, cam); cv.toBlob(async b => { const f = new File([b], `데코인홈_3D_${plan.g.replace(/\s/g, '')}.png`, { type: 'image/png' }); try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: '우리 집 3D' }); return } } catch (e) { } const u = URL.createObjectURL(b); const l = document.createElement('a'); l.href = u; l.download = f.name; l.click(); setTimeout(() => URL.revokeObjectURL(u), 4000) }, 'image/png') };
  let goal = null; const ray = new THREE.Raycaster(), floorY = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  cv.addEventListener('pointerup', e => { if (!drag0 || top) return; if (Math.hypot(e.clientX - drag0[0], e.clientY - drag0[1]) > 8) return; const r = cv.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), cam); const p = new THREE.Vector3(); if (ray.ray.intersectPlane(floorY, p) && p.distanceTo(cam.position) < 14) goal = [p.x, p.z] });

  let mv = 0; const hold = (id, v) => { const b = ov.querySelector(id); const on = e => { e.preventDefault(); mv = v }, off = () => mv = 0; b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off) };
  hold('#w3f', 1); hold('#w3b', -1);
  const keys = {}; const kd = e => keys[e.key] = 1, ku = e => keys[e.key] = 0; addEventListener('keydown', kd); addEventListener('keyup', ku);
  ov.querySelector('#w3v').onclick = () => { top = !top; ov.querySelector('#w3v').textContent = top ? '걸어서 보기' : '위에서 보기' };
  const cx = R.reduce((a, r) => a + r.x + r.w / 2, 0) / R.length, cz = R.reduce((a, r) => a + r.z + r.d / 2, 0) / R.length;
  let alive = true, last = performance.now();
  const loop = t => { if (!alive) return; const dt = Math.min(.05, (t - last) / 1000); last = t;
    let m = mv + ((keys.ArrowUp || keys.w) ? 1 : 0) - ((keys.ArrowDown || keys.s) ? 1 : 0); if (keys.ArrowLeft || keys.a) yaw += 1.6 * dt; if (keys.ArrowRight || keys.d) yaw -= 1.6 * dt;
    if (goal && !top && !m) { const dx = goal[0] - px, dz = goal[1] - pz, dd = Math.hypot(dx, dz); if (dd < .08) goal = null; else { const st = Math.min(dd, 2 * dt); const nx = px + dx / dd * st, nz = pz + dz / dd * st; const want = Math.atan2(-dx, -dz); let df = want - yaw; df = Math.atan2(Math.sin(df), Math.cos(df)); yaw += df * Math.min(1, dt * 4); if (inside(nx, nz)) { px = nx; pz = nz } else if (inside(nx, pz)) px = nx; else if (inside(px, nz)) pz = nz; else goal = null } }
    if (m) goal = null;
    if (!top && !inside(px, pz)) { const p = nearFree(px, pz); if (p) { px = p[0]; pz = p[1]; goal = null } } // 벽 틈에 끼면 가까운 빈자리로
    if (m && !top) { const nx = px - Math.sin(yaw) * m * 1.6 * dt, nz = pz - Math.cos(yaw) * m * 1.6 * dt; if (inside(nx, nz)) { px = nx; pz = nz } else if (inside(nx, pz)) px = nx; else if (inside(px, nz)) pz = nz }
    sc.traverse(o => { if (o.userData.spin) o.rotation.y += dt * 2.2 });
    if (top) { cam.position.set(cx + Math.sin(yaw) * 9, 13, cz + Math.cos(yaw) * 9); cam.lookAt(cx, 0, cz); sc.traverse(o => { if (o.geometry && o.geometry.type === 'PlaneGeometry' && o.rotation.x > 0) o.visible = false }); labels.visible = true }
    else { sc.traverse(o => { if (o.geometry && o.geometry.type === 'PlaneGeometry' && o.rotation.x > 0) o.visible = true }); labels.visible = false; cam.position.set(px, EYE, pz); cam.rotation.set(0, 0, 0); cam.rotation.order = 'YXZ'; cam.rotation.y = yaw; cam.rotation.x = pitch }
    rd.render(sc, cam); requestAnimationFrame(loop) };
  requestAnimationFrame(loop); setTimeout(() => { const l = ov.querySelector('#w3l'); if (l) l.remove() }, 300);
  ov.querySelector('#w3x').onclick = () => { alive = false; removeEventListener('resize', size); removeEventListener('keydown', kd); removeEventListener('keyup', ku); rd.dispose(); ov.remove(); document.body.style.overflow = '' };
}

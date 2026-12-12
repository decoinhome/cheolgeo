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

// ── 문 고르기: 방마다 복도·거실 같은 '통로' 쪽으로 문 하나만 (침실끼리, 침실-욕실 사이엔 문을 내지 않음)
//   부부욕실·드레스룸·파우더룸은 안방 쪽, 다용도실·팬트리는 주방 쪽. 그래도 못 들어가는 방이 있으면 그때만 문을 하나 더 냄
const HUB = m => isHall(m) ? 0 : isLiving(m) ? 1 : isFamily(m) ? 2 : isKitchen(m) ? 3 : isEntry(m) ? 4 : 9;
const doorPref = (n, m) => {
  if (/부부욕실|드레스|파우더/.test(n)) return /안방/.test(m) ? 0 : /파우더|드레스/.test(m) ? 1 : /부부욕실/.test(m) ? 2 : 20 + HUB(m);
  if (isUtil(n)) return isKitchen(m) ? 0 : isLiving(m) ? 1 : HUB(m) < 9 ? 2 + HUB(m) : 40;
  if (isStore(n)) return isKitchen(m) ? 0 : isEntry(m) ? 1 : HUB(m) < 9 ? 2 + HUB(m) : 40;
  return HUB(m) < 9 ? HUB(m) : 40;
};
// rn: 방 이름들, cand: {key: 경계(p,q,s,e)}, adjOpen: 벽 없이 이어진 방 쌍 → 문을 낼 key 모음
export function pickDoors(rn, cand, adjOpen) {
  const pick = new Set(), byRoom = {}, len = s => s.e - s.s;
  Object.entries(cand).forEach(([k, s]) => { [[s.p, s.q], [s.q, s.p]].forEach(([a, b]) => (byRoom[a] = byRoom[a] || []).push([b, k, len(s)])) });
  rn.forEach((n, i) => { if (isOpen(n) || !byRoom[i]) return; let bst = null; byRoom[i].forEach(([b, k, L]) => { const sc = doorPref(n, rn[b]) - L * .001; if (!bst || sc < bst[0]) bst = [sc, k] }); if (bst && bst[0] < 30) pick.add(bst[1]) });
  const par = rn.map((_, i) => i), f = i => par[i] === i ? i : (par[i] = f(par[i])), un = (a, b) => { par[f(a)] = f(b) };
  adjOpen.forEach(([a, b]) => un(a, b)); pick.forEach(k => un(cand[k].p, cand[k].q));
  let root = rn.findIndex(isLiving); if (root < 0) root = rn.findIndex(isEntry); if (root < 0) root = 0;
  for (let guard = 0; guard < rn.length; guard++) {
    const R0 = f(root); let bst = null;
    Object.entries(cand).forEach(([k, s]) => { if (pick.has(k)) return; const a = f(s.p) === R0, b = f(s.q) === R0; if (a === b) return; const inner = a ? s.q : s.p, outer = a ? s.p : s.q; const sc = doorPref(rn[inner], rn[outer]) - len(s) * .001; if (!bst || sc < bst[0]) bst = [sc, k] });
    if (!bst) break; pick.add(bst[1]); un(cand[bst[1]].p, cand[bst[1]].q);
  }
  return pick;
}

// 모서리를 둥글린 상자 (가구용, three.js RoundedBoxGeometry 방식) — 같은 치수는 한 번만 만듦
const geoC = {};
function roundBox(w, h, d, r) {
  const n = 5, half = .5 / n, g = new THREE.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed(), p = g.attributes.position, nm = g.attributes.normal;
  const bx = w / 2 - r, by = h / 2 - r, bz = d / 2 - r, v = new THREE.Vector3(), o = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); o.set(v.x - Math.sign(v.x) * half, v.y - Math.sign(v.y) * half, v.z - Math.sign(v.z) * half).normalize(); p.setXYZ(i, bx * Math.sign(v.x) + o.x * r, by * Math.sign(v.y) + o.y * r, bz * Math.sign(v.z) + o.z * r); nm.setXYZ(i, o.x, o.y, o.z) }
  return g;
}
const rbox = (w, h, d) => { const m0 = Math.min(w, h, d), r = m0 >= .05 ? Math.min(.035, m0 * .3) : 0, k = [w, h, d, r].map(x => x.toFixed(3)).join(); return geoC[k] || (geoC[k] = r ? roundBox(w, h, d, r) : new THREE.BoxGeometry(w, h, d)) };

const UI_CSS = `#h3d .h3-nav{position:absolute;left:0;right:0;bottom:calc(84px + env(safe-area-inset-bottom));display:flex;gap:6px;align-items:center;padding:0 10px}
#h3d .h3-esc{flex:none;border:0;border-radius:18px;background:#167a8c;color:#fff;font:inherit;font-size:13px;font-weight:700;padding:9px 13px;box-shadow:0 2px 10px rgba(0,0,0,.14)}
#h3d .h3-esc.pulse{animation:h3pulse .9s ease-in-out 4}@keyframes h3pulse{50%{transform:scale(1.1);box-shadow:0 0 0 7px rgba(22,122,140,.25)}}
#h3d .h3-rl{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding:3px 2px;min-width:0}#h3d .h3-rl::-webkit-scrollbar{display:none}
#h3d .h3-rl button{flex:none;border:0;border-radius:18px;background:rgba(255,255,255,.94);color:#2f3b40;font:inherit;font-size:13px;padding:9px 12px;box-shadow:0 1px 6px rgba(0,0,0,.1)}#h3d .h3-rl button.on{color:#167a8c;font-weight:700;box-shadow:inset 0 0 0 1.5px #167a8c}
#h3d.walk .h3-room{bottom:calc(136px + env(safe-area-inset-bottom))}#h3d.walk .h3-hint{bottom:calc(180px + env(safe-area-inset-bottom))}#h3d.walk .h3-pad{bottom:calc(136px + env(safe-area-inset-bottom))}`;

export async function open(opt) {
  const plan = opt.plan; const I = opt.items || {}; const mine = !!(I.floor || I.wall || I.film || I.kitchen || I.curtain); let style = mine ? 'mine' : STYLES[opt.mood] ? opt.mood : 'wood'; const base = STYLES[opt.mood] ? opt.mood : 'wood';
  const swatch = it => { if (!it) return null; const r = (it.rows || []).find(x => x.img && /색상|컬러|패턴|타일|상판/.test(x.l)) || (it.rows || []).find(x => x.img); return r ? r.img : it.img };
  if (!document.getElementById('h3d-x')) { const st = document.createElement('style'); st.id = 'h3d-x'; st.textContent = UI_CSS; document.head.appendChild(st) }
  const ov = document.createElement('div'); ov.id = 'h3d';
  ov.innerHTML = `<canvas></canvas>
  <div class="h3-top"><b>3D 하우스 · ${plan.g}</b><button type="button" class="h3-x" aria-label="닫기">닫기</button></div>
  <div class="h3-sty">${mine ? `<button type="button" data-st="mine" class="${style === 'mine' ? 'on' : ''}"><i style="background:${'#eee'}"></i>고른 자재</button>` : ''}${Object.entries(STYLES).map(([k, s]) => `<button type="button" data-st="${k}" class="${k === style ? 'on' : ''}"><i class="mw-${k}"></i>${s.n}</button>`).join('')}</div>
  <div class="h3-big" hidden></div><div class="h3-fade"></div>
  <div class="h3-room" hidden></div>
  <div class="h3-pad" hidden><button type="button" data-mv="1" aria-label="앞으로">▲</button><button type="button" data-mv="-1" aria-label="뒤로">▼</button></div>
  <div class="h3-nav" hidden><button type="button" class="h3-esc">빠져나오기</button><div class="h3-rl" aria-label="방 바로가기"></div></div>
  <div class="h3-bot"><button type="button" data-md="top" class="on">위에서 보기</button><button type="button" data-md="tour">투어 30초</button><button type="button" data-md="walk">걸어 보기</button></div>
  <div class="h3-hint">손가락으로 돌려 보고, 두 손가락으로 확대해요</div>
  <small class="h3-note">3D 예시예요 · 실제 치수·가구 배치는 실측 후 확정</small>
  <div class="h3-load"><i></i>우리 집을 3D로 짓는 중…</div>`;
  document.body.appendChild(ov); document.body.style.overflow = 'hidden';
  const $ = s => ov.querySelector(s);
  const cv = ov.querySelector('canvas');
  const mob = matchMedia('(pointer:coarse)').matches;
  const rd = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); rd.setPixelRatio(Math.min(mob ? 1.75 : 2, devicePixelRatio));
  rd.outputColorSpace = THREE.SRGBColorSpace; rd.toneMapping = THREE.ACESFilmicToneMapping; rd.toneMappingExposure = 1.12; rd.shadowMap.enabled = true; rd.shadowMap.type = THREE.PCFSoftShadowMap;
  const sc = new THREE.Scene(); sc.background = new THREE.Color(STYLES[base].sky);
  const cam = new THREE.PerspectiveCamera(45, 1, .05, 200); cam.rotation.order = 'YXZ';
  const size = () => { const w = innerWidth, h = innerHeight; rd.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() }; size(); addEventListener('resize', size);

  // ── 주변 반사광: 밝은 방 하나를 미리 구워 바닥·상판·유리에 은은한 반사 (밝은 톤 유지)
  let envRT = null;
  try {
    const es = new THREE.Scene();
    const room = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 12), new THREE.MeshBasicMaterial({ color: '#d9d4cc', side: THREE.BackSide })); room.position.y = 2.5; es.add(room);
    const lit = (w, h, d, x, y, z, k, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); es.add(m) };
    lit(5, .1, 5, 0, 5.4, 0, 3, '#fff6ea'); lit(.1, 2.6, 5, -5.9, 2.4, 0, 5, '#f4f8ff'); lit(.1, 2, 3, 5.9, 2.2, 1, 2.2, '#fff1dc'); lit(6, .1, 6, 0, -.45, 0, .7, '#e8dcc9');
    const pm = new THREE.PMREMGenerator(rd); envRT = pm.fromScene(es, .04); pm.dispose(); sc.environment = envRT.texture; sc.environmentIntensity = .45;
  } catch (e) { envRT = null }

  // ── 질감: 캔버스로 그린 작은 무늬 (나뭇결·패브릭 짜임·벽 밑 그늘·가구 밑 그늘)
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const cnv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace; return t };
  const grain = cnv(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const y = rnd() * h, a = .04 + rnd() * .09, amp = 2 + rnd() * 6, f = .01 + rnd() * .03; g.strokeStyle = `rgba(110,80,50,${a})`; g.lineWidth = .6 + rnd() * 1.6; g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, y + Math.sin(x * f + i) * amp); g.stroke() } });
  const weave = cnv(128, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(0,0,0,${y % 4 ? .035 : .055})`; g.fillRect(0, y, w, 1) } for (let x = 0; x < w; x += 2) { g.fillStyle = `rgba(0,0,0,${x % 4 ? .02 : .04})`; g.fillRect(x, 0, 1, h) } for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * .05})`; g.fillRect(rnd() * w, rnd() * h, 1, 1) } });
  weave.repeat.set(3, 3);
  const aoTex = cnv(4, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(40,30,20,.26)'); gr.addColorStop(.35, 'rgba(40,30,20,.10)'); gr.addColorStop(1, 'rgba(40,30,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h) });
  const blobTex = cnv(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 6, 32, 32, 32); gr.addColorStop(0, 'rgba(40,30,20,.34)'); gr.addColorStop(.6, 'rgba(40,30,20,.15)'); gr.addColorStop(1, 'rgba(40,30,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64) });

  // ── 재질 (스타일 바뀌면 색만 바꿈)
  const M = {}; const mk = (k, o) => M[k] = new THREE.MeshStandardMaterial(Object.assign({ roughness: .8 }, o));
  mk('floor', { roughness: .45 }); mk('wall', { roughness: .92 }); mk('fabric', { roughness: .97, map: weave }); mk('wood', { roughness: .5, map: grain }); mk('cab', { roughness: .42 }); mk('counter', { roughness: .18 }); mk('rug', { roughness: 1, map: weave }); mk('accent', { roughness: .95, map: weave }); mk('tile', { roughness: .3 });
  mk('white', { color: '#fbfbfa', roughness: .25 }); mk('dark', { color: '#3a3e44', roughness: .25, metalness: .2 }); mk('metal', { color: '#d3d6da', roughness: .22, metalness: .85 }); mk('leaf', { color: '#86a372', roughness: .85 }); mk('pot', { color: '#efe9e0', roughness: .55 });
  mk('bed', { color: '#f9f7f3', roughness: .97, map: weave }); mk('glass', { color: '#eef6f8', roughness: .03, metalness: .1, transparent: true, opacity: .2, depthWrite: false }); mk('frame', { color: '#f4f2ee', roughness: .45 }); mk('slab', { color: '#f3f1ed', roughness: .9 });
  mk('door', { roughness: .48 }); mk('cur', { roughness: .95, side: THREE.DoubleSide, map: weave }); mk('sheer', { color: '#fbf9f5', roughness: .9, transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false }); mk('lamp', { color: '#fff4df', emissive: '#ffe6bd', emissiveIntensity: .9 }); mk('book', { color: '#d9c7a8', roughness: .8 });
  mk('base', { color: '#f6f4f0', roughness: .5 }); mk('ceil', { color: '#fbfaf8', roughness: 1 }); mk('down', { color: '#ffffff', emissive: '#fff3df', emissiveIntensity: 1.2 });
  const shade = new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false, side: THREE.DoubleSide }), blobM = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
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
  const cellOf = (x, z) => [Math.floor((x - minX) / G) + 1, Math.floor((z - minZ) / G) + 1];
  const roomAt = (x, z) => { const [a, b] = cellOf(x, z); return at(a, b) };
  const segs = [];
  for (let z = 0; z <= NZ; z++) { let cur = null; for (let x = 0; x <= NX; x++) { const p = at(x, z - 1), q = at(x, z); const wall = x < NX && p !== q && !openPair(p, q) && (p >= 0 || q >= 0); const key = wall ? Math.min(p, q) + ',' + Math.max(p, q) : null; if (cur && cur.key !== key) { segs.push(cur); cur = null } if (wall && !cur) cur = { vert: 0, k: z, s: x, e: x + 1, p, q, key }; else if (cur) cur.e = x + 1 } if (cur) segs.push(cur) }
  for (let x = 0; x <= NX; x++) { let cur = null; for (let z = 0; z <= NZ; z++) { const p = at(x - 1, z), q = at(x, z); const wall = z < NZ && p !== q && !openPair(p, q) && (p >= 0 || q >= 0); const key = wall ? Math.min(p, q) + ',' + Math.max(p, q) : null; if (cur && cur.key !== key) { segs.push(cur); cur = null } if (wall && !cur) cur = { vert: 1, k: x, s: z, e: z + 1, p, q, key }; else if (cur) cur.e = z + 1 } if (cur) segs.push(cur) }
  const best = {}; segs.forEach(sg => { if (sg.p < 0 || sg.q < 0) return; const L = sg.e - sg.s; if (L >= 10 && (!best[sg.key] || L > best[sg.key].e - best[sg.key].s)) best[sg.key] = sg });
  const adjOpen = []; { const seen = new Set(); for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) { const a = at(x, z); if (a < 0) continue; for (const b of [at(x + 1, z), at(x, z + 1)]) if (b >= 0 && b !== a && openPair(a, b)) { const k = Math.min(a, b) + ',' + Math.max(a, b); if (!seen.has(k)) { seen.add(k); adjOpen.push([a, b]) } } } }
  const doorKeys = pickDoors(rn, best, adjOpen);
  const W2 = (x, z) => [minX + (x - 1) * G, minZ + (z - 1) * G];
  const walls = new THREE.Group(); sc.add(walls); const doors = []; const baseB = [], aoQ = [];
  const box = (vert, k, s, e, y0, y1, mat, T, grp) => { const len = (e - s) * G; if (len < .04 || y1 - y0 < .01) return; const m = new THREE.Mesh(new THREE.BoxGeometry(vert ? T : len, y1 - y0, vert ? len : T), mat); const [x, z] = vert ? W2(k, s) : W2(s, k); m.position.set(vert ? x : x + len / 2, (y0 + y1) / 2, vert ? z + len / 2 : z); m.castShadow = m.receiveShadow = true; (grp || walls).add(m);
    if (y0 === 0 && !grp && (mat === M.wall || mat === M.tile)) { // 걸레받이 + 벽 밑 그늘
      if (mat === M.wall) baseB.push([vert ? T + .024 : len, .08, vert ? len : T + .024, vert ? x : x + len / 2, .04, vert ? z + len / 2 : z]);
      const mid = Math.floor(s + (e - s) / 2), f = T / 2, o = .26;
      [-1, 1].forEach(sd => { const rI = vert ? at(k + (sd < 0 ? -1 : 0), mid) : at(mid, k + (sd < 0 ? -1 : 0)); if (rI < 0) return;
        if (vert) aoQ.push(sd < 0 ? [x - f - o, z, x - f, z + len, 'e'] : [x + f, z, x + f + o, z + len, 'w']); else aoQ.push(sd < 0 ? [x, z - f - o, x + len, z - f, 's'] : [x, z + f, x + len, z + f + o, 'n']) }) }
    return m };
  const wins = []; const winRoom = n => isLiving(n) || isBed(n) || isKitchen(n) || isFamily(n);
  const knobG = new THREE.BoxGeometry(.12, .022, .022);
  segs.forEach(sg => {
    const ext = sg.p < 0 || sg.q < 0, T = ext ? .2 : .12, own = sg.p >= 0 ? sg.p : sg.q;
    const mat = (sg.p >= 0 && isWet(rn[sg.p])) || (sg.q >= 0 && isWet(rn[sg.q])) ? M.tile : M.wall;
    if (best[sg.key] === sg && doorKeys.has(sg.key)) {
      const m = Math.round((sg.s + sg.e) / 2), h = 4.5, d0 = m - h, d1 = m + h;
      box(sg.vert, sg.k, sg.s, d0, 0, WALL_H, mat, T); box(sg.vert, sg.k, d1, sg.e, 0, WALL_H, mat, T); box(sg.vert, sg.k, d0, d1, 2.1, WALL_H, mat, T);
      [d0, d1].forEach(dd => box(sg.vert, sg.k, dd - .3, dd + .3, 0, 2.1, M.door, T + .02)); box(sg.vert, sg.k, d0 - .3, d1 + .3, 2.08, 2.14, M.door, T + .02);
      const [hx, hz] = sg.vert ? W2(sg.k, d0) : W2(d0, sg.k); const leaf = new THREE.Mesh(rbox(.86, 2.05, .04), M.door); leaf.castShadow = true;
      [.03, -.03].forEach(o => { const kb = new THREE.Mesh(knobG, M.metal); kb.position.set(.3, -.03, o); leaf.add(kb) });
      const piv = new THREE.Group(); piv.position.set(hx, 0, hz); leaf.position.set(.43, 1.025, 0); piv.add(leaf);
      const inSide = at(sg.vert ? sg.k : d0 + 1, sg.vert ? d0 + 1 : sg.k) === sg.q ? 1 : -1; piv.rotation.y = (sg.vert ? -Math.PI / 2 : 0) - inSide * Math.PI / 2.4 * (sg.vert ? -1 : 1); walls.add(piv);
      const [cx, cz] = sg.vert ? W2(sg.k, m) : W2(m, sg.k); doors.push([cx, cz, sg.vert, sg.p, sg.q]);
    } else if (ext && winRoom(rn[own]) && (sg.e - sg.s) >= 12) {
      const a = sg.s + 3, b = sg.e - 3;
      box(sg.vert, sg.k, sg.s, a, 0, WALL_H, mat, T); box(sg.vert, sg.k, b, sg.e, 0, WALL_H, mat, T);
      const low = isLiving(rn[own]) ? .05 : .8; box(sg.vert, sg.k, a, b, 0, low, mat, T); box(sg.vert, sg.k, a, b, 2.15, WALL_H, mat, T);
      const [p0x, p0z] = sg.vert ? W2(sg.k, a) : W2(a, sg.k), [p1x, p1z] = sg.vert ? W2(sg.k, b) : W2(b, sg.k);
      wins.push({ sg, a, b, own, vert: sg.vert, c: sg.vert ? p0x : p0z, s0: sg.vert ? p0z : p0x, s1: sg.vert ? p1z : p1x }); const gl = box(sg.vert, sg.k, a, b, low, 2.15, M.glass, .03); if (gl) { gl.castShadow = false; gl.renderOrder = 2 }
      const n = Math.max(2, Math.round((b - a) * G / 1.2)); for (let i = 0; i <= n; i++) { const p = a + (b - a) * i / n; box(sg.vert, sg.k, p - .3, p + .3, low, 2.15, M.frame, .06) }
      box(sg.vert, sg.k, a, b, low - .02, low + .02, M.frame, .08); box(sg.vert, sg.k, a, b, 2.13, 2.17, M.frame, .08); if (low > .1) box(sg.vert, sg.k, a - .5, b + .5, low - .03, low, M.white, T + .1);
    } else box(sg.vert, sg.k, sg.s, sg.e, 0, WALL_H, mat, T);
  });
  // 상자·바닥 띠를 한 덩어리로 (그리는 횟수 줄이기)
  const merge = list => { const P = [], N = [], U = []; list.forEach(([w, h, d, x, y, z]) => { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); U.push(...g.attributes.uv.array); g.dispose() }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g };
  const quads = (list, y) => { const P = [], U = []; list.forEach(([x0, z0, x1, z1, side]) => { [[x0, z0], [x0, z1], [x1, z0], [x1, z0], [x0, z1], [x1, z1]].forEach(([x, z]) => { P.push(x, y, z); const v = side === 'n' ? +(z === z0) : side === 's' ? +(z === z1) : side === 'w' ? +(x === x0) : side === 'e' ? +(x === x1) : +(z === z0); U.push(side ? .5 : +(x === x1), v) }) }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g };
  if (baseB.length) { const bm = new THREE.Mesh(merge(baseB), M.base); bm.receiveShadow = true; walls.add(bm) }
  if (aoQ.length) { const am = new THREE.Mesh(quads(aoQ, .004), shade); am.renderOrder = 1; sc.add(am) }
  // 커튼: 창마다 양쪽 겉커튼 + 거실은 속커튼, 커튼레일
  const curt = new THREE.Group(); sc.add(curt);
  const drape = (w, mat, wave) => { const segs = Math.max(8, Math.round(w * 22)); const g = new THREE.PlaneGeometry(w, 2.25, segs, 1); const ps = g.attributes.position; for (let i = 0; i < ps.count; i++) ps.setZ(i, Math.sin(ps.getX(i) * wave) * .045); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = true; return m };
  wins.forEach(({ sg, a, b, own }) => { const L = (b - a) * G; const mid = (a + b) / 2; const [mx, mz] = sg.vert ? W2(sg.k, mid) : W2(mid, sg.k);
    const probe = (o) => sg.vert ? at(sg.k + o, Math.round(mid)) : at(Math.round(mid), sg.k + o); const dir = probe(0) === own ? 1 : -1; // 방 쪽
    const off = .16 * dir; const put1 = (m, t) => { if (sg.vert) { m.rotation.y = Math.PI / 2; m.position.set(mx + off, 1.18, mz + t) } else m.position.set(mx + t, 1.18, mz + off); curt.add(m) };
    [-1, 1].forEach(s => put1(drape(.62, M.cur, 26), s * (L / 2 - .2)));
    if (isLiving(rn[own])) put1(drape(Math.max(.5, L - .9), M.sheer, 30), 0);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(sg.vert ? .03 : L + .3, .03, sg.vert ? L + .3 : .03), M.frame); rail.position.set(sg.vert ? mx + off : mx, 2.31, sg.vert ? mz : mz + off); curt.add(rail) });
  // 바닥·기단·천장(걷기·투어 때만 보임)
  const xs = R.map(r => [r.x, r.x + r.w]).flat(), zs = R.map(r => [r.z, r.z + r.d]).flat();
  const X0 = Math.min(...xs), X1 = Math.max(...xs), Z0 = Math.min(...zs), Z1 = Math.max(...zs), CX = (X0 + X1) / 2, CZ = (Z0 + Z1) / 2, SPAN = Math.max(X1 - X0, Z1 - Z0);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0 + .5, .3, Z1 - Z0 + .5), M.slab); slab.position.set(CX, -.16, CZ); slab.receiveShadow = true; sc.add(slab);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(SPAN * 3, 48), new THREE.ShadowMaterial({ opacity: .12 })); ground.rotation.x = -Math.PI / 2; ground.position.set(CX, -.31, CZ); ground.receiveShadow = true; sc.add(ground);
  const ceil = new THREE.Group(); ceil.visible = false; sc.add(ceil); const dlG = new THREE.CircleGeometry(.07, 20);
  R.forEach(r => {
    let mat; if (isWet(r.n)) mat = M.tile; else if (isEntry(r.n) || isUtil(r.n)) mat = M.tile; else { mat = new THREE.MeshStandardMaterial({ roughness: .45 }); floorMats.push([mat, r.w, r.d]) }
    const f = new THREE.Mesh(new THREE.PlaneGeometry(r.w, r.d), mat); f.rotation.x = -Math.PI / 2; f.position.set(r.x + r.w / 2, .002, r.z + r.d / 2); f.receiveShadow = true; sc.add(f);
    const c = new THREE.Mesh(new THREE.PlaneGeometry(r.w, r.d), M.ceil); c.rotation.x = Math.PI / 2; c.position.set(r.x + r.w / 2, WALL_H, r.z + r.d / 2); ceil.add(c);
    const nx = Math.max(1, Math.round(r.w / 1.6)), nz = Math.max(1, Math.round(r.d / 1.6)); if (nx * nz <= 9) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const d = new THREE.Mesh(dlG, M.down); d.rotation.x = Math.PI / 2; d.position.set(r.x + r.w * (i + .5) / nx, WALL_H - .005, r.z + r.d * (j + .5) / nz); ceil.add(d) }
  });

  // ── 가구: 벽마다 후보 자리를 만들어, 문 앞(0.9m)·창·다른 가구와 겹치지 않는 첫 자리에 놓음
  const furn = new THREE.Group(); sc.add(furn); const solids = [], blobs = []; let tgt = furn, pend = null;
  const put = (w, h, d, mat, x, y, z, ry, solid) => { const m = new THREE.Mesh(rbox(w, h, d), mat); m.position.set(x, y, z); if (ry) m.rotation.y = ry; m.castShadow = m.receiveShadow = true; tgt.add(m); if (solid) { const sw = ry && Math.abs(Math.sin(ry)) > .5 ? d : w, sd = ry && Math.abs(Math.sin(ry)) > .5 ? w : d; const q = [x - sw / 2, z - sd / 2, x + sw / 2, z + sd / 2]; (pend || solids).push(q); if (!pend) blobs.push(q) } return m };
  const cyl = (r1, r2, h, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 20), mat); m.position.set(x, y, z); m.castShadow = true; tgt.add(m); return m };
  const plant = (x, z, s = 1) => { cyl(.16 * s, .12 * s, .34 * s, M.pot, x, .17 * s, z); const g = new THREE.Mesh(new THREE.IcosahedronGeometry(.32 * s, 1), M.leaf); g.position.set(x, .62 * s, z); g.scale.y = 1.25; g.castShadow = true; tgt.add(g); cyl(.015, .02, .3 * s, M.wood, x, .38 * s, z); (pend || solids).push([x - .2 * s, z - .2 * s, x + .2 * s, z + .2 * s]) };
  const hit = (a, b, m = 0) => a[0] < b[2] + m && a[2] > b[0] - m && a[1] < b[3] + m && a[3] > b[1] - m;
  const zones = zd => doors.map(([cx, cz, vert]) => vert ? [cx - zd, cz - .5, cx + zd, cz + .5] : [cx - .5, cz - zd, cx + .5, cz + zd]);
  // 통로 0.9m: 같은 방(벽 없이 이어진 거실·주방·복도는 한 방으로 봄)의 다른 가구와는 바짝 붙이거나(0.2m 미만, 침대+협탁처럼 한 덩어리) 0.9m 이상 띄움 — 그 사이 어중간한 틈은 사람이 못 지나감
  const PASS = .9, TOUCH = .2, gapOf = (a, b) => Math.hypot(Math.max(0, b[0] - a[2], a[0] - b[2]), Math.max(0, b[1] - a[3], a[1] - b[3]));
  const tight = (q, s) => { const g = gapOf(q, s); return g >= TOUCH && g < PASS };
  function place(fn, o = {}) {
    const g = new THREE.Group(); pend = []; tgt = g; try { fn() } finally { tgt = furn } const rs = pend; pend = null;
    const Z = zones(o.zd ?? .9), r = o.room, m = o.gap ?? .06, rmN = r ? r.n : null;
    const bad = !rs.length || rs.some(q => (r && (q[0] < r.x + .03 || q[2] > r.x + r.w - .03 || q[1] < r.z + .03 || q[3] > r.z + r.d - .03)) || Z.some(z => hit(q, z)) || solids.some(s => hit(q, s, m) || (rmN && (s.rm === rmN || isOpen(rmN) && s.rm && isOpen(s.rm)) && tight(q, s))));
    if (bad) return false; furn.add(g); rs.forEach(q => { q.rm = rmN; solids.push(q); blobs.push(q) }); return true;
  }
  const winAt = (vert, line, al) => wins.some(w => w.vert === vert && Math.abs(w.c - line) < .3 && al > Math.min(w.s0, w.s1) - .05 && al < Math.max(w.s0, w.s1) + .05);
  // 방 사각형의 한 벽(N·S·W·E)을 기준으로 한 좌표: lx = 벽을 따라, lz = 벽에서 방 안쪽으로
  const frameOf = (r, dir) => { const N = dir === 'N', S = dir === 'S', W = dir === 'W';
    const u = N ? [1, 0] : S ? [-1, 0] : W ? [0, 1] : [0, -1], n = N ? [0, 1] : S ? [0, -1] : W ? [1, 0] : [-1, 0];
    const C = N ? [r.x + r.w / 2, r.z] : S ? [r.x + r.w / 2, r.z + r.d] : W ? [r.x, r.z + r.d / 2] : [r.x + r.w, r.z + r.d / 2];
    const to = (lx, lz) => [C[0] + u[0] * lx + n[0] * lz, C[1] + u[1] * lx + n[1] * lz];
    return { dir, u, n, to, r, vert: N || S ? 0 : 1, line: N || S ? C[1] : C[0], Lw: N || S ? r.w : r.d, Dw: N || S ? r.d : r.w,
      P: (w, h, d, mat, lx, y, lz, solid) => { const [X, Z] = to(lx, lz); return u[0] ? put(w, h, d, mat, X, y, Z, 0, solid) : put(d, h, w, mat, X, y, Z, 0, solid) },
      Cy: (r1, r2, h, mat, lx, y, lz) => { const [X, Z] = to(lx, lz); return cyl(r1, r2, h, mat, X, y, Z) } } };
  const wallInfo = (F, a, b) => { let wall = 0, win = 0, k = 0; for (let lx = a; lx <= b + 1e-6; lx += .1, k++) { const [ox, oz] = F.to(lx, -.16), [ix, iz] = F.to(lx, .16), o = roomAt(ox, oz), i = roomAt(ix, iz); if (o < 0 || (o !== i && !openPair(o, i))) wall++; const [wx, wz] = F.to(lx, 0); if (o < 0 && winAt(F.vert, F.line, F.vert ? wz : wx)) win++ }
    const p0 = F.to(a, 0), p1 = F.to(b, 0), lo = Math.min(F.vert ? p0[1] : p0[0], F.vert ? p1[1] : p1[0]), hi = Math.max(F.vert ? p0[1] : p0[0], F.vert ? p1[1] : p1[0]);
    const door = doors.some(([cx, cz, vert]) => vert === F.vert && Math.abs((vert ? cx : cz) - F.line) < .25 && (vert ? cz : cx) > lo - .5 && (vert ? cz : cx) < hi + .5);
    return { wall: k ? wall / k : 0, win: k ? win / k : 0, door } };
  const WALLS = ['N', 'S', 'W', 'E'];
  // 길이 len·깊이 dep 가구를 벽에 붙일 후보 (벽 가운데 + 양 끝 모서리), 점수 낮은 순
  const cands = (r, len, dep, o = {}) => { const out = []; WALLS.forEach((dir, di) => { const F = frameOf(r, dir); if (F.Lw < len + .2 || F.Dw < dep + (o.clear ?? .5)) return; const e = F.Lw / 2 - len / 2 - .12; const offs = o.corner === false ? [0] : o.center === false ? [-e, e] : [0, -e, e];
    const n0 = offs.length; if (o.slide) for (let k = -Math.floor(e / .1); k <= Math.floor(e / .1); k++) if (Math.abs(k * .1) > .05 && Math.abs(Math.abs(k * .1) - e) > .05) offs.push(k * .1); // 벽을 따라 0.1m씩 밀어 본 자리(문·다른 가구를 비켜 가려고) — 원래 자리 다음 순서
    offs.forEach((off, j) => { const wi = wallInfo(F, off - len / 2 + .05, off + len / 2 - .05); if (wi.wall < (o.wall ?? .9)) return; if (o.noWin && wi.win > .05) return; out.push({ F, off, wi, s: (o.score ? o.score(F, off, wi) : 0) + (wi.door ? 50 : 0) + di * .01 + (j < n0 ? j * .02 : 1 + Math.abs(off) * .001) }) }) }); return out.sort((a, b) => a.s - b.s) };
  const first = (list, build, opts) => { for (const op of [].concat(opts)) for (const c of list) if (place(() => build(c.F, c.off, c), op)) return c; return null };
  // 작은 방: 큰 크기부터, 원래 자리 → 벽 따라 민 자리 순서로 (문 앞 0.9m는 줄이지 않음), 끝내 못 놓으면 뺌
  const fit = (sizes, list, build, opts) => { for (const L of sizes) for (const sl of [false, true]) { const c = first(list(L, sl), (F, off, c) => build(F, off, L, c), opts); if (c) return c } return null };
  const big = n => { let b = null; R.forEach(r => { if (r.n === n && (!b || r.w * r.d > b.w * b.d)) b = r }); return b };
  const rects = n => R.filter(r => r.n === n).sort((a, b) => b.w * b.d - a.w * a.d);
  const named = [...new Set(plan.rooms.map(r => r.n))];
  const beds = [];
  // 가구 하나하나 (F: 벽 좌표, lx: 벽 따라 가운데, lz: 벽에서 거리, s: 등받이 방향 +1 = 벽 반대쪽)
  const sofa = (F, lx, lz, L, s = 1) => { const P = F.P, mat = M.fabric; P(L, .24, .9, mat, lx, .19, lz, 1); P(.2, .5, .9, mat, lx - L / 2 + .1, .32, lz); P(.2, .5, .9, mat, lx + L / 2 - .1, .32, lz);
    const n = L > 2 ? 3 : 2, cw = (L - .4) / n; for (let i = 0; i < n; i++) { const c = lx - L / 2 + .2 + cw * (i + .5); P(cw - .02, .14, .66, mat, c, .38, lz - s * .1); P(cw - .04, .42, .2, mat, c, .62, lz + s * .32) }
    P(.36, .32, .12, M.accent, lx - L / 2 + .42, .6, lz + s * .16); P(.36, .32, .12, M.accent, lx + L / 2 - .42, .6, lz + s * .16); [-1, 1].forEach(a => [-1, 1].forEach(b => F.Cy(.025, .02, .07, M.wood, lx + a * (L / 2 - .08), .035, lz + b * .36))) };
  const wardrobe = (F, off, wl, dp = .6) => { const P = F.P; P(wl, 2.15, dp, M.cab, off, 1.075, .12 + dp / 2, 1); const nd = Math.max(2, Math.round(wl / .5)); for (let i = 1; i < nd; i++) P(.008, 2.05, .005, M.frame, off - wl / 2 + wl * i / nd, 1.075, .125 + dp); for (let i = 0; i < nd; i++) P(.02, .32, .025, M.metal, off - wl / 2 + wl * (i + .5) / nd + (i % 2 ? -.18 : .18) * wl / nd, 1.1, .135 + dp) };
  const bedAt = (F, o, bw, bl, master) => { const P = F.P, z0 = .12;
    P(bw + .16, 1.0, .1, M.wood, o, .5, z0 + .05); P(bw + .04, .28, bl, M.wood, o, .18, z0 + .1 + bl / 2, 1); P(bw - .02, .22, bl - .08, M.bed, o, .43, z0 + .11 + bl / 2);
    P(bw + .06, .07, bl * .62, M.fabric, o, .56, z0 + .1 + bl * .69); [-1, 1].forEach(s => P(.035, .26, bl * .62, M.fabric, o + s * (bw / 2 + .035), .44, z0 + .1 + bl * .69)); P(bw + .1, .26, .035, M.fabric, o, .44, z0 + .12 + bl);
    P(bw + .08, .075, .34, M.accent, o, .6, z0 + .1 + bl * .82);
    if (master) [-1, 1].forEach(s => P(bw / 2 - .1, .13, .4, M.bed, o + s * bw / 4, .6, z0 + .36)); else P(bw - .2, .13, .4, M.bed, o, .6, z0 + .36) };
  const counter = (F, off, len, upper) => { const P = F.P; P(len, .76, .6, M.cab, off, .48, .12 + .3, 1); P(len + .02, .04, .63, M.counter, off, .88, .12 + .315); P(len, .1, .52, M.base, off, .05, .12 + .26);
    const nd = Math.max(2, Math.round(len / .6)); for (let i = 0; i < nd; i++) { const x = off - len / 2 + len * (i + .5) / nd; P(.3, .02, .025, M.metal, x, .78, .735) } for (let i = 1; i < nd; i++) P(.008, .74, .005, M.frame, off - len / 2 + len * i / nd, .48, .725);
    P(.55, .02, .42, M.metal, off - len * .22, .905, .12 + .3); F.Cy(.012, .012, .3, M.metal, off - len * .22, 1.05, .2); P(.6, .015, .5, M.dark, off + len * .22, .905, .12 + .3);
    if (upper) { P(len, .72, .35, M.cab, off, 1.88, .12 + .175); for (let i = 1; i < nd; i++) P(.008, .7, .005, M.frame, off - len / 2 + len * i / nd, 1.88, .3); P(len - .05, .03, .03, M.lamp, off, 1.51, .27) } };
  const tableSet = (x, z, k = 0) => { if (k) { const sw = k % 2 === 1, two = k >= 2, tw = two ? .8 : 1.5, td = two ? .65 : .85, A = two ? [0] : [-.38, .38];
      const pt = (w, h, d, mat, a, y, b) => sw ? put(d, h, w, mat, x + b, y, z + a) : put(w, h, d, mat, x + a, y, z + b);
      pt(tw, .05, td, M.wood, 0, .745, 0); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => pt(.05, .72, .05, M.wood, a * (tw / 2 - .09), .36, b * (td / 2 - .085)));
      A.forEach(a => [-.62, .62].forEach(b => { pt(.42, .05, .42, M.fabric, a, .46, b); pt(.42, .4, .05, M.fabric, a, .7, b + (b > 0 ? .19 : -.19)); [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]].forEach(([c, d]) => pt(.03, .44, .03, M.wood, a + c, .22, b + d)) }));
      cyl(.07, .05, .16, M.white, x, .85, z); const ha = Math.max(tw / 2, two ? .21 : .59) + .02, hb = .88; (pend || solids).push(sw ? [x - hb, z - ha, x + hb, z + ha] : [x - ha, z - hb, x + ha, z + hb]); return }
    put(1.5, .05, .85, M.wood, x, .745, z); [[-.66, -.34], [.66, -.34], [-.66, .34], [.66, .34]].forEach(([a, b]) => put(.05, .72, .05, M.wood, x + a, .36, z + b));
    [-.38, .38].forEach(a => [-.62, .62].forEach(b => { put(.42, .05, .42, M.fabric, x + a, .46, z + b); put(.42, .4, .05, M.fabric, x + a, .7, z + b + (b > 0 ? .19 : -.19)); [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]].forEach(([c, d]) => put(.03, .44, .03, M.wood, x + a + c, .22, z + b + d)) }));
    cyl(.07, .05, .16, M.white, x, .85, z); (pend || solids).push([x - .78, z - .88, x + .78, z + .88]) };
  named.forEach(n => {
    const r = big(n); if (!r) return; const { x, z, w, d } = r, cx = x + w / 2, cz = z + d / 2;
    if (isLiving(n)) {
      // TV는 창·문 없는 벽, 소파는 마주 보게 (소파 뒤가 통로여도 됨)
      const tvc = cands(r, 2.2, .45, { clear: 2.6, noWin: true, score: (F, off) => (wallInfo(F, -F.Lw / 2 + .1, F.Lw / 2 - .1).door ? 20 : 0) + Math.abs(off) * .5 + Math.abs(Math.min(F.Dw, 6) - 4.2) });
      const liv = (F, off, L) => { const P = F.P, ls = Math.min(F.Dw - .12 - .46, 3.7), tw = Math.min(2.1, F.Lw - .6);
        P(tw, .38, .42, M.wood, off, .26, .12 + .21, 1); [-1, 1].forEach(s => P(.04, .07, .36, M.wood, off + s * (tw / 2 - .1), .035, .33)); P(1.45, .82, .05, M.dark, off, 1.3, .13);
        sofa(F, off, ls, L, 1); const mid = (.12 + .42 + ls - .46) / 2, gap = Math.max(1, ls - .46 - .54 - .6);
        const [rx, rz] = F.to(off, mid), rug = new THREE.Mesh(new THREE.PlaneGeometry(F.u[0] ? L * .95 : gap + .4, F.u[0] ? gap + .4 : L * .95), M.rug); rug.rotation.x = -Math.PI / 2; rug.position.set(rx, .008, rz); rug.receiveShadow = true; tgt.add(rug);
        P(.9, .3, .55, M.wood, off, .17, mid, 1); F.Cy(.08, .06, .16, M.white, off - .15, .4, mid);
        const lx = [off + L / 2 + .3, off - L / 2 - .3].find(v => Math.abs(v) < F.Lw / 2 - .3); if (lx != null) { F.Cy(.012, .012, 1.4, M.metal, lx, .7, ls + .2); F.Cy(.17, .2, .26, M.lamp, lx, 1.45, ls + .2) } };
      const done = first(tvc, (F, off) => liv(F, off, Math.min(2.6, F.Lw * .62)), { room: r }) || first(tvc, (F, off) => liv(F, off, 1.9), { room: r });
      if (!done) first(cands(r, 2.0, .9, { clear: .6 }), (F, off) => sofa(F, off, .12 + .46, 2.0, -1), { room: r });
      [[.45, .45], [w - .45, .45], [.45, d - .45], [w - .45, d - .45]].some(([a, b]) => place(() => plant(x + a, z + b, 1.15), { room: r, gap: .25 }));
      const pl = new THREE.PointLight('#fff1dc', 1.1, 7, 1.6); pl.position.set(cx, WALL_H - .3, cz); sc.add(pl);
    } else if (isKitchen(n)) {
      // 싱크대는 벽이 있는 쪽에 길게 (창 앞이면 위 장 없이), 냉장고는 끝에, 식탁은 남은 자리 가운데
      let run = null; for (const kr of rects(n)) { for (const len of [3.8, 3.0, 2.4, 1.8]) { const L = Math.min(len, Math.max(kr.w, kr.d) - .3); if (L < 1.5) continue; run = first(cands(kr, L, .62, { clear: .95, score: (F, o, wi) => wi.win }), (F, off, c) => counter(F, off, L, c.wi.win < .05), { room: kr }); if (run) { run.L = L; break } } if (run) break }
      if (!run) for (const kr of rects(n)) { for (const len of [3.0, 2.4, 2.1, 1.8, 1.6, 1.5]) { const L = Math.min(len, Math.max(kr.w, kr.d) - .3); if (L < 1.5) continue; run = first(cands(kr, L, .62, { clear: .95, slide: true, score: (F, o, wi) => wi.win }), (F, off, c) => counter(F, off, L, c.wi.win < .05), { room: kr }); if (run) { run.L = L; break } } if (run) break }
      if (run) { const F = run.F, e = run.off + (run.off <= 0 ? run.L / 2 + .42 : -run.L / 2 - .42); if (!(Math.abs(e) < F.Lw / 2 - .38 && place(() => { F.P(.75, 1.9, .7, M.white, e, .95, .12 + .35, 1); F.P(.006, 1.2, .006, M.metal, e + .3, 1.1, .475) }, { room: F.r, gap: .02 }))) first(cands(F.r, .75, .7, { center: false, slide: true }), (F2, off) => F2.P(.75, 1.9, .7, M.white, off, .95, .12 + .35, 1), [{ room: F.r, gap: .3 }, { room: F.r, gap: .02 }]) }
      let tb = null; for (const kr of rects(n).sort((a, b) => (a === (run && run.F.r)) - (b === (run && run.F.r)))) { if (kr.w < 1.8 || kr.d < 1.9) continue; const pts = []; for (let a = .9; a <= kr.w - .9; a += .2) for (let b = .95; b <= kr.d - .95; b += .2) pts.push([kr.x + a, kr.z + b]); pts.sort((p, q) => Math.hypot(p[0] - kr.x - kr.w / 2, p[1] - kr.z - kr.d / 2) - Math.hypot(q[0] - kr.x - kr.w / 2, q[1] - kr.z - kr.d / 2)); for (const [tx, tz] of pts) if (place(() => tableSet(tx, tz), { room: kr, gap: .45 })) { tb = [tx, tz]; break } if (tb) break }
      // 주방에 식탁 자리가 없으면 주방과 맞붙은 거실 곁 공간(거실 본 사각형 말고)에 — 34평 B처럼 싱크대·냉장고로 주방이 찬 경우
      const touch = (a, b) => (Math.abs(a.z + a.d - b.z) < .05 || Math.abs(b.z + b.d - a.z) < .05) && Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1 || (Math.abs(a.x + a.w - b.x) < .05 || Math.abs(b.x + b.w - a.x) < .05) && Math.min(a.z + a.d, b.z + b.d) - Math.max(a.z, b.z) > 1;
      const side = R.filter(q => isLiving(q.n) && q !== big(q.n) && rects(n).some(kr => touch(kr, q)));
      for (let k = 0; k < 4 && !tb; k++) for (const kr of k ? rects(n).concat(side) : side) { if (kr.w < 1.2 || kr.d < 1.2) continue; const pts = []; for (let a = .5; a <= kr.w - .5; a += .1) for (let b = .5; b <= kr.d - .5; b += .1) pts.push([kr.x + a, kr.z + b]); pts.sort((p, q) => Math.hypot(p[0] - kr.x - kr.w / 2, p[1] - kr.z - kr.d / 2) - Math.hypot(q[0] - kr.x - kr.w / 2, q[1] - kr.z - kr.d / 2)); for (const [tx, tz] of pts) if (place(() => tableSet(tx, tz, k), { room: kr, gap: .45 })) { tb = [tx, tz]; break } if (tb) break }
      if (tb) { cyl(.004, .004, .9, M.dark, tb[0], WALL_H - .45, tb[1]); cyl(.18, .26, .2, M.lamp, tb[0], WALL_H - .95, tb[1]); const pl = new THREE.PointLight('#ffe7c4', .8, 4, 2); pl.position.set(tb[0], WALL_H - 1.1, tb[1]); sc.add(pl) }
    } else if (isBed(n)) {
      const master = /안방/.test(n);
      // 침대 머리는 '문이 없는 벽'에 (문 앞 0.9m는 비우고, 창 아래는 될 수 있으면 피함)
      let bed = null;
      for (const [bw0, bl] of master ? [[1.6, 2.05], [1.4, 2.05], [1.4, 1.95]] : [[1.1, 2.05], [1.0, 2.05], [1.0, 1.95], [.9, 1.95]]) { const list = []; WALLS.forEach((dir, di) => { const F = frameOf(r, dir); const bw = Math.min(bw0, F.Lw - .4); if (bw < .85 || F.Dw < bl + .12 + .6) return; const whole = wallInfo(F, -F.Lw / 2 + .1, F.Lw / 2 - .1);
          const side = F.Lw / 2 - bw / 2 - .14, ns = F.Lw / 2 - bw / 2 - .6;
          [0, ns, -ns, side, -side].forEach((o, j) => { if (Math.abs(o) + bw / 2 > F.Lw / 2 - .1) return; const wi = wallInfo(F, o - bw / 2, o + bw / 2); if (wi.wall < .85) return; list.push({ F, o, bw, bl, s: (whole.door ? 100 : 0) + (wi.door ? 200 : 0) + wi.win * 30 + whole.win * 3 + j * (master ? 3 : .5) + di * .01 }) }) });
        list.sort((a, b) => a.s - b.s); for (const c of list) if (place(() => bedAt(c.F, c.o, c.bw, c.bl, master), { room: r, gap: .1 })) { bed = c; break } if (bed) break }
      if (bed) { const F = bed.F; beds.push({ room: n, wall: F.dir, doorOnHeadWall: wallInfo(F, -F.Lw / 2 + .1, F.Lw / 2 - .1).door, rect: solids[solids.length - 1].slice() });
        [-1, 1].forEach(s => place(() => { const lx = bed.o + s * (bed.bw / 2 + .32); F.P(.44, .5, .4, M.wood, lx, .25, .12 + .22, 1); F.P(.4, .005, .005, M.frame, lx, .33, .425); F.Cy(.07, .1, .28, M.lamp, lx, .64, .12 + .22) }, { room: r, gap: .02 })) }
      const wl = Math.min(master ? 2.4 : 1.6, Math.max(w, d) - .4);
      let wd = null; for (const L of [wl, 1.2]) if (wd = first(cands(r, L, .62, { center: false, noWin: true, clear: .7 }), (F, off) => wardrobe(F, off, L), { room: r, gap: .55 })) break;
      if (!wd) for (const L of [wl, 1.2, .9]) if (first(cands(r, L, .62, { center: false, noWin: true, clear: .9, slide: true }), (F, off) => wardrobe(F, off, L), [{ room: r, gap: .55 }, { room: r, gap: .06 }])) break;
      const desk = (dw, o2, o3) => first(cands(r, dw, .55, Object.assign({ clear: .9 }, o2)), (F, off) => { F.P(dw, .05, .55, M.wood, off, .74, .12 + .275, 1); [-1, 1].forEach(s => F.P(.05, .72, .5, M.wood, off + s * (dw / 2 - .04), .36, .12 + .275)); F.P(.42, .05, .42, M.fabric, off, .46, .12 + .75); F.P(.42, .4, .05, M.fabric, off, .7, .12 + .96); F.Cy(.06, .08, .3, M.lamp, off + dw / 2 - .18, .92, .3) }, o3 || { room: r, gap: .5 });
      if (!master && !desk(1.0)) [1.0, .8].some(dw => desk(dw, { slide: true }, [{ room: r, gap: .5 }, { room: r, gap: .06 }]));
      [[.35, d - .35], [w - .35, d - .35], [.35, .35], [w - .35, .35]].some(([a, b]) => place(() => plant(x + a, z + b, .8), { room: r, gap: .3 }));
    } else if (isFamily(n)) {
      first(cands(r, 2.0, .9, { clear: 1.2 }), (F, off) => sofa(F, off, .12 + .46, 2.0, -1), { room: r });
      first(cands(r, 1.6, .35, { clear: 1, noWin: true }), (F, off) => { F.P(1.6, 1.8, .35, M.wood, off, .9, .12 + .175, 1); for (let i = 0; i < 4; i++) F.P(1.5, .02, .03, M.base, off, .4 + i * .42, .12 + .36) }, { room: r, gap: .6 });
      [[.4, .4], [w - .4, .4]].some(([a, b]) => place(() => plant(x + a, z + b), { room: r, gap: .25 }));
    } else if (isDress(n)) {
      const L = Math.min(Math.max(w, d) - .3, 2.6); let k = 0; cands(r, L, .6, { corner: false, noWin: true, clear: .6 }).forEach(c => { if (k < 2 && place(() => wardrobe(c.F, c.off, L), { room: r, gap: .65, zd: .9 })) k++ });
      if (!k) fit([1.2, .9], (L2, sl) => cands(r, L2, .6, { noWin: true, clear: .6, slide: sl }), (F, off, L2) => wardrobe(F, off, L2), { room: r, zd: .9 }) || fit([1.2, .9], (L2, sl) => cands(r, L2, .45, { noWin: true, clear: .9, slide: sl }), (F, off, L2) => wardrobe(F, off, L2, .45), { room: r, zd: .9 });
    } else if (isPowder(n)) {
      const vanity = dp => (F, off, L) => { F.P(L, .8, dp, M.cab, off, .4, .12 + dp / 2, 1); F.P(L + .02, .03, dp + .02, M.counter, off, .815, .13 + dp / 2); F.P(Math.min(L - .1, 1.0), .7, .02, M.glass, off, 1.45, .13); F.P(Math.min(L - .1, 1.0) + .04, .74, .015, M.frame, off, 1.45, .122) };
      fit([Math.min(Math.max(w, d) - .3, 1.2), .8], (L, sl) => cands(r, L, .5, { clear: .5, noWin: true, slide: sl }), vanity(.5), { room: r, zd: .9 }) || fit([.8], (L, sl) => cands(r, L, .35, { clear: .9, noWin: true, slide: sl }), vanity(.35), { room: r, zd: .9 });
    } else if (isWet(n)) {
      const O = { room: r, zd: .9, gap: .1 }; // 문 앞 0.9m는 줄이지 않음 — 욕조가 안 되면 샤워부스, 세면대는 작은 것, 그래도 안 되면 뺌
      const shower = () => fit([.9, .8], (L, sl) => cands(r, L, L, { center: false, clear: .3, wall: .8, slide: sl }), (F, off, L) => { F.P(.02, 1.9, L, M.glass, off - L / 2, .95, .12 + L / 2); F.P(L - .02, .03, L - .02, M.white, off, .015, .12 + L / 2, 1); F.Cy(.012, .012, 1.9, M.metal, off + L / 3, 1.05, .16) }, O)
        || (c => c && (c.F.Cy(.012, .012, 1.9, M.metal, c.off, 1.05, .14), c.F.Cy(.1, .1, .02, M.metal, c.off, 2.0, .22), c.F.P(.16, .1, .06, M.metal, c.off, 1.0, .15), 1))(cands(r, .3, .1, { center: false, clear: .9, wall: .8, slide: true })[0]); // 부스 자리도 없으면 벽 샤워수전만 (바닥 안 차지함)
      if (w * d > 4.2 && Math.max(w, d) > 1.7) fit([1.6], (L, sl) => cands(r, 1.6, .76, { center: false, clear: .6, slide: sl }), (F, off) => { F.P(1.6, .55, .76, M.white, off, .275, .12 + .38, 1); F.P(1.45, .02, .6, M.tile, off, .54, .12 + .38); F.Cy(.012, .012, .25, M.metal, off + .62, .75, .14) }, O) || shower();
      else shower();
      fit([.9, .6], (L, sl) => cands(r, L, .5, { clear: .5, slide: sl }), (F, off, L) => { F.P(L, .82, .5, M.white, off, .41, .12 + .25, 1); F.P(L - .1, .7, .03, M.glass, off, 1.45, .13); F.P(L - .06, .74, .015, M.frame, off, 1.45, .122) }, O);
      fit([.45], (L, sl) => cands(r, .45, .7, { clear: .45, center: false, slide: sl }), (F, off) => { F.P(.4, .4, .6, M.white, off, .2, .12 + .38, 1); F.P(.38, .35, .18, M.white, off, .55, .12 + .09); F.P(.42, .03, .5, M.white, off, .415, .12 + .4) }, O);
    } else if (isEntry(n)) { fit([Math.min(Math.max(w, d) - .3, 1.6), 1.2, .9], (L, sl) => cands(r, L, .38, { clear: .45, slide: sl }), (F, off, L) => { F.P(L, 2.15, .38, M.cab, off, 1.075, .12 + .19, 1); const nd = Math.max(2, Math.round(L / .45)); for (let i = 1; i < nd; i++) F.P(.008, 2.05, .005, M.frame, off - L / 2 + L * i / nd, 1.075, .505) }, { room: r, zd: .9 }) }
    else if (isUtil(n)) fit([.65], (L, sl) => cands(r, .65, .65, { center: false, clear: .4, slide: sl }), (F, off) => { F.P(.62, .85, .62, M.white, off, .425, .12 + .31, 1); F.P(.62, .85, .62, M.white, off, 1.3, .12 + .31); F.Cy(.2, .2, .02, M.glass, off, .55, .12 + .63); F.Cy(.2, .2, .02, M.glass, off, 1.4, .12 + .63) }, { room: r, zd: .9 });
    else if (isStore(n)) { const shelf = dp => (F, off, L) => { for (let i = 0; i < 4; i++) F.P(L, .03, dp, M.wood, off, .3 + i * .5, .12 + dp / 2, i === 0); F.P(L, 2.0, .03, M.cab, off, 1, .135); [-1, 1].forEach(s => F.P(.03, 2.0, dp, M.wood, off + s * (L / 2 - .015), 1, .12 + dp / 2)) };
      fit([Math.min(Math.max(w, d) - .2, 1.6), 1.2, .9], (L, sl) => cands(r, L, .42, { clear: .35, slide: sl }), shelf(.4), { room: r, zd: .9 }) || fit([1.2, .9, .6], (L, sl) => cands(r, L, .3, { clear: .9, slide: sl }), shelf(.3), { room: r, zd: .9 }) }
  });
  // 가구 밑 그늘 (바닥에 붙어 보이게)
  if (blobs.length) { const bm = new THREE.Mesh(quads(blobs.map(([a, b, e, f]) => [a - .12, b - .12, e + .12, f + .12]), .006), blobM); bm.renderOrder = 1; sc.add(bm) }

  // ── 빛
  const hemi = new THREE.HemisphereLight('#ffffff', '#e6dccb', envRT ? 1.0 : 1.25); sc.add(hemi);
  const sun = new THREE.DirectionalLight('#fff3df', 1.7); sun.position.set(CX - SPAN * .35, SPAN * 1.1, CZ + SPAN * .8); sun.target.position.set(CX, 0, CZ); sc.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(mob ? 1024 : 2048); const shc = sun.shadow.camera; shc.left = shc.bottom = -SPAN * .72; shc.right = shc.top = SPAN * .72; shc.near = 1; shc.far = SPAN * 4; sun.shadow.bias = -.0005; sun.shadow.normalBias = .02;
  const fill = new THREE.DirectionalLight('#eef3ff', .35); fill.position.set(CX + SPAN, SPAN * .6, CZ - SPAN); sc.add(fill);

  // ── 방 이름표 (위에서 보기)
  const labels = new THREE.Group(); sc.add(labels);
  named.forEach(n => { if (isStore(n) || isPowder(n)) return; const r = big(n); if (!r || r.w * r.d < 2) return;
    const c = document.createElement('canvas'); c.width = 320; c.height = 96; const g = c.getContext('2d'); g.font = '700 44px Pretendard, "Malgun Gothic", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const tw = Math.min(310, g.measureText(n).width + 44);
    g.fillStyle = 'rgba(255,255,255,.94)'; g.beginPath(); g.roundRect((320 - tw) / 2, 14, tw, 66, 33); g.fill(); g.fillStyle = '#3d4a50'; g.fillText(n, 160, 48);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true })); s.scale.set(2.3, .69, 1); s.position.set(r.x + r.w / 2, 1.9, r.z + r.d / 2); s.renderOrder = 9; labels.add(s) });

  // ── 걷기 판정 (벽은 못 지나가고 문·열린 곳만)
  const nearDoor = (x, z) => doors.some(([a, b]) => Math.abs(a - x) < .42 && Math.abs(b - z) < .42);
  const free = (x, z) => { const c = roomAt(x, z); if (c < 0) return false; for (const [dx, dz] of [[.2, 0], [-.2, 0], [0, .2], [0, -.2]]) { const n = roomAt(x + dx, z + dz); if (n < 0 || (n !== c && !openPair(n, c) && !nearDoor(x, z))) return false } return !solids.some(([a, b, e, f]) => x > a - .15 && x < e + .15 && z > b - .15 && z < f + .15) };
  // 경로 찾기(투어·톡 이동·빠져나오기): 0.2m 격자 BFS
  const S = .2, SX = Math.ceil((X1 - X0) / S) + 1, SZ = Math.ceil((Z1 - Z0) / S) + 1, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const ok = new Uint8Array(SX * SZ); for (let j = 0; j < SZ; j++) for (let i = 0; i < SX; i++) ok[j * SX + i] = free(X0 + i * S, Z0 + j * S) ? 1 : 0;
  const crossOK = (x0, z0, x1, z1) => { const a = roomAt(x0, z0), b = roomAt(x1, z1); return a === b || openPair(a, b) || nearDoor((x0 + x1) / 2, (z0 + z1) / 2) };
  // 서로 이어진 칸끼리 묶고, 가장 큰 묶음(집 전체 동선)을 '본 동선'으로 — 가구 틈에 갇힌 칸은 빼고 다님
  const comp = new Int32Array(SX * SZ).fill(-1); let nc = 0; const csz = [];
  for (let s0 = 0; s0 < SX * SZ; s0++) { if (!ok[s0] || comp[s0] >= 0) continue; const q = [s0]; comp[s0] = nc; for (let h = 0; h < q.length; h++) { const c = q[h], i = c % SX, j = (c / SX) | 0; for (const [di, dj] of D4) { const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= SX || nj >= SZ) continue; const nn = nj * SX + ni; if (!ok[nn] || comp[nn] >= 0 || !crossOK(X0 + i * S, Z0 + j * S, X0 + ni * S, Z0 + nj * S)) continue; comp[nn] = nc; q.push(nn) } } csz.push(q.length); nc++ }
  const main = csz.indexOf(Math.max(0, ...csz));
  const roomy = c => { const i = c % SX, j = (c / SX) | 0; let k = 0; for (const [di, dj] of D4) { const ni = i + di, nj = j + dj; if (ni >= 0 && nj >= 0 && ni < SX && nj < SZ && ok[nj * SX + ni]) k++ } return k };
  // 본 동선 위에서 (x,z)에 가장 가까운 칸 [i,j] (want: 그 방 안에서만), 가구에 바짝 붙은 칸은 덜 고름
  const nearIdx = (x, z, want = -1) => { let b = null, bd = 1e9; for (let j = 0; j < SZ; j++) for (let i = 0; i < SX; i++) { const c = j * SX + i; if (comp[c] !== main) continue; const wx = X0 + i * S, wz = Z0 + j * S; if (want >= 0 && roomAt(wx, wz) !== want) continue; const dd = Math.hypot(wx - x, wz - z) + (roomy(c) < 4 ? .25 : 0); if (dd < bd) { bd = dd; b = [i, j] } } return b };
  const near = (x, z) => nearIdx(x, z, roomAt(x, z)) || nearIdx(x, z);
  const W3 = p => p && [X0 + p[0] * S, Z0 + p[1] * S];
  function bfs(a, b) { const prev = new Int32Array(SX * SZ).fill(-1); const q = [a[1] * SX + a[0]]; prev[q[0]] = q[0]; for (let h = 0; h < q.length; h++) { const c = q[h], i = c % SX, j = (c / SX) | 0; if (i === b[0] && j === b[1]) break; for (const [di, dj] of D4) { const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= SX || nj >= SZ) continue; const n = nj * SX + ni; if (prev[n] >= 0 || !ok[n] || !crossOK(X0 + i * S, Z0 + j * S, X0 + ni * S, Z0 + nj * S)) continue; prev[n] = c; q.push(n) } }
    const t = b[1] * SX + b[0]; if (prev[t] < 0) return null; const out = []; for (let c = t; ; c = prev[c]) { out.push([X0 + (c % SX) * S, Z0 + ((c / SX) | 0) * S]); if (prev[c] === c) break } return out.reverse() }
  const losOK = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .1); for (let k = 1; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; const px = a[0] + (b[0] - a[0]) * (k - 1) / n, pz = a[1] + (b[1] - a[1]) * (k - 1) / n; if (!free(x, z) || !crossOK(px, pz, x, z)) return false } return true };
  const smooth = p => { if (p.length < 3) return p; const o = [p[0]]; let i = 0; while (i < p.length - 1) { let j = p.length - 1; while (j > i + 1 && !losOK(p[i], p[j])) j--; o.push(p[j]); i = j } return o };
  // 방 안에 설 자리: 그 방 문 쪽에서 방 한가운데를 바라보게
  const roomSpot = n => { const r = big(n); if (!r) return null; const c = [r.x + r.w / 2, r.z + r.d / 2]; let ri = roomAt(c[0], c[1]); if (ri < 0 || rn[ri] !== n) ri = rn.indexOf(n); const dr = doors.find(d => d[3] === ri || d[4] === ri); const aim = dr ? [c[0] + (dr[0] - c[0]) * .45, c[1] + (dr[1] - c[1]) * .45] : c;
    const p = W3(nearIdx(aim[0], aim[1], ri) || nearIdx(c[0], c[1], ri)); if (!p) return null; const dx = c[0] - p[0], dz = c[1] - p[1]; return { p, yaw: Math.hypot(dx, dz) > .35 ? Math.atan2(-dx, -dz) : null } };
  const order = [/현관/, /거실/, /주방/, /안방/, /침실 2/, /침실 3/, /가족실/];
  const stops = []; order.forEach(re => { const n = named.find(x => re.test(x)); const r = n && big(n); if (r) stops.push({ n, p: [r.x + r.w / 2, r.z + r.d * .42] }) });
  let tourPts = null; function buildTour() { const pts = []; let cur = near(...stops[0].p); for (let k = 1; k < stops.length; k++) { const t = near(...stops[k].p); if (!cur || !t) continue; const p = bfs(cur, t); if (!p) continue; smooth(p).forEach(v => pts.push(v)); cur = t } return pts }

  // ── 카메라 모드
  let mode = 'top', theta = .55, phi = .95, rad = SPAN * 1.75 / Math.min(1, cam.aspect * 1.3), auto = true, px = CX, pz = CZ, yaw = 0, pitch = -.05, mv = 0, tour = null, fly = null, route = null, slide = null, stuckT = 0;
  const eyeView = on => { walls.scale.y = on ? 1 : .52; ceil.visible = on };
  const camTop = () => { eyeView(false); cam.fov = 40; cam.updateProjectionMatrix(); cam.position.set(CX + Math.sin(theta) * Math.sin(phi) * rad, Math.cos(phi) * rad, CZ + Math.cos(theta) * Math.sin(phi) * rad); cam.lookAt(CX, 0, CZ) };
  const camEye = () => { eyeView(true); cam.fov = 72; cam.updateProjectionMatrix(); cam.position.set(px, EYE, pz); cam.rotation.set(pitch, yaw, 0) };
  const flyTo = (p, y, dur = .8) => { route = null; slide = null; stuckT = 0; px = p[0]; pz = p[1]; if (y != null) yaw = y; pitch = -.05; fly = { t: 0, dur, from: cam.position.clone(), q0: cam.quaternion.clone(), f0: cam.fov } };
  const hint = (t, ms) => { const h = $('.h3-hint'); h.textContent = t; h.style.opacity = 1; if (ms) setTimeout(() => { if (h.textContent === t) h.style.opacity = 0 }, ms) };
  // 빠져나오기: 지금 방(벽 틈이면 가장 가까운 방)의 가운데 쪽 빈자리로
  const escape = () => { const ri = roomAt(px, pz); const n = ri >= 0 ? rn[ri] : null; const sp = n && roomSpot(n); const p = sp ? sp.p : W3(nearIdx(px, pz)); if (p) { flyTo(p, sp ? sp.yaw : null); $('.h3-esc').classList.remove('pulse') } };
  const rl = $('.h3-rl'); const spots = {};
  named.forEach(n => { if (isStore(n)) return; const sp = roomSpot(n); if (!sp) return; spots[n] = sp; const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.dataset.rm = n; b.onclick = () => { if (mode !== 'walk') setMode('walk'); const s = roomSpot(n); if (s) flyTo(s.p, s.yaw) }; rl.appendChild(b) });
  $('.h3-esc').onclick = () => { if (mode !== 'walk') setMode('walk'); escape() };
  const setMode = md => {
    mode = md; ov.classList.toggle('walk', md === 'walk'); ov.querySelectorAll('[data-md]').forEach(b => b.classList.toggle('on', b.dataset.md === md)); $('.h3-pad').hidden = md !== 'walk'; $('.h3-nav').hidden = md !== 'walk'; $('.h3-room').hidden = md === 'top'; labels.visible = md === 'top';
    $('.h3-hint').textContent = md === 'top' ? '손가락으로 돌려 보고, 두 손가락으로 확대해요' : md === 'walk' ? '끌어서 둘러보고 ▲▼로 걸어요 · 바닥을 누르면 그 자리로 가요' : '현관부터 30초 동안 집을 돌아봐요'; $('.h3-hint').style.opacity = 1;
    route = null; slide = null; stuckT = 0;
    if (md === 'tour') { tourPts = tourPts || buildTour(); if (!tourPts || tourPts.length < 2) { setMode('top'); return } tour = { t: 0, len: 0, segs: [] }; for (let i = 1; i < tourPts.length; i++) { const L = Math.hypot(tourPts[i][0] - tourPts[i - 1][0], tourPts[i][1] - tourPts[i - 1][1]); tour.segs.push([tour.len, L]); tour.len += L } px = tourPts[0][0]; pz = tourPts[0][1]; const nx = tourPts[1]; yaw = Math.atan2(-(nx[0] - px), -(nx[1] - pz)); pitch = -.05; fly = { t: 0, dur: 1.4, from: cam.position.clone(), q0: cam.quaternion.clone(), f0: cam.fov } }
    if (md === 'walk') { const fromTop = !tour; tour = null; if (fromTop || !free(px, pz)) { yaw = 0; const lv = named.find(isLiving); const sp = lv && roomSpot(lv); const p = sp ? sp.p : W3(nearIdx(CX, CZ)); if (p) { px = p[0]; pz = p[1]; if (sp && sp.yaw != null) yaw = sp.yaw } } pitch = -.05; fly = { t: 0, dur: 1.4, from: cam.position.clone(), q0: cam.quaternion.clone(), f0: cam.fov } }
    if (md === 'top') { tour = null; fly = null; auto = false }
  };
  const posAt = d => { if (!tourPts) return [px, pz]; for (let i = 0; i < tour.segs.length; i++) { const [s, L] = tour.segs[i]; if (d <= s + L || i === tour.segs.length - 1) { const f = L ? Math.min(1, (d - s) / L) : 0; return [tourPts[i][0] + (tourPts[i + 1][0] - tourPts[i][0]) * f, tourPts[i][1] + (tourPts[i + 1][1] - tourPts[i][1]) * f] } } };
  window.__h3dbg = () => ({ stops, pts: tourPts, okN: ok.reduce((a, b) => a + b, 0), SX, SZ, doors: doors.map(d => d.slice()), beds, solids, wins: wins.map(w => ({ vert: w.vert, c: w.c, s0: w.s0, s1: w.s1 })), rooms: R, main, mainN: csz[main], spots,
    walkable: () => { const o = []; for (let c = 0; c < SX * SZ; c++) if (comp[c] === main) o.push([X0 + (c % SX) * S, Z0 + ((c / SX) | 0) * S]); return o },
    go: (n, y) => { setMode('walk'); const s = roomSpot(n); if (s) { px = s.p[0]; pz = s.p[1]; yaw = y != null && !isNaN(y) ? y : s.yaw || 0; fly = null; camEye() } return s }, pos: () => [px, pz, yaw], free, escape, setPos: (x, z) => { px = x; pz = z; fly = null } });

  // ── 입력
  const pts = new Map(); let drag = null, pinch = null, tapAt = null;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); auto = false; $('.h3-hint').style.opacity = 0; tapAt = [e.clientX, e.clientY, performance.now()];
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = [Math.hypot(a[0] - b[0], a[1] - b[1]), rad]; drag = null } else drag = [e.clientX, e.clientY, theta, phi, yaw, pitch] });
  cv.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && pts.size === 2) { const [a, b] = [...pts.values()]; rad = Math.max(SPAN * .45, Math.min(SPAN * 2.4, pinch[1] * pinch[0] / Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])))); return }
    if (!drag) return; const dx = e.clientX - drag[0], dy = e.clientY - drag[1];
    if (mode === 'top') { theta = drag[2] - dx * .006; phi = Math.max(.25, Math.min(1.35, drag[3] - dy * .005)) } else if (mode === 'walk') { yaw = drag[4] + dx * .005; pitch = Math.max(-1, Math.min(.8, drag[5] + dy * .004)) } });
  // 바닥을 톡: 가구·벽을 돌아가는 길을 찾아 그 자리까지 걸어감 (길이 없으면 빠져나오기 버튼을 알려 줌)
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) drag = null;
    if (mode === 'walk' && tapAt && Math.hypot(e.clientX - tapAt[0], e.clientY - tapAt[1]) < 8 && performance.now() - tapAt[2] < 350) { const r = cv.getBoundingClientRect(); const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), cam); const p = new THREE.Vector3();
      if (ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p) && p.distanceTo(cam.position) < 12) { const a = near(px, pz), b = near(p.x, p.z), path = a && b && bfs(a, b); if (path) { route = smooth(path); route.i = 0; route[0] = [px, pz] } else $('.h3-esc').classList.add('pulse') } } tapAt = null };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); if (mode === 'top') rad = Math.max(SPAN * .45, Math.min(SPAN * 2.4, rad * (1 + e.deltaY * .001))) }, { passive: false });
  const keys = {}; const kd = e => keys[e.key] = 1, ku = e => keys[e.key] = 0; addEventListener('keydown', kd); addEventListener('keyup', ku);
  ov.querySelectorAll('[data-mv]').forEach(b => { const v = +b.dataset.mv; b.addEventListener('pointerdown', e => { e.preventDefault(); mv = v; route = null }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, () => mv = 0)) });
  ov.querySelectorAll('[data-md]').forEach(b => b.onclick = () => setMode(b.dataset.md));
  let busy = false;
  ov.querySelectorAll('[data-st]').forEach(b => b.onclick = async () => { const k = b.dataset.st; if (busy || k === style) return; busy = true; style = k; ov.querySelectorAll('[data-st]').forEach(x => x.classList.toggle('on', x === b));
    const f = $('.h3-fade'), big2 = $('.h3-big'); f.classList.add('on'); await new Promise(r => setTimeout(r, 260)); await applyStyle(k); f.classList.remove('on');
    big2.textContent = k === 'mine' ? '고른 자재' : STYLES[k].n; big2.hidden = false; big2.classList.remove('go'); void big2.offsetWidth; big2.classList.add('go'); setTimeout(() => { big2.hidden = true; busy = false }, 2000) });

  // ── 반복
  await applyStyle(style); $('.h3-load').remove();
  let alive = true, last = performance.now(), curRoom = null; const tmp = new THREE.Object3D();
  const toward = (tx, tz, sp, dt, turn) => { const dx = tx - px, dz = tz - pz, dd = Math.hypot(dx, dz); if (dd < 1e-4) return true; const st = Math.min(dd, sp * dt); px += dx / dd * st; pz += dz / dd * st; if (turn) { let df = Math.atan2(-dx, -dz) - yaw; df = Math.atan2(Math.sin(df), Math.cos(df)); yaw += df * Math.min(1, dt * 4) } return dd - st < .03 };
  const loop = t => { if (!alive) return; const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (mode === 'top') { if (auto) theta += dt * .12; camTop() }
    else {
      if (mode === 'tour' && tour) { tour.t += dt; const dist = Math.min(tour.len, tour.len * tour.t / 30); [px, pz] = posAt(dist); const ah = posAt(Math.min(tour.len, dist + 2.4)); const want = Math.atan2(-(ah[0] - px), -(ah[1] - pz)); if (Math.hypot(ah[0] - px, ah[1] - pz) > .05) { let df = want - yaw; df = Math.atan2(Math.sin(df), Math.cos(df)); yaw += df * Math.min(1, dt * 1.6) } if (tour.t > 30.5) { setMode('top'); auto = true } }
      if (mode === 'walk' && !fly) { const m = mv + ((keys.ArrowUp || keys.w) ? 1 : 0) - ((keys.ArrowDown || keys.s) ? 1 : 0); if (keys.ArrowLeft || keys.a) yaw += 1.6 * dt; if (keys.ArrowRight || keys.d) yaw -= 1.6 * dt;
        if (slide) { if (toward(slide[0], slide[1], 2.5, dt)) slide = null }
        else if (m) { route = null; const ox = px, oz = pz, nx = px - Math.sin(yaw) * m * 1.5 * dt, nz = pz - Math.cos(yaw) * m * 1.5 * dt; if (free(nx, nz) && crossOK(px, pz, nx, nz)) { px = nx; pz = nz } else if (free(nx, pz) && crossOK(px, pz, nx, pz)) px = nx; else if (free(px, nz) && crossOK(px, pz, px, nz)) pz = nz;
          stuckT = Math.hypot(px - ox, pz - oz) < 1e-4 ? stuckT + dt : 0; if (stuckT > 1.1) { stuckT = -3; const eb = $('.h3-esc'); eb.classList.remove('pulse'); void eb.offsetWidth; eb.classList.add('pulse'); hint('막혔으면 ‘빠져나오기’나 아래 방 이름을 눌러요', 3500) } }
        else if (route) { const tg = route[route.i + 1]; if (!tg) route = null; else if (toward(tg[0], tg[1], 1.6, dt, true)) { route.i++; if (route.i >= route.length - 1) route = null } }
        // 가구·벽 틈에 끼었으면 가장 가까운 빈자리로 저절로 빠져나옴
        if (!slide && !free(px, pz)) { const p = W3(near(px, pz)); if (p) slide = p } }
      if (fly) { eyeView(true); fly.t += dt / (fly.dur || 1.4); const k = Math.min(1, fly.t), e = k * k * (3 - 2 * k); tmp.position.set(px, EYE, pz); tmp.rotation.set(pitch, yaw, 0, 'YXZ'); cam.fov = fly.f0 + (72 - fly.f0) * e; cam.updateProjectionMatrix(); cam.position.lerpVectors(fly.from, tmp.position, e); cam.quaternion.slerpQuaternions(fly.q0, tmp.quaternion, e); if (k >= 1) fly = null }
      else camEye();
      const rI = roomAt(px, pz); const el = $('.h3-room'); const nm = rI >= 0 ? rn[rI] : ''; if (el.textContent !== nm) el.textContent = nm;
      if (nm !== curRoom) { curRoom = nm; rl.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.rm === nm)) }
    }
    rd.render(sc, cam); requestAnimationFrame(loop) };
  requestAnimationFrame(loop);
  const close = () => { alive = false; removeEventListener('resize', size); removeEventListener('keydown', kd); removeEventListener('keyup', ku); if (envRT) envRT.dispose(); rd.dispose(); ov.remove(); document.body.style.overflow = '' };
  $('.h3-x').onclick = close;
  if (opt.start) setMode(opt.start);
  return { close, setMode };
}

// 데코인홈 360° 둘러보기 — 360 카메라 사진을 손가락·마우스로 돌려 보기 (three.js, MIT)
import * as THREE from './lib/three.module.min.js';

export function open(box, src, opt) {
  const W = () => box.clientWidth, H = () => box.clientHeight;
  const ren = new THREE.WebGLRenderer({ antialias: true });
  ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  ren.setSize(W(), H());
  ren.outputColorSpace = THREE.SRGBColorSpace;
  box.appendChild(ren.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(75, W() / H(), 0.1, 100);
  const geo = new THREE.SphereGeometry(50, 64, 40); geo.scale(-1, 1, 1);
  const tex = new THREE.TextureLoader().load(src, () => { box.classList.add('ok'); draw(); });
  tex.colorSpace = THREE.SRGBColorSpace;
  scene.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex })));
  let lon = (opt && opt.lon) || 0, lat = 0, fov = 75, drag = null, auto = true, raf = 0, alive = true;
  const draw = () => {
    lat = Math.max(-80, Math.min(80, lat));
    const p = THREE.MathUtils.degToRad(90 - lat), t = THREE.MathUtils.degToRad(lon);
    cam.lookAt(Math.sin(p) * Math.cos(t), Math.cos(p), Math.sin(p) * Math.sin(t));
    cam.fov = fov; cam.updateProjectionMatrix(); ren.render(scene, cam);
  };
  const loop = () => { if (!alive) return; if (auto && !drag) lon += 0.06; draw(); raf = requestAnimationFrame(loop); };
  const el = ren.domElement; el.style.touchAction = 'none';
  el.addEventListener('pointerdown', e => { auto = false; drag = { x: e.clientX, y: e.clientY, lon, lat }; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (!drag) return; const k = fov / H(); lon = drag.lon - (e.clientX - drag.x) * k; lat = drag.lat + (e.clientY - drag.y) * k; });
  el.addEventListener('pointerup', () => { drag = null; });
  el.addEventListener('wheel', e => { e.preventDefault(); fov = Math.max(40, Math.min(95, fov + e.deltaY * 0.05)); }, { passive: false });
  const rs = () => { ren.setSize(W(), H()); cam.aspect = W() / H(); draw(); };
  addEventListener('resize', rs);
  loop();
  return () => { alive = false; cancelAnimationFrame(raf); removeEventListener('resize', rs); tex.dispose(); geo.dispose(); ren.forceContextLoss(); ren.dispose(); el.remove(); };
}

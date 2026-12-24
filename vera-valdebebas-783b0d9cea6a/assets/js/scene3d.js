/* 3D: Logo-Kreuz (K2) + Wochenring (K8) – Three.js lokal */
import * as THREE from '../vendor/three.module.js';

const PX = (window.__px = window.__px || {});
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function hasGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}
if (!hasGL()) {
  document.documentElement.classList.add('no-webgl');
} else {
  setup();
}

function makeRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  return r;
}

function fit(renderer, camera, canvas) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  const c = renderer.domElement;
  if (c.width !== Math.round(w * renderer.getPixelRatio()) || c.height !== Math.round(h * renderer.getPixelRatio())) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
}

function roundedPlus(arm = 0.62, len = 1.6, r = 0.16) {
  // Plus aus dem Logo, weich gerundete Ecken
  const s = new THREE.Shape();
  const a = arm, L = len;
  const pts = [
    [-a, L], [a, L], [a, a], [L, a], [L, -a], [a, -a], [a, -L], [-a, -L], [-a, -a], [-L, -a], [-L, a], [-a, a]
  ];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n];
    const d1 = new THREE.Vector2(p0[0] - p1[0], p0[1] - p1[1]).normalize();
    const d2 = new THREE.Vector2(p2[0] - p1[0], p2[1] - p1[1]).normalize();
    const a1 = [p1[0] + d1.x * r, p1[1] + d1.y * r], a2 = [p1[0] + d2.x * r, p1[1] + d2.y * r];
    if (i === 0) s.moveTo(a1[0], a1[1]); else s.lineTo(a1[0], a1[1]);
    s.quadraticCurveTo(p1[0], p1[1], a2[0], a2[1]);
  }
  s.closePath();
  return s;
}

function visible(el, cb) {
  const io = new IntersectionObserver((e) => cb(e[0].isIntersecting), { rootMargin: '120px' });
  io.observe(el);
}

function setup() {
  cruz();
  anillo();
}

/* ---------- K2: Kreuz ---------- */
function cruz() {
  const canvas = document.querySelector('canvas[data-3d="cruz"]');
  if (!canvas) return;
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  scene.add(new THREE.HemisphereLight(0xfff4f0, 0x4a2040, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(4, 6, 7); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff8fc0, 1.6); rim.position.set(-6, -2, -4); scene.add(rim);

  const geo = new THREE.ExtrudeGeometry(roundedPlus(), { depth: 0.7, bevelEnabled: true, bevelThickness: 0.18, bevelSize: 0.14, bevelSegments: 10, curveSegments: 14 });
  geo.center();
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xf4b6b2, roughness: 0.38, metalness: 0.0, clearcoat: 0.6, clearcoatRoughness: 0.35, sheen: 1, sheenColor: new THREE.Color(0xffd8e4), sheenRoughness: 0.5 });
  const cross = new THREE.Mesh(geo, mat);

  // magentafarbene Innenkante
  const edge = new THREE.Mesh(
    new THREE.ExtrudeGeometry(roundedPlus(0.5, 1.48, 0.12), { depth: 0.05, bevelEnabled: false, curveSegments: 12 }),
    new THREE.MeshStandardMaterial({ color: 0xa8336b, roughness: 0.4, emissive: 0x5a0f34, emissiveIntensity: 0.5 })
  );
  edge.geometry.center(); edge.position.z = 0.55;
  const inner = new THREE.Mesh(
    new THREE.ExtrudeGeometry(roundedPlus(0.42, 1.4, 0.1), { depth: 0.06, bevelEnabled: false, curveSegments: 12 }),
    mat
  );
  inner.geometry.center(); inner.position.z = 0.6;

  // Pulslinie als Röhre
  const P = [[-3.6, 0], [-1.1, 0], [-0.8, 0.1], [-0.55, -0.35], [-0.25, 1.25], [0.05, -0.9], [0.32, 0.2], [0.55, 0], [3.6, 0]];
  const curve = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(p[0], p[1], 0.95)), false, 'catmullrom', 0.08);
  const tubeMat = new THREE.MeshStandardMaterial({ color: 0xa8336b, emissive: 0xc23a7d, emissiveIntensity: 0.9, roughness: 0.3 });
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 220, 0.045, 10, false), tubeMat);
  const pos = tube.geometry.index.count;
  tube.geometry.setDrawRange(0, pos);

  const group = new THREE.Group();
  group.add(cross, edge, inner, tube);
  group.rotation.set(-0.18, 0.5, 0.06);
  scene.add(group);

  // weicher Bodenschatten
  const sh = new THREE.Mesh(new THREE.CircleGeometry(2.2, 48), new THREE.MeshBasicMaterial({ color: 0x2e1426, transparent: true, opacity: 0.12 }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = -2.6; sh.scale.set(1, 0.35, 1);
  scene.add(sh);

  let on = true, t0 = performance.now();
  visible(canvas, (v) => { on = v; if (v) loop(); });
  const tilt = { x: 0, y: 0 };
  function loop() {
    if (!on) return;
    fit(renderer, camera, canvas);
    const t = (performance.now() - t0) / 1000;
    const p = PX.cruz || 0;
    const ptr = PX.tilt || PX.ptr || { x: 0, y: 0 };
    tilt.x += ((reduce ? 0 : ptr.x) - tilt.x) * 0.06; tilt.y += ((reduce ? 0 : ptr.y) - tilt.y) * 0.06;
    group.rotation.y = 0.5 - p * (Math.PI / 2) + tilt.x * 0.5;
    group.rotation.x = -0.18 + tilt.y * 0.35;
    const beat = reduce ? 0 : Math.pow(Math.max(0, Math.sin(t * 2.6)), 12);
    const s = 1 + beat * 0.03; group.scale.setScalar(s);
    tubeMat.emissiveIntensity = 0.7 + beat * 1.4;
    tube.geometry.setDrawRange(0, Math.floor(pos * Math.min(1, 0.25 + p * 1.6)));
    camera.position.z = 9 - Math.max(0, p - 0.7) * 14;
    renderer.render(scene, camera);
    if (!reduce) requestAnimationFrame(loop);
  }
  loop();
  window.addEventListener('resize', () => { if (reduce) loop(); });
}

/* ---------- K8: Wochenring ---------- */
function anillo() {
  const canvas = document.querySelector('canvas[data-3d="anillo"]');
  if (!canvas) return;
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, -4.2, 7.4); camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight(0xffe9ef, 0x1a0814, 1.0));
  const dl = new THREE.DirectionalLight(0xffffff, 1.8); dl.position.set(3, -2, 6); scene.add(dl);

  const H = PX.hours || { 0: [], 1: [[600, 840], [960, 1200]], 2: [[600, 840], [960, 1200]], 3: [[600, 1020]], 4: [[600, 840], [960, 1200]], 5: [[600, 1020]], 6: [[600, 840]] };
  const ring = new THREE.Group();
  const seg = (Math.PI * 2) / 7, gap = 0.05, R = 2.0;
  const START = 480, END = 1260; // 8–21 h auf dem Segment
  const days = [];
  // Reihenfolge Lunes..Domingo im Uhrzeigersinn
  const order = [1, 2, 3, 4, 5, 6, 0];
  order.forEach((d, k) => {
    const g = new THREE.Group();
    const a0 = -k * seg - gap / 2;
    const base = new THREE.Mesh(new THREE.TorusGeometry(R, 0.09, 12, 48, seg - gap), new THREE.MeshStandardMaterial({ color: 0x4d2a42, roughness: 0.6 }));
    base.rotation.z = a0 - (seg - gap);
    g.add(base);
    (H[d] || []).forEach(([a, b]) => {
      const f0 = (a - START) / (END - START), f1 = (b - START) / (END - START);
      const len = (seg - gap) * (f1 - f0);
      const arc = new THREE.Mesh(new THREE.TorusGeometry(R, 0.17, 16, 48, len), new THREE.MeshStandardMaterial({ color: 0xf4b6b2, emissive: 0xa8336b, emissiveIntensity: 0.35, roughness: 0.35 }));
      arc.rotation.z = a0 - (seg - gap) * f1;
      g.add(arc);
    });
    // Markierung Tagesanfang
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.5, 0.03), new THREE.MeshBasicMaterial({ color: 0xfbf6f3, transparent: true, opacity: 0.35 }));
    const am = a0 + gap / 2;
    tick.position.set(Math.cos(am) * R, Math.sin(am) * R, 0); tick.rotation.z = am;
    g.add(tick);
    const mid = a0 - (seg - gap) / 2;
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const cx = cv.getContext('2d'); cx.fillStyle = '#FBF6F3'; cx.font = '600 64px Figtree, system-ui, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillText('DLMXJVS'[d], 64, 68);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.55, depthWrite: false }));
    sp.scale.set(0.42, 0.42, 1); sp.position.set(Math.cos(mid) * (R + 0.5), Math.sin(mid) * (R + 0.5), 0.1);
    g.add(sp);
    g.userData = { d, mid, sp, arcs: g.children.filter(o => o.geometry && o.geometry.parameters && o.geometry.parameters.tube > 0.15) };
    days.push(g); ring.add(g);
  });
  ring.rotation.x = 0.0;
  scene.add(ring);

  let on = true, t0 = performance.now();
  visible(canvas, (v) => { on = v; if (v) loop(); });
  function loop() {
    if (!on) return;
    fit(renderer, camera, canvas);
    const t = (performance.now() - t0) / 1000;
    const today = PX.today != null ? PX.today : new Date().getDay();
    const p = reduce ? 1 : Math.min(1, PX.anillo || 0);
    const dayObj = days.find(g => g.userData.d === today) || days[0];
    // heutiges Segment nach unten-vorne (−90°) drehen
    const target = -Math.PI / 2 - dayObj.userData.mid;
    ring.rotation.z = target * p + (1 - p) * (target + 2.2);
    days.forEach(g => {
      const isT = g === dayObj;
      const lift = isT ? 0.35 * p : 0;
      g.position.z += (lift - g.position.z) * 0.12;
      g.scale.setScalar(1 + (isT ? 0.06 * p : 0));
      g.userData.sp.material.opacity = isT ? 1 : 0.45;
      g.userData.arcs.forEach(a => { a.material.emissiveIntensity = isT ? 0.9 : 0.0; a.material.color.setHex(isT ? 0xf7c4c0 : 0x7a5068); });
    });
    if (!reduce) ring.rotation.y = Math.sin(t * 0.4) * 0.05;
    renderer.render(scene, camera);
    if (!reduce) requestAnimationFrame(loop);
  }
  loop();
  if (reduce) setTimeout(loop, 300);
}

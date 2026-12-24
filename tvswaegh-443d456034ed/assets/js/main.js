import * as THREE from '../vendor/three.module.min.js';

// 1. Shrinking Split-Glass Header
const header = document.getElementById('site-header');
const onScroll = () => {
  if (!header) return;
  header.classList.toggle('scrolled', window.scrollY > 36);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// 2. Mobile Drawer
const toggleBtn = document.getElementById('menu-toggle');
const drawer = document.getElementById('mobile-drawer');
const closeBtn = document.getElementById('mobile-close');
if (toggleBtn && drawer && closeBtn) {
  toggleBtn.addEventListener('click', () => drawer.classList.add('open'));
  closeBtn.addEventListener('click', () => drawer.classList.remove('open'));
  drawer.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => drawer.classList.remove('open'))
  );
}

// 3. Interactive 2-Click Club Helper -> mailto:info@tvswaegh.nl
const topicButtons = document.querySelectorAll('.topic-btn');
const topicInput = document.getElementById('selected-topic');
const form = document.getElementById('swaegh-form');
const statusEl = document.getElementById('form-status');

topicButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    topicButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    if (topicInput) topicInput.value = btn.dataset.topic || 'Lid worden';
  });
});

if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const topic = (topicInput && topicInput.value) || 'Lid worden';
    const naam = (document.getElementById('f-naam')?.value || '').trim();
    const email = (document.getElementById('f-email')?.value || '').trim();
    const bericht = (document.getElementById('f-bericht')?.value || '').trim();
    const subject = encodeURIComponent(`TV Swaegh — ${topic}${naam ? ' (' + naam + ')' : ''}`);
    const body = encodeURIComponent(
      `Beste TV Swaegh,\n\nOnderwerp: ${topic}\nNaam: ${naam || '-'}\nE-mail: ${email || '-'}\n\n${bericht || 'Graag ontvang ik meer informatie.'}\n\nMet vriendelijke groet,\n${naam || ''}`
    );
    if (statusEl) {
      statusEl.textContent = `E-mail voorbereid voor info@tvswaegh.nl (${topic}). Je mailprogramma wordt geopend.`;
    }
    window.location.href = `mailto:info@tvswaegh.nl?subject=${subject}&body=${body}`;
  });
}

// 4. Photorealistic PBR 3D Tennis Ball (Three.js, woven felt + recessed white seam + studio light)
function initPbrTennisBall() {
  const stage = document.getElementById('swaegh-3d-ball');
  if (!stage) return;

  const w = stage.clientWidth || 320;
  const h = stage.clientHeight || 196;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 50);
  camera.position.set(0, 0.12, 3.25);

  // Procedural high-res woven optic-yellow tennis felt diffuse + bump textures with accurate tennis-ball seam
  function buildTennisBallTextures() {
    const W = 1024;
    const H = 512;
    const diffC = document.createElement('canvas');
    diffC.width = W; diffC.height = H;
    const dctx = diffC.getContext('2d');

    const bumpC = document.createElement('canvas');
    bumpC.width = W; bumpC.height = H;
    const bctx = bumpC.getContext('2d');

    const diffImg = dctx.createImageData(W, H);
    const bumpImg = bctx.createImageData(W, H);

    // Deterministic felt grain + exact tennis ball seam equation on unit sphere
    let seed = 19750730;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (let y = 0; y < H; y++) {
      const v = (y + 0.5) / H;
      const phi = v * Math.PI; // 0..pi
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);
      for (let x = 0; x < W; x++) {
        const u = (x + 0.5) / W;
        const theta = u * Math.PI * 2;
        const sx = sinP * Math.cos(theta);
        const sy = cosP;
        const sz = sinP * Math.sin(theta);

        // Classic tennis ball saddle curve: |sy - 0.52 * (sx*sx - sz*sz)|
        const seamVal = Math.abs(sy - 0.54 * (sx * sx - sz * sz));
        const isSeam = seamVal < 0.042;
        const isSeamEdge = !isSeam && seamVal < 0.056;

        const n1 = rand();
        const fiber = Math.sin(x * 0.45 + y * 0.3) * 0.5 + 0.5;
        const idx = (y * W + x) * 4;

        if (isSeam) {
          // Crisp recessed off-white rubber seam
          const g = 232 + Math.floor(n1 * 16);
          diffImg.data[idx] = g;
          diffImg.data[idx + 1] = g;
          diffImg.data[idx + 2] = g - 6;
          diffImg.data[idx + 3] = 255;

          bumpImg.data[idx] = 35;
          bumpImg.data[idx + 1] = 35;
          bumpImg.data[idx + 2] = 35;
          bumpImg.data[idx + 3] = 255;
        } else if (isSeamEdge) {
          // Subtle shadow bevel next to seam
          diffImg.data[idx] = 165;
          diffImg.data[idx + 1] = 192;
          diffImg.data[idx + 2] = 44;
          diffImg.data[idx + 3] = 255;

          bumpImg.data[idx] = 95;
          bumpImg.data[idx + 1] = 95;
          bumpImg.data[idx + 2] = 95;
          bumpImg.data[idx + 3] = 255;
        } else {
          // Optic-yellow woven felt with natural micro-variation
          const grain = (n1 - 0.5) * 26 + (fiber - 0.5) * 12;
          diffImg.data[idx] = Math.min(255, Math.max(0, 208 + grain));
          diffImg.data[idx + 1] = Math.min(255, Math.max(0, 236 + grain * 0.85));
          diffImg.data[idx + 2] = Math.min(255, Math.max(0, 56 + grain * 0.5));
          diffImg.data[idx + 3] = 255;

          const b = Math.min(255, Math.max(115, 185 + Math.floor((n1 - 0.5) * 120)));
          bumpImg.data[idx] = b;
          bumpImg.data[idx + 1] = b;
          bumpImg.data[idx + 2] = b;
          bumpImg.data[idx + 3] = 255;
        }
      }
    }
    dctx.putImageData(diffImg, 0, 0);
    bctx.putImageData(bumpImg, 0, 0);

    const diffTex = new THREE.CanvasTexture(diffC);
    diffTex.colorSpace = THREE.SRGBColorSpace;
    diffTex.anisotropy = 8;

    const bumpTex = new THREE.CanvasTexture(bumpC);
    bumpTex.anisotropy = 8;

    return { diffTex, bumpTex };
  }

  const { diffTex, bumpTex } = buildTennisBallTextures();

  const ballGeo = new THREE.SphereGeometry(0.86, 64, 64);
  const ballMat = new THREE.MeshStandardMaterial({
    map: diffTex,
    bumpMap: bumpTex,
    bumpScale: 0.032,
    roughness: 0.88,
    metalness: 0.02,
  });
  const ball = new THREE.Mesh(ballGeo, ballMat);
  ball.rotation.set(0.32, -0.55, 0.24);
  scene.add(ball);

  // Subtle translucent Hawk-Eye orbital arc around the ball (clean, refined)
  const arcGeo = new THREE.TorusGeometry(1.16, 0.012, 16, 120, Math.PI * 1.35);
  const arcMat = new THREE.MeshBasicMaterial({
    color: 0xd7f152,
    transparent: true,
    opacity: 0.55,
  });
  const arc = new THREE.Mesh(arcGeo, arcMat);
  arc.rotation.set(1.18, 0.28, -0.4);
  scene.add(arc);

  // Studio 3-point + court-bounce lighting
  const hemi = new THREE.HemisphereLight(0xf6f9ff, 0x163826, 0.9);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff5dc, 2.3);
  keyLight.position.set(3.2, 3.6, 4.0);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xd7f152, 1.35);
  rimLight.position.set(-3.5, 1.8, -2.6);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0x78b2ff, 0.65);
  fillLight.position.set(-2.4, -1.6, 2.2);
  scene.add(fillLight);

  let targetX = 0;
  let targetY = 0;
  stage.addEventListener('pointermove', (ev) => {
    const r = stage.getBoundingClientRect();
    targetX = ((ev.clientX - r.left) / r.width - 0.5) * 1.2;
    targetY = ((ev.clientY - r.top) / r.height - 0.5) * 0.8;
  });
  stage.addEventListener('pointerleave', () => {
    targetX = 0; targetY = 0;
  });

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clock = new THREE.Clock();

  function renderFrame() {
    const t = clock.getElapsedTime();
    if (!reduced) {
      ball.rotation.y += 0.0075 + targetX * 0.015;
      ball.rotation.x = 0.32 + Math.sin(t * 0.8) * 0.08 + targetY * 0.35;
      ball.position.y = Math.sin(t * 1.6) * 0.045;
      arc.rotation.z = -0.4 + Math.sin(t * 0.7) * 0.12;
    }
    renderer.render(scene, camera);
    if (!reduced) requestAnimationFrame(renderFrame);
  }
  renderFrame();

  window.addEventListener('resize', () => {
    const nw = stage.clientWidth || 320;
    const nh = stage.clientHeight || 196;
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
    if (reduced) renderer.render(scene, camera);
  });
}

initPbrTennisBall();

// Procedural photorealistic PBR texture generators + Room-Photo PMREM lighting
import * as THREE from '../vendor/three.module.min.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// Seeded PRNG for deterministic crisp wear & grain
function mulberry32(a) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createPBRTextureSet() {
  const rand = mulberry32(4207);

  // 1. Brushed Anodized Gunmetal (Albedo + Roughness + Bump with micro-scratches & edge wear)
  const metalColorC = makeCanvas(512, 512);
  const metalRoughC = makeCanvas(512, 512);
  const metalBumpC = makeCanvas(512, 512);
  const mc = metalColorC.getContext('2d');
  const mr = metalRoughC.getContext('2d');
  const mb = metalBumpC.getContext('2d');

  mc.fillStyle = '#9aa3b0';
  mc.fillRect(0, 0, 512, 512);
  mr.fillStyle = '#6e6e6e';
  mr.fillRect(0, 0, 512, 512);
  mb.fillStyle = '#808080';
  mb.fillRect(0, 0, 512, 512);

  // Fine horizontal CNC brush streaks
  for (let y = 0; y < 512; y++) {
    const v = 135 + Math.floor(rand() * 38);
    mc.fillStyle = `rgba(${v},${v+3},${v+8},0.35)`;
    mc.fillRect(0, y, 512, 1);
    const rv = 90 + Math.floor(rand() * 55);
    mr.fillStyle = `rgba(${rv},${rv},${rv},0.45)`;
    mr.fillRect(0, y, 512, 1);
    const bv = 115 + Math.floor(rand() * 26);
    mb.fillStyle = `rgba(${bv},${bv},${bv},0.4)`;
    mb.fillRect(0, y, 512, 1);
  }
  // Subtle oil patches (lower roughness)
  for (let i = 0; i < 28; i++) {
    const x = rand() * 512, y = rand() * 512, r = 18 + rand() * 55;
    const g = mr.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(42,42,42,0.45)');
    g.addColorStop(1, 'rgba(110,110,110,0)');
    mr.fillStyle = g;
    mr.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Realistic micro-scratches & silver edge wear
  for (let i = 0; i < 110; i++) {
    const x = rand() * 512, y = rand() * 512;
    const len = 8 + rand() * 48;
    const ang = (rand() - 0.5) * 0.45;
    mc.strokeStyle = `rgba(245,248,255,${0.22 + rand() * 0.25})`;
    mc.lineWidth = 0.6 + rand() * 0.9;
    mc.beginPath();
    mc.moveTo(x, y);
    mc.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    mc.stroke();

    mr.strokeStyle = `rgba(35,35,35,${0.3 + rand() * 0.35})`;
    mr.lineWidth = 1;
    mr.beginPath();
    mr.moveTo(x, y);
    mr.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    mr.stroke();

    mb.strokeStyle = 'rgba(195,195,195,0.45)';
    mb.beginPath();
    mb.moveTo(x, y);
    mb.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    mb.stroke();
  }

  const metalMap = new THREE.CanvasTexture(metalColorC);
  metalMap.colorSpace = THREE.SRGBColorSpace;
  metalMap.wrapS = metalMap.wrapT = THREE.RepeatWrapping;
  const metalRoughMap = new THREE.CanvasTexture(metalRoughC);
  metalRoughMap.wrapS = metalRoughMap.wrapT = THREE.RepeatWrapping;
  const metalBumpMap = new THREE.CanvasTexture(metalBumpC);
  metalBumpMap.wrapS = metalBumpMap.wrapT = THREE.RepeatWrapping;

  // 2. Knurled Tactical Polymer Grip
  const polyC = makeCanvas(256, 256);
  const pc = polyC.getContext('2d');
  pc.fillStyle = '#505050';
  pc.fillRect(0, 0, 256, 256);
  pc.strokeStyle = '#d8d8d8';
  pc.lineWidth = 2;
  for (let i = -256; i < 512; i += 12) {
    pc.beginPath(); pc.moveTo(i, 0); pc.lineTo(i + 256, 256); pc.stroke();
    pc.beginPath(); pc.moveTo(i + 256, 0); pc.lineTo(i, 256); pc.stroke();
  }
  const polyBumpMap = new THREE.CanvasTexture(polyC);
  polyBumpMap.wrapS = polyBumpMap.wrapT = THREE.RepeatWrapping;
  polyBumpMap.repeat.set(3, 3);

  // 3. Carbon Fiber Weave (Drones & Tactical Parts)
  const cfC = makeCanvas(128, 128);
  const cfc = cfC.getContext('2d');
  cfc.fillStyle = '#5a6270';
  cfc.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 8) {
    for (let x = 0; x < 128; x += 8) {
      const alt = ((x + y) / 8) % 2 === 0;
      cfc.fillStyle = alt ? '#8892a2' : '#4a525e';
      cfc.fillRect(x, y, 7, 7);
      cfc.fillStyle = alt ? '#aeb8c8' : '#636d7c';
      cfc.fillRect(x + 1, y + 1, 5, 2);
    }
  }
  const carbonMap = new THREE.CanvasTexture(cfC);
  carbonMap.colorSpace = THREE.SRGBColorSpace;
  carbonMap.wrapS = carbonMap.wrapT = THREE.RepeatWrapping;
  carbonMap.repeat.set(4, 4);

  // 4. Volumetric Soft Smoke Puff Sprite
  const smokeC = makeCanvas(256, 256);
  const sc = smokeC.getContext('2d');
  const sg = sc.createRadialGradient(128, 128, 10, 128, 128, 120);
  sg.addColorStop(0, 'rgba(220,224,230,0.85)');
  sg.addColorStop(0.35, 'rgba(170,176,184,0.52)');
  sg.addColorStop(0.7, 'rgba(95,100,108,0.18)');
  sg.addColorStop(1, 'rgba(40,42,46,0)');
  sc.fillStyle = sg;
  sc.fillRect(0, 0, 256, 256);
  // Subtle turbulent blotches inside puff
  for (let i = 0; i < 18; i++) {
    const a = rand() * Math.PI * 2;
    const d = rand() * 52;
    const rx = 128 + Math.cos(a) * d, ry = 128 + Math.sin(a) * d;
    const rr = 24 + rand() * 34;
    const bg = sc.createRadialGradient(rx, ry, 2, rx, ry, rr);
    bg.addColorStop(0, 'rgba(240,242,245,0.22)');
    bg.addColorStop(1, 'rgba(240,242,245,0)');
    sc.fillStyle = bg;
    sc.fillRect(rx - rr, ry - rr, rr * 2, rr * 2);
  }
  const smokeTex = new THREE.CanvasTexture(smokeC);
  smokeTex.colorSpace = THREE.SRGBColorSpace;

  // 5. Realistic Tungsten Muzzle Flash Star Sprite
  const flashC = makeCanvas(256, 256);
  const fc = flashC.getContext('2d');
  const fg = fc.createRadialGradient(128, 128, 4, 128, 128, 118);
  fg.addColorStop(0, 'rgba(255,255,245,1)');
  fg.addColorStop(0.18, 'rgba(255,220,130,0.95)');
  fg.addColorStop(0.45, 'rgba(255,132,38,0.52)');
  fg.addColorStop(1, 'rgba(255,60,10,0)');
  fc.fillStyle = fg;
  fc.fillRect(0, 0, 256, 256);
  fc.save();
  fc.translate(128, 128);
  for (let i = 0; i < 6; i++) {
    fc.rotate(Math.PI / 3);
    const sp = fc.createLinearGradient(0, -10, 120, 0);
    sp.addColorStop(0, 'rgba(255,248,210,0.92)');
    sp.addColorStop(0.5, 'rgba(255,165,65,0.45)');
    sp.addColorStop(1, 'rgba(255,90,20,0)');
    fc.fillStyle = sp;
    fc.beginPath();
    fc.moveTo(0, -7);
    fc.lineTo(122, 0);
    fc.lineTo(0, 7);
    fc.closePath();
    fc.fill();
  }
  fc.restore();
  const flashTex = new THREE.CanvasTexture(flashC);
  flashTex.colorSpace = THREE.SRGBColorSpace;

  // 6. Optical Hex Micro-Grid Shield Texture
  const hexC = makeCanvas(512, 512);
  const hc = hexC.getContext('2d');
  hc.clearRect(0, 0, 512, 512);
  const r = 24;
  const dx = r * 1.5;
  const dy = r * Math.sqrt(3);
  hc.strokeStyle = 'rgba(255,255,255,0.65)';
  hc.lineWidth = 1.6;
  for (let row = -1; row < 20; row++) {
    for (let col = -1; col < 18; col++) {
      const cx = col * dx;
      const cy = row * dy + (col % 2 ? dy / 2 : 0);
      hc.beginPath();
      for (let k = 0; k < 6; k++) {
        const ang = (Math.PI / 3) * k;
        const px = cx + r * 0.92 * Math.cos(ang);
        const py = cy + r * 0.92 * Math.sin(ang);
        if (k === 0) hc.moveTo(px, py); else hc.lineTo(px, py);
      }
      hc.closePath();
      hc.stroke();
    }
  }
  const hexTex = new THREE.CanvasTexture(hexC);
  hexTex.wrapS = hexTex.wrapT = THREE.RepeatWrapping;
  hexTex.repeat.set(2.2, 1.5);

  // 7. Holographic Optic Reticle Texture
  const retC = makeCanvas(256, 256);
  const rc = retC.getContext('2d');
  rc.strokeStyle = 'rgba(255,70,50,0.92)';
  rc.lineWidth = 4;
  rc.beginPath();
  rc.arc(128, 128, 56, 0, Math.PI * 2);
  rc.stroke();
  rc.fillStyle = 'rgba(255,95,70,1)';
  rc.beginPath();
  rc.arc(128, 128, 5, 0, Math.PI * 2);
  rc.fill();
  for (const [x1, y1, x2, y2] of [[128,46,128,72],[128,184,128,210],[46,128,72,128],[184,128,210,128]]) {
    rc.beginPath(); rc.moveTo(x1,y1); rc.lineTo(x2,y2); rc.stroke();
  }
  const reticleTex = new THREE.CanvasTexture(retC);
  reticleTex.colorSpace = THREE.SRGBColorSpace;

  return {
    metalMap,
    metalRoughMap,
    metalBumpMap,
    polyBumpMap,
    carbonMap,
    smokeTex,
    flashTex,
    hexTex,
    reticleTex
  };
}

// Converts the actual room background photo into an HDR-like PMREM environment map
// so real windows, warm lamps and walls reflect accurately off gunmetal & drone carbon!
export function applyRoomEnvironment(renderer, scene, imgUrl) {
  return new Promise((resolve) => {
    const loader = new THREE.TextureLoader();
    loader.load(
      imgUrl,
      (tex) => {
        tex.mapping = THREE.EquirectangularReflectionMapping;
        tex.colorSpace = THREE.SRGBColorSpace;
        const pmrem = new THREE.PMREMGenerator(renderer);
        pmrem.compileEquirectangularShader();
        const envRT = pmrem.fromEquirectangular(tex);
        scene.environment = envRT.texture;
        tex.dispose();
        pmrem.dispose();
        resolve(envRT);
      },
      undefined,
      () => resolve(null)
    );
  });
}


// Neutral realistic architectural/daylight PMREM environment map for live camera AR
// Gives metallic weapon surfaces crisp specular reflections without any static room photo
export function applyLiveEnvMap(renderer, scene, tint = 'neutral') {
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  // Upper hemisphere: daylight sky / bright ceiling softbox
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  if (tint === 'warm') {
    grad.addColorStop(0.0, '#fff2dc');
    grad.addColorStop(0.35, '#9e978e');
    grad.addColorStop(0.52, '#3d3935');
    grad.addColorStop(1.0, '#181614');
  } else if (tint === 'stealth') {
    grad.addColorStop(0.0, '#c8e0dc');
    grad.addColorStop(0.35, '#64767a');
    grad.addColorStop(0.52, '#242c30');
    grad.addColorStop(1.0, '#101417');
  } else {
    grad.addColorStop(0.0, '#eef5ff');
    grad.addColorStop(0.35, '#8a95a5');
    grad.addColorStop(0.52, '#34383f');
    grad.addColorStop(1.0, '#16181c');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Soft window / overhead key reflections for crisp gunmetal highlights
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(58, 22, 110, 58);
  ctx.fillStyle = 'rgba(230,242,255,0.65)';
  ctx.fillRect(280, 18, 130, 48);
  ctx.fillStyle = 'rgba(255,235,205,0.35)';
  ctx.fillRect(190, 95, 70, 32);

  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(tex);
  scene.environment = envRT.texture;
  tex.dispose();
  pmrem.dispose();
}


export function createHexShieldTexture(hexColor = '#56c8ff') {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  ctx.strokeStyle = hexColor;
  ctx.lineWidth = 1.6;
  ctx.globalAlpha = 0.65;
  const r = 18;
  const dx = r * 1.5;
  const dy = r * Math.sqrt(3);
  for (let row = -1; row < 12; row++) {
    for (let col = -1; col < 12; col++) {
      const cx = col * dx;
      const cy = row * dy + (col % 2 ? dy / 2 : 0);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        const x = cx + r * Math.cos(a);
        const y = cy + r * Math.sin(a);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.4);
  return tex;
}


export function createMuzzleFlashTexture(colorHex = 0xffb84d) {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const col = new THREE.Color(colorHex);
  const r = Math.round(col.r * 255), g = Math.round(col.g * 255), b = Math.round(col.b * 255);
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 60);
  grad.addColorStop(0.0, 'rgba(255,255,245,1)');
  grad.addColorStop(0.28, `rgba(${r},${g},${b},0.92)`);
  grad.addColorStop(0.65, `rgba(${r},${Math.round(g*0.55)},${Math.round(b*0.2)},0.35)`);
  grad.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function createSmokeTexture() {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0.0, 'rgba(220,224,230,0.85)');
  grad.addColorStop(0.55, 'rgba(180,186,196,0.38)');
  grad.addColorStop(1.0, 'rgba(140,145,155,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

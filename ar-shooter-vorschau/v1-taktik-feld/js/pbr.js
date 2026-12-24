// PROJEKT EX — PBR Texturen & Studio PMREM Environment Map (Three.js)
import * as THREE from '../vendor/three.module.min.js';

function makeCanvas(size, drawFn) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  drawFn(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createPBRTextureSet() {
  const metalColor = makeCanvas(256, (ctx, s) => {
    ctx.fillStyle = '#3c434d';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 2) {
      const v = 56 + Math.floor(Math.random() * 20);
      ctx.fillStyle = `rgb(${v},${v + 4},${v + 10})`;
      ctx.fillRect(0, y, s, 1);
    }
  });
  metalColor.colorSpace = THREE.SRGBColorSpace;

  const metalRough = makeCanvas(256, (ctx, s) => {
    ctx.fillStyle = '#686868';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 1200; i++) {
      const v = 80 + Math.floor(Math.random() * 60);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(Math.random() * s, Math.random() * s, 14, 2);
    }
  });

  const metalBump = makeCanvas(256, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 3) {
      const v = 110 + Math.floor(Math.random() * 35);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, s, 1);
    }
  });

  const carbonTex = makeCanvas(128, (ctx, s) => {
    ctx.fillStyle = '#242a32';
    ctx.fillRect(0, 0, s, s);
    const step = 8;
    for (let y = 0; y < s; y += step) {
      for (let x = 0; x < s; x += step) {
        const alt = ((x + y) / step) % 2 === 0;
        ctx.fillStyle = alt ? '#313946' : '#1b2028';
        ctx.fillRect(x, y, step - 1, step - 1);
      }
    }
  });
  carbonTex.colorSpace = THREE.SRGBColorSpace;
  carbonTex.repeat.set(4, 4);

  return { metalColor, metalRough, metalBump, carbonTex };
}

// Studio PMREM environment map with softbox panels so gunmetal highlights pop realistically
export function createStudioEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x1f2836);

  const panels = [
    { pos: [0, 8, 2], rot: [Math.PI / 2, 0, 0], size: [12, 8], color: 0xffffff },
    { pos: [-7, 4, 4], rot: [0, Math.PI / 3, 0], size: [8, 6], color: 0xdbeafe },
    { pos: [7, 3, 3], rot: [0, -Math.PI / 3, 0], size: [8, 6], color: 0xfff3e0 },
    { pos: [0, 3, -7], rot: [0, 0, 0], size: [12, 6], color: 0x94a3b8 },
    { pos: [0, -6, 0], rot: [-Math.PI / 2, 0, 0], size: [14, 14], color: 0x2b3340 }
  ];

  for (const p of panels) {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(p.size[0], p.size[1]),
      new THREE.MeshBasicMaterial({ color: p.color, side: THREE.DoubleSide })
    );
    mesh.position.set(...p.pos);
    mesh.rotation.set(...p.rot);
    envScene.add(mesh);
  }

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

export function createMuzzleFlashTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  const rad = g.createRadialGradient(128, 128, 4, 128, 128, 122);
  rad.addColorStop(0, 'rgba(255,255,245,1)');
  rad.addColorStop(0.22, 'rgba(255,215,120,0.92)');
  rad.addColorStop(0.55, 'rgba(255,130,30,0.45)');
  rad.addColorStop(1, 'rgba(255,80,0,0)');
  g.fillStyle = rad;
  g.fillRect(0, 0, 256, 256);

  // Star spikes
  g.save();
  g.translate(128, 128);
  g.fillStyle = 'rgba(255,240,190,0.8)';
  for (let i = 0; i < 6; i++) {
    g.rotate(Math.PI / 3);
    g.beginPath();
    g.moveTo(0, -10);
    g.lineTo(118, 0);
    g.lineTo(0, 10);
    g.closePath();
    g.fill();
  }
  g.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSmokeTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const rad = g.createRadialGradient(64, 64, 8, 64, 64, 62);
  rad.addColorStop(0, 'rgba(255,220,160,0.88)');
  rad.addColorStop(0.45, 'rgba(180,150,120,0.42)');
  rad.addColorStop(1, 'rgba(40,40,45,0)');
  g.fillStyle = rad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHexShieldTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  g.lineWidth = 2;
  const r = 22;
  const dx = r * 1.5;
  const dy = r * Math.sqrt(3);
  for (let row = -1; row < 9; row++) {
    for (let col = -1; col < 10; col++) {
      const cx = col * dx;
      const cy = row * dy + (col % 2 ? dy / 2 : 0);
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        const px = cx + r * Math.cos(a);
        const py = cy + r * Math.sin(a);
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

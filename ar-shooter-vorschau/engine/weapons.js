import * as THREE from '../vendor/three.module.min.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';

const gltfLoader = new GLTFLoader();
const texLoader = new THREE.TextureLoader();
const modelCache = new Map();

function loadTex(url, isColor = false) {
  const t = texLoader.load(url);
  t.flipY = false;
  if (isColor) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export const WEAPON_SPECS = {
  m4a1: {
    id: 'm4a1', name: 'M4A1 KARABINER', short: 'M4A1',
    ammo: 30, mag: 30, magSize: 30, fireRate: 115, fireRateMs: 115, recoil: 0.042, spread: 0.012,
    muzzleColor: 0xffb85c, damage: 28, auto: true,
    sound: { freq: 155, dur: 0.085, noise: 0.55 }
  },
  shotgun: {
    id: 'shotgun', name: 'M870 SCHROTFLINTE', short: 'M870',
    ammo: 8, mag: 8, magSize: 8, fireRate: 560, fireRateMs: 560, recoil: 0.115, spread: 0.045,
    muzzleColor: 0xff9838, damage: 72, pellets: 6, auto: false,
    sound: { freq: 92, dur: 0.17, noise: 0.85 }
  },
  glock: {
    id: 'glock', name: 'GLOCK 17 TAKTISCH', short: 'G17',
    ammo: 17, mag: 17, magSize: 17, fireRate: 210, fireRateMs: 210, recoil: 0.055, spread: 0.01,
    muzzleColor: 0xffc86b, damage: 34, auto: false,
    sound: { freq: 210, dur: 0.075, noise: 0.45 }
  },
  ak47: {
    id: 'ak47', name: 'AK-47 STURMGEWEHR', short: 'AK-47',
    ammo: 30, mag: 30, magSize: 30, fireRate: 125, fireRateMs: 125, recoil: 0.058, spread: 0.015,
    muzzleColor: 0xffa040, damage: 36, auto: true,
    sound: { freq: 130, dur: 0.1, noise: 0.65 }
  },
  sniper: {
    id: 'sniper', name: 'M24 SCHARFSCHÜTZE', short: 'M24',
    ammo: 6, mag: 6, magSize: 6, fireRate: 850, fireRateMs: 850, recoil: 0.13, spread: 0.002,
    muzzleColor: 0xffe0a0, damage: 115, auto: false,
    sound: { freq: 105, dur: 0.21, noise: 0.78 }
  },
  cryo: {
    id: 'cryo', name: 'KRYO-M4 PROTOTYP', short: 'KRYO-M4',
    ammo: 20, mag: 20, magSize: 20, fireRate: 185, fireRateMs: 185, recoil: 0.036, spread: 0.008,
    muzzleColor: 0x7ae8ff, damage: 26, cryo: true, freezes: true, auto: true,
    sound: { freq: 420, dur: 0.11, noise: 0.3 }
  },
  emp: {
    id: 'emp', name: 'EMP-AK IMPULS', short: 'EMP-AK',
    ammo: 24, mag: 24, magSize: 24, fireRate: 155, fireRateMs: 155, recoil: 0.045, spread: 0.011,
    muzzleColor: 0x6ef2c4, damage: 32, emp: true, auto: true,
    sound: { freq: 290, dur: 0.1, noise: 0.35 }
  }
};

// Target orientation for every FPS weapon:
//   -Z = barrel pointing forward into the room
//   +Y = top rail / sights pointing up
//   +Z = stock / grip closer to the viewer
const MODEL_CONFIG = {
  m4a1: {
    url: './models/m4a1/m4a1.glb',
    targetLen: 0.80,
    rot: [0, 0, 0],
    offset: [0.0, 0.01, 0.02],
    muzzle: [0, 0.055, -0.46],
    makeMat: () => new THREE.MeshStandardMaterial({
      map: loadTex('./models/m4a1/baseColor.png', true),
      normalMap: loadTex('./models/m4a1/normal.png'),
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: loadTex('./models/m4a1/roughness.png'),
      metalnessMap: loadTex('./models/m4a1/metallic.png'),
      color: new THREE.Color(0x8c9096),
      metalness: 0.88,
      roughness: 0.88,
      envMapIntensity: 1.05
    })
  },
  cryo: {
    url: './models/m4a1/m4a1.glb',
    targetLen: 0.80,
    rot: [0, 0, 0],
    offset: [0.0, 0.01, 0.02],
    muzzle: [0, 0.055, -0.46],
    makeMat: () => new THREE.MeshStandardMaterial({
      map: loadTex('./models/m4a1/baseColor.png', true),
      normalMap: loadTex('./models/m4a1/normal.png'),
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: loadTex('./models/m4a1/roughness.png'),
      metalnessMap: loadTex('./models/m4a1/metallic.png'),
      color: new THREE.Color(0x7c8e96),
      metalness: 0.90,
      roughness: 0.82,
      envMapIntensity: 1.10
    })
  },
  sniper: {
    url: './models/sniper/sniper_rifle.glb',
    targetLen: 0.90,
    rot: [0, 0, 0],
    offset: [0.0, 0.02, 0.02],
    muzzle: [0, 0.035, -0.50],
    makeMat: () => {
      const orm = loadTex('./models/sniper/orm.png');
      return new THREE.MeshStandardMaterial({
        map: loadTex('./models/sniper/baseColor.png', true),
        normalMap: loadTex('./models/sniper/normal.png'),
        normalScale: new THREE.Vector2(1.1, 1.1),
        roughnessMap: orm,
        metalnessMap: orm,
        aoMap: orm,
        color: new THREE.Color(0x9a9c96),
        metalness: 0.85,
        roughness: 0.95,
        envMapIntensity: 1.05
      });
    }
  },
  shotgun: {
    url: './models/shotgun/870_shotgun.glb',
    targetLen: 0.78,
    rot: [0, 0, 0],
    offset: [0.0, -0.01, 0.05],
    muzzle: [0, 0.04, -0.44],
    makeMat: (_origMat, pbr) => new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x282d34),
      map: pbr ? pbr.metalColor : null,
      roughnessMap: pbr ? pbr.metalRough : null,
      bumpMap: pbr ? pbr.metalBump : null,
      bumpScale: 0.004,
      metalness: 0.85,
      roughness: 0.50,
      envMapIntensity: 1.05
    })
  },
  glock: {
    url: './models/glock/glock_17.glb',
    targetLen: 0.28,
    rot: [0, 0, 0],
    offset: [0.0, 0.01, 0.04],
    muzzle: [0, 0.045, -0.18],
    makeMat: () => new THREE.MeshStandardMaterial({
      map: loadTex('./models/glock/baseColor.png', true),
      roughnessMap: loadTex('./models/glock/roughness.png'),
      color: new THREE.Color(0xd4d8de),
      metalness: 0.65,
      roughness: 0.45,
      envMapIntensity: 1.55
    })
  },
  ak47: {
    url: './models/ak47/ak.glb',
    targetLen: 0.82,
    rot: [0, 0, 0],
    offset: [0.0, 0.01, 0.02],
    muzzle: [0, 0.04, -0.46],
    makeMat: () => new THREE.MeshStandardMaterial({
      map: loadTex('./models/ak47/baseColor.png', true),
      normalMap: loadTex('./models/ak47/normal.png'),
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: loadTex('./models/ak47/roughness.png'),
      metalnessMap: loadTex('./models/ak47/metallic.png'),
      color: new THREE.Color(0xa6a29c),
      metalness: 0.85,
      roughness: 0.88,
      envMapIntensity: 1.05
    })
  },
  emp: {
    url: './models/ak47/ak.glb',
    targetLen: 0.82,
    rot: [0, 0, 0],
    offset: [0.0, 0.01, 0.02],
    muzzle: [0, 0.04, -0.46],
    makeMat: () => new THREE.MeshStandardMaterial({
      map: loadTex('./models/ak47/baseColor.png', true),
      normalMap: loadTex('./models/ak47/normal.png'),
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: loadTex('./models/ak47/roughness.png'),
      metalnessMap: loadTex('./models/ak47/metallic.png'),
      color: new THREE.Color(0x889e96),
      metalness: 0.88,
      roughness: 0.84,
      envMapIntensity: 1.10
    })
  }
};

function loadRawGLB(url) {
  if (!modelCache.has(url)) {
    modelCache.set(url, new Promise((resolve, reject) => {
      gltfLoader.load(url, (gltf) => resolve(gltf.scene), undefined, reject);
    }));
  }
  return modelCache.get(url).then((scene) => scene.clone(true));
}

export async function loadWeaponModel(id, pbr = null) {
  const cfg = MODEL_CONFIG[id] || MODEL_CONFIG.m4a1;
  const raw = await loadRawGLB(cfg.url);

  const sharedMat = cfg.makeMat ? cfg.makeMat(null, pbr) : null;
  raw.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      if (id === 'shotgun') {
        child.material = cfg.makeMat(child.material, pbr);
      } else if (sharedMat) {
        child.material = sharedMat;
      }
    }
  });

  const inner = new THREE.Group();
  inner.add(raw);
  const box = new THREE.Box3().setFromObject(raw);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const scale = cfg.targetLen / maxDim;
  raw.position.sub(center);
  inner.scale.setScalar(scale);

  const holder = new THREE.Group();
  holder.add(inner);
  holder.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
  holder.position.set(cfg.offset[0], cfg.offset[1], cfg.offset[2]);

  const root = new THREE.Group();
  root.add(holder);

  const muzzle = new THREE.Object3D();
  muzzle.position.set(cfg.muzzle[0], cfg.muzzle[1], cfg.muzzle[2]);
  root.add(muzzle);

  return { root, group: root, muzzle, spec: WEAPON_SPECS[id] || WEAPON_SPECS.m4a1 };
}

function makeRotorBlurTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const rad = g.createRadialGradient(64, 64, 8, 64, 64, 60);
  rad.addColorStop(0, 'rgba(30,34,40,0.65)');
  rad.addColorStop(0.25, 'rgba(55,62,72,0.22)');
  rad.addColorStop(0.82, 'rgba(40,46,54,0.34)');
  rad.addColorStop(0.95, 'rgba(90,100,115,0.28)');
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rad;
  g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(20,24,28,0.45)';
  g.lineWidth = 10;
  g.beginPath(); g.moveTo(14, 64); g.lineTo(114, 64); g.stroke();
  g.strokeStyle = 'rgba(200,215,235,0.18)';
  g.lineWidth = 4;
  g.beginPath(); g.moveTo(64, 16); g.lineTo(64, 112); g.stroke();
  return new THREE.CanvasTexture(c);
}

function makeSoftShadowTex() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const rad = g.createRadialGradient(64, 64, 6, 64, 64, 60);
  rad.addColorStop(0, 'rgba(0,0,0,0.42)');
  rad.addColorStop(0.5, 'rgba(0,0,0,0.18)');
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export async function loadDroneTemplate(pbr) {
  const raw = await loadRawGLB('./models/drone/quadcopter.glb');
  const droneMat = new THREE.MeshPhysicalMaterial({
    color: 0x262b32,
    map: pbr.carbonTex,
    roughness: 0.38,
    metalness: 0.62,
    clearcoat: 0.45,
    clearcoatRoughness: 0.25,
    envMapIntensity: 1.15
  });
  raw.traverse((child) => {
    if (child.isMesh) {
      child.material = droneMat;
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  const box = new THREE.Box3().setFromObject(raw);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const scale = 0.64 / maxDim;
  raw.position.sub(center);

  const g = new THREE.Group();
  const holder = new THREE.Group();
  holder.add(raw);
  holder.scale.setScalar(scale);
  g.add(holder);

  const rotorTex = makeRotorBlurTexture();
  const rotorMat = new THREE.MeshBasicMaterial({
    map: rotorTex, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide
  });
  const armOffset = 0.215;
  const rotorCoords = [
    [-armOffset, 0.035, -armOffset],
    [ armOffset, 0.035, -armOffset],
    [-armOffset, 0.035,  armOffset],
    [ armOffset, 0.035,  armOffset]
  ];
  for (const [rx, ry, rz] of rotorCoords) {
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(0.20, 0.20), rotorMat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(rx, ry, rz);
    disc.name = 'rotor_disc';
    g.add(disc);
  }

  // Soft depth/ambient shadow beneath drone for realistic room separation
  const shadowSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeSoftShadowTex(),
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    })
  );
  shadowSprite.position.set(0, -0.14, -0.05);
  shadowSprite.scale.set(0.86, 0.34, 1);
  g.add(shadowSprite);

  // Small crisp LED status indicator on front chassis
  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.014, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xff4d4d })
  );
  led.position.set(0, 0.025, 0.12);
  g.add(led);

  return g;
}

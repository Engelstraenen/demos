// PROJEKT EX — 3D-Waffen & Quadrocopter-Drohne (GLB + kalibrierte PBR-Materialien)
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

export const WEAPON_LIST = ['m4a1', 'shotgun', 'glock', 'ak47'];

export const WEAPON_SPECS = {
  m4a1: {
    id: 'm4a1',
    name: 'M4A1 Sturmgewehr',
    short: 'M4A1',
    magSize: 30,
    maxReserve: 90,
    fireRateMs: 110,
    reloadMs: 1250,
    recoil: 0.044,
    spread: 0.012,
    damage: 26,
    auto: true,
    pellets: 1,
    muzzleColor: 0xffc062,
    desc: 'Dauerfeuer · Präzise'
  },
  shotgun: {
    id: 'shotgun',
    name: 'Schrotflinte M870',
    short: 'M870',
    magSize: 6,
    maxReserve: 24,
    fireRateMs: 620,
    reloadMs: 1550,
    recoil: 0.115,
    spread: 0.055,
    damage: 68,
    auto: false,
    pellets: 6,
    muzzleColor: 0xff9b3c,
    desc: 'Streuschuss · Nahkampf'
  },
  glock: {
    id: 'glock',
    name: 'Glock 17 Taktisch',
    short: 'G17',
    magSize: 17,
    maxReserve: 68,
    fireRateMs: 175,
    reloadMs: 950,
    recoil: 0.052,
    spread: 0.009,
    damage: 30,
    auto: false,
    pellets: 1,
    muzzleColor: 0xffd078,
    desc: 'Schnell · Mobil'
  },
  ak47: {
    id: 'ak47',
    name: 'AK-47 Sturmgewehr',
    short: 'AK-47',
    magSize: 30,
    maxReserve: 90,
    fireRateMs: 135,
    reloadMs: 1400,
    recoil: 0.062,
    spread: 0.016,
    damage: 35,
    auto: true,
    pellets: 1,
    muzzleColor: 0xffa642,
    desc: 'Hohe Durchschlagskraft'
  }
};

// Calibrated dark satin gunmetal with readable studio reflections (no crushed black silhouette)
const MODEL_CONFIG = {
  m4a1: {
    url: './models/m4a1/m4a1.glb',
    targetLen: 0.80,
    rot: [0, 0, 0],
    offset: [0.0, 0.01, 0.02],
    muzzle: [0, 0.055, -0.45],
    makeMat: () => new THREE.MeshStandardMaterial({
      map: loadTex('./models/m4a1/baseColor.png', true),
      normalMap: loadTex('./models/m4a1/normal.png'),
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughnessMap: loadTex('./models/m4a1/roughness.png'),
      metalnessMap: loadTex('./models/m4a1/metallic.png'),
      color: new THREE.Color(0xc4cad4),
      metalness: 0.72,
      roughness: 0.56,
      envMapIntensity: 1.65
    })
  },
  shotgun: {
    url: './models/shotgun/870_shotgun.glb',
    targetLen: 0.78,
    rot: [0, 0, 0],
    offset: [0.0, -0.01, 0.05],
    muzzle: [0, 0.04, -0.44],
    makeMat: (_origMat, pbr) => new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x505966),
      map: pbr ? pbr.metalColor : null,
      roughnessMap: pbr ? pbr.metalRough : null,
      bumpMap: pbr ? pbr.metalBump : null,
      bumpScale: 0.005,
      metalness: 0.76,
      roughness: 0.42,
      envMapIntensity: 1.65
    })
  },
  glock: {
    url: './models/glock/glock_17.glb',
    targetLen: 0.29,
    rot: [0, 0, 0],
    offset: [0.0, 0.01, 0.04],
    muzzle: [0, 0.045, -0.18],
    makeMat: () => new THREE.MeshStandardMaterial({
      map: loadTex('./models/glock/baseColor.png', true),
      roughnessMap: loadTex('./models/glock/roughness.png'),
      color: new THREE.Color(0xdde2ea),
      metalness: 0.58,
      roughness: 0.40,
      envMapIntensity: 1.75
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
      normalScale: new THREE.Vector2(1.2, 1.2),
      roughnessMap: loadTex('./models/ak47/roughness.png'),
      metalnessMap: loadTex('./models/ak47/metallic.png'),
      color: new THREE.Color(0xcfc8be),
      metalness: 0.68,
      roughness: 0.58,
      envMapIntensity: 1.6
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
      child.castShadow = false;
      child.receiveShadow = false;
      child.material = id === 'shotgun' ? cfg.makeMat(child.material, pbr) : sharedMat;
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
  raw.position.sub(center);
  inner.scale.setScalar(cfg.targetLen / maxDim);

  const holder = new THREE.Group();
  holder.add(inner);
  holder.rotation.set(...cfg.rot);
  holder.position.set(...cfg.offset);

  const root = new THREE.Group();
  root.add(holder);

  const muzzle = new THREE.Object3D();
  muzzle.position.set(...cfg.muzzle);
  root.add(muzzle);

  return { root, muzzle, spec: WEAPON_SPECS[id] || WEAPON_SPECS.m4a1 };
}

function makeRotorBlurTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const rad = g.createRadialGradient(64, 64, 6, 64, 64, 60);
  rad.addColorStop(0, 'rgba(180,210,240,0.55)');
  rad.addColorStop(0.35, 'rgba(56,189,248,0.22)');
  rad.addColorStop(0.85, 'rgba(148,163,184,0.35)');
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rad;
  g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(226,232,240,0.55)';
  g.lineWidth = 6;
  g.beginPath(); g.moveTo(16, 64); g.lineTo(112, 64); g.stroke();
  return new THREE.CanvasTexture(c);
}

// Crisp 3D Quadcopter with lit satin carbon chassis, 4 spinning rotors & nav LEDs
export async function loadDroneModel(pbr) {
  const raw = await loadRawGLB('./models/drone/quadcopter.glb');
  const droneMat = new THREE.MeshPhysicalMaterial({
    color: 0x475569,
    map: pbr ? pbr.carbonTex : null,
    roughness: 0.34,
    metalness: 0.65,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.7
  });
  raw.traverse((child) => {
    if (child.isMesh) child.material = droneMat;
  });

  const box = new THREE.Box3().setFromObject(raw);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  raw.position.sub(center);

  const g = new THREE.Group();
  const holder = new THREE.Group();
  holder.add(raw);
  holder.scale.setScalar(0.55 / maxDim);
  g.add(holder);

  const rotorTex = makeRotorBlurTexture();
  const rotorMat = new THREE.MeshBasicMaterial({
    map: rotorTex, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide
  });
  const arm = 0.185;
  const rotors = [
    [-arm, 0.032, -arm, 0x22c55e],
    [ arm, 0.032, -arm, 0x22c55e],
    [-arm, 0.032,  arm, 0xef4444],
    [ arm, 0.032,  arm, 0xef4444]
  ];
  for (const [rx, ry, rz, ledCol] of rotors) {
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.18), rotorMat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(rx, ry, rz);
    disc.name = 'rotor_disc';
    g.add(disc);

    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.013, 10, 10),
      new THREE.MeshBasicMaterial({ color: ledCol })
    );
    led.position.set(rx * 0.92, ry - 0.018, rz * 0.92);
    g.add(led);
  }

  return g;
}

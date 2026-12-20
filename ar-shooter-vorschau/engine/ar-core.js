// Photorealistic Three.js GLB AR Shooter Engine for PROJEKT EX First Frames
import * as THREE from '../vendor/three.module.min.js';
import { createPBRTextureSet, applyRoomEnvironment } from './pbr-textures.js';
import { loadWeaponModel, loadDroneTemplate, WEAPON_SPECS } from './weapons.js';

export function initARShooter(config) {
  const {
    container,
    bgImg,
    videoEl,
    roomUrl,
    lighting,
    weapons,
    shieldType,
    grenadeType,
    onStateChange,
    onEventToast,
    onDroneProjections
  } = config;

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth || 844, container.clientHeight || 390);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = lighting.exposure ?? 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, (container.clientWidth || 844) / (container.clientHeight || 390), 0.05, 60);
  camera.position.set(0, 0, 0);
  scene.add(camera);

  const pbr = createPBRTextureSet();
  applyRoomEnvironment(renderer, scene, roomUrl);

  // Room-matched lighting + soft camera fill so real PBR normal/metallic maps pop
  const hemi = new THREE.HemisphereLight(lighting.sky, lighting.ground, lighting.hemiIntensity);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(lighting.keyColor, lighting.keyIntensity);
  keyLight.position.set(...lighting.keyPos);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(lighting.rimColor, lighting.rimIntensity);
  rimLight.position.set(...lighting.rimPos);
  scene.add(rimLight);

  const camFillLight = new THREE.DirectionalLight(lighting.keyColor || 0xfff6ea, 0.58);
  camFillLight.position.set(-1.0, 1.5, 1.8);
  camera.add(camFillLight);

  const camRimLight = new THREE.DirectionalLight(lighting.rimColor || 0xffe8cc, 0.72);
  camRimLight.position.set(1.6, 1.1, -0.4);
  camera.add(camRimLight);

  const weaponKeyLight = new THREE.PointLight(lighting.keyColor || 0xfff4e4, 0.38, 2.0, 1.6);
  weaponKeyLight.position.set(0.08, 0.16, -0.30);
  camera.add(weaponKeyLight);

  const muzzleLight = new THREE.PointLight(0xffb454, 0, 4.5, 2);
  muzzleLight.position.set(0.24, -0.06, -0.85);
  camera.add(muzzleLight);

  // Classic FPS hip-fire weapon rig: lower-right, barrel angled forward toward center crosshair
  const weaponRig = new THREE.Group();
  const baseWeaponPos = new THREE.Vector3(0.25, -0.175, -0.46);
  const adsWeaponPos = new THREE.Vector3(0.0, -0.115, -0.38);
  weaponRig.position.copy(baseWeaponPos);
  weaponRig.rotation.set(0.03, 0.17, -0.015);
  camera.add(weaponRig);

  let currentWeaponIdx = 0;
  let weaponObj = null;
  let weaponLoadSeq = 0;
  let muzzleFlashSprite = null;
  let recoilZ = 0;
  let recoilPitch = 0;
  let equipDip = 0;

  const state = {
    weaponId: weapons[0],
    weaponName: WEAPON_SPECS[weapons[0]].name,
    weaponShort: WEAPON_SPECS[weapons[0]].short,
    ammo: WEAPON_SPECS[weapons[0]].mag,
    maxAmmo: WEAPON_SPECS[weapons[0]].mag,
    grenades: 3,
    hp: 170,
    maxHp: 170,
    shieldActive: false,
    ads: false,
    bulletTime: false,
    portalActive: false,
    coverActive: false,
    hackedCount: 0,
    kills: 0,
    soundOn: false,
    cameraLive: false
  };

  let audioCtx = null;
  function playTone(type) {
    if (!state.soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      if (type === 'shoot') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.09);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      } else if (type === 'boom') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(95, now);
        osc.frequency.exponentialRampToValueAtTime(22, now + 0.42);
        gain.gain.setValueAtTime(0.32, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(type === 'hack' ? 520 : 280, now);
        osc.frequency.exponentialRampToValueAtTime(type === 'hack' ? 880 : 420, now + 0.16);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      }
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.46);
    } catch (_) {}
  }

  async function equipWeapon(idx, animateDip = true) {
    currentWeaponIdx = ((idx % weapons.length) + weapons.length) % weapons.length;
    const id = weapons[currentWeaponIdx];
    const spec = WEAPON_SPECS[id] || WEAPON_SPECS.m4a1;
    const seq = ++weaponLoadSeq;

    state.weaponId = id;
    state.weaponName = spec.name;
    state.weaponShort = spec.short;
    state.ammo = spec.mag;
    state.maxAmmo = spec.mag;
    emitState();

    const loaded = await loadWeaponModel(id, pbr);
    if (seq !== weaponLoadSeq) return;
    if (weaponObj) weaponRig.remove(weaponObj.root);
    weaponObj = loaded;
    weaponRig.add(weaponObj.root);

    muzzleFlashSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: pbr.flashTex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    muzzleFlashSprite.scale.set(0.32, 0.32, 1);
    weaponObj.muzzle.add(muzzleFlashSprite);

    equipDip = animateDip ? 0.055 : 0;
  }

  // Real 3D Quadcopter Drones (loaded from quadcopter.glb + optical sensor eye + ice shell)
  const iceShellMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd, roughness: 0.14, metalness: 0.05,
    transmission: 0.65, transparent: true, opacity: 0.72, ior: 1.31
  });
  const drones = [];
  const droneSeeds = [
    { x: -1.35, y: 0.38, z: -3.8, phase: 0.2, name: 'DROHNE A1' },
    { x: -0.05, y: 0.12, z: -3.0, phase: 2.1, name: 'DROHNE B2' },
    { x: 1.18,  y: 0.48, z: -4.0, phase: 4.0, name: 'DROHNE C3' }
  ];

  loadDroneTemplate(pbr).then((template) => {
    droneSeeds.forEach((seed, index) => {
      const g = new THREE.Group();
      g.position.set(seed.x, seed.y, seed.z);

      const meshClone = template.clone(true);
      // Slight tactical pitch forward toward player so top frame & rotors show realistic depth
      meshClone.rotation.x = 0.36;
      meshClone.rotation.y = (index - 1) * 0.28;
      g.add(meshClone);

      // Subtle under-chassis optical camera sensor eye
      const eyeMat = new THREE.MeshStandardMaterial({
        color: 0xff3b30, emissive: 0xff2a1f, emissiveIntensity: 2.2, roughness: 0.15
      });
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 12), eyeMat);
      eye.position.set(0, -0.045, 0.14);
      g.add(eye);

      const ice = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 0), iceShellMat);
      ice.visible = false;
      g.add(ice);

      scene.add(g);
      drones.push({
        index, name: seed.name, group: g, meshClone,
        basePos: new THREE.Vector3(seed.x, seed.y, seed.z),
        phase: seed.phase, hp: 100, maxHp: 100,
        eyeMat, ice, hitFlash: 0,
        frozenTimer: 0, empTimer: 0, hacked: false, respawnTimer: 0
      });
    });
  });

  // Curved Hex Optical Shield
  const shieldColor = shieldType === 'aegis' ? 0xf59e0b : shieldType === 'holo' ? 0x10b981 : 0x38bdf8;
  const shieldGroup = new THREE.Group();
  const shieldGeo = new THREE.SphereGeometry(1.05, 36, 22, -Math.PI * 0.24, Math.PI * 0.48, Math.PI * 0.36, Math.PI * 0.28);
  const shieldMat = new THREE.MeshPhysicalMaterial({
    color: shieldColor, emissive: shieldColor, emissiveIntensity: 0.42,
    alphaMap: pbr.hexTex, transparent: true, opacity: 0,
    roughness: 0.12, metalness: 0.15, side: THREE.DoubleSide, depthWrite: false
  });
  const shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
  shieldMesh.rotation.y = Math.PI;
  shieldGroup.add(shieldMesh);

  const shieldRimMat = new THREE.MeshBasicMaterial({
    color: shieldColor, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const shieldRim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.006, 8, 48, Math.PI * 1.15), shieldRimMat);
  shieldRim.position.set(0, -0.02, -0.95);
  shieldRim.rotation.z = -Math.PI * 0.08;
  shieldGroup.add(shieldRim);
  camera.add(shieldGroup);

  // V1 LiDAR Furniture Cover
  const coverGroup = new THREE.Group();
  coverGroup.visible = false;
  const coverBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.52, 0.08),
    new THREE.MeshPhysicalMaterial({
      color: 0x334155, map: pbr.carbonMap, emissive: 0x38bdf8, emissiveIntensity: 0.18,
      transparent: true, opacity: 0.84, roughness: 0.3, metalness: 0.72
    })
  );
  coverBase.position.set(0, -0.58, -1.65);
  const coverGrid = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 2.2, 16, 10),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.3 })
  );
  coverGrid.rotation.x = -Math.PI / 2;
  coverGrid.position.set(0, -0.85, -2.2);
  coverGroup.add(coverBase, coverGrid);
  scene.add(coverGroup);

  // V2 Spatial Wall Portal
  const portalGroup = new THREE.Group();
  portalGroup.position.set(-1.75, 0.22, -3.1);
  portalGroup.rotation.y = 0.52;
  portalGroup.visible = false;
  const portalRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.032, 14, 48),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 2.2, roughness: 0.2 })
  );
  const portalCore = new THREE.Mesh(
    new THREE.CircleGeometry(0.43, 36),
    new THREE.MeshBasicMaterial({ color: 0x0c1929, transparent: true, opacity: 0.86, side: THREE.DoubleSide })
  );
  const portalSwirl = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.42, 32),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })
  );
  portalSwirl.position.z = 0.01;
  portalGroup.add(portalRing, portalCore, portalSwirl);
  scene.add(portalGroup);

  // V3 Holo-Köder Decoy
  const decoyGroup = new THREE.Group();
  decoyGroup.position.set(-1.25, -0.45, -2.35);
  decoyGroup.visible = false;
  const holoMat = new THREE.MeshBasicMaterial({ color: 0x34d399, wireframe: true, transparent: true, opacity: 0.58, blending: THREE.AdditiveBlending });
  const holoBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.46, 6, 12), holoMat);
  holoBody.position.y = 0.35;
  const holoHead = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), holoMat);
  holoHead.position.y = 0.78;
  const holoBaseRing = new THREE.Mesh(
    new THREE.RingGeometry(0.24, 0.28, 28),
    new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })
  );
  holoBaseRing.rotation.x = -Math.PI / 2;
  decoyGroup.add(holoBody, holoHead, holoBaseRing);
  scene.add(decoyGroup);

  const activeFX = [];
  const activeGrenades = [];
  let flashTimer = 0;
  let shakeIntensity = 0;
  let hitStopTimer = 0;
  let enemyFireCooldown = 2.6;
  let lastShotTime = 0;

  function spawnTracer(from, to, colorHex = 0xffe49e, duration = 0.14) {
    const dir = new THREE.Vector3().subVectors(to, from);
    const geo = new THREE.CylinderGeometry(0.008, 0.008, dir.length(), 6);
    geo.rotateX(Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(from).addScaledVector(dir, 0.5);
    mesh.lookAt(to);
    scene.add(mesh);
    activeFX.push({ mesh, life: duration, maxLife: duration, type: 'tracer' });
  }

  function spawnSmokeBurst(pos, count = 8, scale = 0.65, dark = false) {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({ map: pbr.smokeTex, color: dark ? 0x3b3f46 : 0xcbd5e1, transparent: true, opacity: dark ? 0.65 : 0.34, depthWrite: false });
      const sp = new THREE.Sprite(mat);
      sp.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.25, (Math.random() - 0.5) * 0.3));
      const s0 = scale * (0.55 + Math.random() * 0.6);
      sp.scale.set(s0, s0, 1);
      scene.add(sp);
      activeFX.push({
        mesh: sp,
        vel: new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.35 + Math.random() * 0.55, (Math.random() - 0.5) * 0.6),
        life: 0.9 + Math.random() * 0.5, maxLife: 1.4, type: 'smoke'
      });
    }
  }

  function spawnSparks(pos, colorHex = 0xffb347, count = 14) {
    const geo = new THREE.BoxGeometry(0.018, 0.018, 0.06);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 1, blending: THREE.AdditiveBlending });
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(pos);
      scene.add(m);
      activeFX.push({
        mesh: m,
        vel: new THREE.Vector3((Math.random() - 0.5) * 3.6, (Math.random() - 0.2) * 2.8, (Math.random() - 0.5) * 3.6),
        life: 0.35 + Math.random() * 0.3, maxLife: 0.65, type: 'spark'
      });
    }
  }

  function spawnShockwave(pos, colorHex = 0xffa94d, maxRadius = 2.4) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.08, 0.16, 36),
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
    );
    ring.position.copy(pos);
    ring.lookAt(camera.position);
    scene.add(ring);
    activeFX.push({ mesh: ring, life: 0.42, maxLife: 0.42, maxRadius, type: 'ring' });
  }

  function spawnShellCasing() {
    const shell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, 0.026, 8),
      new THREE.MeshStandardMaterial({ color: 0xd4a84f, metalness: 0.92, roughness: 0.22 })
    );
    const p = new THREE.Vector3(0.26, -0.11, -0.45).applyMatrix4(camera.matrixWorld);
    shell.position.copy(p);
    scene.add(shell);
    activeFX.push({
      mesh: shell,
      vel: new THREE.Vector3(0.95 + Math.random() * 0.35, 0.7 + Math.random() * 0.3, 0.2),
      life: 0.7, maxLife: 0.7, type: 'shell'
    });
  }

  function damageDrone(d, amount, { cryo = false, emp = false } = {}) {
    if (d.respawnTimer > 0) return;
    d.hp = Math.max(0, d.hp - amount);
    d.hitFlash = 0.14;
    if (cryo) { d.frozenTimer = 4.5; d.ice.visible = true; }
    if (emp) { d.empTimer = 4.0; }
    spawnSparks(d.group.position, cryo ? 0x7dd3fc : emp ? 0x34d399 : 0xffb347, 12);
    if (d.hp <= 0) {
      state.kills++;
      spawnSmokeBurst(d.group.position, 10, 0.8, true);
      spawnShockwave(d.group.position, 0xff922b, 1.4);
      d.group.visible = false;
      d.respawnTimer = 3.2;
      if (onEventToast) onEventToast(`ZIEL AUSGESCHALTET · ${d.name}`);
    }
    emitState();
  }

  function fireWeapon(targetDrone = null) {
    if (!weaponObj) return;
    const now = performance.now();
    const spec = weaponObj.spec;
    if (now - lastShotTime < spec.fireRateMs) return;
    if (state.ammo <= 0) { reloadWeapon(); return; }
    lastShotTime = now;
    state.ammo--;
    recoilZ = spec.recoilZ;
    recoilPitch = spec.recoilPitch;
    flashTimer = 0.055;
    muzzleLight.intensity = spec.cryo ? 3.5 : 5.5;
    muzzleLight.color.setHex(spec.cryo ? 0x7dd3fc : 0xffb347);
    if (muzzleFlashSprite) {
      muzzleFlashSprite.material.opacity = 0.96;
      muzzleFlashSprite.material.color.setHex(spec.cryo ? 0x7dd3fc : 0xffffff);
      muzzleFlashSprite.material.rotation = Math.random() * Math.PI;
    }
    if (!reducedMotion) shakeIntensity = Math.min(0.03, spec.recoilZ * 0.24);
    playTone('shoot');

    const muzzlePos = new THREE.Vector3();
    weaponObj.muzzle.getWorldPosition(muzzlePos);
    spawnSmokeBurst(muzzlePos, 2, 0.16, false);
    if (!spec.cryo) spawnShellCasing();

    const liveEnemies = drones.filter(d => d.respawnTimer <= 0 && !d.hacked);
    const chosen = targetDrone || liveEnemies.sort((a, b) => a.group.position.distanceTo(new THREE.Vector3(0, 0.2, -3.5)) - b.group.position.distanceTo(new THREE.Vector3(0, 0.2, -3.5)))[0];

    if (chosen) {
      const hitPos = chosen.group.position.clone();
      if (state.portalActive) {
        spawnTracer(muzzlePos, portalGroup.position, 0xf59e0b, 0.18);
        spawnTracer(portalGroup.position, hitPos, 0x38bdf8, 0.22);
      } else {
        spawnTracer(muzzlePos, hitPos, spec.cryo ? 0x7dd3fc : 0xffe599, state.bulletTime ? 0.55 : 0.14);
      }
      hitStopTimer = reducedMotion ? 0 : 0.032;
      damageDrone(chosen, spec.damage, { cryo: spec.cryo });
    } else {
      spawnTracer(muzzlePos, new THREE.Vector3(0, 0.15, -6), 0xffe599, 0.12);
    }
    emitState();
  }

  function reloadWeapon() {
    const spec = WEAPON_SPECS[state.weaponId] || WEAPON_SPECS.m4a1;
    state.ammo = spec.mag;
    equipDip = 0.2;
    if (onEventToast) onEventToast(`${spec.short} NACHGELADEN`);
    emitState();
  }


  function throwGrenade() {
    if (state.grenades <= 0) state.grenades = 3;
    state.grenades--;
    const gColor = grenadeType === 'gravity' ? 0xf59e0b : grenadeType === 'emp' ? 0x10b981 : 0x4b5563;
    const gMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 16, 16),
      new THREE.MeshStandardMaterial({ color: gColor, metalness: 0.78, roughness: 0.28, emissive: gColor, emissiveIntensity: 0.25 })
    );
    gMesh.position.set(0.18, -0.14, -0.42);
    scene.add(gMesh);
    activeGrenades.push({
      mesh: gMesh,
      vel: new THREE.Vector3(-0.35, 1.45, -4.4),
      life: 0.85,
      type: grenadeType
    });
    playTone('grenade');
    const label = grenadeType === 'gravity' ? 'GRAVITATIONS-GRANATE GEWORFEN' : grenadeType === 'emp' ? 'EMP-GRANATE GEWORFEN' : 'SPLITTERGRANATE GEWORFEN';
    if (onEventToast) onEventToast(label);
    emitState();
  }

  function toggleShield() {
    state.shieldActive = !state.shieldActive;
    shieldGroup.visible = state.shieldActive;
    playTone('shield');
    if (onEventToast) onEventToast(state.shieldActive ? 'REFLEKTIERENDER SCHILD AKTIV' : 'SCHILD DEAKTIVIERT');
    emitState();
  }

  function toggleBulletTime() {
    state.bulletTime = !state.bulletTime;
    playTone('gimmick');
    if (onEventToast) onEventToast(state.bulletTime ? 'ZEITLUPE AKTIV (0.28x)' : 'ECHTZEIT WIEDERHERGESTELLT');
    emitState();
  }

  function togglePortal() {
    state.portalActive = !state.portalActive;
    portalGroup.visible = state.portalActive;
    playTone('gimmick');
    if (onEventToast) onEventToast(state.portalActive ? 'WAND-PORTAL GEÖFFNET' : 'PORTAL GESCHLOSSEN');
    emitState();
  }

  function toggleCover() {
    state.coverActive = !state.coverActive;
    coverGroup.visible = state.coverActive;
    playTone('gimmick');
    if (onEventToast) onEventToast(state.coverActive ? 'RAUM-DECKUNG AKTIVIERT' : 'DECKUNG AUSGEBLENDET');
    emitState();
  }

  function toggleDecoy() {
    state.decoyActive = !state.decoyActive;
    decoyGroup.visible = state.decoyActive;
    playTone('gimmick');
    if (onEventToast) onEventToast(state.decoyActive ? 'KÖDER-HOLOGRAMM PLATZIERT' : 'KÖDER DEAKTIVIERT');
    emitState();
  }

  function triggerHack() {
    const enemy = drones.find((d) => d.respawnTimer <= 0 && !d.hacked);
    if (!enemy) {
      if (onEventToast) onEventToast('ALLE DROHNEN BEREITS ÜBERNOMMEN');
      return;
    }
    enemy.hacked = true;
    if (enemy.eyeMat) {
      enemy.eyeMat.color.setHex(0x10b981);
      enemy.eyeMat.emissive.setHex(0x10b981);
    }
    state.hackedCount++;
    playTone('gimmick');
    if (onEventToast) onEventToast(`${enemy.name} ÜBERNOMMEN — FEUERT AUF FEINDE`);
    emitState();
  }

  function toggleADS() {
    state.ads = !state.ads;
    emitState();
  }

  function toggleMute() {
    state.muted = !state.muted;
    emitState();
  }

  async function toggleCamera() {
    if (!videoEl) return;
    if (state.cameraActive) {
      if (videoEl.srcObject) {
        videoEl.srcObject.getTracks().forEach((tr) => tr.stop());
        videoEl.srcObject = null;
      }
      videoEl.style.display = 'none';
      state.cameraActive = false;
      if (onEventToast) onEventToast('RAUM-VORSCHAU AKTIV');
      emitState();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      videoEl.srcObject = stream;
      videoEl.style.display = 'block';
      await videoEl.play();
      state.cameraActive = true;
      if (onEventToast) onEventToast('LIVE-KAMERA AKTIV');
    } catch {
      if (onEventToast) onEventToast('KAMERA IM BROWSER NICHT VERFÜGBAR');
    }
    emitState();
  }

  function emitState() {
    if (onStateChange) onStateChange({ ...state });
  }

  let targetLookX = 0;
  let targetLookY = 0;
  window.addEventListener('pointermove', (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    targetLookX = nx * 0.05;
    targetLookY = ny * 0.035;
  });

  function resize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', resize);

  let lastTime = performance.now();
  let animId = 0;

  function animate(now) {
    animId = requestAnimationFrame(animate);
    const rawDt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (hitStopTimer > 0) {
      hitStopTimer -= rawDt;
      renderer.render(scene, camera);
      return;
    }

    const timeScale = state.bulletTime ? 0.28 : 1.0;
    const dt = rawDt * timeScale;
    const t = now * 0.001;

    camera.rotation.y += (-targetLookX - camera.rotation.y) * Math.min(1, rawDt * 6);
    camera.rotation.x += (-targetLookY - camera.rotation.x) * Math.min(1, rawDt * 6);

    if (shakeIntensity > 0) {
      camera.position.x = (Math.random() - 0.5) * shakeIntensity;
      camera.position.y = (Math.random() - 0.5) * shakeIntensity;
      shakeIntensity = Math.max(0, shakeIntensity - rawDt * 0.35);
    } else {
      camera.position.x *= 0.85;
      camera.position.y *= 0.85;
    }

    recoilZ = Math.max(0, recoilZ - rawDt * 0.45);
    recoilPitch = Math.max(0, recoilPitch - rawDt * 0.65);
    equipDip = Math.max(0, equipDip - rawDt * 1.6);

    const targetPos = state.ads ? adsWeaponPos : baseWeaponPos;
    const swayX = Math.sin(t * 1.6) * 0.004 * (state.ads ? 0.25 : 1);
    const swayY = Math.cos(t * 2.3) * 0.003 * (state.ads ? 0.25 : 1);

    weaponRig.position.x += (targetPos.x + swayX - weaponRig.position.x) * Math.min(1, rawDt * 12);
    weaponRig.position.y += (targetPos.y + swayY - equipDip - weaponRig.position.y) * Math.min(1, rawDt * 12);
    weaponRig.position.z += (targetPos.z + recoilZ - weaponRig.position.z) * Math.min(1, rawDt * 16);

    const targetRotY = state.ads ? 0.02 : 0.14;
    const targetRotX = (state.ads ? 0.01 : 0.04) + recoilPitch;
    weaponRig.rotation.y += (targetRotY - weaponRig.rotation.y) * Math.min(1, rawDt * 12);
    weaponRig.rotation.x += (targetRotX - weaponRig.rotation.x) * Math.min(1, rawDt * 14);

    if (flashTimer > 0) {
      flashTimer -= rawDt;
      const ratio = Math.max(0, flashTimer / 0.065);
      if (muzzleFlashSprite) muzzleFlashSprite.material.opacity = ratio;
      muzzleLight.intensity = ratio * 6.5;
    } else {
      if (muzzleFlashSprite) muzzleFlashSprite.material.opacity = 0;
      muzzleLight.intensity = 0;
    }

    for (const d of drones) {
      if (d.respawnTimer > 0) {
        d.respawnTimer -= dt;
        if (d.respawnTimer <= 0) {
          d.hp = d.maxHp || 100;
          d.frozenTimer = 0;
          d.empTimer = 0;
          d.hacked = false;
          if (d.ice) d.ice.visible = false;
          d.group.visible = true;
        }
        continue;
      }
      if (d.frozenTimer > 0) {
        d.frozenTimer -= dt;
        if (d.frozenTimer <= 0 && d.ice) d.ice.visible = false;
      }
      if (d.empTimer > 0) d.empTimer -= dt;
      const moveFactor = d.frozenTimer > 0 ? 0.08 : d.empTimer > 0 ? 0.25 : 1.0;
      const hoverX = Math.sin(t * 0.65 + d.phase) * 0.24 * moveFactor;
      const hoverY = Math.cos(t * 0.95 + d.phase) * 0.09 * moveFactor;
      d.group.position.x = d.basePos.x + hoverX;
      d.group.position.y = d.basePos.y + hoverY;
      d.group.position.z = d.basePos.z + Math.sin(t * 0.5 + d.phase) * 0.14 * moveFactor;
      if (d.meshClone) {
        d.meshClone.rotation.z = Math.sin(t * 1.4 + d.phase) * 0.08 * moveFactor;
        d.meshClone.traverse((c) => {
          if (c.name === 'rotor_disc') c.rotation.z += dt * 32 * moveFactor;
        });
      }
    }

    for (let i = activeGrenades.length - 1; i >= 0; i--) {
      const g = activeGrenades[i];
      g.life -= dt;
      g.vel.y -= 5.2 * dt;
      g.mesh.position.addScaledVector(g.vel, dt);
      g.mesh.rotation.x += dt * 6;
      g.mesh.rotation.y += dt * 4;
      if (g.life <= 0) {
        const pos = g.mesh.position.clone();
        scene.remove(g.mesh);
        activeGrenades.splice(i, 1);
        const fxCol = g.type === 'emp' ? 0x10b981 : g.type === 'gravity' ? 0xf59e0b : 0xff7b2e;
        spawnShockwave(pos, fxCol, 2.6);
        spawnSparks(pos, fxCol, 24);
        spawnSmokeBurst(pos, 10, 0.9, true);
        shakeIntensity = Math.max(shakeIntensity, 0.065);
        playTone('explosion');
        for (const d of drones) {
          if (d.respawnTimer <= 0 && !d.hacked) {
            damageDrone(d, g.type === 'emp' ? 55 : 75, { emp: g.type === 'emp' });
          }
        }
      }
    }

    for (let i = activeFX.length - 1; i >= 0; i--) {
      const fx = activeFX[i];
      fx.life -= fx.type === 'tracer' ? rawDt : dt;
      const ratio = Math.max(0, fx.life / fx.maxLife);
      if (fx.type === 'smoke') {
        fx.mesh.position.addScaledVector(fx.vel, dt);
        fx.mesh.scale.addScalar(dt * 0.55);
        fx.mesh.material.opacity = ratio * 0.5;
      } else if (fx.type === 'spark') {
        fx.vel.y -= 6.5 * dt;
        fx.mesh.position.addScaledVector(fx.vel, dt);
        fx.mesh.material.opacity = ratio;
      } else if (fx.type === 'shell') {
        fx.vel.y -= 7.8 * dt;
        fx.mesh.position.addScaledVector(fx.vel, dt);
        fx.mesh.rotation.x += dt * 12;
        fx.mesh.rotation.z += dt * 9;
      } else if (fx.type === 'ring') {
        const s = 1 + (1 - ratio) * (fx.maxRadius || 2.4) * 5;
        fx.mesh.scale.set(s, s, 1);
        fx.mesh.material.opacity = ratio * 0.85;
      } else if (fx.type === 'tracer') {
        fx.mesh.material.opacity = ratio;
      }
      if (fx.life <= 0) {
        scene.remove(fx.mesh);
        activeFX.splice(i, 1);
      }
    }

    if (portalGroup.visible) portalGroup.rotation.z += dt * 1.4;
    if (shieldGroup.visible) {
      shieldMat.opacity = 0.34 + Math.sin(t * 4) * 0.05;
    }

    if (onDroneProjections) {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const projected = drones.map((d) => {
        const v = d.group.position.clone().project(camera);
        return {
          index: d.index,
          name: d.name,
          alive: d.respawnTimer <= 0,
          hp: d.hp,
          hacked: d.hacked,
          frozen: d.frozenTimer > 0,
          dist: d.group.position.length().toFixed(1),
          x: (v.x * 0.5 + 0.5) * w,
          y: (-v.y * 0.5 + 0.5) * h,
          visible: d.respawnTimer <= 0 && v.z < 1
        };
      });
      onDroneProjections(projected);
    }

    renderer.render(scene, camera);
  }

  shieldGroup.visible = false;
  equipWeapon(0, false).then(() => {
    // Preload remaining weapons in background for instant switching
    weapons.slice(1).forEach((wid) => loadWeaponModel(wid, pbr).catch(() => {}));
  });
  animate(performance.now());

  return {
    fireWeapon,
    reloadWeapon,
    throwGrenade,
    selectWeaponByIndex: (idx) => equipWeapon(idx, true),
    switchWeapon: (idx) => equipWeapon(idx, true),
    toggleShield,
    toggleBulletTime,
    togglePortal,
    toggleCover,
    toggleDecoy,
    triggerHack,
    triggerDroneHack: triggerHack,
    toggleADS,
    toggleCamera,
    toggleMute,
    toggleSound: toggleMute,
    getState: () => ({ ...state }),
    destroy: () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      renderer.dispose();
    }
  };
}

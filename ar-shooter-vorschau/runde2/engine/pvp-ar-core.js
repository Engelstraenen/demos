// PROJEKT EX — Live-Camera Real-World PvP AR Core Engine
import * as THREE from '../vendor/three.module.min.js';
import {
  createPBRTextureSet,
  createMuzzleFlashTexture,
  createSmokeTexture,
  createHexShieldTexture,
  applyLiveEnvMap
} from './pbr-textures.js';
import { WEAPON_SPECS, loadWeaponModel, loadDroneTemplate } from './weapons.js';

export function initPvPARShooter(config) {
  const {
    container,
    videoEl,
    weaponIds = ['m4a1', 'shotgun', 'glock', 'ak47'],
    envTint = 'neutral',
    shieldColor = 0x56c8ff,
    shieldReflects = true,
    grenadeType = 'frag', // 'frag' | 'smoke' | 'emp'
    droneModeStyle = 'tactical', // 'tactical' | 'scout' | 'thermal'
    initialPlayers = [
      { id: 'p1', name: 'Lukas', dist: 4.2, hp: 100, maxHp: 100, x: 0.30, y: 0.48, vx: 0.018, team: 'enemy' },
      { id: 'p2', name: 'Mira', dist: 6.8, hp: 100, maxHp: 100, x: 0.62, y: 0.46, vx: -0.014, team: 'enemy' },
      { id: 'p3', name: 'Tobi', dist: 9.4, hp: 100, maxHp: 100, x: 0.48, y: 0.50, vx: 0.011, team: 'enemy' }
    ],
    onCameraStatus = () => {},
    onWeaponChange = () => {},
    onAmmoChange = () => {},
    onPlayersUpdate = () => {},
    onHitFeedback = () => {},
    onIncomingHit = () => {},
    onStatusToast = () => {},
    onDroneStateChange = () => {},
    onScoreChange = () => {},
    onHealthChange = () => {},
    onGrenadeCount = () => {}
  } = config;

  // --- 1. Live Rear Camera (getUserMedia) ---
  let cameraActive = false;
  let mediaStream = null;

  async function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      cameraActive = false;
      onCameraStatus(false, 'Kamera-API im Browser nicht verfügbar');
      return false;
    }
    try {
      if (mediaStream) {
        mediaStream.getTracks().forEach(t => t.stop());
      }
      mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });
      if (videoEl) {
        videoEl.srcObject = mediaStream;
        await videoEl.play().catch(() => {});
      }
      cameraActive = true;
      onCameraStatus(true, 'Live-Kamera aktiv');
      return true;
    } catch (err) {
      cameraActive = false;
      onCameraStatus(false, 'Kamera-Zugriff abgelehnt oder nicht gefunden');
      return false;
    }
  }

  // Request live camera immediately on load
  startCamera();

  // --- 2. Transparent Three.js WebGL Overlay ---
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    54,
    (container.clientWidth || 844) / (container.clientHeight || 390),
    0.04,
    60
  );
  scene.add(camera);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth || 844, container.clientHeight || 390);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const pbr = createPBRTextureSet();
  applyLiveEnvMap(renderer, scene, envTint);

  // Balanced realistic lighting (dark matte gunmetal & polymer with crisp rim speculars)
  const hemiLight = new THREE.HemisphereLight(0xdce8f8, 0x262930, 0.42);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff4e6, 0.95);
  keyLight.position.set(1.8, 3.2, 2.0);
  scene.add(keyLight);

  const camFillLight = new THREE.DirectionalLight(0xd4e2f4, 0.42);
  camFillLight.position.set(-0.9, 0.7, 1.3);
  camera.add(camFillLight);

  const camRimLight = new THREE.DirectionalLight(0xffe6cc, 0.36);
  camRimLight.position.set(1.1, 1.2, -0.5);
  camera.add(camRimLight);

  const weaponKeyLight = new THREE.PointLight(0xffffff, 0.48, 2.5);
  weaponKeyLight.position.set(0.18, 0.34, -0.18);
  camera.add(weaponKeyLight);

  // --- 3. FPS Weapon Rig (verified hip-fire pose) ---
  const weaponRig = new THREE.Group();
  const baseWeaponPos = new THREE.Vector3(0.20, -0.19, -0.50);
  const adsWeaponPos = new THREE.Vector3(0.0, -0.125, -0.42);
  weaponRig.position.copy(baseWeaponPos);
  weaponRig.rotation.set(0.03, 0.17, -0.015);
  camera.add(weaponRig);

  let currentWeaponIdx = 0;
  let currentWeaponObj = null;
  let currentSpec = WEAPON_SPECS[weaponIds[0]] || WEAPON_SPECS.m4a1;
  let ammoMap = {};
  weaponIds.forEach(id => {
    const sp = WEAPON_SPECS[id] || WEAPON_SPECS.m4a1;
    ammoMap[id] = sp.magSize;
  });

  let equipDip = 0;
  let recoilOffset = 0;
  let recoilPitch = 0;
  let isADS = false;
  let isReloading = false;
  let lastShotTime = 0;
  let shakeIntensity = 0;
  let flashTimer = 0;

  // Muzzle flash sprite
  const muzzleMat = new THREE.SpriteMaterial({
    map: createMuzzleFlashTexture(0xffb84d),
    blending: THREE.AdditiveBlending,
    transparent: true,
    opacity: 0,
    depthWrite: false
  });
  const muzzleSprite = new THREE.Sprite(muzzleMat);
  muzzleSprite.scale.set(0.32, 0.32, 1);
  muzzleSprite.position.set(0, 0.04, -0.55);
  weaponRig.add(muzzleSprite);

  const muzzleLight = new THREE.PointLight(0xffaa44, 0, 3.5);
  muzzleLight.position.set(0.15, 0.02, -0.95);
  camera.add(muzzleLight);

  // --- 4. Realistic Semi-Transparent Ballistic/Energy Shield ---
  const shieldGroup = new THREE.Group();
  const hexTex = createHexShieldTexture(
    '#' + new THREE.Color(shieldColor).getHexString()
  );
  const shieldGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.58, 28, 1, true, -0.62, 1.24);
  const shieldMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(shieldColor),
    map: hexTex,
    transparent: true,
    opacity: 0.24,
    roughness: 0.14,
    metalness: 0.15,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
  shieldGroup.add(shieldMesh);

  // Crisp subtle top/bottom tactical frame rims
  const rimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(shieldColor),
    emissive: new THREE.Color(shieldColor),
    emissiveIntensity: 0.55,
    roughness: 0.25,
    metalness: 0.8,
    transparent: true,
    opacity: 0.55
  });
  const topRim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.0055, 8, 28, 1.24), rimMat);
  topRim.rotation.x = Math.PI / 2;
  topRim.rotation.z = Math.PI / 2 - 0.62;
  topRim.position.y = 0.29;
  shieldGroup.add(topRim);

  const botRim = topRim.clone();
  botRim.position.y = -0.29;
  shieldGroup.add(botRim);

  shieldGroup.position.set(-0.08, -0.02, -0.30);
  shieldGroup.rotation.y = Math.PI;
  shieldGroup.visible = false;
  camera.add(shieldGroup);

  let shieldActive = false;
  let shieldTimer = 0;

  // --- 5. Spectator / Scout Drone (Realistic Quadcopter GLB) ---
  let droneGroup = null;
  let droneActive = false;
  let droneLaunchT = 0;
  let spectateTargetIdx = 0;
  loadDroneTemplate(pbr).then(tpl => {
    droneGroup = tpl.clone();
    droneGroup.visible = false;
    scene.add(droneGroup);
  }).catch(() => {});

  // --- 6. Active Projectiles, Grenades, Shell Casings & Smoke ---
  const smokeTex = createSmokeTexture();
  const activeGrenades = [];
  const activeEffects = [];
  const shellCasings = [];
  const casingGeo = new THREE.CylinderGeometry(0.0045, 0.0045, 0.018, 6);
  const casingMat = new THREE.MeshStandardMaterial({ color: 0xc9a048, metalness: 0.9, roughness: 0.28 });

  // --- 7. Match & Simulated Real Players State ---
  let matchStarted = false;
  let playerHp = 100;
  let scoreKills = 0;
  let scoreDeaths = 0;
  let grenadesLeft = 3;
  let jammerTimer = 0;
  let decoyActive = false;
  let decoyTimer = 0;
  let decoyPos = { x: 0.72, y: 0.56 };
  let pingPos = null;
  let pingTimer = 0;
  let soundMuted = false;

  const players = initialPlayers.map(p => ({ ...p, baseX: p.x, baseY: p.y, alive: true, respawnTimer: 0, hitFlash: 0 }));

  // --- Web Audio Synth ---
  let audioCtx = null;
  function playTone(freq, dur, noiseAmt = 0.4, vol = 0.14) {
    if (soundMuted) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(32, freq * 0.25), now + dur);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + dur);

      if (noiseAmt > 0) {
        const bufSize = Math.floor(audioCtx.sampleRate * dur);
        const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * noiseAmt;
        const nSrc = audioCtx.createBufferSource();
        nSrc.buffer = buf;
        const nGain = audioCtx.createGain();
        nGain.gain.setValueAtTime(vol * 0.85, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        nSrc.connect(nGain);
        nGain.connect(audioCtx.destination);
        nSrc.start(now);
      }
    } catch (_) {}
  }

  // --- Weapon Loading & Switching ---
  async function equipWeapon(idx, animate = true) {
    const safeIdx = ((idx % weaponIds.length) + weaponIds.length) % weaponIds.length;
    currentWeaponIdx = safeIdx;
    const id = weaponIds[safeIdx];
    currentSpec = WEAPON_SPECS[id] || WEAPON_SPECS.m4a1;
    isReloading = false;
    if (animate) equipDip = 0.055;

    onWeaponChange(currentSpec, safeIdx);
    onAmmoChange(ammoMap[id], currentSpec.magSize, false);

    try {
      const loaded = await loadWeaponModel(id, pbr);
      if (currentWeaponIdx !== safeIdx) return;
      if (currentWeaponObj) weaponRig.remove(currentWeaponObj);
      currentWeaponObj = loaded.root;
      weaponRig.add(currentWeaponObj);
      if (loaded.muzzlePos) muzzleSprite.position.copy(loaded.muzzlePos);
      muzzleMat.map = createMuzzleFlashTexture(currentSpec.muzzleColor || 0xffb84d);
      muzzleMat.needsUpdate = true;
    } catch (err) {
      console.error('Weapon load error:', err);
    }
  }

  // Load initial weapon & preload remaining in background
  equipWeapon(0, false).then(() => {
    weaponIds.slice(1).forEach(wid => loadWeaponModel(wid, pbr).catch(() => {}));
  });

  // --- Firing & PvP Hit Detection ---
  function fireWeapon(targetPlayerId = null) {
    if (!matchStarted || droneActive || isReloading) return;
    const now = performance.now();
    if (now - lastShotTime < (currentSpec.fireRateMs || 120)) return;

    const id = weaponIds[currentWeaponIdx];
    if (ammoMap[id] <= 0) {
      reloadWeapon();
      return;
    }

    lastShotTime = now;
    ammoMap[id]--;
    onAmmoChange(ammoMap[id], currentSpec.magSize, false);

    // Recoil, muzzle flash, shell casing, sound
    recoilOffset = Math.min(0.09, recoilOffset + (currentSpec.recoil || 0.045));
    recoilPitch = Math.min(0.14, recoilPitch + (currentSpec.recoil || 0.045) * 1.15);
    shakeIntensity = Math.min(0.025, shakeIntensity + 0.011);
    flashTimer = 0.055;
    muzzleSprite.material.rotation = Math.random() * Math.PI * 2;
    muzzleLight.intensity = 2.4;

    const s = currentSpec.sound || { freq: 140, dur: 0.09, noise: 0.6 };
    playTone(s.freq, s.dur, s.noise, 0.16);

    // Eject realistic brass casing
    const casing = new THREE.Mesh(casingGeo, casingMat);
    casing.position.set(0.24, -0.13, -0.45);
    camera.add(casing);
    shellCasings.push({
      mesh: casing,
      vel: new THREE.Vector3(0.7 + Math.random() * 0.4, 0.55 + Math.random() * 0.35, 0.15),
      rot: new THREE.Vector3(Math.random() * 14, Math.random() * 14, Math.random() * 14),
      life: 0.55
    });

    // Check hit against tracked real players in camera view
    let hitPlayer = null;
    if (targetPlayerId) {
      hitPlayer = players.find(p => p.id === targetPlayerId && p.alive);
    } else {
      // Closest alive player to screen center (crosshair 0.5, 0.5)
      let bestDist = 0.20;
      for (const p of players) {
        if (!p.alive) continue;
        const d = Math.hypot(p.x - 0.5, p.y - 0.5);
        if (d < bestDist) {
          bestDist = d;
          hitPlayer = p;
        }
      }
    }

    if (hitPlayer) {
      const dmg = currentSpec.damage || 28;
      const headshot = Math.random() < 0.26;
      const finalDmg = headshot ? Math.round(dmg * 1.55) : dmg;
      hitPlayer.hp = Math.max(0, hitPlayer.hp - finalDmg);
      hitPlayer.hitFlash = 0.32;
      const eliminated = hitPlayer.hp <= 0;
      if (eliminated) {
        hitPlayer.alive = false;
        hitPlayer.respawnTimer = 5.5;
        scoreKills++;
        onScoreChange(scoreKills, scoreDeaths);
      }
      onHitFeedback({
        player: hitPlayer,
        damage: finalDmg,
        headshot,
        eliminated,
        weaponName: currentSpec.short || currentSpec.name
      });
    }
  }

  function reloadWeapon() {
    if (isReloading) return;
    const id = weaponIds[currentWeaponIdx];
    if (ammoMap[id] >= currentSpec.magSize) return;
    isReloading = true;
    equipDip = 0.08;
    onAmmoChange(ammoMap[id], currentSpec.magSize, true);
    onStatusToast('NACHLADEN …');
    playTone(220, 0.12, 0.15, 0.08);
    setTimeout(() => {
      ammoMap[id] = currentSpec.magSize;
      isReloading = false;
      onAmmoChange(ammoMap[id], currentSpec.magSize, false);
      onStatusToast((currentSpec.short || 'WAFFE') + ' BEREIT');
    }, 850);
  }

  // --- Hand Grenade (3D arc + explosion / smoke / EMP) ---
  function throwGrenade() {
    if (!matchStarted || grenadesLeft <= 0) {
      onStatusToast('KEINE GRANATEN MEHR');
      return;
    }
    grenadesLeft--;
    onGrenadeCount(grenadesLeft);

    const gMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.082, 12),
      new THREE.MeshStandardMaterial({
        color: grenadeType === 'emp' ? 0x264b5a : grenadeType === 'smoke' ? 0x5c6268 : 0x3b4834,
        metalness: 0.65,
        roughness: 0.42
      })
    );
    gMesh.position.set(0.14, -0.14, -0.35);
    scene.add(gMesh);

    activeGrenades.push({
      mesh: gMesh,
      vel: new THREE.Vector3(-0.35, 1.85, -4.6),
      timer: 1.05,
      type: grenadeType
    });

    const label = grenadeType === 'emp' ? 'EMP-GRANATE GEWORFEN'
      : grenadeType === 'smoke' ? 'RAUCHGRANATE GEWORFEN'
      : 'SPLITTERGRANATE GEWORFEN';
    onStatusToast(label);
    playTone(180, 0.14, 0.25, 0.1);
  }

  function detonateGrenade(g) {
    scene.remove(g.mesh);
    shakeIntensity = Math.min(0.045, shakeIntensity + 0.032);
    playTone(62, 0.45, 0.9, 0.22);

    // Expanding shockwave ring
    const ringColor = g.type === 'emp' ? 0x22e8c0 : g.type === 'smoke' ? 0xcad2dc : 0xff8a2b;
    const ringMat = new THREE.MeshBasicMaterial({
      color: ringColor,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.24, 32), ringMat);
    ring.position.copy(g.mesh.position);
    scene.add(ring);
    activeEffects.push({ mesh: ring, type: 'ring', age: 0, maxAge: 0.55 });

    // Smoke puffs
    for (let i = 0; i < 6; i++) {
      const spMat = new THREE.SpriteMaterial({
        map: smokeTex,
        color: g.type === 'emp' ? 0x62f5e0 : g.type === 'smoke' ? 0xd8dee6 : 0x55524e,
        transparent: true,
        opacity: 0.65,
        depthWrite: false
      });
      const sp = new THREE.Sprite(spMat);
      sp.position.copy(g.mesh.position).add(new THREE.Vector3(
        (Math.random() - 0.5) * 0.7,
        (Math.random() - 0.3) * 0.5,
        (Math.random() - 0.5) * 0.5
      ));
      sp.scale.set(0.6, 0.6, 1);
      scene.add(sp);
      activeEffects.push({ mesh: sp, type: 'smoke', age: 0, maxAge: g.type === 'smoke' ? 2.4 : 1.1 });
    }

    // Area damage to alive tracked players
    players.forEach(p => {
      if (!p.alive) return;
      const dmg = g.type === 'emp' ? 35 : g.type === 'smoke' ? 18 : 62;
      p.hp = Math.max(0, p.hp - dmg);
      p.hitFlash = 0.45;
      const eliminated = p.hp <= 0;
      if (eliminated) {
        p.alive = false;
        p.respawnTimer = 5.5;
        scoreKills++;
        onScoreChange(scoreKills, scoreDeaths);
      }
      onHitFeedback({
        player: p,
        damage: dmg,
        headshot: false,
        eliminated,
        weaponName: g.type === 'emp' ? 'EMP-GRANATE' : g.type === 'smoke' ? 'RAUCH-TREFFER' : 'GRANATE'
      });
    });
  }

  // --- Protective Shield ---
  function toggleShield() {
    if (!matchStarted) return;
    shieldActive = !shieldActive;
    shieldGroup.visible = shieldActive;
    shieldTimer = shieldActive ? 8.0 : 0;
    playTone(shieldActive ? 420 : 210, 0.16, 0.1, 0.1);
    onStatusToast(shieldActive
      ? (shieldReflects ? 'REFLEXIONS-SCHILD AKTIV (8s)' : 'SCHUTZSCHILD AKTIV (8s)')
      : 'SCHUTZSCHILD DEAKTIVIERT');
    return shieldActive;
  }

  // --- Drone Spectate & Scout Gimmick ---
  function toggleDroneSpectate(forceState = null) {
    if (!matchStarted) return false;
    const next = forceState !== null ? forceState : !droneActive;
    droneActive = next;
    weaponRig.visible = !droneActive;
    if (droneActive && shieldActive) {
      shieldActive = false;
      shieldGroup.visible = false;
    }
    if (droneActive) {
      droneLaunchT = 0;
      if (droneGroup) {
        droneGroup.visible = true;
        droneGroup.position.set(0, -0.22, -0.75);
      }
      playTone(280, 0.28, 0.35, 0.09);
      onStatusToast('DROHNEN-SPECTATE AKTIV · AUFKLÄRUNGS-KAMERA');
    } else {
      if (droneGroup) droneGroup.visible = false;
      playTone(190, 0.14, 0.15, 0.08);
      onStatusToast('ZURÜCK IN ICH-PERSPEKTIVE');
    }
    onDroneStateChange(droneActive, players[spectateTargetIdx]?.name || 'Feldübersicht', droneModeStyle);
    return droneActive;
  }

  function cycleSpectateTarget() {
    spectateTargetIdx = (spectateTargetIdx + 1) % players.length;
    onDroneStateChange(droneActive, players[spectateTargetIdx]?.name || 'Feldübersicht', droneModeStyle);
  }

  // --- Extra PvP Gimmicks ---
  function triggerJammer() {
    if (!matchStarted) return;
    jammerTimer = 8.0;
    playTone(540, 0.22, 0.2, 0.08);
    onStatusToast('RADAR-STÖRSENDER AKTIV (8s UNSICHTBAR)');
  }

  function triggerDecoy() {
    if (!matchStarted) return;
    decoyActive = true;
    decoyTimer = 10.0;
    decoyPos = { x: 0.24 + Math.random() * 0.52, y: 0.44 + Math.random() * 0.16 };
    playTone(360, 0.15, 0.12, 0.08);
    onStatusToast('KÖDER-SIGNAL IM RAUM PLATZIERT (10s)');
  }

  function triggerSquadPing() {
    if (!matchStarted) return;
    const alive = players.find(p => p.alive) || players[0];
    pingPos = { x: alive.x, y: alive.y - 0.06, dist: alive.dist.toFixed(1), name: alive.name };
    pingTimer = 6.0;
    playTone(680, 0.11, 0.05, 0.08);
    onStatusToast('TRUPP-PING GESETZT: ' + alive.name + ' (' + pingPos.dist + ' m)');
  }

  function toggleADS() {
    isADS = !isADS;
    camera.fov = isADS ? 42 : 54;
    camera.updateProjectionMatrix();
    return isADS;
  }

  function startMatch() {
    matchStarted = true;
    onHealthChange(playerHp);
    onScoreChange(scoreKills, scoreDeaths);
    onGrenadeCount(grenadesLeft);
    onStatusToast('MATCH LIVE · SPIELER IN DER NÄHE VERBUNDEN');
  }

  // --- Main Animation Loop ---
  let prevTime = performance.now();
  let enemyFireCooldown = 6.5;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - prevTime) / 1000);
    prevTime = now;

    // Weapon sway, ADS lerp, recoil recovery
    if (equipDip > 0) equipDip = Math.max(0, equipDip - dt * 1.6);
    recoilOffset = Math.max(0, recoilOffset - dt * 0.45);
    recoilPitch = Math.max(0, recoilPitch - dt * 0.75);
    shakeIntensity = Math.max(0, shakeIntensity - dt * 0.09);

    const targetPos = isADS ? adsWeaponPos : baseWeaponPos;
    const swayX = Math.sin(now * 0.0016) * (isADS ? 0.0018 : 0.0045);
    const swayY = Math.cos(now * 0.0028) * (isADS ? 0.0015 : 0.0038);
    weaponRig.position.lerp(
      new THREE.Vector3(targetPos.x + swayX, targetPos.y + swayY - equipDip, targetPos.z + recoilOffset),
      Math.min(1, dt * 14)
    );
    weaponRig.rotation.x = 0.03 + recoilPitch - equipDip * 1.5;

    // Camera subtle shake
    if (shakeIntensity > 0.0005) {
      camera.position.set(
        (Math.random() - 0.5) * shakeIntensity,
        (Math.random() - 0.5) * shakeIntensity,
        0
      );
    } else {
      camera.position.set(0, 0, 0);
    }

    // Muzzle flash decay
    if (flashTimer > 0) {
      flashTimer -= dt;
      muzzleSprite.material.opacity = Math.min(1, flashTimer / 0.045);
    } else {
      muzzleSprite.material.opacity = 0;
      muzzleLight.intensity = 0;
    }

    // Shield timer & subtle pulse
    if (shieldActive) {
      shieldTimer -= dt;
      shieldMat.opacity = 0.21 + Math.sin(now * 0.006) * 0.04;
      if (shieldTimer <= 0) {
        shieldActive = false;
        shieldGroup.visible = false;
        onStatusToast('SCHUTZSCHILD AUFGEBRAUCHT');
      }
    }

    // Drone launch fly-out & rotor spin
    if (droneActive && droneGroup) {
      droneLaunchT += dt;
      const flyZ = -0.85 - Math.min(1.65, droneLaunchT * 1.4);
      const hoverY = 0.28 + Math.sin(now * 0.004) * 0.05;
      const swayDroneX = Math.sin(now * 0.0018) * 0.22;
      droneGroup.position.set(swayDroneX, hoverY, flyZ);
      droneGroup.rotation.set(0.18, Math.sin(now * 0.0012) * 0.25, -swayDroneX * 0.35);
      droneGroup.traverse(ch => {
        if (ch.userData && ch.userData.isRotorDisc) ch.rotation.y += dt * 36;
      });
    }

    // Active grenades physics
    for (let i = activeGrenades.length - 1; i >= 0; i--) {
      const g = activeGrenades[i];
      g.vel.y -= 6.8 * dt;
      g.mesh.position.addScaledVector(g.vel, dt);
      g.mesh.rotation.x += dt * 9;
      g.mesh.rotation.z += dt * 6;
      g.timer -= dt;
      if (g.timer <= 0) {
        detonateGrenade(g);
        activeGrenades.splice(i, 1);
      }
    }

    // Active explosion/smoke effects
    for (let i = activeEffects.length - 1; i >= 0; i--) {
      const ef = activeEffects[i];
      ef.age += dt;
      const t = ef.age / ef.maxAge;
      if (t >= 1) {
        scene.remove(ef.mesh);
        activeEffects.splice(i, 1);
      } else if (ef.type === 'ring') {
        const sc = 1 + t * 7.5;
        ef.mesh.scale.set(sc, sc, 1);
        ef.mesh.material.opacity = (1 - t) * 0.85;
      } else if (ef.type === 'smoke') {
        ef.mesh.position.y += dt * 0.35;
        const sc = 0.6 + t * 2.2;
        ef.mesh.scale.set(sc, sc, 1);
        ef.mesh.material.opacity = (1 - t) * 0.55;
      }
    }

    // Shell casings
    for (let i = shellCasings.length - 1; i >= 0; i--) {
      const c = shellCasings[i];
      c.vel.y -= 5.2 * dt;
      c.mesh.position.addScaledVector(c.vel, dt);
      c.mesh.rotation.x += c.rot.x * dt;
      c.mesh.rotation.y += c.rot.y * dt;
      c.life -= dt;
      if (c.life <= 0) {
        camera.remove(c.mesh);
        shellCasings.splice(i, 1);
      }
    }

    // Simulate real nearby players subtle movement + occasional incoming PvP shot
    if (matchStarted) {
      if (jammerTimer > 0) jammerTimer = Math.max(0, jammerTimer - dt);
      if (decoyTimer > 0) {
        decoyTimer = Math.max(0, decoyTimer - dt);
        if (decoyTimer <= 0) decoyActive = false;
      }
      if (pingTimer > 0) {
        pingTimer = Math.max(0, pingTimer - dt);
        if (pingTimer <= 0) pingPos = null;
      }

      for (const p of players) {
        if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt);
        if (!p.alive) {
          p.respawnTimer -= dt;
          if (p.respawnTimer <= 0) {
            p.alive = true;
            p.hp = p.maxHp;
          }
          continue;
        }
        p.x = (p.baseX ?? p.x) + Math.sin(now * 0.001 + p.dist) * 0.002;
        p.y = (p.baseY ?? p.y) + Math.sin(now * 0.0012 + p.dist) * 0.003;
      }

      // Occasional incoming shot from a nearby player
      enemyFireCooldown -= dt;
      if (enemyFireCooldown <= 0 && !droneActive && jammerTimer <= 0) {
        enemyFireCooldown = 5.5 + Math.random() * 4.5;
        const shooter = players.find(p => p.alive);
        if (shooter) {
          if (shieldActive) {
            onIncomingHit({ blocked: true, reflected: shieldReflects, from: shooter.name, side: shooter.x < 0.5 ? 'left' : 'right' });
            if (shieldReflects) {
              shooter.hp = Math.max(0, shooter.hp - 18);
              shooter.hitFlash = 0.3;
            }
          } else {
            playerHp = Math.max(15, playerHp - 12);
            shakeIntensity = Math.min(0.03, shakeIntensity + 0.015);
            onHealthChange(playerHp);
            onIncomingHit({ blocked: false, reflected: false, from: shooter.name, side: shooter.x < 0.5 ? 'left' : 'right' });
          }
        }
      }

      onPlayersUpdate(players, {
        jammerActive: jammerTimer > 0,
        decoy: decoyActive ? decoyPos : null,
        ping: pingPos
      });
    }

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  // Resize handler
  window.addEventListener('resize', () => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  return {
    startCamera,
    startMatch,
    fireWeapon,
    reloadWeapon,
    selectWeaponByIndex: (idx) => equipWeapon(idx, true),
    throwGrenade,
    toggleShield,
    toggleDroneSpectate,
    cycleSpectateTarget,
    triggerJammer,
    triggerDecoy,
    triggerSquadPing,
    toggleADS,
    toggleMute: () => { soundMuted = !soundMuted; return soundMuted; },
    getState: () => ({ cameraActive, matchStarted, droneActive, shieldActive, playerHp, grenadesLeft })
  };
}

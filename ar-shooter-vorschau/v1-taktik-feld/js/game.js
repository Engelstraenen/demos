// PROJEKT EX — AR-Shooter V1 Taktik-Feld · Spiel-Engine
import * as THREE from '../vendor/three.module.min.js';
import { SoundEngine } from './audio.js';
import {
  createPBRTextureSet,
  createStudioEnvMap,
  createMuzzleFlashTexture,
  createSmokeTexture,
  createHexShieldTexture
} from './pbr.js';
import { WEAPON_LIST, WEAPON_SPECS, loadWeaponModel, loadDroneModel } from './weapons.js';
import { RoomNetwork } from './network.js';

export class TaktikFeldGame {
  constructor(dom) {
    this.dom = dom;
    this.sound = new SoundEngine();
    this.network = new RoomNetwork({
      onStatus: (text, ok) => this._onNetStatus(text, ok),
      onPlayersChanged: (list) => this._onRemotePlayersChanged(list),
      onEvent: (msg) => this._onNetworkEvent(msg)
    });

    // Camera state
    this.cameraActive = false;
    this.mediaStream = null;

    // Match state
    this.inMatch = false;
    this.roundEnded = false;
    this.playerName = 'Eugen';
    this.gameMode = 'ffa'; // 'ffa' | '2v2'
    this.sessionType = 'solo'; // 'solo' | 'multi'
    this.roundDuration = 180; // seconds (0 = open)
    this.timeLeft = 180;

    // Local player stats
    this.hp = 100;
    this.maxHp = 100;
    this.alive = true;
    this.respawnTimer = 0;
    this.kills = 0;
    this.deaths = 0;
    this.hitsLanded = 0;
    this.shotsFired = 0;
    this.reflectedHits = 0;

    // Weapon state
    this.weaponIdx = 0;
    this.weaponId = WEAPON_LIST[0];
    this.ammoState = {};
    this._resetAmmo();
    this.reloading = false;
    this.reloadProgress = 0;
    this.adsActive = false;
    this.lastFireAt = 0;
    this.isFiringHeld = false;
    this.recoilZ = 0;
    this.recoilRotX = 0;
    this.weaponSwitchAnim = 0;

    // Gimmicks state
    this.grenades = 3;
    this.maxGrenades = 3;
    this.grenadeRegenTimer = 0;
    this.activeGrenades = [];

    this.shieldActive = false;
    this.shieldEnergy = 100;
    this.shieldOverheated = false;

    this.jammerCooldown = 0;
    this.jammerActiveTimer = 0;
    this.jammedByEnemyTimer = 0;

    this.decoyCooldown = 0;
    this.decoy = null; // { mesh, ring, x, y, ttl }

    // Drone Spectator state
    this.droneActive = false;
    this.droneLaunchAnim = 0; // >0 while 3D quadcopter flies out cleanly before FPV switch
    this.droneBattery = 96;
    this.droneAlt = 3.4;
    this.dronePanX = 0;
    this.dronePanY = 0;
    this.spectateIdx = 0;
    this.droneDragging = false;
    this.lastDragX = 0;
    this.lastDragY = 0;

    // Screen shake & parallax
    this.shakeIntensity = 0;
    this.lookOffsetX = 0;
    this.lookOffsetY = 0;
    this.reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Players / targets in AR view
    this.targets = [];
    this.remotePlayers = [];

    // 3D objects
    this.loadedWeapons = {};
    this.activeWeaponObj = null;
    this.droneModel = null;
    this.particles = [];
    this.shellCasings = [];
    this.shockwaves = [];

    // Clock
    this.lastTime = performance.now();
    this.elapsed = 0;
    this.enemyFireAccum = 0;

    this._initThree();
    this._bindInteractions();
    this._loadModels();
    this.startCamera();
    this._animate();
  }

  _resetAmmo() {
    for (const id of WEAPON_LIST) {
      const s = WEAPON_SPECS[id];
      this.ammoState[id] = { mag: s.magSize, reserve: s.maxReserve };
    }
  }

  // --- 1. Live Rear Camera + Clean Test Mode Fallback ---
  async startCamera() {
    this._updateCamBadges('pending', 'KAMERA STARTET …');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this._setTestMode('Testmodus (ohne Kamera)');
      return false;
    }
    try {
      if (this.mediaStream) {
        this.mediaStream.getTracks().forEach((t) => t.stop());
      }
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });
      if (this.dom.video) {
        this.dom.video.srcObject = this.mediaStream;
        await this.dom.video.play().catch(() => {});
      }
      this.cameraActive = true;
      if (this.dom.fallbackBg) this.dom.fallbackBg.classList.add('hidden');
      this._updateCamBadges('live', 'LIVE-KAMERA AKTIV');
      return true;
    } catch (_) {
      this._setTestMode('TESTMODUS (OHNE KAMERA)');
      return false;
    }
  }

  _setTestMode(label) {
    this.cameraActive = false;
    if (this.dom.fallbackBg) this.dom.fallbackBg.classList.remove('hidden');
    this._updateCamBadges('test', label);
  }

  _updateCamBadges(state, label) {
    for (const el of this.dom.camBadges || []) {
      if (!el) continue;
      el.dataset.state = state;
      const lbl = el.querySelector('.cam-label');
      if (lbl) lbl.textContent = label;
    }
  }

  // --- 2. Three.js WebGL Overlay ---
  _initThree() {
    const w = this.dom.webglLayer.clientWidth || window.innerWidth || 844;
    const h = this.dom.webglLayer.clientHeight || window.innerHeight || 390;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(52, w / h, 0.04, 60);
    this.scene.add(this.camera);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.dom.webglLayer.innerHTML = '';
    this.dom.webglLayer.appendChild(this.renderer.domElement);

    // PBR & Studio PMREM Environment
    this.pbr = createPBRTextureSet();
    this.scene.environment = createStudioEnvMap(this.renderer);

    // Three-point studio illumination for crisp gunmetal detail
    const hemi = new THREE.HemisphereLight(0xeef6ff, 0x334155, 1.05);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.85);
    keyLight.position.set(2.5, 4.5, 3.2);
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbae6fd, 1.35);
    rimLight.position.set(-3.2, 2.2, 1.4);
    this.scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xcbd5e1, 0.75);
    fillLight.position.set(0.6, -1.8, 3.5);
    this.scene.add(fillLight);

    // Weapon Rig attached to camera (bottom-right FPS view, barrel to center)
    this.weaponRig = new THREE.Group();
    this.weaponRig.position.set(0.24, -0.23, -0.46);
    this.weaponRig.rotation.set(0.03, 0.10, -0.02);
    this.camera.add(this.weaponRig);

    // Muzzle flash sprite + dynamic flash light
    this.muzzleTex = createMuzzleFlashTexture();
    this.smokeTex = createSmokeTexture();
    this.muzzleSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.muzzleTex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.muzzleSprite.scale.set(0.24, 0.24, 1);
    this.weaponRig.add(this.muzzleSprite);

    this.muzzleLight = new THREE.PointLight(0xffb85c, 0, 3.5);
    this.muzzleLight.position.set(0, 0.05, -0.48);
    this.weaponRig.add(this.muzzleLight);

    // 3D Reflection Shield curved dome in front of camera
    const shieldGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.85, 28, 1, true, -Math.PI * 0.32, Math.PI * 0.64);
    const shieldMat = new THREE.MeshBasicMaterial({
      map: createHexShieldTexture(),
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
    this.shieldMesh.position.set(0, 0, 0.12);
    this.shieldMesh.rotation.y = Math.PI;
    this.shieldMesh.visible = false;
    this.camera.add(this.shieldMesh);

    // World effects group
    this.fxGroup = new THREE.Group();
    this.scene.add(this.fxGroup);

    window.addEventListener('resize', () => this._onResize());
  }

  _onResize() {
    const w = this.dom.webglLayer.clientWidth || window.innerWidth || 844;
    const h = this.dom.webglLayer.clientHeight || window.innerHeight || 390;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  async _loadModels() {
    try {
      const first = await loadWeaponModel(WEAPON_LIST[0], this.pbr);
      this.loadedWeapons[WEAPON_LIST[0]] = first;
      this._attachWeapon(WEAPON_LIST[0]);

      // Preload remaining weapons & drone in background
      Promise.all([
        ...WEAPON_LIST.slice(1).map((id) =>
          loadWeaponModel(id, this.pbr).then((obj) => { this.loadedWeapons[id] = obj; })
        ),
        loadDroneModel(this.pbr).then((d) => {
          this.droneModel = d;
          this.droneModel.visible = false;
          this.scene.add(this.droneModel);
        })
      ]).catch(() => {});
    } catch (err) {
      this._toast('3D-Waffenmodell konnte nicht geladen werden');
    }
  }

  _attachWeapon(id) {
    const obj = this.loadedWeapons[id];
    if (!obj) return;
    if (this.activeWeaponObj) {
      this.weaponRig.remove(this.activeWeaponObj.root);
    }
    this.activeWeaponObj = obj;
    this.weaponRig.add(obj.root);
    this.muzzleSprite.position.copy(obj.muzzle.position);
    this.muzzleLight.position.copy(obj.muzzle.position);
    this.weaponSwitchAnim = 1.0;
  }

  // --- 3. Lobby / Match Lifecycle ---
  setupPracticeTargets() {
    const baseTargets = this.gameMode === '2v2'
      ? [
          { id: 'bot-1', name: 'Lukas', team: 'enemy', x: 0.28, y: 0.49, dist: 5.2, vx: 0.032, hp: 100, maxHp: 100, kills: 0, deaths: 0, alive: true, respawn: 0, flash: 0 },
          { id: 'bot-2', name: 'Tobi', team: 'enemy', x: 0.72, y: 0.50, dist: 6.4, vx: -0.028, hp: 100, maxHp: 100, kills: 0, deaths: 0, alive: true, respawn: 0, flash: 0 },
          { id: 'bot-3', name: 'Klara', team: 'ally', x: 0.50, y: 0.48, dist: 4.5, vx: 0.020, hp: 100, maxHp: 100, kills: 0, deaths: 0, alive: true, respawn: 0, flash: 0 }
        ]
      : [
          { id: 'bot-1', name: 'Lukas', team: 'enemy', x: 0.27, y: 0.49, dist: 4.8, vx: 0.034, hp: 100, maxHp: 100, kills: 0, deaths: 0, alive: true, respawn: 0, flash: 0 },
          { id: 'bot-2', name: 'Mira', team: 'enemy', x: 0.53, y: 0.48, dist: 6.2, vx: -0.026, hp: 100, maxHp: 100, kills: 0, deaths: 0, alive: true, respawn: 0, flash: 0 },
          { id: 'bot-3', name: 'Tobi', team: 'enemy', x: 0.75, y: 0.50, dist: 7.5, vx: -0.030, hp: 100, maxHp: 100, kills: 0, deaths: 0, alive: true, respawn: 0, flash: 0 }
        ];

    this.targets = [];
    // Include any connected remote multiplayer players first
    this.remotePlayers.forEach((rp, idx) => {
      this.targets.push({
        id: rp.id,
        name: rp.name,
        team: this.gameMode === '2v2' ? (rp.team === this.network.localTeam ? 'ally' : 'enemy') : 'enemy',
        x: 0.3 + (idx % 3) * 0.22,
        y: 0.49,
        dist: 4.6 + idx * 1.4,
        vx: (idx % 2 === 0 ? 1 : -1) * 0.025,
        hp: 100,
        maxHp: 100,
        kills: rp.kills || 0,
        deaths: rp.deaths || 0,
        alive: true,
        respawn: 0,
        flash: 0,
        isRemote: true
      });
    });

    // In Solo-Test or if no remote players joined yet, populate practice opponents
    if (this.sessionType === 'solo' || this.targets.length === 0) {
      this.targets.push(...baseTargets);
    }
  }

  startMatch({ playerName, sessionType = 'solo', gameMode = 'ffa', roundDuration = 180 }) {
    this.playerName = (playerName || 'Eugen').trim().slice(0, 16) || 'Eugen';
    this.sessionType = sessionType;
    this.gameMode = gameMode;
    this.roundDuration = Number(roundDuration) || 0;
    this.timeLeft = this.roundDuration;
    this.roundEnded = false;
    this.inMatch = true;

    this.hp = this.maxHp;
    this.alive = true;
    this.respawnTimer = 0;
    this.kills = 0;
    this.deaths = 0;
    this.hitsLanded = 0;
    this.shotsFired = 0;
    this.reflectedHits = 0;

    this.grenades = this.maxGrenades;
    this.grenadeRegenTimer = 0;
    this.shieldActive = false;
    this.shieldEnergy = 100;
    this.shieldOverheated = false;
    this.jammerCooldown = 0;
    this.jammerActiveTimer = 0;
    this.jammedByEnemyTimer = 0;
    this.decoyCooldown = 0;
    this._clearDecoy();
    this.setDroneSpectate(false);
    this._resetAmmo();
    this.reloading = false;
    this.setupPracticeTargets();

    if (this.sessionType === 'multi') {
      this.network.send('start_match', { mode: this.gameMode, roundDuration: this.roundDuration });
    }

    this.dom.lobbyOverlay.classList.add('hidden');
    this.dom.roundEndOverlay.classList.add('hidden');
    this.dom.scoreboardOverlay.classList.add('hidden');
    this.dom.respawnBanner.classList.add('hidden');
    this._syncHud();
    this._toast(this.sessionType === 'solo' ? 'Solo-Test gestartet · Übungsgegner aktiv' : `Match gestartet · Raum ${this.network.roomCode}`);
  }

  returnToLobby() {
    this.inMatch = false;
    this.isFiringHeld = false;
    this.setDroneSpectate(false);
    this.setShield(false);
    this.dom.roundEndOverlay.classList.add('hidden');
    this.dom.scoreboardOverlay.classList.add('hidden');
    this.dom.lobbyOverlay.classList.remove('hidden');
  }

  // --- 4. Weapons, Firing, Reloading, ADS ---
  async selectWeapon(idx) {
    const clamped = Math.max(0, Math.min(WEAPON_LIST.length - 1, idx));
    const id = WEAPON_LIST[clamped];
    if (id === this.weaponId && this.activeWeaponObj) return;
    this.weaponIdx = clamped;
    this.weaponId = id;
    this.reloading = false;
    this.reloadProgress = 0;

    if (!this.loadedWeapons[id]) {
      this.loadedWeapons[id] = await loadWeaponModel(id, this.pbr);
    }
    this._attachWeapon(id);
    this._syncHud();
    this._toast(`${WEAPON_SPECS[id].name} ausgerüstet`);
  }

  toggleADS() {
    if (this.droneActive || !this.alive) return false;
    this.adsActive = !this.adsActive;
    if (this.dom.btnAds) this.dom.btnAds.classList.toggle('active', this.adsActive);
    if (this.dom.crosshair) this.dom.crosshair.classList.toggle('ads', this.adsActive);
    return this.adsActive;
  }

  reloadWeapon() {
    if (this.reloading || this.droneActive || !this.alive) return false;
    const spec = WEAPON_SPECS[this.weaponId];
    const st = this.ammoState[this.weaponId];
    if (st.mag >= spec.magSize) return false;
    if (st.reserve <= 0) {
      // Auto-resupply reserve in demo so player never gets stuck
      st.reserve = spec.maxReserve;
      this._toast('Munitions-Nachschub erhalten');
    }
    this.reloading = true;
    this.reloadProgress = 0;
    this.sound.playReload();
    this._toast(`Lade ${spec.short} nach …`);
    this._syncHud();
    return true;
  }

  fireWeapon() {
    if (!this.inMatch || this.roundEnded || !this.alive || this.droneActive || this.reloading) return false;
    const now = performance.now();
    const spec = WEAPON_SPECS[this.weaponId];
    if (now - this.lastFireAt < spec.fireRateMs) return false;

    const st = this.ammoState[this.weaponId];
    if (st.mag <= 0) {
      this.sound.playEmpty();
      this.reloadWeapon();
      return false;
    }

    this.lastFireAt = now;
    st.mag -= 1;
    this.shotsFired += 1;

    // Audio + Haptics
    this.sound.playShot(this.weaponId);

    // Recoil + Muzzle Flash + Shell Casing
    this.recoilZ = Math.min(0.14, this.recoilZ + spec.recoil);
    this.recoilRotX = Math.min(0.24, this.recoilRotX + spec.recoil * 1.9);
    if (!this.reducedMotion) this.shakeIntensity = Math.max(this.shakeIntensity, spec.recoil * 0.55);

    this.muzzleSprite.material.opacity = 0.96;
    this.muzzleSprite.material.rotation = Math.random() * Math.PI * 2;
    this.muzzleSprite.material.color.setHex(spec.muzzleColor);
    const ms = this.weaponId === 'shotgun' ? 0.34 : 0.24;
    this.muzzleSprite.scale.set(ms, ms, 1);
    this.muzzleLight.color.setHex(spec.muzzleColor);
    this.muzzleLight.intensity = 4.2;

    this._spawnShellCasing();

    // Hit detection against targets near center crosshair (0.5, 0.5)
    const hitRadius = this.weaponId === 'shotgun' ? 0.17 : (this.adsActive ? 0.105 : 0.125);
    let bestTarget = null;
    let bestDist = hitRadius;

    for (const t of this.targets) {
      if (!t.alive || t.team === 'ally') continue;
      const dx = (t.x + this.lookOffsetX * 0.12) - 0.5;
      const dy = (t.y + this.lookOffsetY * 0.08) - 0.5;
      const d = Math.hypot(dx, dy);
      if (d < bestDist) {
        bestDist = d;
        bestTarget = t;
      }
    }

    if (bestTarget) {
      const dmg = Math.round(spec.damage * (bestDist < 0.045 ? 1.25 : 1.0));
      this._damageTarget(bestTarget, dmg, spec.short);
    }

    if (this.sessionType === 'multi') {
      this.network.send('fire', { weapon: this.weaponId });
    }

    if (st.mag === 0) {
      setTimeout(() => { if (this.inMatch && !this.reloading && this.ammoState[this.weaponId].mag === 0) this.reloadWeapon(); }, 180);
    }

    this._syncHud();
    return true;
  }

  _spawnShellCasing() {
    const geo = new THREE.CylinderGeometry(0.004, 0.004, 0.022, 6);
    const mat = new THREE.MeshStandardMaterial({ color: 0xe6be68, metalness: 0.9, roughness: 0.25 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(0.28, -0.18, -0.45);
    this.fxGroup.add(mesh);
    this.shellCasings.push({
      mesh,
      vx: 0.9 + Math.random() * 0.5,
      vy: 0.7 + Math.random() * 0.4,
      vz: 0.2 + Math.random() * 0.3,
      life: 0.55
    });
  }

  _damageTarget(target, dmg, weaponLabel) {
    if (!target.alive) return;
    target.hp = Math.max(0, target.hp - dmg);
    target.flash = 0.16;
    this.hitsLanded += 1;

    const killed = target.hp <= 0;
    this.sound.playHit(killed);
    this._showHitmarker(killed);

    if (killed) {
      target.alive = false;
      target.deaths += 1;
      target.respawn = 4.5;
      this.kills += 1;
      this._addKillFeed(`${this.playerName} [${weaponLabel}] ${target.name}`);
      if (this.sessionType === 'multi') {
        this.network.send('elim', { targetId: target.id, targetName: target.name, weapon: weaponLabel });
      }
    } else if (this.sessionType === 'multi' && target.isRemote) {
      this.network.send('hit', { targetId: target.id, dmg, weapon: weaponLabel });
    }
    this._syncHud();
  }

  // --- 5. Grenade, Reflection Shield, EMP Jammer, Decoy ---
  throwGrenade() {
    if (!this.inMatch || this.roundEnded || !this.alive || this.droneActive) return false;
    if (this.grenades <= 0) {
      this._toast('Keine Splittergranate bereit – lädt nach');
      return false;
    }
    this.grenades -= 1;
    this.sound.playGrenadeThrow();

    // 3D grenade body with metallic collar
    const gGroup = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0x3b4d3e, metalness: 0.55, roughness: 0.45 })
    );
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.04, 10),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.25 })
    );
    ring.position.y = 0.065;
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.016, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    led.position.set(0, 0.04, 0.06);
    gGroup.add(body, ring, led);
    gGroup.position.set(0.18, -0.18, -0.55);
    this.fxGroup.add(gGroup);

    this.activeGrenades.push({
      mesh: gGroup,
      led,
      vx: (Math.random() - 0.5) * 0.45,
      vy: 2.65,
      vz: -4.8,
      fuse: 1.85
    });

    if (this.sessionType === 'multi') {
      this.network.send('grenade', {});
    }

    this._toast('Splittergranate geworfen!');
    this._syncHud();
    return true;
  }

  _detonateGrenade(pos) {
    this.sound.playExplosion();
    if (!this.reducedMotion) this.shakeIntensity = Math.max(this.shakeIntensity, 0.28);

    // Expanding shockwave ring
    const ringGeo = new THREE.RingGeometry(0.08, 0.16, 28);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffb347,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.copy(pos);
    this.fxGroup.add(ring);
    this.shockwaves.push({ mesh: ring, age: 0, maxAge: 0.45 });

    // Explosion fire + smoke particles
    for (let i = 0; i < 24; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.smokeTex,
          color: i < 12 ? 0xff9430 : 0x94a3b8,
          transparent: true,
          opacity: 0.92,
          blending: i < 12 ? THREE.AdditiveBlending : THREE.NormalBlending,
          depthWrite: false
        })
      );
      sp.position.copy(pos);
      const sz = 0.28 + Math.random() * 0.35;
      sp.scale.set(sz, sz, 1);
      this.fxGroup.add(sp);
      this.particles.push({
        sprite: sp,
        vx: (Math.random() - 0.5) * 3.8,
        vy: 0.6 + Math.random() * 2.8,
        vz: (Math.random() - 0.5) * 2.4,
        age: 0,
        maxAge: 0.65 + Math.random() * 0.45
      });
    }

    // Area damage to all enemy targets
    let hitAny = false;
    for (const t of this.targets) {
      if (!t.alive || t.team === 'ally') continue;
      const distCenter = Math.abs(t.x - 0.5);
      if (distCenter < 0.34) {
        const dmg = Math.round(85 - distCenter * 110);
        this._damageTarget(t, Math.max(35, dmg), 'GRANATE');
        hitAny = true;
      }
    }
    if (!hitAny) this._toast('Explosion – kein Ziel im Radius');
  }

  toggleShield(forceState) {
    const next = typeof forceState === 'boolean' ? forceState : !this.shieldActive;
    if (next && (this.shieldOverheated || this.shieldEnergy < 15 || this.droneActive || !this.alive)) {
      if (this.shieldOverheated || this.shieldEnergy < 15) {
        this._toast('Schutzschild lädt auf …');
      }
      return false;
    }
    this.setShield(next);
    return this.shieldActive;
  }

  setShield(active) {
    if (this.shieldActive === active) return;
    this.shieldActive = active;
    this.shieldMesh.visible = active;
    this.sound.playShieldToggle(active);
    if (this.dom.btnShield) this.dom.btnShield.classList.toggle('active', active);
    if (this.dom.shieldOverlay) this.dom.shieldOverlay.classList.toggle('active', active);
    if (active) this._toast('Reflektions-Schutzschild aktiv');
    this._syncHud();
  }

  triggerJammer() {
    if (!this.inMatch || this.roundEnded || !this.alive) return false;
    if (this.jammerCooldown > 0) {
      this._toast(`Störsender bereit in ${Math.ceil(this.jammerCooldown)}s`);
      return false;
    }
    this.jammerCooldown = 12;
    this.jammerActiveTimer = 4.5;
    this.sound.playEmpJammer();

    if (this.dom.empWave) {
      this.dom.empWave.classList.remove('pulse');
      void this.dom.empWave.offsetWidth;
      this.dom.empWave.classList.add('pulse');
    }
    if (this.sessionType === 'multi') {
      this.network.send('jammer', { duration: 4.5 });
    }
    this._toast('Radar-Störsender aktiv · Gegner-Zielerfassung gestört (4,5s)');
    this._syncHud();
    return true;
  }

  deployDecoy() {
    if (!this.inMatch || this.roundEnded || !this.alive) return false;
    if (this.decoyCooldown > 0) {
      this._toast(`Köder-Signal bereit in ${Math.ceil(this.decoyCooldown)}s`);
      return false;
    }
    this._clearDecoy();
    this.decoyCooldown = 14;
    this.sound.playDecoyPing();

    const group = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 0),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true })
    );
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.15, 0.19, 24),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    group.add(core, ring);
    const decoyX = 0.28 + Math.random() * 0.44;
    group.position.set((decoyX - 0.5) * 3.0, -0.1, -3.2);
    this.fxGroup.add(group);

    this.decoy = { mesh: group, core, ring, x: decoyX, y: 0.52, ttl: 8.0 };
    if (this.sessionType === 'multi') {
      this.network.send('decoy', { x: decoyX });
    }
    this._toast('Köder-Signal platziert · Gegner werden abgelenkt (8s)');
    this._syncHud();
    return true;
  }

  _clearDecoy() {
    if (this.decoy) {
      this.fxGroup.remove(this.decoy.mesh);
      this.decoy = null;
    }
  }

  // --- 6. Zuschauer-Drohne (Spectator FPV — ZERO dark bar!) ---
  toggleDroneSpectate(forceState) {
    if (!this.inMatch || this.roundEnded) return false;
    const next = typeof forceState === 'boolean' ? forceState : !this.droneActive;
    this.setDroneSpectate(next);
    return this.droneActive;
  }

  setDroneSpectate(active) {
    if (this.droneActive === active) return;
    this.droneActive = active;
    if (active) {
      this.setShield(false);
      this.adsActive = false;
      this.weaponRig.visible = false;
      this.dronePanX = 0;
      this.dronePanY = 0;
      this.droneLaunchAnim = 0;
      if (this.droneModel) this.droneModel.visible = false;
      this.sound.startDroneLoop();
      this.dom.droneOverlay.classList.add('active');
      this.dom.matchHud.classList.add('drone-mode');
      if (this.dom.stage) this.dom.stage.classList.add('drone-mode');
      if (this.dom.btnDrone) this.dom.btnDrone.classList.add('active');
      this._updateDroneLabel();
    } else {
      this.droneLaunchAnim = 0;
      if (this.droneModel) this.droneModel.visible = false;
      this.weaponRig.visible = this.alive;
      this.sound.stopDroneLoop();
      this.dom.droneOverlay.classList.remove('active');
      this.dom.matchHud.classList.remove('drone-mode');
      if (this.dom.stage) this.dom.stage.classList.remove('drone-mode');
      if (this.dom.btnDrone) this.dom.btnDrone.classList.remove('active');
    }
    this._syncHud();
  }

  cycleSpectateTarget() {
    if (!this.targets.length) return;
    this.spectateIdx = (this.spectateIdx + 1) % this.targets.length;
    this._updateDroneLabel();
  }

  _updateDroneLabel() {
    const t = this.targets[this.spectateIdx];
    if (this.dom.droneTargetLabel) {
      this.dom.droneTargetLabel.textContent = t ? `ZIEL: ${t.name.toUpperCase()} (${t.dist.toFixed(1)}m)` : 'FREIFLUG';
    }
  }

  // --- 7. Incoming Damage, Shield Reflection & Respawn ---
  _handleIncomingFire(attacker) {
    if (!this.alive || !this.inMatch || this.roundEnded) return;

    // Decoy draws 75% of enemy fire
    if (this.decoy && Math.random() < 0.75) {
      return;
    }

    if (this.shieldActive && this.shieldEnergy > 5) {
      // REFLECT HIT BACK TO ATTACKER!
      this.shieldEnergy = Math.max(0, this.shieldEnergy - 14);
      this.reflectedHits += 1;
      this.sound.playShieldReflect();
      this._spawnReflectSparks();
      this._toast(`Treffer an ${attacker.name} zurückgeworfen!`);
      this._damageTarget(attacker, 32, 'SCHILD-REFLEX');
      if (this.shieldEnergy <= 0) {
        this.shieldOverheated = true;
        this.setShield(false);
      }
      return;
    }

    const dmg = 10 + Math.floor(Math.random() * 8);
    this.hp = Math.max(0, this.hp - dmg);
    if (!this.reducedMotion) this.shakeIntensity = Math.max(this.shakeIntensity, 0.14);
    this.sound.vibrate(28);
    this._flashDamageVignette();

    if (this.hp <= 0) {
      this.alive = false;
      this.deaths += 1;
      this.respawnTimer = 5.0;
      this.isFiringHeld = false;
      this.setShield(false);
      this._addKillFeed(`${attacker.name} [TREFFER] ${this.playerName}`);
      this.dom.respawnBanner.classList.remove('hidden');
      this.setDroneSpectate(true); // Auto-launch spectator drone during respawn!
    }
    this._syncHud();
  }

  _spawnReflectSparks() {
    for (let i = 0; i < 12; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.muzzleTex,
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.95,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      sp.position.set((Math.random() - 0.5) * 0.45, (Math.random() - 0.5) * 0.25, -0.75);
      sp.scale.set(0.11, 0.11, 1);
      this.fxGroup.add(sp);
      this.particles.push({
        sprite: sp,
        vx: (Math.random() - 0.5) * 2.6,
        vy: (Math.random() - 0.3) * 2.0,
        vz: -1.8 - Math.random() * 1.4,
        age: 0,
        maxAge: 0.32
      });
    }
  }

  // --- 8. Scoreboard & Round End ---
  toggleScoreboard(force) {
    const show = typeof force === 'boolean' ? force : this.dom.scoreboardOverlay.classList.contains('hidden');
    if (show) {
      this._renderScoreboardTable(this.dom.scoreboardBody);
      this.dom.scoreboardOverlay.classList.remove('hidden');
    } else {
      this.dom.scoreboardOverlay.classList.add('hidden');
    }
  }

  finishRound() {
    if (this.roundEnded) return;
    this.roundEnded = true;
    this.isFiringHeld = false;
    this.setDroneSpectate(false);
    this.setShield(false);

    const rows = this._getSortedStandings();
    const winner = rows[0];
    if (this.dom.roundWinnerTitle) {
      this.dom.roundWinnerTitle.textContent = winner && winner.isLocal
        ? 'SIEG · TAKTIK-FELD GEWONNEN!'
        : `RUNDE BEENDET · SIEGER: ${winner ? winner.name.toUpperCase() : '—'}`;
    }
    if (this.dom.roundStatsSummary) {
      const acc = this.shotsFired > 0 ? Math.min(100, Math.round((this.hitsLanded / this.shotsFired) * 100)) : 0;
      this.dom.roundStatsSummary.textContent =
        `Eliminierungen: ${this.kills} · Tode: ${this.deaths} · Trefferquote: ${acc}% · Schild-Reflexe: ${this.reflectedHits}`;
    }
    this._renderScoreboardTable(this.dom.roundEndBody);
    this.dom.roundEndOverlay.classList.remove('hidden');
  }

  _getSortedStandings() {
    const all = [
      {
        name: this.playerName + ' (Du)',
        team: this.gameMode === '2v2' ? 'ALPHA' : 'SOLO',
        kills: this.kills,
        deaths: this.deaths,
        isLocal: true
      },
      ...this.targets.map((t) => ({
        name: t.name,
        team: this.gameMode === '2v2' ? (t.team === 'ally' ? 'ALPHA' : 'BRAVO') : 'GEGNER',
        kills: t.kills,
        deaths: t.deaths,
        isLocal: false
      }))
    ];
    return all.sort((a, b) => b.kills - a.kills || a.deaths - b.deaths);
  }

  _renderScoreboardTable(tbody) {
    if (!tbody) return;
    const rows = this._getSortedStandings();
    tbody.innerHTML = rows.map((r, i) => `
      <tr class="${r.isLocal ? 'me' : ''}">
        <td>#${i + 1}</td>
        <td>${r.name}</td>
        <td>${r.team}</td>
        <td><strong>${r.kills}</strong></td>
        <td>${r.deaths}</td>
      </tr>
    `).join('');
  }

  // --- 9. Network Events ---
  _onNetStatus(text, ok) {
    if (this.dom.netStatus) {
      this.dom.netStatus.textContent = text;
      this.dom.netStatus.dataset.ok = ok ? '1' : '0';
    }
  }

  _onRemotePlayersChanged(list) {
    this.remotePlayers = list;
    if (this.dom.lobbyPlayerList) {
      const items = [
        { name: `${this.playerName} (Du)`, meta: 'Host · Bereit', tag: 'BEREIT' },
        ...list.map((p) => ({ name: p.name, meta: 'Verbunden · Live', tag: 'ONLINE' }))
      ];
      if (list.length === 0) {
        items.push(
          { name: 'Lukas', meta: 'Übungsgegner · 4,8 m', tag: 'BOT' },
          { name: 'Mira', meta: 'Übungsgegner · 6,2 m', tag: 'BOT' },
          { name: 'Tobi', meta: 'Übungsgegner · 7,5 m', tag: 'BOT' }
        );
      }
      this.dom.lobbyPlayerList.innerHTML = items.map((p) => `
        <div class="player-row">
          <strong>${p.name}</strong>
          <span class="player-meta">${p.meta}</span>
          <span class="ready-tag">${p.tag}</span>
        </div>
      `).join('');
    }
  }

  _onNetworkEvent(msg) {
    const { type, name, payload = {} } = msg;
    if (type === 'start_match' && !this.inMatch) {
      this.startMatch({
        playerName: this.playerName,
        sessionType: 'multi',
        gameMode: payload.mode || 'ffa',
        roundDuration: payload.roundDuration ?? 180
      });
    } else if (type === 'hit' && payload.targetId === this.network.localId) {
      this._handleIncomingFire({ name: name || 'Gegner', alive: true, team: 'enemy', hp: 100 });
    } else if (type === 'jammer') {
      this.jammedByEnemyTimer = payload.duration || 4.0;
      this._toast(`EMP-Störsender von ${name || 'Gegner'}!`);
    } else if (type === 'elim') {
      this._addKillFeed(`${name || 'Spieler'} [${payload.weapon || 'TREFFER'}] ${payload.targetName || 'Ziel'}`);
    }
  }

  // --- 10. UI Feedback & HUD Sync ---
  _showHitmarker(isKill) {
    if (!this.dom.hitmarker) return;
    this.dom.hitmarker.classList.remove('show', 'kill');
    void this.dom.hitmarker.offsetWidth;
    this.dom.hitmarker.classList.add('show');
    if (isKill) this.dom.hitmarker.classList.add('kill');
    clearTimeout(this._hmTimer);
    this._hmTimer = setTimeout(() => this.dom.hitmarker.classList.remove('show', 'kill'), 190);
  }

  _flashDamageVignette() {
    if (!this.dom.hitVignette) return;
    this.dom.hitVignette.classList.add('flash');
    clearTimeout(this._vigTimer);
    this._vigTimer = setTimeout(() => this.dom.hitVignette.classList.remove('flash'), 240);
  }

  _addKillFeed(text) {
    if (!this.dom.killfeed) return;
    const item = document.createElement('div');
    item.className = 'kf-item';
    item.textContent = text;
    this.dom.killfeed.prepend(item);
    while (this.dom.killfeed.children.length > 3) {
      this.dom.killfeed.lastChild.remove();
    }
    setTimeout(() => item.remove(), 4200);
  }

  _toast(text) {
    if (!this.dom.toast) return;
    this.dom.toast.textContent = text;
    this.dom.toast.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => this.dom.toast.classList.remove('show'), 2200);
  }

  _syncHud() {
    const spec = WEAPON_SPECS[this.weaponId];
    const st = this.ammoState[this.weaponId];

    if (this.dom.hpVal) this.dom.hpVal.textContent = `${Math.ceil(this.hp)} HP`;
    if (this.dom.hpBarFill) this.dom.hpBarFill.style.width = `${Math.max(0, (this.hp / this.maxHp) * 100)}%`;
    if (this.dom.scoreVal) this.dom.scoreVal.textContent = `${this.kills} : ${this.deaths}`;
    if (this.dom.roomPill) {
      this.dom.roomPill.textContent = this.sessionType === 'solo' ? 'SOLO-TEST' : `RAUM ${this.network.roomCode}`;
    }
    if (this.dom.timerVal) {
      if (this.roundDuration === 0) {
        this.dom.timerVal.textContent = '∞';
      } else {
        const s = Math.max(0, Math.ceil(this.timeLeft));
        const m = Math.floor(s / 60);
        const rem = String(s % 60).padStart(2, '0');
        this.dom.timerVal.textContent = `${m}:${rem}`;
      }
    }

    // Vertical ammo bar + text (Light Wars AR style on right side)
    if (this.dom.ammoText) {
      this.dom.ammoText.textContent = this.reloading ? 'LÄDT …' : `${st.mag}/${st.reserve}`;
    }
    if (this.dom.ammoBarFill) {
      const pct = Math.max(0, Math.min(100, (st.mag / spec.magSize) * 100));
      this.dom.ammoBarFill.style.height = `${pct}%`;
      this.dom.ammoBarFill.dataset.low = pct <= 25 ? '1' : '0';
    }

    // Gimmick badges & cooldowns
    if (this.dom.grenBadge) this.dom.grenBadge.textContent = String(this.grenades);
    if (this.dom.shieldBarFill) this.dom.shieldBarFill.style.width = `${Math.round(this.shieldEnergy)}%`;
    if (this.dom.jammerBadge) {
      this.dom.jammerBadge.textContent = this.jammerCooldown > 0 ? `${Math.ceil(this.jammerCooldown)}s` : 'BEREIT';
      this.dom.jammerBadge.classList.toggle('cooling', this.jammerCooldown > 0);
    }
    if (this.dom.decoyBadge) {
      this.dom.decoyBadge.textContent = this.decoyCooldown > 0 ? `${Math.ceil(this.decoyCooldown)}s` : 'BEREIT';
      this.dom.decoyBadge.classList.toggle('cooling', this.decoyCooldown > 0);
    }

    // Active weapon chips
    document.querySelectorAll('.wp-chip').forEach((chip) => {
      chip.classList.toggle('active', Number(chip.dataset.idx) === this.weaponIdx);
    });
  }

  _renderPlayersOverlay() {
    if (!this.dom.playersLayer) return;
    if (!this.inMatch) {
      this.dom.playersLayer.innerHTML = '';
      return;
    }

    const panX = this.droneActive ? this.dronePanX : this.lookOffsetX * 0.12;
    const panY = this.droneActive ? this.dronePanY : this.lookOffsetY * 0.08;
    const isDrone = this.droneActive;

    let html = '';
    for (const t of this.targets) {
      if (!t.alive) continue;
      const sx = (t.x + panX) * 100;
      const sy = (t.y + panY) * 100;
      if (sx < 6 || sx > 94 || sy < 14 || sy > 86) continue;
      const hpPct = Math.max(0, Math.round((t.hp / t.maxHp) * 100));
      const cls = [
        'target-box',
        t.team === 'ally' ? 'ally' : 'enemy',
        isDrone ? 'drone-view' : '',
        t.flash > 0 ? 'hit-flash' : ''
      ].filter(Boolean).join(' ');

      html += `
        <div class="${cls}" style="left:${sx.toFixed(2)}%;top:${sy.toFixed(2)}%;">
          <div class="target-tag">
            <span class="dot"></span>
            <span>${t.name}</span>
            <span class="dist">${t.dist.toFixed(1)} m</span>
          </div>
          <div class="target-hp"><span style="width:${hpPct}%"></span></div>
          <div class="target-brackets">
            <i class="b tl"></i><i class="b tr"></i>
            <i class="b bl"></i><i class="b br"></i>
          </div>
        </div>
      `;
    }

    if (this.decoy) {
      const dx = (this.decoy.x + panX) * 100;
      const dy = (this.decoy.y + panY) * 100;
      html += `
        <div class="decoy-marker" style="left:${dx.toFixed(2)}%;top:${dy.toFixed(2)}%;">
          <div class="decoy-ring"></div>
          <span class="decoy-lbl">KÖDER · ${Math.ceil(this.decoy.ttl)}s</span>
        </div>
      `;
    }

    this.dom.playersLayer.innerHTML = html;
  }

  // --- 11. Pointer / Touch / Gyro Interactions ---
  _bindInteractions() {
    const stage = this.dom.stage;
    if (!stage) return;

    // Subtle aim/parallax & Drone touch-pan
    stage.addEventListener('pointerdown', (e) => {
      if (this.droneActive && e.target.closest('#droneOverlay') && !e.target.closest('button')) {
        this.droneDragging = true;
        this.lastDragX = e.clientX;
        this.lastDragY = e.clientY;
      }
    });
    window.addEventListener('pointermove', (e) => {
      const nx = (e.clientX / (window.innerWidth || 844) - 0.5) * 2;
      const ny = (e.clientY / (window.innerHeight || 390) - 0.5) * 2;
      this.lookOffsetX = nx;
      this.lookOffsetY = ny;

      if (this.droneDragging && this.droneActive) {
        const dx = (e.clientX - this.lastDragX) / (window.innerWidth || 844);
        const dy = (e.clientY - this.lastDragY) / (window.innerHeight || 390);
        this.dronePanX = Math.max(-0.22, Math.min(0.22, this.dronePanX + dx * 0.7));
        this.dronePanY = Math.max(-0.14, Math.min(0.14, this.dronePanY + dy * 0.7));
        this.lastDragX = e.clientX;
        this.lastDragY = e.clientY;
      }
    });
    window.addEventListener('pointerup', () => {
      this.droneDragging = false;
      this.isFiringHeld = false;
    });

    // Optional Gyroscope for Drone FPV pan on mobile
    window.addEventListener('deviceorientation', (e) => {
      if (!this.droneActive || e.gamma == null || e.beta == null) return;
      this.dronePanX = Math.max(-0.2, Math.min(0.2, (e.gamma / 45) * 0.14));
      this.dronePanY = Math.max(-0.12, Math.min(0.12, ((e.beta - 45) / 45) * 0.08));
    });

    // Keyboard shortcuts for desktop testing
    window.addEventListener('keydown', (e) => {
      if (!this.inMatch || e.target.tagName === 'INPUT') return;
      if (e.key === '1') this.selectWeapon(0);
      else if (e.key === '2') this.selectWeapon(1);
      else if (e.key === '3') this.selectWeapon(2);
      else if (e.key === '4') this.selectWeapon(3);
      else if (e.key === 'r' || e.key === 'R') this.reloadWeapon();
      else if (e.key === 'g' || e.key === 'G') this.throwGrenade();
      else if (e.key === 'q' || e.key === 'Q') this.toggleShield();
      else if (e.key === 'e' || e.key === 'E') this.triggerJammer();
      else if (e.key === 'c' || e.key === 'C') this.deployDecoy();
      else if (e.key === 'v' || e.key === 'V') this.toggleDroneSpectate();
      else if (e.key === 'Tab') { e.preventDefault(); this.toggleScoreboard(); }
      else if (e.key === ' ') { e.preventDefault(); this.fireWeapon(); }
    });
  }

  // --- 12. Main 60fps Loop ---
  _animate() {
    requestAnimationFrame(() => this._animate());
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.elapsed += dt;

    // Continuous auto-fire when button held
    if (this.isFiringHeld && WEAPON_SPECS[this.weaponId].auto) {
      this.fireWeapon();
    }

    // Round Timer
    if (this.inMatch && !this.roundEnded && this.roundDuration > 0) {
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      if (Math.floor(this.timeLeft) !== Math.floor(this.timeLeft + dt)) {
        this._syncHud();
      }
      if (this.timeLeft <= 0) {
        this.finishRound();
      }
    }

    // Respawn Timer
    if (this.inMatch && !this.alive && !this.roundEnded) {
      this.respawnTimer -= dt;
      if (this.dom.respawnCount) {
        this.dom.respawnCount.textContent = String(Math.max(1, Math.ceil(this.respawnTimer)));
      }
      if (this.respawnTimer <= 0) {
        this.alive = true;
        this.hp = this.maxHp;
        this._resetAmmo();
        this.dom.respawnBanner.classList.add('hidden');
        this.setDroneSpectate(false);
        this._toast('Wieder im Einsatz!');
        this._syncHud();
      }
    }

    // Reloading progress
    if (this.reloading) {
      const spec = WEAPON_SPECS[this.weaponId];
      this.reloadProgress += dt / (spec.reloadMs / 1000);
      if (this.reloadProgress >= 1) {
        const st = this.ammoState[this.weaponId];
        const needed = spec.magSize - st.mag;
        const take = Math.min(needed, st.reserve);
        st.mag += take;
        st.reserve -= take;
        this.reloading = false;
        this.reloadProgress = 0;
        this._syncHud();
      }
    }

    // Grenade regen
    if (this.inMatch && this.grenades < this.maxGrenades) {
      this.grenadeRegenTimer += dt;
      if (this.grenadeRegenTimer >= 18) {
        this.grenadeRegenTimer = 0;
        this.grenades += 1;
        this._syncHud();
      }
    }

    // Shield energy drain / recharge
    if (this.shieldActive) {
      this.shieldEnergy = Math.max(0, this.shieldEnergy - dt * 16);
      this.shieldMesh.material.opacity = 0.34 + Math.sin(this.elapsed * 9) * 0.05;
      this.shieldMesh.material.map.offset.y += dt * 0.25;
      if (this.shieldEnergy <= 0) {
        this.shieldOverheated = true;
        this.setShield(false);
        this._toast('Schild-Energie erschöpft · Lädt nach');
      }
      if (this.dom.shieldBarFill) this.dom.shieldBarFill.style.width = `${Math.round(this.shieldEnergy)}%`;
    } else if (this.shieldEnergy < 100) {
      this.shieldEnergy = Math.min(100, this.shieldEnergy + dt * 13);
      if (this.shieldOverheated && this.shieldEnergy >= 35) this.shieldOverheated = false;
      if (this.dom.shieldBarFill) this.dom.shieldBarFill.style.width = `${Math.round(this.shieldEnergy)}%`;
    }

    // Jammer & Decoy cooldowns
    let hudDirty = false;
    if (this.jammerCooldown > 0) {
      const prev = Math.ceil(this.jammerCooldown);
      this.jammerCooldown = Math.max(0, this.jammerCooldown - dt);
      if (Math.ceil(this.jammerCooldown) !== prev) hudDirty = true;
    }
    if (this.jammerActiveTimer > 0) this.jammerActiveTimer = Math.max(0, this.jammerActiveTimer - dt);
    if (this.jammedByEnemyTimer > 0) {
      this.jammedByEnemyTimer = Math.max(0, this.jammedByEnemyTimer - dt);
      if (this.dom.stage) this.dom.stage.classList.toggle('emp-glitched', this.jammedByEnemyTimer > 0);
    }
    if (this.decoyCooldown > 0) {
      const prev = Math.ceil(this.decoyCooldown);
      this.decoyCooldown = Math.max(0, this.decoyCooldown - dt);
      if (Math.ceil(this.decoyCooldown) !== prev) hudDirty = true;
    }
    if (this.decoy) {
      this.decoy.ttl -= dt;
      this.decoy.core.rotation.y += dt * 2.4;
      this.decoy.ring.scale.setScalar(1 + Math.sin(this.elapsed * 7) * 0.16);
      if (this.decoy.ttl <= 0) this._clearDecoy();
    }
    if (hudDirty) this._syncHud();

    // Update targets & simulated enemy fire
    if (this.inMatch && !this.roundEnded) {
      for (const t of this.targets) {
        if (t.flash > 0) t.flash = Math.max(0, t.flash - dt);
        if (!t.alive) {
          t.respawn -= dt;
          if (t.respawn <= 0) {
            t.alive = true;
            t.hp = t.maxHp;
            t.x = 0.22 + Math.random() * 0.56;
          }
          continue;
        }
        const speedMul = this.jammerActiveTimer > 0 ? 0.35 : 1.0;
        t.x += t.vx * dt * speedMul;
        if (t.x < 0.16) { t.x = 0.16; t.vx = Math.abs(t.vx); }
        if (t.x > 0.84) { t.x = 0.84; t.vx = -Math.abs(t.vx); }
      }

      // Periodic incoming fire from practice opponents (unless EMP jammed)
      if (this.alive && this.jammerActiveTimer <= 0 && !this.droneActive) {
        this.enemyFireAccum += dt;
        if (this.enemyFireAccum >= 3.2) {
          this.enemyFireAccum = 0;
          const shooters = this.targets.filter((t) => t.alive && t.team === 'enemy');
          if (shooters.length > 0 && Math.random() < 0.55) {
            const shooter = shooters[Math.floor(Math.random() * shooters.length)];
            this._handleIncomingFire(shooter);
          }
        }
      }
      this._renderPlayersOverlay();
    }

    // Active 3D Grenades physics
    for (let i = this.activeGrenades.length - 1; i >= 0; i--) {
      const g = this.activeGrenades[i];
      g.fuse -= dt;
      g.vy -= 7.4 * dt;
      g.mesh.position.x += g.vx * dt;
      g.mesh.position.y += g.vy * dt;
      g.mesh.position.z += g.vz * dt;
      g.mesh.rotation.x += dt * 7;
      g.mesh.rotation.z += dt * 5;
      g.led.visible = Math.floor(g.fuse * 10) % 2 === 0;
      if (g.mesh.position.y < -0.75) {
        g.mesh.position.y = -0.75;
        g.vy = Math.abs(g.vy) * 0.35;
        g.vx *= 0.7;
        g.vz *= 0.6;
      }
      if (g.fuse <= 0) {
        const pos = g.mesh.position.clone();
        this.fxGroup.remove(g.mesh);
        this.activeGrenades.splice(i, 1);
        this._detonateGrenade(pos);
      }
    }

    // Shockwaves & Particles & Shell casings
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.age += dt;
      const p = sw.age / sw.maxAge;
      sw.mesh.scale.setScalar(1 + p * 9.5);
      sw.mesh.material.opacity = Math.max(0, 0.9 * (1 - p));
      if (p >= 1) {
        this.fxGroup.remove(sw.mesh);
        this.shockwaves.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.age += dt;
      pt.sprite.position.x += pt.vx * dt;
      pt.sprite.position.y += pt.vy * dt;
      pt.sprite.position.z += pt.vz * dt;
      pt.vy -= 1.8 * dt;
      const p = pt.age / pt.maxAge;
      pt.sprite.material.opacity = Math.max(0, (1 - p) * 0.9);
      pt.sprite.scale.multiplyScalar(1 + dt * 1.1);
      if (p >= 1) {
        this.fxGroup.remove(pt.sprite);
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.shellCasings.length - 1; i >= 0; i--) {
      const sc = this.shellCasings[i];
      sc.life -= dt;
      sc.vy -= 5.8 * dt;
      sc.mesh.position.x += sc.vx * dt;
      sc.mesh.position.y += sc.vy * dt;
      sc.mesh.position.z += sc.vz * dt;
      sc.mesh.rotation.x += dt * 18;
      sc.mesh.rotation.z += dt * 12;
      if (sc.life <= 0) {
        this.fxGroup.remove(sc.mesh);
        this.shellCasings.splice(i, 1);
      }
    }

    // Drone takeoff animation -> cleanly disappears into FPV camera view (NO dark bar!)
    if (this.droneActive) {
      this.droneBattery = Math.max(12, this.droneBattery - dt * 0.45);
      this.droneAlt = 3.4 + Math.sin(this.elapsed * 1.4) * 0.25;
      if (this.dom.droneTelemetry) {
        this.dom.droneTelemetry.textContent = `HÖHE ${this.droneAlt.toFixed(1)}m · AKKU ${Math.round(this.droneBattery)}% · SIGNAL 98%`;
      }
      if (this.dom.droneHorizon) {
        const tilt = Math.round(this.dronePanX * 35);
        const pitch = Math.round(this.dronePanY * 45);
        this.dom.droneHorizon.style.transform = `translate(${-tilt}px, ${-pitch}px) rotate(${tilt * 0.45}deg)`;
      }
      if (this.droneLaunchAnim > 0 && this.droneModel) {
        this.droneLaunchAnim = Math.max(0, this.droneLaunchAnim - dt);
        const prog = 1 - this.droneLaunchAnim / 0.95;
        this.droneModel.position.set(-0.55 + prog * 1.65, -0.45 + prog * 1.55, -1.35 - prog * 2.2);
        this.droneModel.rotation.set(0.42, 0.55 + prog * 0.5, -0.18);
        this.droneModel.traverse((c) => {
          if (c.name === 'rotor_disc') c.rotation.z += dt * 36;
        });
        if (this.droneLaunchAnim <= 0) {
          this.droneModel.visible = false;
        }
      }
    }

    // Weapon Rig animation (breathing, ADS, recoil, reload tilt, switch)
    this.recoilZ = THREE.MathUtils.lerp(this.recoilZ, 0, dt * 15);
    this.recoilRotX = THREE.MathUtils.lerp(this.recoilRotX, 0, dt * 13);
    this.weaponSwitchAnim = Math.max(0, this.weaponSwitchAnim - dt * 3.8);

    const targetFov = this.adsActive ? 40 : (this.droneActive ? 60 : 52);
    if (Math.abs(this.camera.fov - targetFov) > 0.1) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, dt * 10);
      this.camera.updateProjectionMatrix();
    }

    const swayX = this.reducedMotion ? 0 : Math.sin(this.elapsed * 2.2) * 0.005;
    const swayY = this.reducedMotion ? 0 : Math.cos(this.elapsed * 4.4) * 0.003;
    const baseX = this.adsActive ? 0.06 : 0.24;
    const baseY = this.adsActive ? -0.175 : -0.23;
    const baseZ = this.adsActive ? -0.39 : -0.46;

    const reloadDip = this.reloading ? Math.sin(this.reloadProgress * Math.PI) * 0.14 : 0;
    const reloadRoll = this.reloading ? Math.sin(this.reloadProgress * Math.PI) * 0.45 : 0;
    const switchDip = this.weaponSwitchAnim * 0.18;

    this.weaponRig.position.set(
      baseX + swayX - this.lookOffsetX * 0.015,
      baseY + swayY - reloadDip - switchDip - this.lookOffsetY * 0.01,
      baseZ + this.recoilZ
    );
    this.weaponRig.rotation.set(
      0.03 + this.recoilRotX - reloadDip * 1.4,
      (this.adsActive ? 0.02 : 0.10) - this.lookOffsetX * 0.03,
      -0.02 + reloadRoll
    );

    // Muzzle flash decay
    if (this.muzzleSprite.material.opacity > 0.01) {
      this.muzzleSprite.material.opacity = Math.max(0, this.muzzleSprite.material.opacity - dt * 18);
    }
    if (this.muzzleLight.intensity > 0.01) {
      this.muzzleLight.intensity = Math.max(0, this.muzzleLight.intensity - dt * 42);
    }

    // Screen shake decay
    if (this.shakeIntensity > 0.001) {
      this.camera.position.set(
        (Math.random() - 0.5) * this.shakeIntensity * 0.08,
        (Math.random() - 0.5) * this.shakeIntensity * 0.08,
        0
      );
      this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 1.8);
    } else {
      this.camera.position.set(0, 0, 0);
    }

    this.renderer.render(this.scene, this.camera);
  }
}

import * as THREE from "./assets/three.module.min.js";

(() => {
  const container = document.getElementById("fireplace-3d-canvas");
  if (!container) return;

  // Procedural PBR Canvas Textures (zero external texture requests, crisp stone grain)
  function createStoneTexture(type) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    if (type === "travertin") {
      ctx.fillStyle = "#d9cbb6";
      ctx.fillRect(0, 0, 512, 512);
      for (let y = 0; y < 512; y += 2) {
        const wave = Math.sin(y * 0.045) * 8 + Math.cos(y * 0.12) * 4;
        const alpha = 0.03 + (Math.abs(Math.sin(y * 0.09)) * 0.07);
        ctx.fillStyle = y % 6 === 0 ? `rgba(150, 130, 104, ${alpha})` : `rgba(248, 242, 232, ${alpha * 0.8})`;
        ctx.fillRect(0, y, 512, 2 + (wave > 4 ? 1 : 0));
      }
      for (let i = 0; i < 600; i++) {
        const x = (i * 97) % 512;
        const y = (i * 53) % 512;
        const w = 6 + (i % 24);
        ctx.fillStyle = "rgba(116, 98, 76, 0.12)";
        ctx.fillRect(x, y, w, 1.5);
      }
    } else if (type === "basalt") {
      ctx.fillStyle = "#2b2927";
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 2400; i++) {
        const x = (i * 131 + (i % 7) * 19) % 512;
        const y = (i * 73 + (i % 11) * 13) % 512;
        const v = 30 + (i % 32);
        ctx.fillStyle = `rgba(${v}, ${v - 2}, ${v - 3}, 0.35)`;
        ctx.fillRect(x, y, 3, 2);
      }
      for (let y = 0; y < 512; y += 64) {
        ctx.fillStyle = "rgba(12, 11, 10, 0.36)";
        ctx.fillRect(0, y, 512, 1.5);
      }
    } else {
      // Kachel-Keramik (warm sand-terracotta glazed architectural tiles)
      ctx.fillStyle = "#b98764";
      ctx.fillRect(0, 0, 512, 512);
      const tileW = 128;
      const tileH = 64;
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 4; col++) {
          const x = col * tileW;
          const y = row * tileH;
          const grad = ctx.createLinearGradient(x, y, x + tileW, y + tileH);
          const shade = ((row * 3 + col) % 3) * 6;
          grad.addColorStop(0, `rgb(${196 - shade}, ${148 - shade}, ${112 - shade})`);
          grad.addColorStop(1, `rgb(${172 - shade}, ${122 - shade}, ${88 - shade})`);
          ctx.fillStyle = grad;
          ctx.fillRect(x + 2, y + 2, tileW - 4, tileH - 4);
        }
      }
      ctx.strokeStyle = "rgba(74, 52, 38, 0.45)";
      ctx.lineWidth = 3;
      for (let x = 0; x <= 512; x += tileW) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
      }
      for (let y = 0; y <= 512; y += tileH) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.5, 1.8);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const materialSpecs = {
    travertin: {
      name: "Natur-Travertin",
      charakter: "Offenporig, warm & architektonisch ruhig",
      waerme: "Gleichmäßige Oberflächenwärme · 55–70 °C",
      roughness: 0.78,
      metalness: 0.04,
      color: 0xffffff,
      tex: createStoneTexture("travertin")
    },
    basalt: {
      name: "Basalt-Schiefer",
      charakter: "Tiefmattes Anthrazit, starker Flammenkontrast",
      waerme: "Hohe Wärmedichte · lange Nachwärme",
      roughness: 0.68,
      metalness: 0.12,
      color: 0xffffff,
      tex: createStoneTexture("basalt")
    },
    keramik: {
      name: "Kachel-Keramik",
      charakter: "Handwerklich glasierte Ofenkeramik in Sand-Terrakotta",
      waerme: "Klassische Speicherkeramik · milde Strahlung",
      roughness: 0.34,
      metalness: 0.08,
      color: 0xffffff,
      tex: createStoneTexture("keramik")
    }
  };

  // Scene, Camera, Renderer
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
  camera.position.set(4.1, 2.25, 4.55);
  camera.lookAt(0, 1.35, 0);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (err) {
    container.innerHTML = '<div style="padding:2rem;color:#D9C5A8;text-align:center;">3D-Ansicht benötigt WebGL.</div>';
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  container.appendChild(renderer.domElement);

  // Lighting
  const ambient = new THREE.AmbientLight(0xf6ede0, 0.62);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xfff4e4, 1.25);
  keyLight.position.set(5, 7, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xb87d4b, 0.55);
  rimLight.position.set(-5, 4, -4);
  scene.add(rimLight);

  const fireLight = new THREE.PointLight(0xff8c2b, 3.8, 7.5, 1.6);
  fireLight.position.set(0.18, 0.92, 0.22);
  scene.add(fireLight);

  // Root rotatable group
  const root = new THREE.Group();
  root.position.set(0, -0.15, 0);
  scene.add(root);

  // Subtle architectural floor plinth
  const floorGeo = new THREE.CylinderGeometry(2.75, 2.85, 0.06, 48);
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x1d1a17, roughness: 0.85, metalness: 0.1 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.y = -0.03;
  root.add(floor);

  // Shared outer stone material (supports smooth X-ray opacity transition)
  const stoneMat = new THREE.MeshStandardMaterial({
    map: materialSpecs.travertin.tex,
    color: 0xffffff,
    roughness: materialSpecs.travertin.roughness,
    metalness: materialSpecs.travertin.metalness,
    transparent: true,
    opacity: 1.0
  });

  // 1. Cantilevered Hearth Bench
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.34, 1.56), stoneMat);
  bench.position.set(0.15, 0.17, 0);
  root.add(bench);

  // 2. Upper Monolith Chimney Body (above corner firebox)
  const upperBody = new THREE.Mesh(new THREE.BoxGeometry(1.96, 1.98, 1.28), stoneMat);
  upperBody.position.set(-0.08, 2.48, -0.04);
  root.add(upperBody);

  // 3. Left Structural Pillar (corner firebox opens to Front + Right)
  const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.15, 1.28), stoneMat);
  leftPillar.position.set(-0.83, 0.915, -0.04);
  root.add(leftPillar);

  // 4. Back Structural Wall
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.15, 0.34), stoneMat);
  backWall.position.set(0.15, 0.915, -0.51);
  root.add(backWall);

  // 5. Matte Blackened-Steel Corner Lintel / Fascia
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x1a1816,
    roughness: 0.42,
    metalness: 0.58
  });
  const lintelFront = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.2, 0.08), steelMat);
  lintelFront.position.set(-0.08, 1.44, 0.6);
  root.add(lintelFront);

  const lintelRight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 1.32), steelMat);
  lintelRight.position.set(0.9, 1.44, -0.04);
  root.add(lintelRight);

  // Slim Firebox Base Frame
  const frameBase = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.05, 0.96), steelMat);
  frameBase.position.set(0.14, 0.365, 0.12);
  root.add(frameBase);

  // 6. Panoramic Corner Glass Panels
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: 0.14
  });
  const glassFront = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 0.94), glassMat);
  glassFront.position.set(0.14, 0.86, 0.58);
  root.add(glassFront);

  const glassRight = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.94), glassMat);
  glassRight.rotation.y = Math.PI / 2;
  glassRight.position.set(0.86, 0.86, 0.11);
  root.add(glassRight);

  // 7. Interior Chamotte Firebox Backing
  const chamotteMat = new THREE.MeshStandardMaterial({
    color: 0x5c3d28,
    roughness: 0.9,
    metalness: 0.02
  });
  const fireboxBack = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.92, 0.06), chamotteMat);
  fireboxBack.position.set(0.14, 0.85, -0.32);
  root.add(fireboxBack);

  const fireboxLeft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.92, 0.88), chamotteMat);
  fireboxLeft.position.set(-0.56, 0.85, 0.1);
  root.add(fireboxLeft);

  // 8. Oak Logs & Ember Bed
  const logMat = new THREE.MeshStandardMaterial({ color: 0x261a12, roughness: 0.92 });
  const logConfigs = [
    { pos: [0.05, 0.45, 0.12], rot: [0.08, 0.35, 1.48], len: 0.68 },
    { pos: [0.22, 0.46, 0.06], rot: [-0.1, -0.45, 1.42], len: 0.62 },
    { pos: [0.14, 0.55, 0.1], rot: [0.22, 0.12, 1.18], len: 0.56 },
    { pos: [0.18, 0.53, 0.16], rot: [-0.25, 0.8, 1.25], len: 0.52 }
  ];
  logConfigs.forEach((cfg) => {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, cfg.len, 10), logMat);
    log.position.set(...cfg.pos);
    log.rotation.set(...cfg.rot);
    root.add(log);
  });

  const emberBed = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 18, 12),
    new THREE.MeshBasicMaterial({ color: 0xff5a12, transparent: true, opacity: 0.85 })
  );
  emberBed.scale.set(1.3, 0.22, 0.95);
  emberBed.position.set(0.14, 0.41, 0.11);
  root.add(emberBed);

  // 9. Multi-Layered Procedural Flames
  const flames = [];
  const flameSpecs = [
    { x: 0.14, z: 0.11, r: 0.18, h: 0.56, color: 0xff7b1a, speed: 4.2, phase: 0 },
    { x: 0.01, z: 0.14, r: 0.13, h: 0.44, color: 0xff9d2e, speed: 5.1, phase: 1.4 },
    { x: 0.28, z: 0.08, r: 0.14, h: 0.48, color: 0xff6a14, speed: 4.7, phase: 2.6 },
    { x: 0.15, z: 0.13, r: 0.10, h: 0.36, color: 0xffe07d, speed: 6.3, phase: 0.7 },
    { x: 0.08, z: 0.07, r: 0.11, h: 0.40, color: 0xffb347, speed: 5.6, phase: 3.5 }
  ];
  flameSpecs.forEach((fs) => {
    const mat = new THREE.MeshBasicMaterial({
      color: fs.color,
      transparent: true,
      opacity: 0.86,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(new THREE.ConeGeometry(fs.r, fs.h, 12), mat);
    mesh.position.set(fs.x, 0.44 + fs.h * 0.46, fs.z);
    root.add(mesh);
    flames.push({ mesh, baseY: mesh.position.y, ...fs });
  });

  // 10. Rising Ember Particles
  const emberCount = 42;
  const emberPositions = new Float32Array(emberCount * 3);
  const emberSeeds = [];
  for (let i = 0; i < emberCount; i++) {
    emberSeeds.push({
      x: (Math.random() - 0.5) * 0.65 + 0.14,
      z: (Math.random() - 0.5) * 0.42 + 0.11,
      speed: 0.22 + Math.random() * 0.35,
      offset: Math.random()
    });
    emberPositions[i * 3] = emberSeeds[i].x;
    emberPositions[i * 3 + 1] = 0.48 + emberSeeds[i].offset * 0.75;
    emberPositions[i * 3 + 2] = emberSeeds[i].z;
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute("position", new THREE.BufferAttribute(emberPositions, 3));
  const emberPts = new THREE.Points(
    emberGeo,
    new THREE.PointsMaterial({
      color: 0xffb95a,
      size: 0.036,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  root.add(emberPts);

  // 11. Internal Schamotte-Speicherkern & Radiant Heat Waves (X-Ray Heat Mode!)
  const heatGroup = new THREE.Group();
  root.add(heatGroup);

  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xd9833e,
    emissive: 0xc96322,
    emissiveIntensity: 0.0,
    roughness: 0.55,
    transparent: true,
    opacity: 0.0
  });

  // 4-tier ceramic heat-storage flue blocks inside the upper monolith
  for (let t = 0; t < 4; t++) {
    const tier = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.28, 0.78), coreMat);
    tier.position.set(-0.08, 1.78 + t * 0.39, -0.04);
    heatGroup.add(tier);
  }
  // Central flue riser
  const flueMat = new THREE.MeshStandardMaterial({
    color: 0xd9c5a8,
    emissive: 0xb87d4b,
    emissiveIntensity: 0.0,
    metalness: 0.7,
    roughness: 0.3,
    transparent: true,
    opacity: 0.0
  });
  const flue = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.95, 20), flueMat);
  flue.position.set(-0.08, 2.55, -0.04);
  heatGroup.add(flue);

  // 5 Concentric Bronze/Gold Radiant Heat Wave Rings expanding outward
  const heatRings = [];
  for (let r = 0; r < 5; r++) {
    const ringMat = new THREE.MeshBasicMaterial({
      color: r % 2 === 0 ? 0xd9a066 : 0xb87d4b,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.018, 10, 48), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0.05, 1.15 + r * 0.32, 0.05);
    heatGroup.add(ring);
    heatRings.push({ mesh: ring, mat: ringMat, phase: r / 5 });
  }

  // State & Smooth Transitions
  let heatMode = false;
  let heatProgress = 0;
  let isDragging = false;
  let prevX = 0;
  let targetRotY = -0.32;
  let currentRotY = -0.32;

  function setMaterial(key) {
    const spec = materialSpecs[key];
    if (!spec) return;
    stoneMat.map = spec.tex;
    stoneMat.roughness = spec.roughness;
    stoneMat.metalness = spec.metalness;
    stoneMat.needsUpdate = true;

    document.querySelectorAll(".mat-btn").forEach((btn) => {
      const active = btn.dataset.material === key;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    const nameEl = document.getElementById("studio3d-mat-name");
    const charEl = document.getElementById("studio3d-mat-char");
    const heatEl = document.getElementById("studio3d-mat-heat");
    if (nameEl) nameEl.textContent = spec.name;
    if (charEl) charEl.textContent = spec.charakter;
    if (heatEl) heatEl.textContent = spec.waerme;
  }

  function setHeatMode(active) {
    heatMode = Boolean(active);
    const toggleBtn = document.getElementById("heat-mode-toggle");
    const pill = document.getElementById("studio3d-heat-pill");
    const statusText = document.getElementById("heat-toggle-status");
    if (toggleBtn) toggleBtn.setAttribute("aria-pressed", String(heatMode));
    if (pill) pill.classList.toggle("is-visible", heatMode);
    if (statusText) {
      statusText.textContent = heatMode
        ? "Schamotte-Speicherkern & Strahlungswellen sichtbar"
        : "Inneren Schamotte-Speicherkern & Wärmewellen anzeigen";
    }
  }

  // Wire UI buttons
  document.querySelectorAll(".mat-btn").forEach((btn) => {
    btn.addEventListener("click", () => setMaterial(btn.dataset.material));
  });
  const toggleBtn = document.getElementById("heat-mode-toggle");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => setHeatMode(!heatMode));
  }

  // Pointer Orbit Interaction
  container.addEventListener("pointerdown", (e) => {
    isDragging = true;
    prevX = e.clientX;
    container.setPointerCapture?.(e.pointerId);
  });
  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - prevX;
    prevX = e.clientX;
    targetRotY += dx * 0.0085;
  });
  window.addEventListener("pointerup", () => {
    isDragging = false;
  });

  // Resize handling
  function resize() {
    const w = container.clientWidth || 640;
    const h = container.clientHeight || 520;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(resize).observe(container);
  } else {
    window.addEventListener("resize", resize);
  }

  // Expose API for QA
  window.__ofenWilms3D = {
    setMaterial,
    setHeatMode,
    getState: () => ({ heatMode, heatProgress, rotY: currentRotY })
  };

  // Animation loop
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    if (!isDragging) {
      targetRotY += 0.0018;
    }
    currentRotY += (targetRotY - currentRotY) * 0.08;
    root.rotation.y = currentRotY;

    // Flickering fire light
    fireLight.intensity = 3.5 + Math.sin(t * 7.3) * 0.45 + Math.cos(t * 13.1) * 0.25;

    // Animate flames
    flames.forEach((f) => {
      const sY = 0.86 + Math.sin(t * f.speed + f.phase) * 0.22;
      const sX = 0.92 + Math.cos(t * (f.speed * 0.8) + f.phase) * 0.1;
      f.mesh.scale.set(sX, sY, sX);
      f.mesh.position.y = f.baseY + (sY - 1) * 0.12;
    });

    // Animate rising embers
    const pos = emberGeo.attributes.position.array;
    for (let i = 0; i < emberCount; i++) {
      const seed = emberSeeds[i];
      const prog = (t * seed.speed + seed.offset) % 1;
      pos[i * 3] = seed.x + Math.sin(t * 2.4 + i) * 0.05;
      pos[i * 3 + 1] = 0.46 + prog * 0.86;
      pos[i * 3 + 2] = seed.z + Math.cos(t * 2.1 + i) * 0.04;
    }
    emberGeo.attributes.position.needsUpdate = true;

    // Smooth Heat Radiation X-Ray Transition
    const targetHeat = heatMode ? 1 : 0;
    heatProgress += (targetHeat - heatProgress) * 0.08;

    stoneMat.opacity = 1.0 - heatProgress * 0.72;
    stoneMat.depthWrite = heatProgress < 0.35;

    coreMat.opacity = heatProgress * 0.92;
    coreMat.emissiveIntensity = heatProgress * (0.95 + Math.sin(t * 3.2) * 0.25);

    flueMat.opacity = heatProgress * 0.82;
    flueMat.emissiveIntensity = heatProgress * 0.35;

    heatRings.forEach((hr) => {
      const cycle = (t * 0.38 + hr.phase) % 1;
      const scale = 0.72 + cycle * 1.45;
      hr.mesh.scale.set(scale, scale, 1);
      hr.mat.opacity = heatProgress * Math.sin(cycle * Math.PI) * 0.72;
    });

    renderer.render(scene, camera);
  }
  animate();
})();

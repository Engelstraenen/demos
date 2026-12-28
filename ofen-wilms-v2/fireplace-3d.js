/* ==========================================================================
   Ofen Wilms GmbH – Fotorealistische 3D-Material- & Wärmestudie
   Blender 4.5 Cycles PBR 360°-Turntable (96 Frames) + Live-Volumenfeuer
   ========================================================================== */
(() => {
  const container = document.getElementById('fireplace-3d-canvas');
  if (!container) return;

  const META = {"angles": 24, "res": [800, 600], "frames": [{"idx": 0, "deg": 0.0, "fb": {"vis": 0.9181, "center": [0.50257, 0.63512], "corners": [[0.39717, 0.53296], [0.60167, 0.52473], [0.60098, 0.7305], [0.39791, 0.75171]]}}, {"idx": 1, "deg": 15.0, "fb": {"vis": 0.9857, "center": [0.47613, 0.63462], "corners": [[0.36549, 0.52978], [0.58441, 0.52712], [0.58382, 0.73666], [0.36644, 0.74353]]}}, {"idx": 2, "deg": 30.0, "fb": {"vis": 0.9758, "center": [0.45167, 0.63292], "corners": [[0.34509, 0.52601], [0.56037, 0.52901], [0.55995, 0.74153], [0.34615, 0.7338]]}}, {"idx": 3, "deg": 45.0, "fb": {"vis": 0.8912, "center": [0.43114, 0.6302], "corners": [[0.33666, 0.52199], [0.53129, 0.53022], [0.53106, 0.74465], [0.33775, 0.72343]]}}, {"idx": 4, "deg": 60.0, "fb": {"vis": 0.7413, "center": [0.41601, 0.62669], "corners": [[0.33977, 0.51803], [0.49952, 0.53063], [0.49952, 0.74571], [0.3408, 0.71322]]}}, {"idx": 5, "deg": 75.0, "fb": {"vis": 0.5402, "center": [0.40722, 0.6227], "corners": [[0.35318, 0.51439], [0.46779, 0.5302], [0.46802, 0.74459], [0.3541, 0.70382]]}}, {"idx": 6, "deg": 90.0, "fb": {"vis": 0.305, "center": [0.40506, 0.61854], "corners": [[0.37521, 0.51126], [0.43883, 0.52896], [0.43926, 0.74141], [0.37597, 0.69574]]}}, {"idx": 7, "deg": 105.0, "fb": {"vis": 0.0535, "center": [0.40935, 0.61451], "corners": [[0.40397, 0.50878], [0.41497, 0.52706], [0.41556, 0.73649], [0.40454, 0.68933]]}}, {"idx": 8, "deg": 120.0, "fb": {"vis": 0.0, "center": [0.41947, 0.61085], "corners": [[0.43758, 0.50704], [0.39793, 0.52466], [0.39863, 0.73031], [0.43795, 0.68482]]}}, {"idx": 9, "deg": 135.0, "fb": {"vis": 0.0, "center": [0.4345, 0.60778], "corners": [[0.47418, 0.50607], [0.38867, 0.52197], [0.38941, 0.72339], [0.47433, 0.68233]]}}, {"idx": 10, "deg": 150.0, "fb": {"vis": 0.0, "center": [0.45337, 0.60545], "corners": [[0.51198, 0.50592], [0.38737, 0.51922], [0.38811, 0.71628], [0.51191, 0.68195]]}}, {"idx": 11, "deg": 165.0, "fb": {"vis": 0.0, "center": [0.47488, 0.60398], "corners": [[0.54923, 0.50659], [0.39365, 0.51659], [0.39432, 0.70949], [0.54894, 0.68367]]}}, {"idx": 12, "deg": 180.0, "fb": {"vis": 0.0, "center": [0.49777, 0.60342], "corners": [[0.58415, 0.50805], [0.40662, 0.51424], [0.4072, 0.70341], [0.58365, 0.68744]]}}, {"idx": 13, "deg": 195.0, "fb": {"vis": 0.0, "center": [0.52079, 0.6038], "corners": [[0.61491, 0.51027], [0.42513, 0.51229], [0.42559, 0.69839], [0.61422, 0.69318]]}}, {"idx": 14, "deg": 210.0, "fb": {"vis": 0.0, "center": [0.54266, 0.6051], "corners": [[0.63963, 0.51318], [0.44787, 0.51084], [0.44818, 0.69465], [0.63877, 0.70068]]}}, {"idx": 15, "deg": 225.0, "fb": {"vis": 0.0, "center": [0.56213, 0.60727], "corners": [[0.65642, 0.51665], [0.47343, 0.50996], [0.47359, 0.69236], [0.65542, 0.70964]]}}, {"idx": 16, "deg": 240.0, "fb": {"vis": 0.0, "center": [0.57799, 0.61021], "corners": [[0.66348, 0.52052], [0.50041, 0.50966], [0.5004, 0.6916], [0.66241, 0.71962]]}}, {"idx": 17, "deg": 255.0, "fb": {"vis": 0.0, "center": [0.58913, 0.61377], "corners": [[0.6594, 0.52455], [0.52736, 0.50997], [0.52719, 0.69241], [0.65832, 0.73002]]}}, {"idx": 18, "deg": 270.0, "fb": {"vis": 0.0, "center": [0.5946, 0.61775], "corners": [[0.64338, 0.52845], [0.55286, 0.51088], [0.55254, 0.69474], [0.64237, 0.74009]]}}, {"idx": 19, "deg": 285.0, "fb": {"vis": 0.0, "center": [0.59372, 0.62191], "corners": [[0.61567, 0.53188], [0.57549, 0.51234], [0.57503, 0.69852], [0.61484, 0.74894]]}}, {"idx": 20, "deg": 300.0, "fb": {"vis": 0.074, "center": [0.58619, 0.62595], "corners": [[0.57785, 0.53451], [0.59386, 0.5143], [0.59327, 0.70358], [0.57728, 0.7557]]}}, {"idx": 21, "deg": 315.0, "fb": {"vis": 0.3371, "center": [0.57223, 0.62958], "corners": [[0.53284, 0.53603], [0.60664, 0.51666], [0.60597, 0.70968], [0.5326, 0.75963]]}}, {"idx": 22, "deg": 330.0, "fb": {"vis": 0.5788, "center": [0.55264, 0.63247], "corners": [[0.48471, 0.53628], [0.6127, 0.5193], [0.61197, 0.71649], [0.48483, 0.76025]]}}, {"idx": 23, "deg": 345.0, "fb": {"vis": 0.7783, "center": [0.5288, 0.63438], "corners": [[0.43804, 0.53521], [0.61117, 0.52206], [0.61043, 0.7236], [0.4385, 0.7575]]}}]};
  const ANGLES = META.angles || 24;
  const BASE = 'assets/studio3d';

  const MATERIALS = {
    travertin: {
      name: 'Natur-Travertin',
      char: 'Offenporig, warm & architektonisch ruhig',
      heat: 'Gleichmäßige, milde Strahlungswärme',
    },
    basalt: {
      name: 'Basalt-Schiefer',
      char: 'Tiefes Anthrazit mit markanter Spaltstruktur',
      heat: 'Hoher Feuerkontrast & beständige Speicherwärme',
    },
    keramik: {
      name: 'Kachel-Keramik',
      char: 'Handglasierte Ofenkacheln in warmem Sand-Terrakotta',
      heat: 'Klassische Kachelofen-Strahlungswärme über Stunden',
    },
  };

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // State
  let activeMaterial = 'travertin';
  let heatMode = false;
  let currentFrameFloat = 0; // 0 .. ANGLES
  let velocity = 0;
  let isDragging = false;
  let dragStartX = 0;
  let lastPointerX = 0;
  let isVisible = false;
  let hasStartedLoad = false;
  let crossfade = { fromKey: null, fromIdx: 0, alpha: 1 };

  // Image cache per state ('travertin' | 'basalt' | 'keramik' | 'waerme')
  const cache = {
    travertin: new Array(ANGLES),
    basalt: new Array(ANGLES),
    keramik: new Array(ANGLES),
    waerme: new Array(ANGLES),
  };
  const loadedSets = new Set();

  // Create Canvas
  const canvas = document.createElement('canvas');
  canvas.className = 'studio3d-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  container.insertBefore(canvas, container.firstChild);
  const ctx = canvas.getContext('2d', { alpha: false });

  // Hidden looping volumetric fire video
  const fireVideo = document.createElement('video');
  fireVideo.src = BASE + '/fire-loop.mp4';
  fireVideo.muted = true;
  fireVideo.loop = true;
  fireVideo.playsInline = true;
  fireVideo.setAttribute('muted', '');
  fireVideo.setAttribute('playsinline', '');
  fireVideo.preload = 'none';
  let fireReady = false;
  fireVideo.addEventListener('canplay', () => {
    fireReady = true;
    if (!reducedMotion && isVisible) {
      fireVideo.play().catch(() => {});
    }
  });

  // Subtle ember sparks state
  const sparks = Array.from({ length: 14 }, (_, i) => ({
    u: 0.18 + Math.random() * 0.64,
    v: Math.random(),
    speed: 0.18 + Math.random() * 0.28,
    drift: (Math.random() - 0.5) * 0.18,
    size: 1.0 + Math.random() * 1.6,
    phase: i * 1.37,
  }));

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function loadFrame(key, idx) {
    if (cache[key][idx]) return cache[key][idx];
    const img = new Image();
    img.decoding = 'async';
    img.src = BASE + '/' + key + '/f_' + pad2(idx) + '.webp';
    cache[key][idx] = img;
    return img;
  }

  function preloadSet(key) {
    if (loadedSets.has(key)) return;
    loadedSets.add(key);
    // Load hero angle first, then fan out for instant responsiveness
    const order = [0, 1, 23, 2, 22, 3, 21];
    for (let i = 0; i < ANGLES; i++) {
      if (!order.includes(i)) order.push(i);
    }
    order.forEach((idx) => loadFrame(key, idx));
  }

  function activeKey() {
    return heatMode ? 'waerme' : activeMaterial;
  }

  function normIdx(f) {
    const r = Math.round(f) % ANGLES;
    return r < 0 ? r + ANGLES : r;
  }

  function getReadyImage(key, idx) {
    const im = cache[key][idx];
    if (im && im.complete && im.naturalWidth > 0) return im;
    // Fallback to nearest loaded frame in same set, or hero frame
    for (let d = 1; d < ANGLES; d++) {
      const a = cache[key][(idx + d) % ANGLES];
      if (a && a.complete && a.naturalWidth > 0) return a;
      const b = cache[key][(idx - d + ANGLES) % ANGLES];
      if (b && b.complete && b.naturalWidth > 0) return b;
    }
    return null;
  }

  // Sizing (crisp DPR up to 2x)
  let cw = 800;
  let ch = 600;
  function resize() {
    const rect = container.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = Math.round(rect.width);
    ch = Math.round(rect.height);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  // Compute object-fit: contain rectangle for 800x600 Cycles render inside viewport
  function getDrawRect() {
    const srcRatio = META.res[0] / META.res[1]; // 4/3
    const dstRatio = cw / ch;
    let dw, dh, dx, dy;
    if (dstRatio > srcRatio) {
      dh = ch;
      dw = dh * srcRatio;
      dx = (cw - dw) * 0.5;
      dy = 0;
    } else {
      dw = cw;
      dh = dw / srcRatio;
      dx = 0;
      dy = (ch - dh) * 0.5;
    }
    return { dx, dy, dw, dh };
  }

  // Render loop
  let lastTs = performance.now();
  function render(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    if (isVisible) {
      // Smooth turntable inertia
      if (!isDragging && Math.abs(velocity) > 0.001) {
        currentFrameFloat += velocity * dt;
        velocity *= Math.pow(0.06, dt);
        if (Math.abs(velocity) < 0.015) velocity = 0;
      }

      // Smooth state crossfade
      if (crossfade.alpha < 1) {
        crossfade.alpha = Math.min(1, crossfade.alpha + dt * 4.5);
      }

      const key = activeKey();
      const idx = normIdx(currentFrameFloat);
      const img = getReadyImage(key, idx);

      // Seamless studio basalt backdrop (#0c0a09 matches Blender Cycles camera background)
      ctx.fillStyle = '#0c0a09';
      ctx.fillRect(0, 0, cw, ch);

      const { dx, dy, dw, dh } = getDrawRect();

      // Draw previous state underneath during crossfade
      if (crossfade.alpha < 1 && crossfade.fromKey) {
        const prevImg = getReadyImage(crossfade.fromKey, idx);
        if (prevImg) {
          ctx.globalAlpha = 1;
          ctx.drawImage(prevImg, dx, dy, dw, dh);
        }
      }

      if (img) {
        ctx.globalAlpha = crossfade.alpha;
        ctx.drawImage(img, dx, dy, dw, dh);
        ctx.globalAlpha = 1;
      }

      // Live volumetric fire overlay & flickering firelight on stone/hearth!
      const frameMeta = META.frames[idx];
      if (frameMeta && frameMeta.fb && frameMeta.fb.vis > 0.16) {
        const vis = Math.min(1, (frameMeta.fb.vis - 0.16) / 0.45);
        const pts = frameMeta.fb.corners.map(([nx, ny]) => [dx + nx * dw, dy + ny * dh]);
        const cx = dx + frameMeta.fb.center[0] * dw;
        const cy = dy + frameMeta.fb.center[1] * dh;

        // Bounding box of projected firebox quad
        const minX = Math.min(pts[0][0], pts[1][0], pts[2][0], pts[3][0]);
        const maxX = Math.max(pts[0][0], pts[1][0], pts[2][0], pts[3][0]);
        const minY = Math.min(pts[0][1], pts[1][1], pts[2][1], pts[3][1]);
        const maxY = Math.max(pts[0][1], pts[1][1], pts[2][1], pts[3][1]);
        const bw = maxX - minX;
        const bh = maxY - minY;

        // Organic fire flicker factor
        const t = ts * 0.001;
        const flicker = reducedMotion
          ? 0.0
          : 0.5 + 0.25 * Math.sin(t * 7.3) + 0.15 * Math.sin(t * 13.1 + 1.4) + 0.10 * Math.cos(t * 19.7);

        // 1. Perspective-clipped live volumetric fire video inside firebox
        if (fireReady && bw > 10 && bh > 10) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(pts[0][0], pts[0][1]);
          ctx.lineTo(pts[1][0], pts[1][1]);
          ctx.lineTo(pts[2][0], pts[2][1]);
          ctx.lineTo(pts[3][0], pts[3][1]);
          ctx.closePath();
          ctx.clip();

          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.78 * vis;
          // Position fire slightly lower in firebox so flames rise naturally off the charred logs
          ctx.drawImage(fireVideo, minX - bw * 0.12, minY + bh * 0.04, bw * 1.24, bh * 0.96);

          // 2. Subtle rising ember sparks inside firebox
          if (!reducedMotion) {
            for (const s of sparks) {
              s.v -= s.speed * dt;
              if (s.v < 0.05) {
                s.v = 0.92;
                s.u = 0.20 + Math.random() * 0.60;
              }
              const sx = minX + (s.u + Math.sin(t * 3.0 + s.phase) * 0.04) * bw;
              const sy = minY + s.v * bh;
              const sa = Math.sin(s.v * Math.PI) * 0.65 * vis;
              ctx.globalAlpha = sa;
              ctx.fillStyle = '#ffae42';
              ctx.beginPath();
              ctx.arc(sx, sy, s.size, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
        }

        // 3. Soft flickering warm firelight spill on stone, hearth bench & oak floor
        if (!reducedMotion && bw > 10) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const spillR = Math.max(bw, bh) * 2.15;
          const grad = ctx.createRadialGradient(cx, cy + bh * 0.25, bw * 0.08, cx, cy + bh * 0.35, spillR);
          const intensity = (0.045 + flicker * 0.055) * vis;
          grad.addColorStop(0, 'rgba(255, 138, 42, ' + (intensity * 1.6).toFixed(4) + ')');
          grad.addColorStop(0.45, 'rgba(232, 102, 24, ' + (intensity * 0.65).toFixed(4) + ')');
          grad.addColorStop(1, 'rgba(232, 102, 24, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(dx, dy, dw, dh);
          ctx.restore();
        }
      }

      // 4. Soft breathing volumetric thermal radiance in Heat Mode (NO rings!)
      if (heatMode && !reducedMotion) {
        const t = ts * 0.001;
        const pulse = 0.5 + 0.5 * Math.sin(t * 1.65);
        const hcx = dx + dw * 0.48;
        const hcy = dy + dh * 0.38;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const hgrad = ctx.createRadialGradient(hcx, hcy, dw * 0.06, hcx, hcy, dw * 0.36);
        const ha = 0.06 + pulse * 0.065;
        hgrad.addColorStop(0, 'rgba(255, 132, 40, ' + ha.toFixed(4) + ')');
        hgrad.addColorStop(0.55, 'rgba(212, 122, 52, ' + (ha * 0.42).toFixed(4) + ')');
        hgrad.addColorStop(1, 'rgba(212, 122, 52, 0)');
        ctx.fillStyle = hgrad;
        ctx.fillRect(dx, dy, dw, dh);
        ctx.restore();
      }
    }

    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);

  // Lazy load when section approaches viewport
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      isVisible = e.isIntersecting;
      if (isVisible) {
        if (!hasStartedLoad) {
          hasStartedLoad = true;
          preloadSet('travertin');
          fireVideo.preload = 'auto';
          fireVideo.load();
          // Preload other sets gently after hero is ready
          setTimeout(() => {
            preloadSet('basalt');
            preloadSet('keramik');
            preloadSet('waerme');
          }, 900);
        }
        if (fireReady && !reducedMotion) {
          fireVideo.play().catch(() => {});
        }
      } else if (!fireVideo.paused) {
        fireVideo.pause();
      }
    }
  }, { rootMargin: '260px 0px' });
  io.observe(container);

  // Load initial hero frame immediately for instant first paint
  loadFrame('travertin', 0);

  // Pointer drag for 360° Turntable
  container.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    isDragging = true;
    velocity = 0;
    dragStartX = e.clientX;
    lastPointerX = e.clientX;
    container.setPointerCapture(e.pointerId);
  });

  container.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dxPx = e.clientX - lastPointerX;
    lastPointerX = e.clientX;
    const deltaFrames = -dxPx * (ANGLES / Math.max(280, cw * 0.72));
    currentFrameFloat += deltaFrames;
    velocity = deltaFrames * 14;
  });

  function endDrag(e) {
    if (!isDragging) return;
    isDragging = false;
    try { container.releasePointerCapture(e.pointerId); } catch (_) {}
  }
  container.addEventListener('pointerup', endDrag);
  container.addEventListener('pointercancel', endDrag);

  // UI Wiring: Material Switcher & Heat Mode Toggle
  const matButtons = Array.from(document.querySelectorAll('.mat-btn[data-material]'));
  const heatBtn = document.getElementById('heat-mode-toggle');
  const heatPill = document.getElementById('studio3d-heat-pill');
  const heatStatus = document.getElementById('heat-toggle-status');
  const specName = document.getElementById('studio3d-mat-name');
  const specChar = document.getElementById('studio3d-mat-char');
  const specHeat = document.getElementById('studio3d-mat-heat');

  function triggerCrossfade(prevKey) {
    if (prevKey !== activeKey()) {
      crossfade.fromKey = prevKey;
      crossfade.alpha = 0;
    }
  }

  function updateSpecs() {
    const m = MATERIALS[activeMaterial];
    if (!m) return;
    if (specName) specName.textContent = heatMode ? 'Schamotte-Speicherkern (Schnitt)' : m.name;
    if (specChar) specChar.textContent = heatMode ? '4-stufige gemauerte Heizgaszüge · Speichermasse' : m.char;
    if (specHeat) specHeat.textContent = heatMode ? 'Langanhaltende, milde Strahlungswärme' : m.heat;
  }

  matButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mat = btn.getAttribute('data-material');
      if (!MATERIALS[mat]) return;
      const prev = activeKey();
      activeMaterial = mat;
      preloadSet(mat);
      if (heatMode) {
        heatMode = false;
        if (heatBtn) {
          heatBtn.classList.remove('is-active');
          heatBtn.setAttribute('aria-pressed', 'false');
        }
        if (heatPill) heatPill.classList.remove('is-visible');
        if (heatStatus) heatStatus.textContent = 'Inneren Schamotte-Speicherkern & Strahlungswärme anzeigen';
      }
      matButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      triggerCrossfade(prev);
      updateSpecs();
    });
  });

  if (heatBtn) {
    heatBtn.addEventListener('click', () => {
      const prev = activeKey();
      heatMode = !heatMode;
      if (heatMode) preloadSet('waerme');
      heatBtn.classList.toggle('is-active', heatMode);
      heatBtn.setAttribute('aria-pressed', heatMode ? 'true' : 'false');
      if (heatPill) heatPill.classList.toggle('is-visible', heatMode);
      if (heatStatus) {
        heatStatus.textContent = heatMode
          ? 'Gemauerter Schamotte-Speicherkern aktiv'
          : 'Inneren Schamotte-Speicherkern & Strahlungswärme anzeigen';
      }
      triggerCrossfade(prev);
      updateSpecs();
    });
  }

  // Expose tiny test hook for QA verification (rotate / state inspection)
  window.__ofenWilms3D = {
    setAngleIndex(i) { currentFrameFloat = i; },
    getState() { return { activeMaterial, heatMode, frame: normIdx(currentFrameFloat), fireReady }; }
  };
})();

/* ==========================================================================
   OFEN WILMS GMBH — Fotorealistische Material- & Wärmestudie (v5.1)
   - Nahtlose 720p-Feuer-Loops im Ruhezustand (feste Kamera, echtes Feuer)
   - 32 hochauflösende WebP-Schwenkframes (960×720) pro Variante für Ziehen/Schwenken
   - Dezente Echtzeit-Effekte (Glut-Funken, feiner Rauch/Hitzeflimmern, flackernder
     Feuerschein & Wärmeaura im Schamotte-Schnitt) — auch während des Schwenkens
   - Sanftes Zurückgleiten zur Ruheposition nach dem Loslassen
   - Lazy Loading über IntersectionObserver
   ========================================================================== */

(function initMaterialStudio() {
  const viewport = document.getElementById('fireplace-3d-canvas');
  const posterEl = document.getElementById('studio3d-poster');
  const videoEl = document.getElementById('studio3d-video');
  const canvas = document.getElementById('studio3d-pan-canvas');
  const fxCanvas = document.getElementById('studio3d-fx-canvas');
  if (!viewport || !posterEl || !videoEl || !canvas) return;

  const ctx = canvas.getContext('2d', { alpha: false });
  const fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;
  if (!ctx) return;

  const FRAME_COUNT = 32;
  const BASE = 'assets/studio3d';

  const MATERIALS = {
    travertin: {
      name: 'Natur-Travertin',
      caption: 'Monolith-Kamin · Natur-Travertin',
      heat: 'Milde Strahlungswärme',
      alt: 'Architektur-Monolithkamin in Natur-Travertin mit lebendigem Holzfeuer im abendlichen Wohnraum',
      cta: 'kontakt.html?typ=Architektur-Holzkamin&material=Natur-Travertin',
    },
    basalt: {
      name: 'Basalt-Schiefer',
      caption: 'Monolith-Kamin · Basalt-Schiefer',
      heat: 'Hoher Feuerkontrast · Speicherwärme',
      alt: 'Architektur-Monolithkamin in dunklem Basalt-Schiefer mit lebendigem Holzfeuer im abendlichen Wohnraum',
      cta: 'kontakt.html?typ=Architektur-Holzkamin&material=Basalt-Schiefer',
    },
    keramik: {
      name: 'Kachel-Keramik',
      caption: 'Monolith-Kamin · Kachel-Keramik',
      heat: 'Kachelofen-Strahlungswärme',
      alt: 'Architektur-Monolithkamin mit handglasierten Kachel-Keramik-Ofenkacheln in Sand-Terrakotta',
      cta: 'kontakt.html?typ=Speicher-%20%26%20Kachelofen&material=Kachel-Keramik',
    },
    waerme: {
      name: 'Schamotte-Speicherkern (Travertin)',
      caption: 'Schamotte-Speicherkern · Schnittmodell (Natur-Travertin)',
      heat: 'Langanhaltende Speicherwärme',
      alt: 'Schnittmodell am Natur-Travertin-Kamin mit gemauertem Schamotte-Speicherkern und warmer Wärmeaura',
      cta: 'kontakt.html?typ=Speicher-%20%26%20Kachelofen&material=Schamotte-Speicherkern',
    },
  };

  let activeMaterial = 'travertin';
  let heatMode = false;
  let hasActivatedMedia = false;
  let isInViewport = false;

  let panProgress = 0;
  let isDragging = false;
  let lastPointerX = 0;
  let returnTimer = null;
  let returnAnimId = null;

  const frameSets = {
    travertin: new Array(FRAME_COUNT),
    basalt: new Array(FRAME_COUNT),
    keramik: new Array(FRAME_COUNT),
    waerme: new Array(FRAME_COUNT),
  };
  const preloadStarted = {
    travertin: false,
    basalt: false,
    keramik: false,
    waerme: false,
  };

  function activeKey() {
    return heatMode ? 'waerme' : activeMaterial;
  }

  function frameUrl(key, idx) {
    return BASE + '/' + key + '/frame_' + String(idx + 1).padStart(2, '0') + '.webp';
  }

  function videoUrl(key) {
    return BASE + '/' + key + '-fire.mp4';
  }

  function preloadFrames(key) {
    if (preloadStarted[key]) return;
    preloadStarted[key] = true;
    const set = frameSets[key];
    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.decoding = 'async';
      img.src = frameUrl(key, i);
      img.onload = () => {
        if (key === activeKey() && viewport.classList.contains('is-panning')) {
          renderPanFrame();
        }
      };
      set[i] = img;
    }
  }

  // Cover-projection helper so both canvas & FX map identically onto 960x720 source space
  function getCoverMetrics(cw, ch) {
    const iw = 960;
    const ih = 720;
    const scale = Math.max(cw / iw, ch / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (cw - dw) * 0.5;
    const dy = (ch - dh) * 0.5;
    return { dx, dy, dw, dh, scale };
  }

  function resizeCanvas() {
    const rect = viewport.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    if (fxCanvas && (fxCanvas.width !== w || fxCanvas.height !== h)) {
      fxCanvas.width = w;
      fxCanvas.height = h;
    }
    if (viewport.classList.contains('is-panning')) {
      renderPanFrame();
    }
  }

  function drawCover(img) {
    const m = getCoverMetrics(canvas.width, canvas.height);
    ctx.drawImage(img, m.dx, m.dy, m.dw, m.dh);
  }

  const panFill = document.getElementById('studio3d-pan-fill');
  function updatePanMeter() {
    if (!panFill) return;
    const pct = Math.max(0, Math.min(1, panProgress)) * 316;
    panFill.style.transform = 'translateX(' + pct.toFixed(1) + '%)';
  }

  function renderPanFrame() {
    const key = activeKey();
    const set = frameSets[key];
    const idx = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(panProgress * (FRAME_COUNT - 1))));
    let img = set[idx];
    if (!img || !img.complete || img.naturalWidth === 0) {
      for (let d = 1; d < FRAME_COUNT; d++) {
        if (idx - d >= 0 && set[idx - d] && set[idx - d].complete && set[idx - d].naturalWidth > 0) {
          img = set[idx - d];
          break;
        }
        if (idx + d < FRAME_COUNT && set[idx + d] && set[idx + d].complete && set[idx + d].naturalWidth > 0) {
          img = set[idx + d];
          break;
        }
      }
    }
    if (img && img.complete && img.naturalWidth > 0) {
      drawCover(img);
    } else if (posterEl.complete && posterEl.naturalWidth > 0) {
      drawCover(posterEl);
    }
    updatePanMeter();
  }

  // ---- Subtle Atmospheric FX Engine (embers, smoke wisps, flickering glow, thermal aura) ----
  const sparks = Array.from({ length: 22 }, () => ({
    rx: (Math.random() - 0.5) * 0.19,
    ry: Math.random() * 0.18,
    vy: 0.022 + Math.random() * 0.042,
    vx: (Math.random() - 0.5) * 0.014,
    phase: Math.random() * Math.PI * 2,
    size: 0.9 + Math.random() * 1.5,
    life: Math.random(),
  }));

  const wisps = Array.from({ length: 7 }, (_, i) => ({
    rx: (Math.random() - 0.5) * 0.15,
    life: i / 7,
    speed: 0.075 + Math.random() * 0.045,
    radius: 0.032 + Math.random() * 0.028,
    drift: (Math.random() - 0.5) * 0.02,
  }));

  let fxRafId = null;
  let lastFxTime = 0;

  function renderFx(now) {
    if (!fxCtx || !fxCanvas || !isInViewport) {
      fxRafId = null;
      return;
    }
    const dt = lastFxTime ? Math.min(0.05, (now - lastFxTime) / 1000) : 0.016;
    lastFxTime = now;

    const cw = fxCanvas.width;
    const ch = fxCanvas.height;
    fxCtx.clearRect(0, 0, cw, ch);

    const m = getCoverMetrics(cw, ch);
    const isPanning = viewport.classList.contains('is-panning');
    const t = now * 0.001;

    // Firebox center shifts subtly with 65° pan arc
    const fxNormX = 0.482 + panProgress * 0.018;
    const fxNormY = 0.625;
    const cx = m.dx + fxNormX * m.dw;
    const cy = m.dy + fxNormY * m.dh;

    // Multi-frequency organic firelight flicker
    const flicker =
      0.5 +
      0.24 * Math.sin(t * 7.3) +
      0.16 * Math.sin(t * 13.7 + 1.2) +
      0.10 * Math.cos(t * 21.1 + 0.4);
    const boost = isPanning ? 1.45 : 0.85;

    // 1. Soft flickering firelight reflection bloom over firebox & hearth
    const glowR = m.dw * (0.21 + 0.02 * flicker);
    const glowGrad = fxCtx.createRadialGradient(cx, cy + m.dh * 0.02, glowR * 0.06, cx, cy + m.dh * 0.04, glowR);
    glowGrad.addColorStop(0, 'rgba(255, 178, 76, ' + (0.14 * flicker * boost).toFixed(3) + ')');
    glowGrad.addColorStop(0.45, 'rgba(235, 118, 34, ' + (0.075 * flicker * boost).toFixed(3) + ')');
    glowGrad.addColorStop(1, 'rgba(200, 80, 15, 0)');
    fxCtx.fillStyle = glowGrad;
    fxCtx.fillRect(cx - glowR, cy - glowR, glowR * 2, glowR * 2);

    // 2. Delicate warm smoke / heat-shimmer wisps rising inside upper firebox
    for (let i = 0; i < wisps.length; i++) {
      const w = wisps[i];
      w.life += dt * w.speed;
      if (w.life >= 1) {
        w.life = 0;
        w.rx = (Math.random() - 0.5) * 0.15;
      }
      const alpha = Math.sin(w.life * Math.PI) * (isPanning ? 0.075 : 0.042);
      const wx = cx + (w.rx + Math.sin(t * 1.8 + i) * w.drift) * m.dw;
      const wy = cy + (0.03 - w.life * 0.15) * m.dh;
      const wr = w.radius * m.dw * (0.8 + w.life * 0.65);
      const wg = fxCtx.createRadialGradient(wx, wy, 0, wx, wy, wr);
      wg.addColorStop(0, 'rgba(255, 204, 148, ' + alpha.toFixed(3) + ')');
      wg.addColorStop(1, 'rgba(255, 160, 90, 0)');
      fxCtx.fillStyle = wg;
      fxCtx.beginPath();
      fxCtx.arc(wx, wy, wr, 0, Math.PI * 2);
      fxCtx.fill();
    }

    // 3. Glowing ember sparks (Glut-Funken) rising gently inside the glass firebox
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (let i = 0; i < sparks.length; i++) {
      const s = sparks[i];
      s.life += dt * (0.45 + s.vy * 4.5);
      if (s.life >= 1) {
        s.life = 0;
        s.rx = (Math.random() - 0.5) * 0.18;
        s.ry = 0;
      }
      const sx = cx + (s.rx + Math.sin(t * 3.4 + s.phase) * 0.012 + s.vx * s.life) * m.dw;
      const sy = cy + (0.065 - s.life * 0.175) * m.dh;
      const a = Math.sin(s.life * Math.PI) * (isPanning ? 0.82 : 0.56);
      const rad = s.size * dpr * (0.7 + 0.3 * (1 - s.life));
      fxCtx.fillStyle = 'rgba(255, 205, 110, ' + a.toFixed(3) + ')';
      fxCtx.beginPath();
      fxCtx.arc(sx, sy, rad, 0, Math.PI * 2);
      fxCtx.fill();
    }

    // 4. Subtle warm thermal radiance aura over the Schamotte cutaway in Heat Mode
    if (heatMode) {
      const hCx = m.dx + (0.485 + panProgress * 0.018) * m.dw;
      const hCy = m.dy + 0.31 * m.dh;
      const hPulse = 0.65 + 0.35 * Math.sin(t * 2.1);
      const hR = m.dw * 0.22;
      const hGrad = fxCtx.createRadialGradient(hCx, hCy, hR * 0.08, hCx, hCy, hR);
      hGrad.addColorStop(0, 'rgba(255, 166, 72, ' + (0.13 * hPulse).toFixed(3) + ')');
      hGrad.addColorStop(0.55, 'rgba(220, 116, 40, ' + (0.055 * hPulse).toFixed(3) + ')');
      hGrad.addColorStop(1, 'rgba(200, 90, 20, 0)');
      fxCtx.fillStyle = hGrad;
      fxCtx.fillRect(hCx - hR, hCy - hR, hR * 2, hR * 2);
    }

    fxRafId = requestAnimationFrame(renderFx);
  }

  function startFxLoop() {
    if (!fxCtx || fxRafId) return;
    lastFxTime = 0;
    fxRafId = requestAnimationFrame(renderFx);
  }

  function stopFxLoop() {
    if (fxRafId) {
      cancelAnimationFrame(fxRafId);
      fxRafId = null;
    }
  }

  // ---- Pan & Return Transitions ----
  function cancelReturn() {
    if (returnTimer) {
      clearTimeout(returnTimer);
      returnTimer = null;
    }
    if (returnAnimId) {
      cancelAnimationFrame(returnAnimId);
      returnAnimId = null;
    }
  }

  function enterPanMode() {
    cancelReturn();
    preloadFrames(activeKey());
    resizeCanvas();
    viewport.classList.add('is-panning');
    renderPanFrame();
  }

  function exitPanMode() {
    panProgress = 0;
    updatePanMeter();
    viewport.classList.remove('is-panning');
    if (hasActivatedMedia && videoEl.paused) {
      videoEl.play().catch(() => {});
    }
  }

  function scheduleReturnToRest(delayMs) {
    cancelReturn();
    if (panProgress <= 0.004) {
      exitPanMode();
      return;
    }
    returnTimer = setTimeout(() => {
      const startVal = panProgress;
      const duration = Math.max(420, Math.min(950, startVal * 950));
      const t0 = performance.now();
      function step(now) {
        const t = Math.min(1, (now - t0) / duration);
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        panProgress = startVal * (1 - eased);
        renderPanFrame();
        if (t < 1) {
          returnAnimId = requestAnimationFrame(step);
        } else {
          returnAnimId = null;
          exitPanMode();
        }
      }
      returnAnimId = requestAnimationFrame(step);
    }, delayMs);
  }

  function loadVideoForKey(key) {
    const src = videoUrl(key);
    posterEl.src = frameUrl(key, 0);
    posterEl.alt = MATERIALS[key].alt;
    if (videoEl.getAttribute('data-active-src') === src) {
      if (hasActivatedMedia && videoEl.paused) {
        videoEl.play().catch(() => {});
      }
      return;
    }
    videoEl.classList.remove('is-ready');
    videoEl.setAttribute('data-active-src', src);
    videoEl.src = src;
    videoEl.load();
    if (hasActivatedMedia) {
      videoEl.play().catch(() => {});
    }
  }

  videoEl.addEventListener('canplay', () => {
    videoEl.classList.add('is-ready');
    if (hasActivatedMedia && !viewport.classList.contains('is-panning')) {
      videoEl.play().catch(() => {});
    }
  });

  // Pointer drag interaction
  viewport.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    isDragging = true;
    lastPointerX = e.clientX;
    viewport.classList.add('is-dragging');
    enterPanMode();
    try { viewport.setPointerCapture(e.pointerId); } catch (_) {}
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPointerX;
    lastPointerX = e.clientX;
    const width = Math.max(260, viewport.clientWidth * 0.72);
    panProgress = Math.max(0, Math.min(1, panProgress - dx / width));
    renderPanFrame();
  });

  function endDrag(e) {
    if (!isDragging) return;
    isDragging = false;
    viewport.classList.remove('is-dragging');
    try { viewport.releasePointerCapture(e.pointerId); } catch (_) {}
    scheduleReturnToRest(850);
  }

  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);

  viewport.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      enterPanMode();
      const step = e.key === 'ArrowRight' ? 0.14 : -0.14;
      panProgress = Math.max(0, Math.min(1, panProgress + step));
      renderPanFrame();
      scheduleReturnToRest(1200);
    }
  });

  // UI controls wiring
  const matSwitcher = document.getElementById('studio3d-mat-switcher');
  const matButtons = Array.from(document.querySelectorAll('.mat-btn[data-material]'));
  const heatBtn = document.getElementById('heat-mode-toggle');
  const heatPill = document.getElementById('studio3d-heat-pill');
  const heatStatus = document.getElementById('heat-toggle-status');
  const captionEl = document.getElementById('studio3d-caption');
  const specName = document.getElementById('studio3d-mat-name');
  const specHeat = document.getElementById('studio3d-mat-heat');
  const ctaEl = document.getElementById('studio3d-cta');

  function syncUI() {
    const key = activeKey();
    const meta = MATERIALS[key];
    if (captionEl) captionEl.textContent = meta.caption;
    if (specName) specName.textContent = meta.name;
    if (specHeat) specHeat.textContent = meta.heat;
    if (ctaEl) ctaEl.setAttribute('href', meta.cta);

    if (matSwitcher) matSwitcher.classList.toggle('is-heat-cutaway', heatMode);
    matButtons.forEach((b) => {
      const mat = b.getAttribute('data-material');
      const isAct = heatMode ? mat === 'travertin' : mat === activeMaterial;
      b.classList.toggle('is-active', isAct);
      b.setAttribute('aria-pressed', String(isAct));
    });

    if (heatBtn) heatBtn.setAttribute('aria-pressed', String(heatMode));
    if (heatPill) heatPill.classList.toggle('is-visible', heatMode);
    if (heatStatus) {
      heatStatus.textContent = heatMode ? 'Aktiv · Schnitt (Travertin)' : 'Schnitt · Natur-Travertin';
    }

    cancelReturn();
    exitPanMode();
    loadVideoForKey(key);
    if (hasActivatedMedia) preloadFrames(key);
  }

  matButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mat = btn.getAttribute('data-material');
      if (!MATERIALS[mat] || mat === 'waerme') return;
      activeMaterial = mat;
      heatMode = false;
      syncUI();
    });
  });

  if (heatBtn) {
    heatBtn.addEventListener('click', () => {
      heatMode = !heatMode;
      syncUI();
    });
  }

  function activateStudio() {
    if (hasActivatedMedia) return;
    hasActivatedMedia = true;
    resizeCanvas();
    loadVideoForKey(activeKey());
    preloadFrames(activeKey());
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isInViewport = entry.isIntersecting;
          if (entry.isIntersecting) {
            activateStudio();
            startFxLoop();
            if (!viewport.classList.contains('is-panning') && videoEl.paused) {
              videoEl.play().catch(() => {});
            }
          } else {
            stopFxLoop();
            if (hasActivatedMedia && !videoEl.paused) {
              videoEl.pause();
            }
          }
        }
      },
      { rootMargin: '260px 0px' }
    );
    io.observe(viewport);
  } else {
    isInViewport = true;
    activateStudio();
    startFxLoop();
  }

  window.addEventListener('resize', resizeCanvas);

  window.__studio3d = {
    getState: () => ({
      activeKey: activeKey(),
      activeMaterial,
      heatMode,
      panProgress,
      isPanning: viewport.classList.contains('is-panning'),
      videoPaused: videoEl.paused,
      videoReadyState: videoEl.readyState,
      videoSrc: videoEl.currentSrc || videoEl.src,
    }),
    setPan: (val) => {
      enterPanMode();
      panProgress = Math.max(0, Math.min(1, Number(val) || 0));
      renderPanFrame();
    },
    resetPan: () => {
      exitPanMode();
    },
  };
})();

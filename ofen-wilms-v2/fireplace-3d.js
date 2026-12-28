/* ==========================================================================
   OFEN WILMS GMBH — Fotorealistische Material- & Wärmestudie (v5)
   - Nahtlose 720p-Feuer-Loops im Ruhezustand (feste Kamera, echtes Feuer)
   - 32 hochauflösende WebP-Schwenkframes (960×720) pro Variante für Ziehen/Schwenken
   - Sanftes Zurückgleiten zur Ruheposition nach dem Loslassen → Feuer läuft weiter
   - Lazy Loading über IntersectionObserver
   ========================================================================== */

(function initMaterialStudio() {
  const viewport = document.getElementById('fireplace-3d-canvas');
  const posterEl = document.getElementById('studio3d-poster');
  const videoEl = document.getElementById('studio3d-video');
  const canvas = document.getElementById('studio3d-pan-canvas');
  if (!viewport || !posterEl || !videoEl || !canvas) return;

  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  const FRAME_COUNT = 32;
  const BASE = 'assets/studio3d';

  const MATERIALS = {
    travertin: {
      name: 'Natur-Travertin',
      caption: 'Monolith-Kamin · Natur-Travertin',
      char: 'Offenporig, warm & architektonisch ruhig',
      heat: 'Gleichmäßige, milde Strahlungswärme',
      alt: 'Architektur-Monolithkamin in Natur-Travertin mit lebendigem Holzfeuer im abendlichen Wohnraum',
      cta: 'kontakt.html?typ=Architektur-Holzkamin&material=Natur-Travertin',
    },
    basalt: {
      name: 'Basalt-Schiefer',
      caption: 'Monolith-Kamin · Basalt-Schiefer',
      char: 'Tiefes Anthrazit mit feiner Spaltstruktur',
      heat: 'Maximaler Feuerkontrast & hohe Speicherwärme',
      alt: 'Architektur-Monolithkamin in dunklem Basalt-Schiefer mit lebendigem Holzfeuer im abendlichen Wohnraum',
      cta: 'kontakt.html?typ=Architektur-Holzkamin&material=Basalt-Schiefer',
    },
    keramik: {
      name: 'Kachel-Keramik',
      caption: 'Monolith-Kamin · Kachel-Keramik',
      char: 'Handglasierte Ofenkacheln in Sand-Terrakotta',
      heat: 'Klassische Kachelofen-Strahlungswärme über Stunden',
      alt: 'Architektur-Monolithkamin mit handglasierten Kachel-Keramik-Ofenkacheln in Sand-Terrakotta',
      cta: 'kontakt.html?typ=Speicher-%20%26%20Kachelofen&material=Kachel-Keramik',
    },
    waerme: {
      name: 'Schamotte-Speicherkern (Schnitt · Travertin)',
      caption: 'Schamotte-Speicherkern · Schnittmodell (Natur-Travertin)',
      char: 'Gemauerte Schamotte-Heizgaszüge im Schnitt',
      heat: 'Langanhaltende, milde Strahlungswärme über Stunden',
      alt: 'Schnittmodell am Natur-Travertin-Kamin mit gemauertem Schamotte-Speicherkern und warmer Wärmeaura',
      cta: 'kontakt.html?typ=Speicher-%20%26%20Kachelofen&material=Schamotte-Speicherkern',
    },
  };

  let activeMaterial = 'travertin';
  let heatMode = false;
  let hasActivatedMedia = false;

  // Pan state: 0 = resting hero angle (exact frame 01 / fire-loop angle), 1 = far right of 65° pan
  let panProgress = 0;
  let isDragging = false;
  let lastPointerX = 0;
  let returnTimer = null;
  let returnAnimId = null;

  // Frame caches per key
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
    const num = String(idx + 1).padStart(2, '0');
    return BASE + '/' + key + '/frame_' + num + '.webp';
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

  function resizeCanvas() {
    const rect = viewport.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    if (viewport.classList.contains('is-panning')) {
      renderPanFrame();
    }
  }

  function drawCover(img) {
    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth || 960;
    const ih = img.naturalHeight || 720;
    const scale = Math.max(cw / iw, ch / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (cw - dw) * 0.5;
    const dy = (ch - dh) * 0.5;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  const panFill = document.getElementById('studio3d-pan-fill');
  function updatePanMeter() {
    if (!panFill) return;
    // Track is 100%, thumb is 24% -> translateX 0% .. 316% (i.e. 76 / 24 * 100)
    const pct = Math.max(0, Math.min(1, panProgress)) * 316;
    panFill.style.transform = 'translateX(' + pct.toFixed(1) + '%)';
  }

  function renderPanFrame() {
    const key = activeKey();
    const set = frameSets[key];
    const idx = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(panProgress * (FRAME_COUNT - 1))));
    let img = set[idx];
    if (!img || !img.complete || img.naturalWidth === 0) {
      // Fallback to nearest loaded frame or poster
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
        // Smooth cubic ease-in-out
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
    // Dragging left moves camera right across the 65° arc (0 -> 1); dragging right moves back (1 -> 0)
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

  // Keyboard pan support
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
  const specChar = document.getElementById('studio3d-mat-char');
  const specHeat = document.getElementById('studio3d-mat-heat');
  const ctaEl = document.getElementById('studio3d-cta');

  function syncUI() {
    const key = activeKey();
    const meta = MATERIALS[key];
    if (captionEl) captionEl.textContent = meta.caption;
    if (specName) specName.textContent = meta.name;
    if (specChar) specChar.textContent = meta.char;
    if (specHeat) specHeat.textContent = meta.heat;
    if (ctaEl) ctaEl.setAttribute('href', meta.cta);

    if (matSwitcher) {
      matSwitcher.classList.toggle('is-heat-cutaway', heatMode);
    }
    matButtons.forEach((b) => {
      const mat = b.getAttribute('data-material');
      const isAct = heatMode ? mat === 'travertin' : mat === activeMaterial;
      b.classList.toggle('is-active', isAct);
      b.setAttribute('aria-pressed', String(isAct));
    });

    if (heatBtn) heatBtn.setAttribute('aria-pressed', String(heatMode));
    if (heatPill) heatPill.classList.toggle('is-visible', heatMode);
    if (heatStatus) {
      heatStatus.textContent = heatMode
        ? 'Aktiv · Schnittmodell am Natur-Travertin'
        : 'Schnittansicht am Natur-Travertin mit Wärmeaura';
    }

    cancelReturn();
    exitPanMode();
    loadVideoForKey(key);
    if (hasActivatedMedia) {
      preloadFrames(key);
    }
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

  // Lazy activation via IntersectionObserver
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
          if (entry.isIntersecting) {
            activateStudio();
            if (!viewport.classList.contains('is-panning') && videoEl.paused) {
              videoEl.play().catch(() => {});
            }
          } else if (hasActivatedMedia && !videoEl.paused) {
            videoEl.pause();
          }
        }
      },
      { rootMargin: '260px 0px' }
    );
    io.observe(viewport);
  } else {
    activateStudio();
  }

  window.addEventListener('resize', resizeCanvas);

  // Expose lightweight state hook for automated QA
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

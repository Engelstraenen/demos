(() => {
  // Sticky header elevation
  const hdr = document.getElementById("hdr");
  window.addEventListener("scroll", () => {
    if (hdr) hdr.classList.toggle("is-scrolled", window.scrollY > 18);
  }, { passive: true });

  // Mobile navigation drawer
  const burger = document.getElementById("burger");
  const drawer = document.getElementById("drawer");
  if (burger && drawer) {
    burger.addEventListener("click", () => {
      const open = drawer.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", String(open));
    });
    drawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        drawer.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ===== INTERACTIVE 360° BLENDER CYCLES 3D INSPECTION =====
  const TOTAL_FRAMES = 36;
  const frameImg = document.getElementById("studio3d-img");
  const rangeEl = document.getElementById("studio3d-range");
  const degEl = document.getElementById("studio3d-deg");
  const toggleBtn = document.getElementById("studio3d-toggle");
  const viewport = document.getElementById("studio3d-viewport");
  const calloutTag = document.getElementById("c3d-tag");
  const calloutTitle = document.getElementById("c3d-title");
  const calloutDesc = document.getElementById("c3d-desc");
  const presetBtns = document.querySelectorAll("[data-3d-frame]");

  const callouts = [
    { min: 0, max: 9, tag: "01 / GEWINDE & SCHLÜSSELFLÄCHEN", title: "Feingewinde M32×1,5 & Sechskant", desc: "Komplettbearbeitung aus Messing-Stangenmaterial mit angetriebenen Werkzeugen in einer Aufspannung." },
    { min: 10, max: 18, tag: "02 / Y-ACHSE & QUERBOHRUNGEN", title: "Radiale Querbohrungen & Flansch", desc: "Exakte 60°-Teilung über C-/Y-Achse auf EMCO Maxxturn SMY – inklusive Entgratung direkt in der Maschine." },
    { min: 19, max: 27, tag: "03 / RÄNDELBUND & DICHTRINGNUT", title: "Präzisions-Rändelung & O-Ring-Sitz", desc: "Spiegelgeschliffener Lagersitz aus Edelstahl 1.4305 mit farbcodiertem Dichtring und definierter Rautiefe." },
    { min: 28, max: 35, tag: "04 / GEGENSPINDEL-RÜCKSEITE", title: "Rückseitenbearbeitung ohne Umspannen", desc: "Synchron-Übergabe auf die Gegenspindel garantiert Rundlaufgenauigkeit bis ±0,005 mm in Großserie." }
  ];

  // Preload all 36 WebP frames smoothly after initial Frame 1 paint
  const frames = [];
  for (let i = 1; i <= TOTAL_FRAMES; i++) {
    const src = "film/" + String(i).padStart(3, "0") + ".webp";
    frames.push(src);
  }
  const preload = () => {
    frames.forEach((src) => {
      const im = new Image();
      im.src = src;
    });
  };
  if ("requestIdleCallback" in window) {
    requestIdleCallback(preload);
  } else {
    setTimeout(preload, 300);
  }

  let currentFrame = 0;
  let autoOrbit = true;
  let lastTick = 0;

  function renderFrame(idx) {
    const normalized = ((Math.round(idx) % TOTAL_FRAMES) + TOTAL_FRAMES) % TOTAL_FRAMES;
    currentFrame = normalized;
    if (frameImg) frameImg.src = frames[normalized];
    if (rangeEl) rangeEl.value = String(normalized);
    const deg = Math.round((normalized / TOTAL_FRAMES) * 360);
    if (degEl) degEl.textContent = String(deg).padStart(3, "0") + "°";

    const active = callouts.find((c) => normalized >= c.min && normalized <= c.max) || callouts[0];
    if (calloutTag) calloutTag.textContent = active.tag;
    if (calloutTitle) calloutTitle.textContent = active.title;
    if (calloutDesc) calloutDesc.textContent = active.desc;

    presetBtns.forEach((b) => {
      const target = Number(b.getAttribute("data-3d-frame"));
      b.classList.toggle("is-active", Math.abs(target - normalized) <= 4);
    });
  }

  // Paint Frame 1 immediately
  renderFrame(0);

  // Smooth continuous auto-orbit (works immediately on iPhone & Desktop!)
  function loop(ts) {
    if (autoOrbit && ts - lastTick > 115) {
      lastTick = ts;
      renderFrame(currentFrame + 1);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      autoOrbit = !autoOrbit;
      toggleBtn.textContent = autoOrbit ? "❚❚ Orbit pausieren" : "▶ 360° Orbit starten";
      toggleBtn.classList.toggle("is-active", autoOrbit);
    });
  }

  if (rangeEl) {
    rangeEl.addEventListener("input", () => {
      autoOrbit = false;
      if (toggleBtn) {
        toggleBtn.textContent = "▶ 360° Orbit starten";
        toggleBtn.classList.remove("is-active");
      }
      renderFrame(Number(rangeEl.value));
    });
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      autoOrbit = false;
      if (toggleBtn) {
        toggleBtn.textContent = "▶ 360° Orbit starten";
        toggleBtn.classList.remove("is-active");
      }
      renderFrame(Number(btn.getAttribute("data-3d-frame")));
    });
  });

  // Pointer / touch horizontal drag-to-spin on 3D viewport
  if (viewport) {
    let dragging = false;
    let startX = 0;
    let startFrame = 0;
    viewport.addEventListener("pointerdown", (e) => {
      dragging = true;
      startX = e.clientX;
      startFrame = currentFrame;
      autoOrbit = false;
      if (toggleBtn) {
        toggleBtn.textContent = "▶ 360° Orbit starten";
        toggleBtn.classList.remove("is-active");
      }
    });
    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const step = Math.round(dx / 10);
      renderFrame(startFrame + step);
    });
    window.addEventListener("pointerup", () => { dragging = false; });
  }

  // ===== REAL HYPERFRAMES SHOWREEL CONTROLS =====
  const reel = document.getElementById("hf-reel");
  const reelToggle = document.getElementById("reel-toggle");
  const reelReplay = document.getElementById("reel-replay");
  const reelFill = document.getElementById("reel-progress-fill");
  const chapBtns = document.querySelectorAll("[data-seek]");

  if (reel) {
    // Ensure autoplay kicks in smoothly on browsers that wait for visibility
    const playPromise = reel.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }

    reel.addEventListener("timeupdate", () => {
      if (!reel.duration) return;
      const pct = (reel.currentTime / reel.duration) * 100;
      if (reelFill) reelFill.style.width = pct.toFixed(1) + "%";
      chapBtns.forEach((b) => {
        const s = Number(b.getAttribute("data-seek"));
        const e = Number(b.getAttribute("data-end"));
        b.classList.toggle("is-active", reel.currentTime >= s && reel.currentTime < e);
      });
    });

    if (reelToggle) {
      reelToggle.addEventListener("click", () => {
        if (reel.paused) {
          reel.play();
          reelToggle.textContent = "❚❚ Pause";
        } else {
          reel.pause();
          reelToggle.textContent = "▶ Abspielen";
        }
      });
    }
    if (reelReplay) {
      reelReplay.addEventListener("click", () => {
        reel.currentTime = 0;
        reel.play();
        if (reelToggle) reelToggle.textContent = "❚❚ Pause";
      });
    }
    chapBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        reel.currentTime = Number(btn.getAttribute("data-seek")) + 0.15;
        reel.play();
        if (reelToggle) reelToggle.textContent = "❚❚ Pause";
      });
    });
  }

  // ===== MASCHINENPARK FILTER =====
  const filterBtns = document.querySelectorAll("[data-mfilter]");
  const mCards = document.querySelectorAll("[data-mcat]");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-mfilter");
      filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      mCards.forEach((card) => {
        const show = val === "all" || card.getAttribute("data-mcat") === val;
        card.style.display = show ? "" : "none";
      });
    });
  });

  // ===== EXPRESS-BEWERBUNG MODAL =====
  const modal = document.getElementById("job-modal");
  const modalRole = document.getElementById("modal-role");
  const modalClose = document.getElementById("modal-close");
  const modalForm = document.getElementById("modal-form");
  const modalOk = document.getElementById("modal-ok");

  document.querySelectorAll("[data-apply-role]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (modalRole) modalRole.value = btn.getAttribute("data-apply-role") || "";
      if (modalOk) modalOk.classList.remove("is-visible");
      if (modal) modal.classList.add("is-open");
    });
  });
  if (modalClose && modal) {
    modalClose.addEventListener("click", () => modal.classList.remove("is-open"));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.remove("is-open");
    });
  }
  if (modalForm && modalOk) {
    modalForm.addEventListener("submit", (e) => {
      e.preventDefault();
      modalOk.classList.add("is-visible");
      modalForm.reset();
    });
  }

  // ===== KONTAKTFORMULAR DEMO FEEDBACK =====
  const cForm = document.getElementById("contact-form");
  const cOk = document.getElementById("contact-ok");
  if (cForm && cOk) {
    cForm.addEventListener("submit", (e) => {
      e.preventDefault();
      cOk.classList.add("is-visible");
      cForm.reset();
    });
  }
})();

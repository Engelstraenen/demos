(() => {
  // Mobile menu toggle
  const toggle = document.querySelector("[data-menu-toggle]");
  const drawer = document.querySelector("[data-mobile-drawer]");
  if (toggle && drawer) {
    toggle.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  // Interactive 16-frame Blender 3D Viewer
  document.querySelectorAll("[data-3d-viewer]").forEach((root) => {
    const img = root.querySelector("[data-3d-img]");
    const range = root.querySelector("[data-3d-range]");
    const pctLabel = root.querySelector("[data-3d-pct]");
    const stateLabel = root.querySelector("[data-3d-state]");
    const presets = root.querySelectorAll("[data-3d-preset]");
    const layers = root.querySelectorAll("[data-3d-layer]");
    const playBtn = root.querySelector("[data-3d-play]");

    const frames = Array.from({ length: 16 }, (_, i) => "assets/3d/frame_" + String(i).padStart(2, "0") + ".webp");
    frames.forEach((src) => { const p = new Image(); p.src = src; });

    let timer = null;
    let dir = 1;

    function updateFrame(idx) {
      const i = Math.max(0, Math.min(15, Number(idx)));
      if (img) img.src = frames[i];
      if (range) range.value = String(i);
      const pct = Math.round((i / 15) * 100);
      if (pctLabel) pctLabel.textContent = pct + " %";
      if (stateLabel) {
        if (i === 0) stateLabel.textContent = "GESCHLOSSEN · WOHNRAUM-ANSICHT";
        else if (i <= 5) stateLabel.textContent = "TEILSCHNITT · BRENNZELLE & LUFT";
        else if (i <= 11) stateLabel.textContent = "TECHNIKSCHNITT · SCHAMOTTE-ZÜGE";
        else stateLabel.textContent = "VOLL-EXPLOSION · 7 BAUGRUPPEN";
      }
      presets.forEach((b) => {
        b.classList.toggle("active", Number(b.getAttribute("data-3d-preset")) === i);
      });
    }

    if (range) {
      range.addEventListener("input", (e) => {
        stopPlay();
        updateFrame(e.target.value);
      });
    }

    presets.forEach((btn) => {
      btn.addEventListener("click", () => {
        stopPlay();
        updateFrame(btn.getAttribute("data-3d-preset"));
      });
    });

    layers.forEach((btn) => {
      btn.addEventListener("click", () => {
        stopPlay();
        layers.forEach((x) => x.classList.remove("active"));
        btn.classList.add("active");
        const targetFrame = btn.getAttribute("data-3d-layer");
        if (targetFrame !== null) updateFrame(targetFrame);
      });
    });

    function stopPlay() {
      if (timer) {
        clearInterval(timer);
        timer = null;
        if (playBtn) playBtn.textContent = "Auto-Explosion starten";
      }
    }

    if (playBtn) {
      playBtn.addEventListener("click", () => {
        if (timer) {
          stopPlay();
          return;
        }
        playBtn.textContent = "Pause";
        timer = setInterval(() => {
          let cur = Number(range ? range.value : 0) + dir;
          if (cur >= 15) { cur = 15; dir = -1; }
          if (cur <= 0) { cur = 0; dir = 1; }
          updateFrame(cur);
        }, 140);
      });
    }

    updateFrame(range ? range.value : 0);
  });

  // Demo-safe forms (no external submission)
  document.querySelectorAll("[data-demo-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const box = form.querySelector("[data-form-feedback]");
      if (box) {
        box.classList.add("show");
        box.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  });
})();

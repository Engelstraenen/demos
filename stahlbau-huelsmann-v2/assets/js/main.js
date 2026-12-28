document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".nav-toggle");
  const drawer = document.getElementById("mobile-drawer");
  if (toggle && drawer) {
    toggle.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  // Interactive 3D Tragwerk Viewer (16 Cycles PBR Frames)
  const viewerImg = document.getElementById("tragwerk-frame");
  const range = document.getElementById("tragwerk-range");
  const pctLabel = document.getElementById("tragwerk-pct");
  const stateBadge = document.getElementById("tragwerk-state");
  const presets = document.querySelectorAll(".preset-btn");
  const layers = document.querySelectorAll(".layer-item");

  if (viewerImg && range) {
    // Preload all 16 WebP frames for instant scrubbing
    for (let i = 0; i < 16; i++) {
      const pre = new Image();
      pre.src = "assets/3d/frame_" + String(i).padStart(2, "0") + ".webp";
    }

    const setFrame = (idx) => {
      const clamped = Math.max(0, Math.min(15, Math.round(idx)));
      range.value = String(clamped);
      viewerImg.src = "assets/3d/frame_" + String(clamped).padStart(2, "0") + ".webp";
      const pct = Math.round((clamped / 15) * 100);
      if (pctLabel) pctLabel.textContent = pct + " %";
      if (stateBadge) {
        if (clamped <= 2) stateBadge.textContent = "0 % · Geschlossener Baukörper";
        else if (clamped <= 10) stateBadge.textContent = pct + " % · Montage-Ebenen";
        else stateBadge.textContent = pct + " % · Explodiertes Schichtmodell";
      }
      presets.forEach((b) => {
        const target = Number(b.getAttribute("data-frame"));
        b.classList.toggle("active", Math.abs(target - clamped) <= 1);
      });
      layers.forEach((el) => {
        const minF = Number(el.getAttribute("data-min") || 0);
        const maxF = Number(el.getAttribute("data-max") || 15);
        el.classList.toggle("active", clamped >= minF && clamped <= maxF);
      });
    };

    range.addEventListener("input", () => setFrame(Number(range.value)));
    presets.forEach((btn) => {
      btn.addEventListener("click", () => setFrame(Number(btn.getAttribute("data-frame"))));
    });
    layers.forEach((item) => {
      item.addEventListener("click", () => setFrame(Number(item.getAttribute("data-focus") || 15)));
    });
    setFrame(0);
  }

  // Static Demo Form feedback
  const form = document.getElementById("kontakt-form");
  const formMsg = document.getElementById("form-status");
  if (form && formMsg) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      formMsg.style.display = "block";
      formMsg.textContent = "Vielen Dank für Ihre Demo-Eingabe. Für echte Anfragen erreichen Sie die Stahlbau Hülsmann GmbH direkt unter 02583 / 300 95-0 oder info@stahlbau-huelsmann.de.";
    });
  }
});

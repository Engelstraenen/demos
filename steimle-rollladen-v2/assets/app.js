// Mobile navigation toggle
const menuBtn = document.getElementById("menuBtn");
const mobileDrawer = document.getElementById("mobileDrawer");
if (menuBtn && mobileDrawer) {
  menuBtn.addEventListener("click", () => {
    const open = mobileDrawer.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "Schließen" : "Menü";
  });
}

// Interactive 16-Frame Blender Cycles PBR 3D Lamellendach Viewer
document.querySelectorAll("[data-viewer3d]").forEach((root) => {
  const img = root.querySelector("[data-v3d-img]");
  const range = root.querySelector("[data-v3d-range]");
  const pct = root.querySelector("[data-v3d-pct]");
  const badge = root.querySelector("[data-v3d-badge]");
  const presets = root.querySelectorAll("[data-v3d-preset]");
  const layers = root.querySelectorAll("[data-v3d-layer]");

  const frames = Array.from({ length: 16 }, (_, i) =>
    `assets/3d/frame_${String(i).padStart(2, "0")}.webp`
  );
  // Preload all 16 lightweight WebP frames
  frames.forEach((src) => { const pre = new Image(); pre.src = src; });

  const labels = [
    "0 % · Wasserdicht geschlossen",
    "25 % · Rahmen & Zip-Screen gelöst",
    "55 % · Rinne & 24V-Antrieb sichtbar",
    "100 % · Alle 7 Baugruppen explodiert"
  ];

  function update(val) {
    const idx = Math.max(0, Math.min(15, Number(val)));
    const p = Math.round((idx / 15) * 100);
    if (img) img.src = frames[idx];
    if (range) range.value = String(idx);
    if (pct) pct.textContent = p + " %";
    if (badge) {
      if (idx <= 2) badge.textContent = labels[0];
      else if (idx <= 6) badge.textContent = labels[1];
      else if (idx <= 11) badge.textContent = labels[2];
      else badge.textContent = labels[3];
    }
    presets.forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.v3dPreset) === idx);
    });
    layers.forEach((li) => {
      const target = Number(li.dataset.v3dLayer);
      li.classList.toggle("active", idx >= target && idx < target + 4);
    });
  }

  if (range) range.addEventListener("input", (e) => update(e.target.value));
  presets.forEach((b) => b.addEventListener("click", () => update(b.dataset.v3dPreset)));
  layers.forEach((li) => li.addEventListener("click", () => update(li.dataset.v3dLayer)));
  update(0);
});

// Demo contact form handler (no external send)
const demoForm = document.getElementById("demoContactForm");
const formNotice = document.getElementById("formNotice");
if (demoForm && formNotice) {
  demoForm.addEventListener("submit", (e) => {
    e.preventDefault();
    formNotice.style.display = "block";
    demoForm.reset();
  });
}

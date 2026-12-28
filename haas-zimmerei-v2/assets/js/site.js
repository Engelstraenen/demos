/* HAAS Zimmerei und Bedachungen GmbH — Interaktion & 3D-Schichtmodell */
(function () {
  // Header scroll state
  const kopf = document.getElementById("kopf");
  if (kopf) {
    const onScroll = () => kopf.classList.toggle("scrolled", window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Mobile drawer
  const openBtn = document.getElementById("menue-open");
  const closeBtn = document.getElementById("menue-close");
  const drawer = document.getElementById("menue-drawer");
  if (openBtn && closeBtn && drawer) {
    const setOpen = (state) => {
      drawer.hidden = !state;
      openBtn.setAttribute("aria-expanded", String(state));
      document.body.style.overflow = state ? "hidden" : "";
    };
    openBtn.addEventListener("click", () => setOpen(true));
    closeBtn.addEventListener("click", () => setOpen(false));
    drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !drawer.hidden) setOpen(false);
    });
  }

  // Interactive 3D Roof Layer Explosion Controller (supports multiple instances if needed)
  const LAYERS = [
    {
      key: "geschlossen",
      frame: 0,
      badge: "01 / Geschlossen",
      title: "Kompletter Dachaufbau im Verbund",
      desc: "Alle fünf Ebenen greifen bündig ineinander: Tonziegel-Deckung, hinterlüftete Lattung, diffusionsoffene Unterspannbahn, Holzfaserdämmung und gezapfter Pfettendachstuhl.",
    },
    {
      key: "dachhaut",
      frame: 5,
      badge: "02 / Dachhaut",
      title: "Tonziegel, Konter- und Dachlattung",
      desc: "Wetterfeste Tonziegel-Deckung mit Firstziegeln auf präzise ausgerichteter Konter- und Dachlattung für eine dauerhaft belüftete Dachhaut.",
    },
    {
      key: "daemmung",
      frame: 10,
      badge: "03 / Dämmung",
      title: "Unterspannbahn & Zwischensparrendämmung",
      desc: "Die winddichte, diffusionsoffene Unterspannbahn schützt die passgenau eingebaute Holzfaserdämmung zwischen den Sparren vor Feuchtigkeit und Sommerhitze.",
    },
    {
      key: "tragwerk",
      frame: 15,
      badge: "04 / Tragwerk",
      title: "Pfettendachstuhl mit Zapfen & Holzdübeln",
      desc: "Freigelegtes Tragwerk aus Konstruktionsvollholz: Fuß-, Mittel- und Firstpfetten, Kehlbalken, Kopfbänder und sichtbare Eichenholzdübel in handwerklicher Ausführung.",
    },
  ];

  // Preload all 16 frames quietly
  const preloaded = [];
  for (let i = 0; i < 16; i++) {
    const im = new Image();
    im.src = "assets/3d/frame_" + String(i).padStart(2, "0") + ".webp";
    preloaded.push(im);
  }

  document.querySelectorAll("[data-roof-3d]").forEach((root) => {
    const img = root.querySelector("[data-roof-img]");
    const range = root.querySelector("[data-roof-range]");
    const out = root.querySelector("[data-roof-out]");
    const badge = root.querySelector("[data-roof-badge]");
    const titleEl = root.querySelector("[data-roof-title]");
    const descEl = root.querySelector("[data-roof-desc]");
    const stage = root.querySelector("[data-roof-stage]");
    const tabs = Array.from(root.querySelectorAll("[data-roof-tab]"));

    let current = 0;
    let animId = null;

    function layerForFrame(f) {
      if (f <= 2) return LAYERS[0];
      if (f <= 7) return LAYERS[1];
      if (f <= 12) return LAYERS[2];
      return LAYERS[3];
    }

    function renderFrame(f) {
      const clamped = Math.max(0, Math.min(15, Math.round(f)));
      current = clamped;
      const src = "assets/3d/frame_" + String(clamped).padStart(2, "0") + ".webp";
      if (img && img.getAttribute("src") !== src) img.setAttribute("src", src);
      if (range) range.value = String(clamped);
      const pct = Math.round((clamped / 15) * 100);
      if (out) out.textContent = pct + " % geöffnet";

      const info = layerForFrame(clamped);
      if (badge) badge.textContent = info.badge;
      if (titleEl) titleEl.textContent = info.title;
      if (descEl) descEl.textContent = info.desc;
      tabs.forEach((btn) => {
        const isActive = btn.getAttribute("data-roof-tab") === info.key;
        btn.classList.toggle("aktiv", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });
    }

    function animateTo(target) {
      if (animId) cancelAnimationFrame(animId);
      const start = current;
      const diff = target - start;
      if (diff === 0) return;
      const steps = Math.max(10, Math.abs(diff) * 2);
      let step = 0;
      const tick = () => {
        step++;
        const t = step / steps;
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        renderFrame(start + diff * eased);
        if (step < steps) animId = requestAnimationFrame(tick);
        else {
          renderFrame(target);
          animId = null;
        }
      };
      animId = requestAnimationFrame(tick);
    }

    if (range) {
      range.addEventListener("input", () => {
        if (animId) cancelAnimationFrame(animId);
        renderFrame(Number(range.value));
      });
    }

    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-roof-tab");
        const targetLayer = LAYERS.find((l) => l.key === key);
        if (targetLayer) animateTo(targetLayer.frame);
      });
    });

    // Pointer drag on stage (Desktop & Mobile)
    if (stage) {
      let dragging = false;
      let startX = 0;
      let startFrame = 0;
      stage.addEventListener("pointerdown", (e) => {
        dragging = true;
        startX = e.clientX;
        startFrame = current;
        stage.setPointerCapture(e.pointerId);
        if (animId) cancelAnimationFrame(animId);
      });
      stage.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const deltaFrames = dx / 22;
        renderFrame(startFrame + deltaFrames);
      });
      const stopDrag = () => { dragging = false; };
      stage.addEventListener("pointerup", stopDrag);
      stage.addEventListener("pointercancel", stopDrag);
    }

    renderFrame(0);
  });

  // Client-side form preview confirmation (no external send)
  document.querySelectorAll("form[data-demo-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const status = form.querySelector("[data-form-status]");
      if (status) {
        status.textContent = "Vielen Dank. Ihre Eingaben wurden geprüft — für die direkte Übermittlung erreichen Sie uns telefonisch unter +49 (0)7473-8559 oder per E-Mail an haas.zimmerei@t-online.de.";
      }
    });
  });
})();

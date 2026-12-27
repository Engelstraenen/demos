// FRE-BE Fensterbau GmbH v2 — Interactive 360° Cycles PBR Turntable, HyperFrames Cinema, Swatch Studio & Forms
(function () {
  // 1. Shrinking header
  const header = document.querySelector(".site-header");
  window.addEventListener("scroll", () => {
    if (header) header.classList.toggle("scrolled", window.scrollY > 24);
  }, { passive: true });

  // 2. Interactive 360° Blender Cycles PBR Turntable (36 WebP frames)
  const TOTAL_FRAMES = 36;
  const stage = document.getElementById("turntable-stage");
  const imgEl = document.getElementById("turntable-img");
  const degEl = document.getElementById("turntable-deg");
  const orbitBtn = document.getElementById("orbit-toggle");
  const angleTabs = Array.from(document.querySelectorAll(".angle-tab"));
  const detailTitle = document.getElementById("angle-detail-title");
  const detailText = document.getElementById("angle-detail-text");

  const ANGLES = [
    {
      frame: 0,
      title: "SL 82 MD · 7-Kammer-Gesamtansicht",
      text: "82 mm Bautiefe in RAL-Klasse-A-Qualität: innen zeitloses Wohnraum-Weiß, außen witterungsbeständige VEKA SPECTRAL Oberfläche, kombiniert mit präzisem Design-Fenstergriff."
    },
    {
      frame: 5,
      title: "7 Isolierkammern & verzinkte Stahlarmierung",
      text: "Im offenen Profilschnitt sichtbar: umlaufend gekammerte Hohlprofile mit massiver, verzinkter Stahlverstärkung im Hauptkern für höchste Verwindungssteifigkeit auch bei großen Elementen."
    },
    {
      frame: 31,
      title: "44 mm 3-fach-Wärmeschutzglas & Warme Kante",
      text: "Drei präzise gefasste Floatglasscheiben mit thermisch getrenntem Abstandhalter (Swisspacer) und Argon-Füllung erreichen Bestwerte bis Uw 0,72 W/m²K."
    },
    {
      frame: 18,
      title: "VEKA SPECTRAL Außenansicht & 3 EPDM-Dichtungen",
      text: "Drei durchgehende Dichtungsebenen (Mitteldichtungssystem MD) sperren Schlagregen, Zugluft und Straßenlärm zuverlässig aus — gefertigt in Langenweddingen."
    }
  ];

  // Preload all 36 WebP frames cleanly
  const frameUrls = Array.from({ length: TOTAL_FRAMES }, (_, i) =>
    "assets/3d/frame_" + String(i).padStart(2, "0") + ".webp"
  );
  frameUrls.forEach((url) => { const pre = new Image(); pre.src = url; });

  let currentFrame = 0;
  let autoOrbit = true;
  let dragging = false;
  let dragStartX = 0;
  let dragStartFrame = 0;
  let lastTick = 0;

  function renderFrame(idx) {
    currentFrame = ((idx % TOTAL_FRAMES) + TOTAL_FRAMES) % TOTAL_FRAMES;
    if (imgEl) imgEl.src = frameUrls[currentFrame];
    if (degEl) degEl.textContent = String(Math.round((currentFrame / TOTAL_FRAMES) * 360)).padStart(3, "0") + "°";
  }

  function setAngleTab(tabIdx) {
    const info = ANGLES[tabIdx];
    if (!info) return;
    autoOrbit = false;
    if (orbitBtn) {
      orbitBtn.classList.remove("active");
      orbitBtn.textContent = "360° Auto-Orbit: Aus";
    }
    renderFrame(info.frame);
    angleTabs.forEach((b, i) => b.classList.toggle("active", i === tabIdx));
    if (detailTitle) detailTitle.textContent = info.title;
    if (detailText) detailText.textContent = info.text;
  }

  angleTabs.forEach((btn, idx) => {
    btn.addEventListener("click", () => setAngleTab(idx));
  });

  if (orbitBtn) {
    orbitBtn.addEventListener("click", () => {
      autoOrbit = !autoOrbit;
      orbitBtn.classList.toggle("active", autoOrbit);
      orbitBtn.textContent = autoOrbit ? "360° Auto-Orbit: An" : "360° Auto-Orbit: Aus";
    });
  }

  if (stage) {
    const startDrag = (x) => {
      dragging = true;
      autoOrbit = false;
      if (orbitBtn) {
        orbitBtn.classList.remove("active");
        orbitBtn.textContent = "360° Auto-Orbit: Aus";
      }
      dragStartX = x;
      dragStartFrame = currentFrame;
    };
    const moveDrag = (x) => {
      if (!dragging) return;
      const dx = x - dragStartX;
      const deltaFrames = Math.round(dx / 12);
      renderFrame(dragStartFrame + deltaFrames);
    };
    const endDrag = () => { dragging = false; };

    stage.addEventListener("mousedown", (e) => startDrag(e.clientX));
    window.addEventListener("mousemove", (e) => moveDrag(e.clientX));
    window.addEventListener("mouseup", endDrag);

    stage.addEventListener("touchstart", (e) => {
      if (e.touches[0]) startDrag(e.touches[0].clientX);
    }, { passive: true });
    stage.addEventListener("touchmove", (e) => {
      if (e.touches[0]) moveDrag(e.touches[0].clientX);
    }, { passive: true });
    stage.addEventListener("touchend", endDrag);
  }

  function orbitLoop(ts) {
    if (autoOrbit && !dragging && ts - lastTick > 145) {
      lastTick = ts;
      renderFrame(currentFrame + 1);
    }
    requestAnimationFrame(orbitLoop);
  }
  requestAnimationFrame(orbitLoop);

  // 3. HyperFrames Motion Showreel Controls + 4 Chapter Buttons
  const reel = document.getElementById("hf-showreel");
  const playBtn = document.getElementById("reel-play");
  const restartBtn = document.getElementById("reel-restart");
  const progTrack = document.getElementById("reel-track");
  const progFill = document.getElementById("reel-fill");
  const timeEl = document.getElementById("reel-time");
  const chapBtns = Array.from(document.querySelectorAll(".chapter-btn"));

  const CHAPTERS = [0.0, 3.5, 7.2, 11.0];

  function fmtTime(s) {
    const m = Math.floor(s / 60);
    const sec = (s % 60).toFixed(1).padStart(4, "0");
    return m + ":" + sec;
  }

  if (reel) {
    reel.play().catch(() => {});
    reel.addEventListener("timeupdate", () => {
      const dur = reel.duration || 14;
      const cur = reel.currentTime || 0;
      if (progFill) progFill.style.width = Math.min(100, (cur / dur) * 100) + "%";
      if (timeEl) timeEl.textContent = fmtTime(cur) + " / 0:14.0";
      let activeIdx = 0;
      for (let i = CHAPTERS.length - 1; i >= 0; i--) {
        if (cur >= CHAPTERS[i] - 0.05) { activeIdx = i; break; }
      }
      chapBtns.forEach((b, i) => b.classList.toggle("active", i === activeIdx));
    });

    if (playBtn) {
      playBtn.addEventListener("click", () => {
        if (reel.paused) { reel.play(); playBtn.textContent = "Pause"; }
        else { reel.pause(); playBtn.textContent = "Abspielen"; }
      });
    }
    if (restartBtn) {
      restartBtn.addEventListener("click", () => {
        reel.currentTime = 0;
        reel.play();
        if (playBtn) playBtn.textContent = "Pause";
      });
    }
    if (progTrack) {
      progTrack.addEventListener("click", (e) => {
        const rect = progTrack.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        reel.currentTime = ratio * (reel.duration || 14);
      });
    }
    chapBtns.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        reel.currentTime = CHAPTERS[idx] + 0.05;
        reel.play().catch(() => {});
        if (playBtn) playBtn.textContent = "Pause";
      });
    });
  }

  // 4. VEKA SPECTRAL & Feinstruktur Color Swatch Studio
  const swatches = Array.from(document.querySelectorAll(".swatch-btn"));
  const preview = document.getElementById("swatch-preview");
  const swTitle = document.getElementById("swatch-title");
  const swType = document.getElementById("swatch-type");
  const swDesc = document.getElementById("swatch-desc");

  swatches.forEach((btn) => {
    btn.addEventListener("click", () => {
      swatches.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const bg = btn.dataset.color || "#34373B";
      const light = btn.dataset.light === "1";
      if (preview) {
        preview.style.background = bg;
        preview.classList.toggle("light-swatch", light);
      }
      if (swTitle) swTitle.textContent = btn.dataset.name || "";
      if (swType) swType.textContent = btn.dataset.type || "";
      if (swDesc) swDesc.textContent = btn.dataset.desc || "";
    });
  });

  // 5. Express-Bewerbung Modal
  const modal = document.getElementById("job-modal");
  const modalRole = document.getElementById("modal-role-title");
  const modalClose = document.getElementById("modal-close");
  const jobForm = document.getElementById("job-form");
  const jobStatus = document.getElementById("job-status");

  document.querySelectorAll("[data-apply-role]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (modalRole) modalRole.textContent = btn.getAttribute("data-apply-role");
      if (jobStatus) jobStatus.textContent = "";
      if (modal) modal.classList.add("open");
    });
  });
  if (modalClose && modal) {
    modalClose.addEventListener("click", () => modal.classList.remove("open"));
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("open"); });
  }
  if (jobForm) {
    jobForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("j-name").value.trim();
      const phone = document.getElementById("j-phone").value.trim();
      const role = modalRole ? modalRole.textContent : "Bewerbung";
      if (jobStatus) {
        jobStatus.textContent = "Vielen Dank, " + name + "! Vorschau-Hinweis: Im Live-Betrieb wird Ihre Express-Bewerbung für „" + role + "“ direkt an info@fre-be.de übermittelt (Rückruf an " + phone + ").";
      }
    });
  }

  // 6. Aufmaß-Anfrage Form
  const contactForm = document.getElementById("contact-form");
  const contactStatus = document.getElementById("contact-status");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("c-name").value.trim();
      const topic = document.getElementById("c-topic").value;
      if (contactStatus) {
        contactStatus.textContent = "Danke, " + name + "! Vorschau-Hinweis: Im Live-Betrieb geht Ihre Anfrage zu „" + topic + "“ direkt an info@fre-be.de — alternativ erreichen Sie uns sofort unter 039205 - 2 26 22.";
      }
    });
  }
})();

(function () {
  // ============================================================
  // 1. INTERACTIVE 360° BLENDER CYCLES PBR-3D TURNTABLE
  // ============================================================
  const TOTAL_FRAMES = 36;
  const stage = document.getElementById("turntable-box");
  const imgEl = document.getElementById("turntable-img");
  const degEl = document.getElementById("turntable-deg");
  const btnAuto = document.getElementById("btn-auto-orbit");
  const btnPrev = document.getElementById("btn-step-prev");
  const btnNext = document.getElementById("btn-step-next");
  const angleTabs = Array.from(document.querySelectorAll(".angle-tab"));
  const specTitle = document.getElementById("spec-title");
  const specText = document.getElementById("spec-text");

  const ANGLE_SPECS = [
    {
      frame: 0,
      title: "01 // Front & 420-Bar-SAE-Hochdruckanschlüsse",
      text: "Präzisionsgefräster Stahl-Ventilblock (PV-420 / NG 52) mit 4 Messing-Hochdruckverschraubungen, EPDM-O-Ring-Abdichtung und analogem 0–420-Bar-Prüfstandsmanometer (DIN EN 837-1)."
    },
    {
      frame: 9,
      title: "02 // Verchromter Steuerkolben & Bronzeführung",
      text: "Hartverchromte Kolbenstange mit geschliffener Oberfläche, Polyurethan-Abstreifer in HSRR-Signalrot und präziser Bronzeführung für hohe Pressen- & Walzwerkslasten."
    },
    {
      frame: 18,
      title: "03 // Rückseitige Hochdruckflansche & Prüfports",
      text: "Drei rückseitige Druckanschlüsse mit gehärteten Stahlflanschen, Sechskant-Messingkupplungen und Verschlusskappen für 100 % Prüfstandsabnahme unter Echtlast."
    },
    {
      frame: 27,
      title: "04 // Proportional-Magnetspule & DIN-43650-Anschluss",
      text: "Eloxiertes Kühlrippen-Ventilgehäuse mit Proportional-Magnetspule, feinjustierbarer Messing-Stellmutter und industriellem DIN-43650-Stecker für präzise Volumenstromregelung."
    }
  ];

  // Preload all 36 WebP frames smoothly
  const frameUrls = [];
  for (let i = 0; i < TOTAL_FRAMES; i++) {
    const url = "assets/3d/frame_" + String(i).padStart(2, "0") + ".webp";
    frameUrls.push(url);
    const pre = new Image();
    pre.src = url;
  }

  let currentFrame = 0;
  let autoOrbit = true;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartFrame = 0;
  let lastAutoTick = 0;

  function setFrame(idx) {
    currentFrame = ((idx % TOTAL_FRAMES) + TOTAL_FRAMES) % TOTAL_FRAMES;
    if (imgEl) imgEl.src = frameUrls[currentFrame];
    if (degEl) degEl.textContent = String(Math.round((currentFrame / TOTAL_FRAMES) * 360)).padStart(3, "0") + "°";

    // Highlight nearest inspection angle tab
    let nearest = 0;
    let bestDist = 999;
    ANGLE_SPECS.forEach((sp, i) => {
      const d = Math.min(Math.abs(currentFrame - sp.frame), TOTAL_FRAMES - Math.abs(currentFrame - sp.frame));
      if (d < bestDist) { bestDist = d; nearest = i; }
    });
    angleTabs.forEach((btn, i) => btn.classList.toggle("active", i === nearest));
    if (specTitle && specText) {
      specTitle.textContent = ANGLE_SPECS[nearest].title;
      specText.textContent = ANGLE_SPECS[nearest].text;
    }
  }

  function tickAuto(ts) {
    if (autoOrbit && !isDragging) {
      if (ts - lastAutoTick > 110) {
        lastAutoTick = ts;
        setFrame(currentFrame + 1);
      }
    }
    requestAnimationFrame(tickAuto);
  }
  requestAnimationFrame(tickAuto);

  if (stage) {
    stage.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      isDragging = true;
      autoOrbit = false;
      if (btnAuto) btnAuto.classList.remove("active");
      dragStartX = e.clientX;
      dragStartFrame = currentFrame;
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      const deltaFrames = Math.round(dx / 12);
      setFrame(dragStartFrame + deltaFrames);
    });
    const endDrag = () => { isDragging = false; };
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);
  }

  if (btnAuto) {
    btnAuto.addEventListener("click", () => {
      autoOrbit = !autoOrbit;
      btnAuto.classList.toggle("active", autoOrbit);
      btnAuto.textContent = autoOrbit ? "Auto-Orbit: AN" : "Auto-Orbit: AUS";
    });
  }
  if (btnPrev) btnPrev.addEventListener("click", () => { autoOrbit = false; btnAuto?.classList.remove("active"); setFrame(currentFrame - 1); });
  if (btnNext) btnNext.addEventListener("click", () => { autoOrbit = false; btnAuto?.classList.remove("active"); setFrame(currentFrame + 1); });

  angleTabs.forEach((btn, i) => {
    btn.addEventListener("click", () => {
      autoOrbit = false;
      if (btnAuto) {
        btnAuto.classList.remove("active");
        btnAuto.textContent = "Auto-Orbit: AUS";
      }
      setFrame(ANGLE_SPECS[i].frame);
    });
  });

  // ============================================================
  // 2. HYPERFRAMES CLI SHOWREEL CONTROLS & CHAPTER SYNC
  // ============================================================
  const hfVideo = document.getElementById("hf-video");
  const btnHfPlay = document.getElementById("btn-hf-play");
  const btnHfRestart = document.getElementById("btn-hf-restart");
  const chBtns = Array.from(document.querySelectorAll(".chapter-btn"));

  if (hfVideo) {
    chBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = parseFloat(btn.getAttribute("data-time") || "0");
        hfVideo.currentTime = t;
        hfVideo.play().catch(() => {});
        if (btnHfPlay) btnHfPlay.textContent = "Pause";
      });
    });
    hfVideo.addEventListener("timeupdate", () => {
      const t = hfVideo.currentTime;
      const activeIdx = t < 3.5 ? 0 : t < 7.0 ? 1 : t < 10.5 ? 2 : 3;
      chBtns.forEach((b, idx) => b.classList.toggle("active", idx === activeIdx));
    });
    if (btnHfPlay) {
      btnHfPlay.addEventListener("click", () => {
        if (hfVideo.paused) {
          hfVideo.play().catch(() => {});
          btnHfPlay.textContent = "Pause";
        } else {
          hfVideo.pause();
          btnHfPlay.textContent = "Abspielen";
        }
      });
    }
    if (btnHfRestart) {
      btnHfRestart.addEventListener("click", () => {
        hfVideo.currentTime = 0;
        hfVideo.play().catch(() => {});
        if (btnHfPlay) btnHfPlay.textContent = "Pause";
      });
    }
  }

  // ============================================================
  // 3. KARRIERE EXPRESS-BEWERBUNG & KONTAKT-DEMO-FEEDBACK
  // ============================================================
  const jobCards = Array.from(document.querySelectorAll(".job-card"));
  const roleSelect = document.getElementById("apply-role");
  jobCards.forEach((card) => {
    card.addEventListener("click", () => {
      jobCards.forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");
      const role = card.getAttribute("data-role");
      if (roleSelect && role) roleSelect.value = role;
    });
  });

  const applyForm = document.getElementById("express-apply-form");
  const applyFb = document.getElementById("apply-feedback");
  if (applyForm && applyFb) {
    applyForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const role = roleSelect ? roleSelect.value : "Fachkraft";
      applyFb.textContent = "Vorschau-Bestätigung: Express-Bewerbung für „" + role + "“ vorgemerkt. Im Live-Betrieb geht diese direkt an jobs@hsrr.de (Janine Herberger-Wolters).";
      applyFb.style.display = "block";
    });
  }

  const inquiryForm = document.getElementById("inquiry-form");
  const inquiryFb = document.getElementById("inquiry-feedback");
  if (inquiryForm && inquiryFb) {
    inquiryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      inquiryFb.textContent = "Vorschau-Bestätigung: Ihre Hydraulik-Anfrage ist erfasst. Im Live-Betrieb wird sie direkt an info@hsrr.de übermittelt.";
      inquiryFb.style.display = "block";
    });
  }
})();

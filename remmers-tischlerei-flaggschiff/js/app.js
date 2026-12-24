/* remmers Tischlerei GmbH · app.js
   GSAP + ScrollTrigger + Lenis, alles lokal. */
(function () {
  "use strict";

  var doc = document.documentElement;
  var body = document.body;
  var hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  if (hasGsap) {
    doc.classList.add("js");
    gsap.registerPlugin(ScrollTrigger);
  }

  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------------------------------------------------------------
     Lenis Smooth Scroll
     --------------------------------------------------------------- */
  var lenis = null;
  if (hasGsap && !reduce && typeof window.Lenis === "function") {
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.4 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }

  function scrollToTarget(target) {
    var navH = 0;
    if (lenis) lenis.scrollTo(target, { offset: -navH, duration: 1.4 });
    else {
      var el = typeof target === "string" ? $(target) : target;
      if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    }
  }

  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (id.length < 2) return;
      var el = $(id);
      if (!el) return;
      e.preventDefault();
      closeDrawer();
      scrollToTarget(el);
    });
  });

  /* ---------------------------------------------------------------
     Frames für das 3D-Atelier
     --------------------------------------------------------------- */
  var FRAME_COUNT = 60;
  var frames = new Array(FRAME_COUNT);
  var loadedCount = 0;

  function framePath(i) { return "film/" + String(i + 1).padStart(3, "0") + ".webp"; }

  function loadFrame(i) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.decoding = "async";
      img.onload = function () {
        frames[i] = img;
        loadedCount++;
        onFrameProgress();
        if (i === currentFrame || (i === 0 && !frames[currentFrame])) drawFrame(currentFrame);
        resolve();
      };
      img.onerror = function () { loadedCount++; onFrameProgress(); resolve(); };
      img.src = framePath(i);
    });
  }

  /* ---------------------------------------------------------------
     Preloader
     --------------------------------------------------------------- */
  var loader = $("#loader");
  var loaderFill = $("#loaderFill");
  var loaderCount = $("#loaderCount");
  var loaderDone = false;

  function onFrameProgress() {
    if (loaderDone) return;
    var p = loadedCount / FRAME_COUNT;
    if (loaderFill) loaderFill.style.transform = "scaleX(" + p.toFixed(3) + ")";
    if (loaderCount) loaderCount.textContent = String(Math.round(p * 100)).padStart(2, "0");
  }

  function waitImage(img) {
    return new Promise(function (resolve) {
      if (!img || img.complete) return resolve();
      img.addEventListener("load", resolve, { once: true });
      img.addEventListener("error", resolve, { once: true });
    });
  }

  var heroImg = $(".hero__img");
  // Frame 1 zuerst, dann der Rest
  var firstFrame = loadFrame(0);
  var allFrames = firstFrame.then(function () {
    var jobs = [];
    for (var i = 1; i < FRAME_COUNT; i++) jobs.push(loadFrame(i));
    return Promise.all(jobs);
  });
  var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  var essentials = Promise.all([firstFrame, waitImage(heroImg), fontsReady, allFrames]);
  var timeout = new Promise(function (r) { setTimeout(r, 3200); });

  Promise.race([essentials, timeout]).then(finishLoader);

  function finishLoader() {
    if (loaderDone) return;
    loaderDone = true;
    if (loaderFill) loaderFill.style.transform = "scaleX(1)";
    if (loaderCount) loaderCount.textContent = "100";
    body.classList.remove("is-loading");
    if (lenis) lenis.start();
    drawFrame(currentFrame);
    if (!hasGsap || reduce) {
      if (loader) loader.remove();
      showAllStatic();
      return;
    }
    var tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.to(".loader__inner", { y: -20, autoAlpha: 0, duration: .5, ease: "power2.in" })
      .to(loader, { yPercent: -100, duration: 1, ease: "expo.inOut" }, "-=.1")
      .add(function () { if (loader) loader.remove(); })
      .add(heroIntro(), "-=.55");
    ScrollTrigger.refresh();
  }

  function showAllStatic() {
    $$(".reveal, .tile, .chap").forEach(function (el) { el.style.opacity = 1; el.style.transform = "none"; el.style.visibility = "visible"; });
  }

  /* ---------------------------------------------------------------
     Hero
     --------------------------------------------------------------- */
  function heroIntro() {
    var tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".hero__title .line__in", { yPercent: 110, duration: 1.3, stagger: .1 })
      .from(".hero__eyebrow", { autoAlpha: 0, x: -20, duration: .9 }, "<.1")
      .from(".hero__frame", { clipPath: "inset(100% 0 0 0)", duration: 1.5, ease: "expo.inOut" }, 0)
      .from(".hero__img", { scale: 1.25, duration: 1.8 }, 0)
      .from(".hero__lead", { autoAlpha: 0, y: 24, duration: 1 }, "-=1")
      .from(".hero__ctas .btn", { autoAlpha: 0, y: 20, duration: .9, stagger: .08 }, "-=.8")
      .from(".trust li", { autoAlpha: 0, y: 16, duration: .8, stagger: .07 }, "-=.7")
      .from(".plaque", { autoAlpha: 0, y: 30, duration: 1 }, "-=.9")
      .from(".nav__bar > *", { autoAlpha: 0, y: -12, duration: .8, stagger: .05 }, "-=1.2");
    return tl;
  }

  /* ---------------------------------------------------------------
     Navigation
     --------------------------------------------------------------- */
  var nav = $("#nav");
  var navProgress = $("#navProgress");
  function onScrollNav() {
    var y = window.scrollY || window.pageYOffset;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (nav) nav.classList.toggle("is-scrolled", y > 24);
    if (navProgress) navProgress.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0).toFixed(4) + ")";
  }
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  var links = $$(".nav__links a");
  if (hasGsap) {
    links.forEach(function (a) {
      var sec = $(a.getAttribute("href"));
      if (!sec) return;
      ScrollTrigger.create({
        trigger: sec, start: "top 45%", end: "bottom 45%",
        onToggle: function (self) { if (self.isActive) { links.forEach(function (l) { l.classList.remove("is-active"); }); a.classList.add("is-active"); } else a.classList.remove("is-active"); }
      });
    });
  }

  /* Drawer */
  var burger = $("#burger");
  var drawer = $("#drawer");
  function openDrawer() {
    body.classList.add("drawer-open");
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Menü schließen");
    drawer.setAttribute("aria-hidden", "false");
    if (lenis) lenis.stop();
  }
  function closeDrawer() {
    if (!body.classList.contains("drawer-open")) return;
    body.classList.remove("drawer-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Menü öffnen");
    drawer.setAttribute("aria-hidden", "true");
    if (lenis) lenis.start();
  }
  if (burger && drawer) {
    burger.addEventListener("click", function () { body.classList.contains("drawer-open") ? closeDrawer() : openDrawer(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });
    window.addEventListener("resize", function () { if (window.innerWidth > 1024) closeDrawer(); });
  }

  /* ---------------------------------------------------------------
     Showreel
     --------------------------------------------------------------- */
  var video = $("#reelVideo");
  var reelBtn = $("#reelBtn");
  var reelBar = $("#reelBar");
  var reelFill = $("#reelFill");
  var reelTime = $("#reelTime");
  var userPaused = false;

  function fmt(t) { t = Math.max(0, Math.floor(t || 0)); return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"); }
  function setPausedUI(p) {
    if (!reelBtn) return;
    reelBtn.classList.toggle("is-paused", p);
    reelBtn.setAttribute("aria-label", p ? "Video abspielen" : "Video pausieren");
    reelBtn.setAttribute("aria-pressed", p ? "true" : "false");
  }
  function tryPlay() {
    if (!video) return;
    var pr = video.play();
    if (pr && typeof pr.catch === "function") pr.catch(function () { setPausedUI(true); });
  }
  if (video) {
    video.muted = true;
    video.addEventListener("play", function () { setPausedUI(false); });
    video.addEventListener("pause", function () { setPausedUI(true); });
    (function tick() {
      if (video.duration) {
        var p = video.currentTime / video.duration;
        reelFill.style.transform = "scaleX(" + p.toFixed(4) + ")";
        reelBar.setAttribute("aria-valuenow", String(Math.round(p * 100)));
        reelTime.textContent = fmt(video.currentTime);
      }
      requestAnimationFrame(tick);
    })();
    reelBtn.addEventListener("click", function () {
      if (video.paused) { userPaused = false; tryPlay(); } else { userPaused = true; video.pause(); }
    });
    video.addEventListener("click", function () { if (video.paused) { userPaused = false; tryPlay(); } });
    reelBar.addEventListener("click", function (e) {
      if (!video.duration) return;
      var r = reelBar.getBoundingClientRect();
      video.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * video.duration;
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { if (!userPaused) tryPlay(); }
          else if (!video.paused) video.pause();
        });
      }, { threshold: .15 }).observe(video);
    }
  }

  /* ---------------------------------------------------------------
     3D-Atelier: Canvas-Scrub
     --------------------------------------------------------------- */
  var canvas = $("#atelierCanvas");
  var ctx = canvas ? canvas.getContext("2d") : null;
  var currentFrame = 0;
  var frameNo = $("#frameNo");
  var railFill = $("#railFill");

  function sizeCanvas() {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    drawFrame(currentFrame);
  }

  function nearestLoaded(i) {
    if (frames[i]) return frames[i];
    for (var d = 1; d < FRAME_COUNT; d++) {
      if (frames[i - d]) return frames[i - d];
      if (frames[i + d]) return frames[i + d];
    }
    return null;
  }

  function drawFrame(i) {
    if (!ctx) return;
    var img = nearestLoaded(i);
    if (!img) return;
    var cw = canvas.width, ch = canvas.height;
    var ir = img.naturalWidth / img.naturalHeight, cr = cw / ch;
    var dw, dh;
    if (cr > ir) { dw = cw; dh = cw / ir; } else { dh = ch; dw = ch * ir; }
    // Auf schmalen Bildschirmen den Bildschwerpunkt leicht nach rechts verschieben
    var bias = cr < 1 ? .58 : .5;
    var dx = (cw - dw) * bias, dy = (ch - dh) / 2;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  if (canvas) {
    sizeCanvas();
    var rT;
    window.addEventListener("resize", function () { clearTimeout(rT); rT = setTimeout(sizeCanvas, 120); });
  }

  var chaps = $$(".chap");
  var activeChap = -1;
  function setChapter(idx) {
    if (idx === activeChap) return;
    var prev = chaps[activeChap];
    var next = chaps[idx];
    activeChap = idx;
    if (!hasGsap || reduce) {
      chaps.forEach(function (c, k) { c.style.opacity = k === idx ? 1 : 0; c.style.visibility = k === idx ? "visible" : "hidden"; });
      return;
    }
    if (prev) gsap.to(prev, { autoAlpha: 0, y: -30, duration: .45, ease: "power2.in", overwrite: true });
    if (next) {
      gsap.fromTo(next, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: .8, delay: prev ? .2 : 0, ease: "expo.out", overwrite: true });
      var inner = next.querySelectorAll(".chap__no, .chap__title, p");
      gsap.fromTo(inner, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .7, stagger: .06, delay: prev ? .3 : .1, ease: "expo.out", overwrite: true });
    }
  }

  // Mobile/Desktop: Karten werden über y-Offset animiert; CSS-transform-Basis berücksichtigen
  if (hasGsap) {
    chaps.forEach(function (c) { gsap.set(c, { yPercent: window.matchMedia("(max-width: 720px), (max-height: 500px) and (orientation: landscape)").matches ? 0 : -50 }); });
    window.matchMedia("(max-width: 720px)").addEventListener("change", function (e) {
      chaps.forEach(function (c) { gsap.set(c, { yPercent: e.matches ? 0 : -50 }); });
    });
  }

  if (hasGsap && canvas) {
    var state = { f: 0 };
    ScrollTrigger.create({
      trigger: ".atelier",
      start: "top top",
      end: "bottom bottom",
      scrub: reduce ? true : .6,
      onUpdate: function (self) {
        var p = self.progress;
        gsap.to(state, {
          f: p * (FRAME_COUNT - 1), duration: reduce ? 0 : .35, ease: "power2.out", overwrite: true,
          onUpdate: function () {
            var i = Math.round(state.f);
            if (i !== currentFrame) {
              currentFrame = i;
              drawFrame(i);
              if (frameNo) frameNo.textContent = String(i + 1).padStart(2, "0");
            }
          }
        });
        if (railFill) railFill.style.transform = "scaleY(" + p.toFixed(4) + ")";
        setChapter(Math.min(chaps.length - 1, Math.floor(p * chaps.length * .999)));
      },
      onEnter: function () { if (activeChap < 0) setChapter(0); },
      onEnterBack: function () { if (activeChap < 0) setChapter(chaps.length - 1); }
    });
    setChapter(0);
  } else {
    setChapter(0);
  }

  /* ---------------------------------------------------------------
     Reveals & Parallax
     --------------------------------------------------------------- */
  if (hasGsap && !reduce) {
    ScrollTrigger.batch(".reveal", {
      start: "top 88%",
      once: true,
      onEnter: function (els) { gsap.to(els, { autoAlpha: 1, y: 0, duration: 1.1, stagger: .09, ease: "expo.out" }); }
    });

    $$(".reveal-title").forEach(function (el) {
      gsap.from(el, {
        yPercent: 18, autoAlpha: 0, duration: 1.3, ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true }
      });
    });

    gsap.to(".hero__img", {
      yPercent: -12, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });

    $$(".parallax img").forEach(function (img) {
      gsap.fromTo(img, { yPercent: -7 }, {
        yPercent: 0, ease: "none",
        scrollTrigger: { trigger: img.parentNode, start: "top bottom", end: "bottom top", scrub: true }
      });
    });

    gsap.from(".foot__word", {
      yPercent: 40, ease: "none",
      scrollTrigger: { trigger: ".foot", start: "top bottom", end: "top 30%", scrub: true }
    });

    gsap.from(".reel__frame", {
      clipPath: "inset(12% 8% 12% 8%)", ease: "none",
      scrollTrigger: { trigger: ".reel", start: "top 85%", end: "top 20%", scrub: true }
    });

    ScrollTrigger.batch(".service", {
      start: "top 90%", once: true,
      onEnter: function (els) { gsap.fromTo(els, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1, stagger: .08, ease: "expo.out" }); }
    });
  }

  /* ---------------------------------------------------------------
     Galerie-Filter
     --------------------------------------------------------------- */
  var tiles = $$(".tile");
  function revealTiles(list) {
    if (!hasGsap || reduce) { list.forEach(function (t) { t.style.opacity = 1; }); return; }
    gsap.fromTo(list, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1, stagger: .08, ease: "expo.out", overwrite: true });
    list.forEach(function (t) {
      var img = t.querySelector("img");
      gsap.fromTo(img, { scale: 1.15 }, { scale: 1, duration: 1.4, ease: "expo.out", clearProps: "transform" });
    });
  }
  if (hasGsap && !reduce) {
    ScrollTrigger.batch(".tile", { start: "top 90%", once: true, onEnter: revealTiles });
  } else {
    revealTiles(tiles);
  }

  $$(".filter").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-filter");
      $$(".filter").forEach(function (b) { var on = b === btn; b.classList.toggle("is-active", on); b.setAttribute("aria-selected", on ? "true" : "false"); });
      var show = tiles.filter(function (t) { return f === "all" || t.getAttribute("data-cat") === f; });
      var apply = function () {
        tiles.forEach(function (t) { t.classList.toggle("is-hidden", show.indexOf(t) === -1); });
        revealTiles(show);
        if (hasGsap) ScrollTrigger.refresh();
      };
      if (hasGsap && !reduce) gsap.to(tiles, { autoAlpha: 0, y: 16, duration: .3, ease: "power2.in", overwrite: true, onComplete: apply });
      else apply();
    });
  });

  /* ---------------------------------------------------------------
     Material-Karten
     --------------------------------------------------------------- */
  var mats = $$(".mat");
  mats.forEach(function (m) {
    m.addEventListener("click", function () {
      mats.forEach(function (o) { var on = o === m; o.classList.toggle("is-open", on); o.setAttribute("aria-expanded", on ? "true" : "false"); });
      if (hasGsap) setTimeout(function () { ScrollTrigger.refresh(); }, 650);
    });
  });

  /* ---------------------------------------------------------------
     Formulare
     --------------------------------------------------------------- */
  function validate(form) {
    var ok = true;
    $$(".is-invalid", form).forEach(function (el) { el.classList.remove("is-invalid"); });
    $$("[required]", form).forEach(function (input) {
      var wrap = input.closest(".field") || input.closest(".consent");
      var valid;
      if (input.type === "radio") valid = !!form.querySelector('input[name="' + input.name + '"]:checked');
      else if (input.type === "checkbox") valid = input.checked;
      else valid = input.value.trim().length > (input.type === "tel" ? 5 : 1);
      if (!valid) { ok = false; if (wrap) wrap.classList.add("is-invalid"); }
    });
    return ok;
  }

  function wireForm(form, doneSel) {
    if (!form) return;
    var msg = $(".form-msg", form);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(form)) {
        msg.textContent = "Bitte füllen Sie die markierten Felder aus.";
        var first = $(".is-invalid input, .is-invalid select, .is-invalid textarea, .consent.is-invalid input", form);
        if (first) first.focus({ preventScroll: true });
        if (hasGsap && !reduce) gsap.fromTo(form, { x: -6 }, { x: 0, duration: .5, ease: "elastic.out(1, .3)" });
        return;
      }
      msg.textContent = "";
      var name = (form.elements.name && form.elements.name.value.trim().split(" ")[0]) || "";
      var done = $(".done", form);
      $$("[data-name]", done).forEach(function (s) { s.textContent = name; });
      form.classList.add("is-done");
      done.hidden = false;
      if (hasGsap && !reduce) {
        gsap.from(done.children, { autoAlpha: 0, y: 20, duration: .8, stagger: .08, ease: "expo.out" });
        ScrollTrigger.refresh();
      }
      done.setAttribute("tabindex", "-1");
      done.focus({ preventScroll: true });
    });
    form.addEventListener("input", function (e) {
      var wrap = e.target.closest(".is-invalid");
      if (wrap) wrap.classList.remove("is-invalid");
    });
  }
  wireForm($("#quickForm"));
  wireForm($("#inquiryForm"));

  /* 60-Sekunden-Leiste */
  var quick = $("#quickForm");
  var timerBar = $("#quickTimer");
  var timerStarted = false;
  if (quick && timerBar) {
    quick.addEventListener("focusin", function () {
      if (timerStarted) return;
      timerStarted = true;
      if (hasGsap) gsap.to(timerBar, { scaleX: 0, duration: 60, ease: "none" });
      else { timerBar.style.transition = "transform 60s linear"; timerBar.style.transform = "scaleX(0)"; }
    });
  }

  /* Fallback: falls die Bibliotheken fehlen, Inhalt sofort zeigen */
  if (!hasGsap) {
    showAllStatic();
  }
})();

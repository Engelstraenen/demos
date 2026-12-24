/* Malerbetrieb Wallschläger GmbH — Interaktion & Scroll-Choreografie */
(function () {
  "use strict";

  var doc = document.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var navH = function () { var n = $("#nav"); return n ? n.offsetHeight : 0; };

  if (hasGSAP) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
  }

  /* ---------- Lenis Smooth Scroll ---------- */
  var lenis = null;
  if (typeof window.Lenis !== "undefined" && !reduced) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
    if (hasGSAP) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      var rafLoop = function (t) { lenis.raf(t); requestAnimationFrame(rafLoop); };
      requestAnimationFrame(rafLoop);
    }
  }

  function scrollToTarget(target) {
    var el = typeof target === "string" ? $(target) : target;
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, { offset: el.id === "top" ? 0 : -navH() + 1, duration: 1.3 });
    } else {
      var y = el.getBoundingClientRect().top + window.pageYOffset - (el.id === "top" ? 0 : navH());
      window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
    }
  }

  /* ---------- Anker-Links ---------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (id.length < 2) return;
      var el = $(id);
      if (!el) return;
      e.preventDefault();
      closeMenu();
      scrollToTarget(el);
    });
  });

  /* ---------- Navigation ---------- */
  var nav = $("#nav");
  var progress = $(".nav__progress span");
  var navLinks = $$(".nav__links a");
  var sections = navLinks.map(function (a) { return $(a.getAttribute("href")); });

  function onScroll() {
    var y = window.pageYOffset;
    if (nav) nav.classList.toggle("is-scrolled", y > 24);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = "scaleX(" + (max > 0 ? y / max : 0).toFixed(4) + ")";
    var mid = y + window.innerHeight * 0.4;
    var current = -1;
    sections.forEach(function (s, i) { if (s && s.offsetTop <= mid) current = i; });
    navLinks.forEach(function (a, i) { a.classList.toggle("is-current", i === current); });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile-Menü ---------- */
  var burger = $(".nav__burger");
  var menu = $("#menu");
  function openMenu() {
    doc.classList.add("menu-open");
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Menü schließen");
    menu.setAttribute("aria-hidden", "false");
    if (lenis) lenis.stop();
    var first = $("a", menu); if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 350);
  }
  function closeMenu() {
    if (!doc.classList.contains("menu-open")) return;
    doc.classList.remove("menu-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Menü öffnen");
    menu.setAttribute("aria-hidden", "true");
    if (lenis) lenis.start();
  }
  if (burger && menu) {
    burger.addEventListener("click", function () {
      doc.classList.contains("menu-open") ? closeMenu() : openMenu();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
    window.addEventListener("resize", function () { if (window.innerWidth > 1240) closeMenu(); });
  }

  /* ---------- Klick-Feedback auf Buttons ---------- */
  $$(".btn").forEach(function (b) {
    b.addEventListener("pointerdown", function () {
      b.classList.remove("is-pressed"); void b.offsetWidth; b.classList.add("is-pressed");
    });
  });

  /* ---------- 3 · Farbstreifen-Bühne ---------- */
  var stripes = $$(".stripe");
  var desktopStripes = window.matchMedia("(min-width: 901px) and (hover: hover)");
  function activateStripe(st, toggle) {
    var mobile = window.innerWidth <= 900;
    var wasActive = st.classList.contains("is-active");
    stripes.forEach(function (s) {
      var on = s === st ? (mobile && toggle ? !wasActive : true) : false;
      s.classList.toggle("is-active", on);
      $(".stripe__head", s).setAttribute("aria-expanded", on ? "true" : "false");
    });
    if (!mobile && st.classList.contains("is-active")) {
      if (hasGSAP) {
        var items = $$(".stripe__copy li, .stripe__copy h3, .stripe__link", st);
        gsap.fromTo(items, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.05, delay: 0.35, ease: "power3.out", overwrite: true });
      }
    }
    if (hasGSAP) setTimeout(function () { ScrollTrigger.refresh(); }, 950);
  }
  stripes.forEach(function (st) {
    var head = $(".stripe__head", st);
    head.addEventListener("click", function () { activateStripe(st, true); });
    st.addEventListener("mouseenter", function () {
      if (desktopStripes.matches && !st.classList.contains("is-active")) activateStripe(st, false);
    });
  });
  $$("[data-trade]").forEach(function (a) {
    a.addEventListener("click", function () {
      var val = a.getAttribute("data-trade");
      var r = $('#quote-form input[name="gewerk"][value="' + val + '"]');
      if (r) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
    });
  });

  /* ---------- 4 · Showreel ---------- */
  var video = $(".reel__video");
  var playBtn = $(".reel__play");
  var bar = $(".reel__bar");
  var fill = $(".reel__fill");
  var timeEl = $(".reel__time");
  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); return "00:" + (s < 10 ? "0" : "") + s; }
  function setPlayState(playing) {
    playBtn.setAttribute("data-state", playing ? "playing" : "paused");
    playBtn.setAttribute("aria-label", playing ? "Video pausieren" : "Video abspielen");
  }
  if (video && playBtn && bar) {
    var tryPlay = function () {
      var p = video.play();
      if (p && p.catch) p.catch(function () { setPlayState(false); });
    };
    tryPlay();
    video.addEventListener("play", function () { setPlayState(true); });
    video.addEventListener("pause", function () { setPlayState(false); });
    playBtn.addEventListener("click", function () { video.paused ? tryPlay() : video.pause(); });
    video.addEventListener("click", function () { video.paused ? tryPlay() : video.pause(); });
    document.addEventListener("touchstart", function once() {
      if (video.paused && playBtn.getAttribute("data-user") !== "1") tryPlay();
      document.removeEventListener("touchstart", once);
    }, { passive: true });
    playBtn.addEventListener("click", function () { playBtn.setAttribute("data-user", "1"); });

    var tick = function () {
      var d = video.duration || 12;
      var t = video.currentTime || 0;
      fill.style.transform = "scaleX(" + (t / d).toFixed(4) + ")";
      timeEl.textContent = fmt(t) + " / " + fmt(d);
      bar.setAttribute("aria-valuenow", t.toFixed(1));
      bar.setAttribute("aria-valuemax", d.toFixed(1));
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    var seeking = false;
    var seekTo = function (clientX) {
      var r = bar.getBoundingClientRect();
      var p = clamp((clientX - r.left) / r.width, 0, 1);
      if (video.duration) video.currentTime = p * video.duration;
    };
    bar.addEventListener("pointerdown", function (e) { seeking = true; bar.setPointerCapture(e.pointerId); seekTo(e.clientX); });
    bar.addEventListener("pointermove", function (e) { if (seeking) seekTo(e.clientX); });
    bar.addEventListener("pointerup", function () { seeking = false; });
    bar.addEventListener("pointercancel", function () { seeking = false; });
    bar.addEventListener("keydown", function (e) {
      if (!video.duration) return;
      if (e.key === "ArrowRight") { video.currentTime = Math.min(video.duration, video.currentTime + 1); e.preventDefault(); }
      if (e.key === "ArrowLeft") { video.currentTime = Math.max(0, video.currentTime - 1); e.preventDefault(); }
      if (e.key === " " || e.key === "Enter") { video.paused ? tryPlay() : video.pause(); e.preventDefault(); }
    });
  }

  /* ---------- 5 · Blender-3D-Scrollytelling ---------- */
  var layers = $(".layers");
  var canvas = $(".layers__canvas");
  var FRAMES = 60;
  var frames = [];
  var loaded = [];
  var currentFrame = 0;
  var ctx = canvas ? canvas.getContext("2d") : null;

  function sizeCanvas() {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    drawFrame(currentFrame);
  }
  function nearestLoaded(i) {
    if (loaded[i]) return i;
    for (var d = 1; d < FRAMES; d++) {
      if (i - d >= 0 && loaded[i - d]) return i - d;
      if (i + d < FRAMES && loaded[i + d]) return i + d;
    }
    return -1;
  }
  function drawFrame(i) {
    if (!ctx) return;
    var k = nearestLoaded(i);
    if (k < 0) return;
    var img = frames[k];
    var cw = canvas.width, ch = canvas.height;
    var iw = img.naturalWidth, ih = img.naturalHeight;
    var s = Math.max(cw / iw, ch / ih);
    var w = iw * s, h = ih * s;
    ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
  }
  if (canvas && ctx) {
    var order = [];
    for (var i = 0; i < FRAMES; i++) order.push(i);
    var queue = [0, FRAMES - 1].concat(order.filter(function (n) { return n !== 0 && n !== FRAMES - 1 && n % 6 === 0; }), order.filter(function (n) { return n % 6 !== 0 && n !== FRAMES - 1; }));
    var loadNext = function (idx) {
      if (idx >= queue.length) return;
      var n = queue[idx];
      var img = new Image();
      img.decoding = "async";
      img.onload = function () {
        loaded[n] = true;
        if (Math.abs(n - currentFrame) <= 6 || n === 0) drawFrame(currentFrame);
        loadNext(idx + 4);
      };
      img.onerror = function () { loadNext(idx + 4); };
      img.src = "film/" + String(n + 1).padStart(3, "0") + ".webp";
      frames[n] = img;
    };
    var startLoad = function () { for (var q = 0; q < 4; q++) loadNext(q); };
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { startLoad(); io.disconnect(); }
      }, { rootMargin: "150% 0px" });
      io.observe(layers);
    } else { startLoad(); }
    sizeCanvas();
    window.addEventListener("resize", sizeCanvas);
  }

  var cards = $$(".lcard");
  var railItems = $$(".layers__rail li");
  var meter = $(".layers__meter span");
  var activeCard = 0;
  function showCard(n) {
    if (n === activeCard) return;
    var prev = cards[activeCard];
    var next = cards[n];
    var dir = n > activeCard ? 1 : -1;
    activeCard = n;
    railItems.forEach(function (li, i) { li.classList.toggle("is-on", i === n); });
    cards.forEach(function (c) {
      if (c !== prev && c !== next) { if (hasGSAP) gsap.killTweensOf(c); c.classList.remove("is-on"); c.style.opacity = 0; c.style.visibility = "hidden"; }
    });
    if (hasGSAP && !reduced) {
      gsap.killTweensOf(prev);
      gsap.to(prev, { autoAlpha: 0, y: -30 * dir, duration: 0.3, ease: "power2.in", onComplete: function () { prev.classList.remove("is-on"); } });
      next.classList.add("is-on");
      gsap.fromTo(next, { autoAlpha: 0, y: 40 * dir }, { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.22, ease: "power3.out", overwrite: true });
    } else {
      cards.forEach(function (c, i) { c.classList.toggle("is-on", i === n); c.style.opacity = i === n ? 1 : 0; c.style.visibility = i === n ? "visible" : "hidden"; });
    }
  }
  function onLayersProgress(p) {
    var f = Math.round(p * (FRAMES - 1));
    if (f !== currentFrame) { currentFrame = f; drawFrame(f); }
    if (meter) meter.style.transform = "scaleX(" + p.toFixed(4) + ")";
    showCard(clamp(Math.floor(p * 4), 0, 3));
  }
  if (layers) {
    if (hasGSAP) {
      ScrollTrigger.create({
        trigger: layers, start: "top top", end: "bottom bottom", scrub: true,
        onUpdate: function (self) { onLayersProgress(self.progress); }
      });
    } else {
      window.addEventListener("scroll", function () {
        var r = layers.getBoundingClientRect();
        var p = clamp(-r.top / (r.height - window.innerHeight), 0, 1);
        onLayersProgress(p);
      }, { passive: true });
    }
  }

  /* ---------- 6 · Vorher / Nachher ---------- */
  var ba = $(".ba");
  if (ba) {
    var range = $(".ba__range", ba);
    var dragging = false;
    var setPos = function (p) { p = clamp(p, 0, 100); ba.style.setProperty("--pos", p + "%"); range.value = p; };
    var fromX = function (x) { var r = ba.getBoundingClientRect(); return ((x - r.left) / r.width) * 100; };
    range.style.pointerEvents = "none";
    ba.style.touchAction = "pan-y";
    range.addEventListener("input", function () { setPos(parseFloat(range.value)); });
    ba.addEventListener("pointerdown", function (e) {
      dragging = true; ba.classList.add("is-drag");
      try { ba.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
      if (hasGSAP) gsap.killTweensOf(baState);
      setPos(fromX(e.clientX));
    });
    ba.addEventListener("pointermove", function (e) { if (dragging) setPos(fromX(e.clientX)); });
    var endDrag = function () { dragging = false; ba.classList.remove("is-drag"); };
    ba.addEventListener("pointerup", endDrag);
    ba.addEventListener("pointercancel", endDrag);
    ba.addEventListener("click", function () { range.focus({ preventScroll: true }); });

    var baState = { p: 50 };
    if (hasGSAP && !reduced) {
      ScrollTrigger.create({
        trigger: ba, start: "top 70%", once: true,
        onEnter: function () {
          gsap.timeline()
            .to(baState, { p: 18, duration: 1.1, ease: "power3.inOut", onUpdate: function () { setPos(baState.p); } })
            .to(baState, { p: 50, duration: 1.1, ease: "power3.inOut", onUpdate: function () { setPos(baState.p); } });
        }
      });
    }
  }

  /* ---------- 7 · Karriere ---------- */
  var jobSelect = $("#a-job");
  var jobs = $$(".job");
  function markJob(val) {
    jobs.forEach(function (j) { j.setAttribute("aria-checked", j.getAttribute("data-job") === val ? "true" : "false"); });
  }
  jobs.forEach(function (j) {
    j.addEventListener("click", function () {
      var val = j.getAttribute("data-job");
      jobSelect.value = val;
      markJob(val);
      jobSelect.dispatchEvent(new Event("change", { bubbles: true }));
      startClock();
      var apply = $(".apply");
      if (window.innerWidth <= 900 && apply) {
        scrollToTarget(apply);
        setTimeout(function () { var n = $("#a-name"); if (n) n.focus({ preventScroll: true }); }, 900);
      } else if (hasGSAP && apply) {
        gsap.fromTo(apply, { boxShadow: "0 0 0 0 rgba(217,119,54,.6)" }, { boxShadow: "0 0 0 10px rgba(217,119,54,0)", duration: 0.9, ease: "power2.out" });
      }
    });
  });
  if (jobSelect) jobSelect.addEventListener("change", function () { markJob(jobSelect.value); });

  var applyForm = $("#apply-form");
  var applyMeter = $(".apply__meter span");
  var secEl = $(".apply__sec");
  var clockTimer = null, secs = 60;
  function startClock() {
    if (clockTimer) return;
    clockTimer = setInterval(function () {
      secs = Math.max(0, secs - 1);
      if (secEl) secEl.textContent = secs;
      if (secs === 0) { clearInterval(clockTimer); }
    }, 1000);
  }
  function applyProgress() {
    if (!applyForm) return;
    var steps = [
      !!jobSelect.value,
      $("#a-name").value.trim().length > 1,
      $("#a-tel").value.replace(/\D/g, "").length >= 6,
      !!$('input[name="stand"]:checked', applyForm),
      $('input[name="datenschutz"]', applyForm).checked
    ];
    var n = steps.filter(Boolean).length;
    if (applyMeter) applyMeter.style.transform = "scaleX(" + (n / steps.length) + ")";
  }
  if (applyForm) {
    applyForm.addEventListener("input", function () { startClock(); applyProgress(); });
    applyForm.addEventListener("change", applyProgress);
    applyForm.addEventListener("focusin", startClock);
  }

  /* ---------- Formulare: Validierung & Bestätigung ---------- */
  function validate(form) {
    var ok = true;
    $$(".is-invalid", form).forEach(function (el) { el.classList.remove("is-invalid"); });
    var seenRadio = {};
    $$("[required]", form).forEach(function (el) {
      var wrap = el.closest(".field, .check");
      var bad = false;
      if (el.type === "radio") {
        if (seenRadio[el.name]) return;
        seenRadio[el.name] = true;
        bad = !$('input[name="' + el.name + '"]:checked', form);
      } else if (el.type === "checkbox") {
        bad = !el.checked;
      } else if (el.type === "tel") {
        bad = el.value.replace(/\D/g, "").length < 6;
      } else {
        bad = !el.value.trim();
      }
      if (bad) { ok = false; if (wrap) wrap.classList.add("is-invalid"); }
    });
    return ok;
  }
  function formData(form) {
    var data = {};
    $$("input, select, textarea", form).forEach(function (el) {
      if (!el.name) return;
      if ((el.type === "radio" || el.type === "checkbox") && !el.checked) return;
      data[el.name] = el.type === "checkbox" ? "ja" : el.value.trim();
    });
    return data;
  }
  function finish(form, subject, lines) {
    var card = form.parentElement;
    var done = $(".done", card);
    var data = formData(form);
    $$("[data-out]", done).forEach(function (o) { o.textContent = data[o.getAttribute("data-out")] || "–"; });
    var body = lines.map(function (k) { return k[0] + ": " + (data[k[1]] || "–"); }).join("\n");
    var mail = $(".done__mail", done);
    if (mail) mail.href = "mailto:info@wallschlaeger-gmbh.de?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    form.hidden = true;
    done.hidden = false;
    if (hasGSAP && !reduced) {
      gsap.fromTo(done.children, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: "power3.out" });
    }
    if (hasGSAP) ScrollTrigger.refresh();
  }
  function bindForm(form, subject, lines, msg) {
    if (!form) return;
    var err = $(".form__err", form);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(form)) {
        err.textContent = msg;
        var first = $(".is-invalid input, .is-invalid select, .is-invalid textarea", form);
        if (first) first.focus({ preventScroll: false });
        return;
      }
      err.textContent = "";
      if (clockTimer && form.id === "apply-form") clearInterval(clockTimer);
      finish(form, subject, lines);
    });
    form.addEventListener("input", function (e) {
      var w = e.target.closest(".is-invalid"); if (w) w.classList.remove("is-invalid");
    });
    form.addEventListener("change", function (e) {
      var w = e.target.closest(".is-invalid"); if (w) w.classList.remove("is-invalid");
    });
  }
  bindForm(applyForm, "Kurzbewerbung", [["Beruf", "beruf"], ["Name", "name"], ["Telefon", "telefon"], ["Stand", "stand"]], "Bitte füllen Sie die markierten Felder aus.");
  bindForm($("#quote-form"), "Festpreis-Anfrage", [["Gewerk", "gewerk"], ["Beschreibung", "beschreibung"], ["Name", "name"], ["Telefon", "telefon"], ["Rückruf", "rueckruf"]], "Bitte füllen Sie die markierten Felder aus.");

  /* ---------- Scroll-Choreografie ---------- */
  if (hasGSAP && !reduced) {
    // Hero-Parallaxe
    gsap.to(".hero__img", { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero__text", { y: -50, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

    // Abschnittsköpfe
    $$(".sec-head, .reel__head").forEach(function (h) {
      gsap.from(h.children, { y: 46, opacity: 0, duration: 1, stagger: 0.09, ease: "power3.out", scrollTrigger: { trigger: h, start: "top 82%", once: true } });
    });

    // Farbstreifen wachsen aus dem Boden
    gsap.from(".stripe", { scaleY: 0, transformOrigin: "50% 100%", duration: 1.1, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: ".stripes", start: "top 80%", once: true }, clearProps: "transform" });

    // Showreel öffnet sich
    gsap.fromTo(".reel__frame", { clipPath: "inset(12% 8% 12% 8%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: ".reel__stage", start: "top 95%", end: "top 35%", scrub: true } });

    // Kinetik-Typo Karriere
    gsap.from(".kin", { yPercent: 110, rotate: 4, opacity: 0, duration: 0.9, stagger: 0.09, ease: "power4.out", scrollTrigger: { trigger: ".career", start: "top 75%", once: true } });

    var batch = function (sel, opts) {
      var els = $$(sel);
      if (!els.length) return;
      gsap.set(els, { y: opts.y || 40, opacity: 0 });
      ScrollTrigger.batch(els, {
        start: "top 88%", once: true,
        onEnter: function (b) { gsap.to(b, { y: 0, opacity: 1, duration: 0.9, stagger: 0.08, ease: "power3.out", overwrite: true }); }
      });
    };
    batch(".emergency", {});
    batch(".steps li", { y: 30 });
    batch(".tile", { y: 60 });
    batch(".job", { y: 30 });
    batch(".apply", {});
    batch(".contact div", { y: 24 });
    batch(".quote__card", {});
    batch(".foot__inner > *", { y: 24 });

    window.addEventListener("load", function () { ScrollTrigger.refresh(); });
  }
})();

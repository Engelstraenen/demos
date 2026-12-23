/* On Top Roofing York – course by course, from the yard to the ridge */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.add("js");
  var rmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (rmQuery.matches) doc.classList.add("rm");

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var isMobile = function () { return window.innerWidth < 768; };

  /* ---------------- Hero film ---------------- */
  var video = $(".yard__video");
  var filmBtn = $(".filmctl");
  function setFilmState(paused) {
    if (!filmBtn) return;
    filmBtn.setAttribute("aria-pressed", paused ? "true" : "false");
    filmBtn.setAttribute("aria-label", paused ? "Play the background film" : "Pause the background film");
  }
  if (video) {
    var mobile = isMobile();
    if (mobile) video.setAttribute("poster", video.dataset.posterMobile);
    video.muted = true;
    video.src = mobile ? video.dataset.srcMobile : video.dataset.srcDesktop; // set exactly once
    var tryPlay = function () {
      var p = video.play();
      if (p && p.catch) {
        p.then(function () { setFilmState(false); }).catch(function () { setFilmState(true); });
      }
    };
    tryPlay();
    // iOS low-power mode: the first touch starts the film
    var kick = function () { if (video.paused && filmBtn.getAttribute("data-user") !== "paused") tryPlay(); };
    window.addEventListener("touchstart", kick, { once: true, passive: true });
    window.addEventListener("click", kick, { once: true });
    filmBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (video.paused) { filmBtn.removeAttribute("data-user"); tryPlay(); }
      else { video.pause(); filmBtn.setAttribute("data-user", "paused"); setFilmState(true); }
    });
  }

  /* ---------------- Masthead + drawer ---------------- */
  var mast = $("#mast");
  var menuBtn = $(".mast__menu");
  var drawer = $("#drawer");
  function setDrawer(open) {
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", open ? "false" : "true");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
    if (open) { var first = $("a", drawer); if (first) setTimeout(function () { first.focus(); }, 300); }
    updateDock();
  }
  menuBtn.addEventListener("click", function () { setDrawer(!drawer.classList.contains("is-open")); });
  $$("a", drawer).forEach(function (a) { a.addEventListener("click", function () { setDrawer(false); }); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && drawer.classList.contains("is-open")) { setDrawer(false); menuBtn.focus(); }
  });

  /* ---------------- Rafter progress + course marks ---------------- */
  var rafterLine = $(".rafter__line");
  var marks = $$(".rafter__courses li");
  var navlinks = $$(".navlink");
  var sections = marks.map(function (li) { return document.getElementById(li.dataset.for); });
  var marksAt = [];
  function measureMarks() {
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);
    marksAt = sections.map(function (sec) {
      var top = sec.getBoundingClientRect().top + window.scrollY;
      return Math.min(1, Math.max(0, top / max));
    });
    marks.forEach(function (li, i) { li.style.setProperty("--at", (marksAt[i] * 100).toFixed(2) + "%"); });
  }

  /* ---------------- Mobile dock ---------------- */
  var dock = $(".dock");
  var formInView = false;
  function updateDock() {
    if (!dock) return;
    var heroH = window.innerHeight * 0.8;
    var on = window.scrollY > heroH && !formInView && !drawer.classList.contains("is-open");
    dock.classList.toggle("is-on", on);
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { formInView = en.isIntersecting; });
      updateDock();
    }, { threshold: 0.05 }).observe($("#enquiry"));
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var max = Math.max(1, doc.scrollHeight - window.innerHeight);
      var p = Math.min(1, Math.max(0, window.scrollY / max));
      rafterLine.style.transform = "scaleY(" + Math.max(0.04, p).toFixed(4) + ")";
      var now = 0;
      marksAt.forEach(function (at, i) {
        marks[i].classList.toggle("is-past", p >= at - 0.002);
        if (p >= at - 0.01) now = i;
      });
      marks.forEach(function (li, i) { li.classList.toggle("is-now", i === now); });
      var id = sections[now] ? sections[now].id : "";
      navlinks.forEach(function (a) { a.classList.toggle("is-now", a.getAttribute("href") === "#" + id); });
      mast.classList.toggle("is-scrolled", window.scrollY > 40);
      updateDock();
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { measureMarks(); onScroll(); });

  /* ---------------- Form: prefill + mailto ---------------- */
  var form = $("#enquiry");
  var needField = form.elements.need;
  function prefill(text) {
    needField.value = text + (needField.value && needField.value.indexOf(text) === -1 ? "\n" + needField.value : "");
    var wrap = needField.closest(".field");
    wrap.classList.remove("is-filled"); void wrap.offsetWidth; wrap.classList.add("is-filled");
  }
  $$("[data-need]").forEach(function (a) {
    a.addEventListener("click", function () { prefill(a.dataset.need + " – "); });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var err = $(".form__err", form);
    var name = form.elements.name.value.trim();
    var email = form.elements.email.value.trim();
    var need = needField.value.trim();
    var phone = form.elements.phone.value.trim();
    var ok = name && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && need;
    err.hidden = !!ok;
    if (!ok) { (name ? (email ? needField : form.elements.email) : form.elements.name).focus(); return; }
    var body = "Name: " + name + "\nPhone: " + (phone || "–") + "\nEmail: " + email + "\n\nWhat do you need?\n" + need;
    var href = "mailto:ontoproofingyork@gmail.com?subject=" + encodeURIComponent("Roofing enquiry from " + name) + "&body=" + encodeURIComponent(body);
    var btn = $(".form__send", form);
    btn.classList.add("is-sent");
    setTimeout(function () { btn.classList.remove("is-sent"); }, 4200);
    window.location.href = href;
  });

  /* ---------------- Roof Finder ---------------- */
  var ZONES = {
    pitched:   { label: "Pitched roof (tiles)", div: "On Top Roofing", said: "We are a leading roofing company specializing in pitched roofing with a focus on concrete and clay tiles." },
    slate:     { label: "Slate / listed building", div: "On Top Slating LTD", said: "Your trusted specialist in slate roofing for listed buildings and heritage works." },
    lead:      { label: "Leadwork", div: "Leadwork", said: "Unique and intricate leadwork designs that are both functional and beautiful." },
    flat:      { label: "Flat roof (GRP)", div: "Grp Fibreglass", said: "Most fibreglass roofs have a life expectancy of 20 years once they have been installed correctly." },
    green:     { label: "Green roof", div: "Green Roof", said: "Instant living roofs that will look great for years to come." },
    solar:     { label: "Solar installation", div: "On Top Projects LTD", said: "Our Projects division provides project management services for a variety of home renovation projects, including solar installations, loft conversions, extensions, and full house renovations." },
    loft:      { label: "Loft conversion", div: "On Top Projects LTD", said: "Our Projects division provides project management services for a variety of home renovation projects, including solar installations, loft conversions, extensions, and full house renovations." },
    extension: { label: "Extension", div: "On Top Projects LTD", said: "Our Projects division provides project management services for a variety of home renovation projects, including solar installations, loft conversions, extensions, and full house renovations." },
    full:      { label: "Full house renovation", div: "On Top Projects LTD", said: "Our Projects division provides project management services for a variety of home renovation projects, including solar installations, loft conversions, extensions, and full house renovations." },
    reclaimed: { label: "Reclaimed materials", div: "On Top Reclaimed", said: "Our experienced team is here to help with a range of reclaimed roofing materials." }
  };
  var zoneBtns = $$(".zones button");
  var zoneShapes = $$(".house .zone");
  var kindBtns = $$(".hop button");
  var hopDot = $(".hop__dot");
  var sendBtn = $(".finder__send");
  var outDiv = $(".finder__div");
  var outSaid = $(".finder__said");
  var state = { zone: null, kind: "New installation" };

  function pickZone(z) {
    state.zone = z;
    zoneBtns.forEach(function (b) { b.setAttribute("aria-checked", b.dataset.zone === z ? "true" : "false"); });
    zoneShapes.forEach(function (g) { g.classList.toggle("is-on", g.dataset.zone === z); });
    var info = ZONES[z];
    outDiv.textContent = info.div + " · " + info.label;
    outSaid.textContent = info.said;
    sendBtn.disabled = false;
    if (window.gsap && !rmQuery.matches) gsap.fromTo([outDiv, outSaid], { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .45, stagger: .06, ease: "power3.out" });
  }
  zoneBtns.forEach(function (b, i) {
    b.addEventListener("click", function () { pickZone(b.dataset.zone); });
    b.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var n = zoneBtns[(i + d + zoneBtns.length) % zoneBtns.length];
      n.focus(); pickZone(n.dataset.zone);
    });
  });
  zoneShapes.forEach(function (g) {
    g.addEventListener("click", function () {
      pickZone(g.dataset.zone);
      var b = zoneBtns.filter(function (x) { return x.dataset.zone === g.dataset.zone; })[0];
      if (b && !isMobile()) b.focus({ preventScroll: true });
    });
  });
  function pickKind(i) {
    kindBtns.forEach(function (b, j) { b.setAttribute("aria-checked", i === j ? "true" : "false"); });
    state.kind = kindBtns[i].dataset.kind;
    hopDot.style.transform = "translateX(" + (i * 100) + "%) translateX(" + (i * 2) + "px)";
  }
  kindBtns.forEach(function (b, i) {
    b.addEventListener("click", function () { pickKind(i); });
    b.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); var n = (i + 1) % 3; kindBtns[n].focus(); pickKind(n); }
      if (e.key === "ArrowLeft") { e.preventDefault(); var m = (i + 2) % 3; kindBtns[m].focus(); pickKind(m); }
    });
  });

  sendBtn.addEventListener("click", function () {
    if (!state.zone) return;
    var text = ZONES[state.zone].label + " – " + state.kind;
    var from = sendBtn.getBoundingClientRect();
    var target = form.getBoundingClientRect().top + window.scrollY - 90;
    var animate = window.gsap && !rmQuery.matches;
    if (!animate) {
      prefill(text);
      window.scrollTo(0, target);
      needField.focus({ preventScroll: true });
      return;
    }
    var tile = document.createElement("div");
    tile.className = "flytile";
    tile.textContent = text;
    tile.style.left = from.left + "px";
    tile.style.top = from.top + "px";
    document.body.appendChild(tile);
    gsap.fromTo(tile, { scale: .6, opacity: 0, rotate: -17 }, { scale: 1, opacity: 1, rotate: 0, duration: .35, ease: "back.out(2)" });
    window.scrollTo({ top: target, behavior: "smooth" });
    var waited = 0;
    var wait = setInterval(function () {
      waited += 100;
      var dist = Math.abs(window.scrollY - target);
      if (dist < 4 || waited > 2200) {
        clearInterval(wait);
        var to = needField.getBoundingClientRect();
        var tr = tile.getBoundingClientRect();
        gsap.to(tile, {
          x: to.left + 14 - tr.left, y: to.top + 14 - tr.top, scale: .9, duration: .6, ease: "power3.inOut",
          onComplete: function () {
            prefill(text);
            gsap.to(tile, { opacity: 0, duration: .25, onComplete: function () { tile.remove(); } });
            needField.focus({ preventScroll: true });
          }
        });
      }
    }, 100);
  });

  /* ---------------- Count (no animation fallback) ---------------- */
  var counter = $(".js-count");

  /* ---------------- Scroll choreography (GSAP) ---------------- */
  var hasGsap = window.gsap && window.ScrollTrigger;
  if (!hasGsap) {
    doc.classList.add("no-anim");
    measureMarks(); onScroll();
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  var TAN = Math.tan(16 * Math.PI / 180); // eaves line in the slate photo
  var stage = $(".slating__stage");
  var ghost = $(".slating__ghost");
  var stripsBox = $(".slating__strips");
  var battens = $(".slating__battens");

  function stripPolys(n) {
    var W = stage.clientWidth, H = stage.clientHeight;
    var rise = W * TAN, range = H + rise, dc = range / n, out = [];
    for (var k = 0; k < n; k++) {
      var c1 = H + rise - k * dc + (k === 0 ? H : 0) + 1; // lower edge (bottom band reaches past the frame)
      var c2 = H + rise - (k + 1) * dc - (k === n - 1 ? H : 0) - 1;
      out.push("polygon(0px " + c2 + "px, " + W + "px " + (c2 - rise) + "px, " + W + "px " + (c1 - rise) + "px, 0px " + c1 + "px)");
    }
    return out;
  }
  function drawBattens(n) {
    var W = stage.clientWidth, H = stage.clientHeight, rise = W * TAN, range = H + rise;
    var step = range / (n * 2), svg = "";
    battens.setAttribute("viewBox", "0 0 " + W + " " + H);
    for (var c = step / 2; c < range + step; c += step) {
      svg += '<line x1="0" y1="' + c.toFixed(1) + '" x2="' + W + '" y2="' + (c - rise).toFixed(1) + '"/>';
    }
    for (var x = W * 0.08; x < W + H * TAN; x += W / 7) {
      svg += '<line class="rafterline" x1="' + x.toFixed(1) + '" y1="' + H + '" x2="' + (x - H * TAN).toFixed(1) + '" y2="0"/>';
    }
    battens.innerHTML = svg;
  }
  function buildStrips(n) {
    stripsBox.innerHTML = "";
    var polys = stripPolys(n), list = [];
    for (var k = 0; k < n; k++) {
      var d = document.createElement("div");
      d.className = "strip";
      var im = document.createElement("img");
      im.alt = ""; im.decoding = "async";
      im.sizes = ghost.sizes; im.srcset = ghost.getAttribute("srcset"); im.src = ghost.getAttribute("src");
      d.appendChild(im);
      d.style.clipPath = polys[k];
      d.style.webkitClipPath = polys[k];
      stripsBox.appendChild(d);
      list.push(d);
    }
    drawBattens(n);
    return list;
  }
  function reclip(list) {
    var polys = stripPolys(list.length);
    list.forEach(function (d, k) { d.style.clipPath = polys[k]; d.style.webkitClipPath = polys[k]; });
    drawBattens(list.length);
  }

  var phases = $$(".phase");
  function setPhase(i) {
    phases.forEach(function (p, j) {
      p.classList.toggle("is-on", j === i);
      p.classList.toggle("is-before", j < i);
    });
  }

  var mm = gsap.matchMedia();

  mm.add({ any: "all", reduce: "(prefers-reduced-motion: reduce)", desk: "(min-width: 768px)", pinProjects: "(min-width: 1000px) and (min-height: 740px)" }, function (ctx) {
    var c = ctx.conditions;

    if (c.reduce) {
      // static: whole slate roof visible, all phases readable
      var still = buildStrips(1);
      still[0].style.clipPath = "none"; still[0].style.webkitClipPath = "none";
      phases.forEach(function (p) { p.classList.add("is-on"); p.classList.remove("is-before"); });
      return function () { stripsBox.innerHTML = ""; };
    }

    /* K1 – leave the yard: push into the bench, wedge rises at roof pitch */
    gsap.timeline({ scrollTrigger: { trigger: ".yard", start: "top top", end: "bottom top", scrub: .6 } })
      .to(".yard__media", { scale: 1.35, ease: "none" }, 0)
      .to(".yard__inner .kicker, .yard__title .line, .yard__sub, .yard__cta", { yPercent: -40, opacity: 0, stagger: .04, ease: "power1.in", duration: .5 }, 0)
      .to(".yard__courses, .filmctl", { opacity: 0, duration: .3 }, 0)
      .fromTo(".yard__wedge", { yPercent: 101 }, { yPercent: 0, ease: "none", duration: 1 }, 0);

    /* K2 – reclaimed: ken burns over the material, three lines run through */
    var lines = $$(".reclaimed__lines li");
    gsap.set(lines.slice(1), { opacity: 0, y: 46 });
    var k2 = gsap.timeline({ scrollTrigger: { trigger: ".reclaimed", start: "top top", end: "bottom bottom", scrub: .6 } });
    k2.fromTo(".reclaimed__photo img", { scale: 1, xPercent: 0 }, { scale: 1.18, xPercent: -6, ease: "none", duration: 10 }, 0)
      .to(lines[0], { y: -46, opacity: .32, color: "#8A6E45", duration: 1 }, 2.4)
      .to(lines[1], { y: 0, opacity: 1, duration: 1 }, 2.6)
      .to(lines[1], { y: -46, opacity: 0, duration: 1 }, 5.2)
      .to(lines[0], { y: -92, opacity: 0, duration: 1 }, 5.2)
      .to(lines[2], { y: 0, opacity: 1, duration: 1 }, 5.4);
    if (c.desk) k2.to(".reclaimed__photo", { clipPath: "inset(0% 70% 0% 0%)", ease: "power2.in", duration: 2 }, 8);
    else k2.to(".reclaimed__photo", { clipPath: "inset(0% 0% 92% 0%)", ease: "power2.in", duration: 2 }, 8);

    /* K3 – pitched: reveal from the same strip, words laid like tiles */
    gsap.fromTo(".roofing__photo", { clipPath: c.desk ? "inset(0% 41% 0% 42%)" : "inset(0% 46% 0% 46%)" },
      { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: ".roofing__frame", start: "top 95%", end: "top 25%", scrub: .6 } });
    gsap.fromTo(".roofing__photo img", { yPercent: 0 }, { yPercent: -12, ease: "none", scrollTrigger: { trigger: ".roofing__frame", start: "top bottom", end: "bottom top", scrub: true } });
    gsap.fromTo(".roofing__head > *", { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: .08, duration: .9, ease: "power3.out", scrollTrigger: { trigger: ".roofing__head", start: "top 80%", once: true } });
    gsap.fromTo(".tile", { xPercent: 30, rotate: -17, opacity: 0 }, { xPercent: 0, rotate: 0, opacity: 1, stagger: .35, ease: "power2.out", scrollTrigger: { trigger: ".tiles", start: "top 92%", end: "bottom 62%", scrub: .6 } });

    /* K4 – WOW: the slate roof is laid course by course */
    var N = c.desk ? 14 : 10;
    $(".js-course-total").textContent = String(N);
    var strips = buildStrips(N);
    var courseEl = $(".js-course");
    var step = 6.6 / N;
    var k4 = gsap.timeline({
      scrollTrigger: { trigger: ".slating", start: "top top", end: "bottom bottom", scrub: .6 },
      onUpdate: function () {
        var t = k4.time();
        var done = Math.max(0, Math.min(N, Math.floor((t + .3) / step)));
        courseEl.textContent = (done < 10 ? "0" : "") + done;
        setPhase(t < 6.3 ? 0 : t < 7.9 ? 1 : t < 9.0 ? 2 : 3);
      }
    });
    strips.forEach(function (s, i) {
      k4.fromTo(s, { autoAlpha: 0, y: -8 }, { autoAlpha: 1, y: 0, duration: step * 1.4, ease: "power2.out" }, i * step);
    });
    k4.fromTo(".slating__battens", { opacity: 1 }, { opacity: .15, duration: 6.6, ease: "none" }, 0)
      .fromTo(".slating__sweep", { opacity: 0, backgroundPosition: "100% 0%" }, { opacity: 1, backgroundPosition: "0% 0%", duration: 1.1, ease: "power1.inOut" }, 6.0)
      .to(".slating__sweep", { opacity: 0, duration: .5 }, 7.1)
      .to(stage, { scale: 1.6, duration: 2.2, ease: "power1.in" }, 9.7)
      .to(".slating__hud", { autoAlpha: 0, duration: .7 }, 10.4)
      .to(".slating__dawn", { opacity: 1, duration: 1 }, 10.9)
      .to({}, { duration: .5 }, 11.9);
    var onResize = function () { reclip(strips); };
    window.addEventListener("resize", onResize);

    /* K5 – flat roof drawn, then it greens over, then the house opens */
    $$(".section-svg .draw path").forEach(function (p) {
      var L = p.getTotalLength();
      gsap.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: ".flat__drawing", start: "top 88%", end: "center 50%", scrub: .6 } });
    });
    if (!c.desk) gsap.fromTo(".section-svg", { xPercent: 0 }, { xPercent: -42, ease: "none", scrollTrigger: { trigger: ".flat__drawing", start: "top 85%", end: "bottom 25%", scrub: .6 } });
    gsap.fromTo(".section-svg .sedum path", { scaleY: 0, transformOrigin: "50% 100%", opacity: 0 }, { scaleY: 1, opacity: 1, stagger: .05, ease: "back.out(2)", scrollTrigger: { trigger: ".flat__drawing", start: "center 62%", end: "bottom 30%", scrub: .6 } });
    gsap.fromTo(".flat__head > *", { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: .1, duration: .9, ease: "power3.out", scrollTrigger: { trigger: ".flat", start: "top 75%", once: true } });
    var countObj = { v: 0 };
    counter.textContent = "0";
    ScrollTrigger.create({ trigger: ".bignum", start: "top 85%", once: true, onEnter: function () {
      gsap.to(countObj, { v: 20, duration: 1.4, ease: "power2.out", onUpdate: function () { counter.textContent = Math.round(countObj.v); } });
    } });
    gsap.fromTo(".flat__house span", { scale: 1 }, { scale: c.desk ? 14 : 9, ease: "power2.in", scrollTrigger: { trigger: ".flat__house", start: "top 85%", end: "bottom bottom", scrub: .6 } });

    /* K6 – the house builds itself, then the finder is yours */
    var houseParts = $$(".house__ground path, .house__walls path, .house__frame path");
    houseParts.forEach(function (p) { var L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
    var k6 = gsap.timeline(c.pinProjects
      ? { scrollTrigger: { trigger: ".projects", start: "top top", end: "bottom bottom", scrub: .6 } }
      : { scrollTrigger: { trigger: ".finder", start: "top 90%", once: true } });
    gsap.fromTo(".projects__text > *", { y: 34, opacity: 0 }, { y: 0, opacity: 1, stagger: .1, ease: "power3.out", scrollTrigger: { trigger: ".projects", start: "top 95%", end: "top 35%", scrub: .6 } });
    k6.to(".house__ground path", { strokeDashoffset: 0, duration: 1, ease: "none" }, 0)
      .to(".house__walls path", { strokeDashoffset: 0, duration: 1.4, stagger: .1, ease: "none" }, .8)
      .to(".house__frame path", { strokeDashoffset: 0, duration: 1.2, stagger: .1, ease: "none" }, 2)
      .fromTo(".house .zone", { opacity: 0 }, { opacity: 1, duration: .8, stagger: .05 }, 2.8)
      .to({}, { duration: c.pinProjects ? 2.4 : 0 });
    if (!c.pinProjects) k6.duration(2.2);

    /* K7 – on top: windows warm up, the ridge runs over the card */
    gsap.fromTo(".contact__bg img", { filter: "brightness(.6)" }, { filter: "brightness(.95)", ease: "none", scrollTrigger: { trigger: ".contact", start: "top 80%", end: "center 50%", scrub: .6 } });
    gsap.fromTo(".form", { y: 60 }, { y: 0, ease: "power2.out", scrollTrigger: { trigger: ".contact", start: "top 85%", end: "top 25%", scrub: .6 } });
    gsap.fromTo(".form__ridge", { scaleX: 0 }, { scaleX: 1, ease: "power2.out", scrollTrigger: { trigger: ".form", start: "top 85%", end: "top 45%", scrub: .6 } });

    /* K8 – the logo rises once */
    gsap.fromTo(".foot__logo", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .8, ease: "power3.out", scrollTrigger: { trigger: ".foot", start: "top 85%", once: true } });

    return function () {
      window.removeEventListener("resize", onResize);
      stripsBox.innerHTML = "";
      houseParts.forEach(function (p) { p.style.strokeDasharray = ""; p.style.strokeDashoffset = ""; });
    };
  });

  ScrollTrigger.addEventListener("refresh", function () { measureMarks(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
  measureMarks(); onScroll();
})();

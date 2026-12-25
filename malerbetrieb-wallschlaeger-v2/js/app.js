/* Malerbetrieb Wallschläger GmbH – Demo v2 */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Kopf: verkleinern + aktive Navigation ---------- */
  var head = $(".head");
  var onScrollHead = function () { head.classList.toggle("is-small", window.scrollY > 40); };
  window.addEventListener("scroll", onScrollHead, { passive: true });
  onScrollHead();

  var navLinks = $$(".nav__list a");
  if ("IntersectionObserver" in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    navLinks.forEach(function (a) { var s = $(a.getAttribute("href")); if (s) secObs.observe(s); });
  }

  /* ---------- Mobiles Menü (Push-over) ---------- */
  var burger = $(".burger"), menu = $("#menu");
  function setMenu(open) {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
    document.body.classList.toggle("menu-open", open);
    if (open) { menu.hidden = false; requestAnimationFrame(function () { menu.classList.add("is-open"); }); }
    else { menu.classList.remove("is-open"); setTimeout(function () { if (!menu.classList.contains("is-open")) menu.hidden = true; }, reduce ? 0 : 450); }
    document.documentElement.style.overflow = open ? "hidden" : "";
  }
  burger.addEventListener("click", function () { setMenu(burger.getAttribute("aria-expanded") !== "true"); });
  $$("#menu a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") { setMenu(false); burger.focus(); } });
  window.addEventListener("resize", function () { if (window.innerWidth > 980 && burger.getAttribute("aria-expanded") === "true") setMenu(false); });

  /* ---------- Reveal ---------- */
  var rvTargets = $$(".sec-head, .gw, .reel__grid, .firm__copy, .facts > div, .notruf, .svc, .faq, .job, .offer, .form, .contact__info, .haus__copy .h2");
  if (!reduce && "IntersectionObserver" in window) {
    rvTargets.forEach(function (el) { el.classList.add("rv"); });
    var rvObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); rvObs.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    rvTargets.forEach(function (el) { rvObs.observe(el); });
  } else {
    rvTargets.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Gewerke: Filter + Bildwechsel je Einzelleistung ---------- */
  var fBtns = $$(".filter button"), gws = $$(".gw");
  fBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.dataset.f;
      fBtns.forEach(function (x) { var on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", String(on)); });
      gws.forEach(function (g) {
        var show = f === "alle" || g.dataset.cat.split(" ").indexOf(f) > -1;
        g.hidden = !show;
        g.classList.remove("is-fresh");
        if (show && !reduce) { void g.offsetWidth; g.classList.add("is-fresh"); }
        if (show) g.classList.add("is-in");
      });
    });
  });
  gws.forEach(function (g) {
    var img = $("img[data-swap]", g);
    if (!img) return;
    var items = $$("li[data-img]", g);
    var swap = function (li) {
      if (img.getAttribute("src") === li.dataset.img) return;
      items.forEach(function (x) { x.classList.toggle("is-on", x === li); });
      img.classList.add("is-swap");
      setTimeout(function () {
        img.src = li.dataset.img; img.alt = li.dataset.alt;
        var done = function () { img.classList.remove("is-swap"); };
        if (img.complete) done(); else img.onload = done;
      }, reduce ? 0 : 180);
    };
    items.forEach(function (li) {
      li.tabIndex = 0;
      li.setAttribute("role", "button");
      li.addEventListener("mouseenter", function () { swap(li); });
      li.addEventListener("click", function () { swap(li); });
      li.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); swap(li); } });
    });
    if (items[0]) items[0].classList.add("is-on");
  });

  /* ---------- Showreel-Player ---------- */
  var player = $("[data-player]");
  if (player) {
    var v = $("video", player), pp = $(".player__pp", player), big = $(".player__big", player);
    var scrub = $(".player__scrub", player), time = $(".player__time", player);
    var userPaused = false, scrubbing = false;
    var fmt = function (s) { s = Math.max(0, Math.round(s || 0)); return ("0" + Math.floor(s / 60)).slice(-2) + ":" + ("0" + (s % 60)).slice(-2); };
    var setState = function () {
      var playing = !v.paused;
      player.classList.toggle("is-playing", playing);
      pp.setAttribute("aria-label", playing ? "Pause" : "Abspielen");
    };
    var play = function () { var p = v.play(); if (p && p.catch) p.catch(function () { setState(); }); };
    var toggle = function () { if (v.paused) { userPaused = false; play(); } else { userPaused = true; v.pause(); } };
    pp.addEventListener("click", toggle);
    big.addEventListener("click", function () { userPaused = false; play(); });
    v.addEventListener("click", toggle);
    v.addEventListener("play", setState);
    v.addEventListener("pause", setState);
    v.addEventListener("timeupdate", function () {
      if (!v.duration || scrubbing) return;
      var r = v.currentTime / v.duration;
      scrub.value = Math.round(r * 1000);
      scrub.style.setProperty("--p", (r * 100).toFixed(2) + "%");
      time.textContent = fmt(v.currentTime) + " / " + fmt(v.duration);
    });
    scrub.addEventListener("input", function () {
      scrubbing = true;
      var r = scrub.value / 1000;
      scrub.style.setProperty("--p", (r * 100).toFixed(2) + "%");
      if (v.duration) { v.currentTime = r * v.duration; time.textContent = fmt(v.currentTime) + " / " + fmt(v.duration); }
    });
    scrub.addEventListener("change", function () { scrubbing = false; });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting && e.intersectionRatio > 0.4) { if (!userPaused && !reduce) play(); }
          else if (!v.paused) v.pause();
        });
      }, { threshold: [0, 0.4, 0.8] }).observe(player);
    }
  }

  /* ---------- 3D-Haus: 60 Frames scroll-gesteuert ---------- */
  var haus = $(".haus");
  if (haus) {
    var canvas = $("canvas", haus), ctx = canvas.getContext("2d");
    var N = 60, frames = new Array(N), loaded = 0, started = false;
    var cur = $(".haus__count .cur", haus), bar = $(".haus__progress i", haus);
    var stations = $$(".st", haus);
    var shown = -1, target = 0, smooth = 0, raf = 0;
    var src = function (i) { return "film/" + ("00" + (i + 1)).slice(-3) + ".webp"; };
    var draw = function (i) {
      var img = frames[i];
      if (!img || !img.complete || !img.naturalWidth) {
        for (var d = 1; d < N; d++) {
          var a = frames[i - d], b = frames[i + d];
          if (a && a.complete && a.naturalWidth) { img = a; break; }
          if (b && b.complete && b.naturalWidth) { img = b; break; }
        }
      }
      if (!img || !img.naturalWidth) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    var loadAll = function () {
      if (started) return;
      started = true;
      for (var i = 0; i < N; i++) {
        (function (k) {
          var im = new Image();
          im.decoding = "async";
          im.onload = function () { loaded++; if (k === 0 || k === Math.round(smooth)) draw(Math.round(smooth)); };
          im.src = src(k);
          frames[k] = im;
        })(i);
      }
    };
    var progress = function () {
      var r = haus.getBoundingClientRect();
      var total = haus.offsetHeight - window.innerHeight;
      return Math.min(1, Math.max(0, -r.top / (total || 1)));
    };
    var tick = function () {
      smooth += (target - smooth) * (reduce ? 1 : 0.18);
      if (Math.abs(target - smooth) < 0.01) smooth = target;
      var i = Math.min(N - 1, Math.max(0, Math.round(smooth)));
      if (i !== shown) {
        draw(i); shown = i;
        cur.textContent = ("0" + (i + 1)).slice(-2);
      }
      raf = smooth !== target ? requestAnimationFrame(tick) : 0;
    };
    var onScroll = function () {
      var p = progress();
      target = p * (N - 1);
      bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
      stations.forEach(function (s, k) {
        var from = parseFloat(s.dataset.from), to = stations[k + 1] ? parseFloat(stations[k + 1].dataset.from) : 2;
        s.classList.toggle("is-on", p >= from && p < to);
      });
      if (!raf) raf = requestAnimationFrame(tick);
    };
    // erstes Frame sofort, Rest kurz vor dem Kapitel
    var first = new Image();
    first.onload = function () { if (shown < 0) { ctx.drawImage(first, 0, 0, canvas.width, canvas.height); } };
    first.src = src(0);
    frames[0] = first;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { if (e[0].isIntersecting) loadAll(); }, { rootMargin: "800px 0px" }).observe(haus);
    } else loadAll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
  }

  /* ---------- Formulare (Demo) ---------- */
  function validate(form) {
    var ok = true;
    $$(".is-bad", form).forEach(function (x) { x.classList.remove("is-bad"); });
    $$("input[required], select[required], textarea[required]", form).forEach(function (el) {
      if (el.type === "radio") return;
      var bad = el.type === "checkbox" ? !el.checked : !el.checkValidity() || !el.value.trim();
      if (bad) { ok = false; (el.closest(".field") || el.closest(".check")).classList.add("is-bad"); }
    });
    var radio = $("input[type=radio][required]", form);
    if (radio && !$("input[name=" + radio.name + "]:checked", form)) { ok = false; radio.closest(".chips").classList.add("is-bad"); }
    var multi = $(".chips--multi", form);
    if (multi && !$("input:checked", multi)) { ok = false; multi.classList.add("is-bad"); }
    return ok;
  }
  function bind(id, okText) {
    var form = document.getElementById(id);
    if (!form) return;
    var msg = $(".form__msg", form);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(form)) {
        msg.className = "form__msg bad";
        msg.textContent = "Bitte die rot markierten Angaben ergänzen.";
        var firstBad = $(".is-bad input, .is-bad select, .is-bad textarea", form);
        if (firstBad) firstBad.focus();
        return;
      }
      var name = (form.elements.name.value || "").trim().split(" ")[0];
      msg.className = "form__msg ok";
      msg.textContent = okText.replace("{n}", name);
      form.reset();
    });
    form.addEventListener("input", function (e) {
      var w = e.target.closest(".is-bad"); if (w) w.classList.remove("is-bad");
    });
    form.addEventListener("change", function (e) {
      var w = e.target.closest(".is-bad"); if (w) w.classList.remove("is-bad");
    });
  }
  bind("apply", "Danke, {n}! Ihre Kurzbewerbung ist angekommen (Demo – es wurde nichts versendet). Echte Bewerbungen bitte an info@wallschlaeger-gmbh.de.");
  bind("quote", "Danke, {n}! Ihre Festpreis-Anfrage ist vorgemerkt (Demo – es wurde nichts versendet). Direkt: +49 (911) 7 56 71 81.");
})();

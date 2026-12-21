/* Rubière Déménagement – Démo PROJEKT EX
   « Le ruban » : une ligne rouge continue, du camion au formulaire. */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var mqMobile = window.matchMedia('(max-width: 767px)');
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var root = document.documentElement;

  function isMobile() { return mqMobile.matches; }
  function railX() {
    var w = window.innerWidth;
    return isMobile() ? 20 : Math.min(92, Math.max(20, w * 0.055));
  }
  /* x, an dem der Ruban den Hero verlässt (und K2 betritt) */
  function heroExitX(w) { return isMobile() ? w - 10 : w * 0.765; }

  function fitSvg(svg) {
    var r = svg.getBoundingClientRect();
    var w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    return { w: w, h: h };
  }
  function relRect(el, ref) {
    var a = el.getBoundingClientRect(), b = ref.getBoundingClientRect();
    return { left: a.left - b.left, top: a.top - b.top, right: a.right - b.left, bottom: a.bottom - b.top, width: a.width, height: a.height };
  }

  /* ================= Hero-Film ================= */
  function initVideo() {
    var v = $('.hero__video');
    var btn = $('.hero__play');
    if (!v || !btn) return;
    var userPaused = false;
    var mobile = isMobile();

    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.poster = mobile ? v.dataset.posterMobile : v.dataset.posterDesktop;
    /* Datei genau einmal setzen, kein späterer Tausch (Safari-sicher) */
    v.src = mobile ? v.dataset.srcMobile : v.dataset.srcDesktop;

    function setState(paused) {
      btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      btn.setAttribute('aria-label', paused ? 'Lire la vidéo' : 'Mettre la vidéo en pause');
    }
    function tryPlay() {
      var p = v.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () { setState(true); });
      }
    }
    v.addEventListener('playing', function () { v.classList.add('is-playing'); setState(false); });
    v.addEventListener('pause', function () { if (userPaused) setState(true); });

    btn.addEventListener('click', function () {
      if (v.paused) { userPaused = false; tryPlay(); }
      else { userPaused = true; v.pause(); setState(true); }
    });
    v.addEventListener('click', function () { if (v.paused) { userPaused = false; tryPlay(); } });

    /* Stromsparmodus / Autoplay-Sperre: erstes Antippen startet */
    var unlock = function () { if (v.paused && !userPaused) tryPlay(); };
    window.addEventListener('touchstart', unlock, { once: true, passive: true });
    window.addEventListener('pointerdown', unlock, { once: true });

    /* außerhalb des Bildes anhalten, Rechenzeit sparen */
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { if (!userPaused) tryPlay(); }
          else if (!v.paused) { v.pause(); }
        });
      }, { threshold: 0.01 }).observe($('.hero'));
    }
    tryPlay();
  }

  /* ================= Menü ================= */
  function initMenu() {
    var burger = $('.head__burger'), menu = $('#menu');
    if (!burger || !menu) return;
    function set(open) {
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
      menu.hidden = !open;
      document.body.style.overflow = open ? 'hidden' : '';
    }
    burger.addEventListener('click', function () { set(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { set(false); burger.focus(); } });
    mqMobile.addEventListener && window.matchMedia('(min-width: 861px)').addEventListener('change', function (e) { if (e.matches) set(false); });
  }

  /* ================= Anfrage / Agenturen ================= */
  var state = { mode: 'devis', agence: null };
  var demande = $('#f-demande');

  function actText(name) {
    return state.mode === 'rappel' ? 'Être rappelé – ' + name : 'Demander un devis à ' + name;
  }
  function prefillText(name) {
    return state.mode === 'rappel'
      ? 'Je souhaite être rappelé – agence de ' + name + '.'
      : 'Devis de déménagement – agence de ' + name + '.';
  }
  function goToForm() {
    var target = $('#devis');
    var smooth = !mqReduce.matches;
    var y = target.getBoundingClientRect().top + window.pageYOffset - 80;
    window.scrollTo({ top: y, behavior: smooth ? 'smooth' : 'auto' });
    var nom = $('#f-nom');
    window.setTimeout(function () { try { nom.focus({ preventScroll: true }); } catch (e) { nom.focus(); } }, smooth ? 900 : 50);
  }

  function initAgences() {
    var modeBtns = $$('.ag__mode button');
    modeBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        state.mode = b.dataset.mode;
        modeBtns.forEach(function (o) { o.setAttribute('aria-checked', o === b ? 'true' : 'false'); });
        $$('.stop__act').forEach(function (s) { s.textContent = actText(s.dataset.for); });
        if (state.agence && demande) demande.value = prefillText(state.agence);
      });
    });
    $$('.stop').forEach(function (stop) {
      stop.addEventListener('click', function () {
        var name = stop.dataset.agence;
        state.agence = name;
        $$('.stop').forEach(function (s) { s.classList.toggle('is-picked', s === stop); });
        stop.classList.add('is-reached');
        if (demande) { demande.value = prefillText(name); }
        goToForm();
      });
    });
    $$('[data-prefill]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        if (demande) demande.value = a.dataset.prefill;
        goToForm();
      });
    });
  }

  /* ================= Formular ================= */
  function initForm() {
    var form = $('#devis-form');
    if (!form) return;
    var started = Date.now();
    var status = $('.card__status', form);
    var focusBar = $('.card__focus', form);
    var btn = $('button[type="submit"]', form);

    function moveBar(field) {
      var ctl = $('input, textarea', field);
      var r = relRect(ctl, form);
      focusBar.style.width = r.width + 'px';
      focusBar.style.transform = 'translate(' + r.left + 'px,' + (r.bottom - 2) + 'px)';
      focusBar.style.opacity = '1';
    }
    form.addEventListener('focusin', function (e) {
      var f = e.target.closest('.field');
      if (f) moveBar(f);
    });
    form.addEventListener('focusout', function () {
      window.setTimeout(function () { if (!form.contains(document.activeElement)) focusBar.style.opacity = '0'; }, 60);
    });
    window.addEventListener('resize', function () {
      var f = document.activeElement && document.activeElement.closest && document.activeElement.closest('.field');
      if (f && form.contains(f)) moveBar(f);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fields = {
        nom: $('#f-nom').value.trim(),
        tel: $('#f-tel').value.trim(),
        mail: $('#f-mail').value.trim(),
        dem: $('#f-demande').value.trim()
      };
      var bad = [];
      if (!fields.nom) bad.push('f-nom');
      if (!fields.tel && !fields.mail) { bad.push('f-tel'); bad.push('f-mail'); }
      if (fields.mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.mail)) bad.push('f-mail');
      if (!fields.dem) bad.push('f-demande');
      $$('.field', form).forEach(function (f) { f.classList.toggle('is-bad', bad.indexOf($('input, textarea', f).id) > -1); });
      if (bad.length) {
        status.textContent = 'Merci d\'indiquer votre nom, un moyen de vous joindre et votre demande.';
        document.getElementById(bad[0]).focus();
        return;
      }
      /* einfacher Spam-Schutz ohne Fremddienst: Menschen brauchen ein paar Sekunden */
      if (Date.now() - started < 2500) {
        status.textContent = 'Un instant, puis renvoyez votre demande.';
        return;
      }
      var subject = 'Demande de devis – ' + fields.nom;
      var body = 'Nom : ' + fields.nom + '\nTéléphone : ' + fields.tel + '\nE-mail : ' + fields.mail + '\n\nVotre demande :\n' + fields.dem + '\n';
      var href = 'mailto:contact@rubiere.fr?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      btn.classList.add('is-sent');
      $('span', btn).textContent = 'Demande prête';
      status.textContent = 'Merci ! Votre messagerie s\'ouvre avec votre demande. Sinon, appelez-nous au 04 77 37 19 50.';
      window.location.href = href;
    });
  }

  /* ================= Fuß / Cookies ================= */
  function initFoot() {
    var b = $('.foot__cookies'), n = $('#cookie-note');
    if (!b || !n) return;
    b.addEventListener('click', function () {
      n.hidden = !n.hidden;
      b.setAttribute('aria-expanded', n.hidden ? 'false' : 'true');
    });
  }

  /* ================= feste Leiste (Handy) ================= */
  function initDock() {
    var dock = $('.dock');
    if (!dock || !('IntersectionObserver' in window)) return;
    var pastHero = false, nearForm = false;
    function upd() { dock.classList.toggle('is-on', pastHero && !nearForm); }
    new IntersectionObserver(function (e) { pastHero = !e[0].isIntersecting; upd(); }, { threshold: 0 }).observe($('.hero'));
    new IntersectionObserver(function (e) { nearForm = e[0].isIntersecting; upd(); }, { threshold: 0, rootMargin: '0px 0px -10% 0px' }).observe($('#devis-form'));
  }

  /* ================= Geometrie der Linien ================= */
  function layoutHeroRuban() {
    var svg = $('.ruban--hero'); if (!svg) return;
    var s = fitSvg(svg), w = s.w, h = s.h;
    var x = heroExitX(w);
    var sy = isMobile() ? h * 0.30 : h * 0.45;
    var sx = isMobile() ? w * 0.80 : x;
    var d = isMobile()
      ? 'M' + sx + ' ' + sy + ' C' + sx + ' ' + (sy + 70) + ' ' + x + ' ' + (sy + 40) + ' ' + x + ' ' + (sy + 150) + ' V' + (h + 2)
      : 'M' + sx + ' ' + sy + ' V' + (h + 2);
    $('.ruban__path', svg).setAttribute('d', d);
  }

  function layoutEtage() {
    var stage = $('.stage--etage'); if (!stage) return;
    var svg = $('.ruban--etage');
    var s = fitSvg(svg), w = s.w, h = s.h;
    var rx = railX(), ex = heroExitX(w);
    var f = relRect($('.etage__frame'), stage);
    var cy = f.top + f.height * (isMobile() ? 0.62 : 0.5);
    var top = isMobile() ? h * 0.06 : h * 0.1;
    $('.r-main', svg).setAttribute('d',
      'M' + ex + ' -2 C' + ex + ' ' + (top * 0.7) + ' ' + rx + ' ' + (top * 0.3) + ' ' + rx + ' ' + top + ' V' + (h + 2));
    $('.r-branch', svg).setAttribute('d', 'M' + rx + ' ' + cy + ' H' + (f.left + 2));
    var L = f.left, T = f.top;
    $('.r-tie1', svg).setAttribute('d', 'M' + (L - 26) + ' ' + (T + 46) + ' L' + (L + 46) + ' ' + (T - 26));
    $('.r-tie2', svg).setAttribute('d', 'M' + (L - 10) + ' ' + (T + 78) + ' L' + (L + 78) + ' ' + (T - 10));
  }

  var descente = { W: 0, H: 0 };
  function layoutDescente() {
    var frame = $('.descente__frame'); if (!frame) return;
    var vw = window.innerWidth, vh = $('.stage--descente').clientHeight || window.innerHeight;
    var W = Math.max(vw, vh * 4 / 3), H = W * 0.75;
    descente.W = W; descente.H = H; descente.vw = vw; descente.vh = vh;
    frame.style.width = W + 'px';
    frame.style.height = H + 'px';
    frame.style.marginLeft = (-W / 2) + 'px';
    frame.style.marginTop = (-H / 2) + 'px';
  }
  /* „Kamera“: Punkt (px,py) des Fotos in die Bildmitte, Zoom s, nie über den Rand */
  function camera(px, py, s) {
    var d = descente;
    var mx = Math.max(0, (s * d.W - d.vw) / 2), my = Math.max(0, (s * d.H - d.vh) / 2);
    var tx = -s * (px - 0.5) * d.W, ty = -s * (py - 0.5) * d.H;
    return { x: Math.max(-mx, Math.min(mx, tx)), y: Math.max(-my, Math.min(my, ty)), scale: s };
  }

  function layoutGent() {
    var stage = $('.stage--gentlemen'); if (!stage) return;
    var svg = $('.ruban--gent');
    var s = fitSvg(svg);
    var words = relRect($('.gent__words'), stage);
    var y = words.bottom + (isMobile() ? 14 : 22);
    $('.ruban__path', svg).setAttribute('d', 'M' + railX() + ' -2 V' + y + ' H' + (s.w + 2));
  }

  function layoutRoute() {
    var sec = $('.route'); if (!sec) return;
    var svg = $('.route__road');
    var s = fitSvg(svg), w = s.w, h = s.h;
    var rx = railX();
    var x;
    if (isMobile()) { x = rx; }
    else {
      var a = relRect($('.route__img--a'), sec), b = relRect($('.route__img--b'), sec);
      x = (a.right + b.left) / 2;
    }
    var y1 = Math.min(240, h * 0.12), y2 = h - Math.min(220, h * 0.1);
    $('.road__solid', svg).setAttribute('d',
      'M' + rx + ' -2 C' + rx + ' ' + (y1 * 0.6) + ' ' + x + ' ' + (y1 * 0.4) + ' ' + x + ' ' + y1 +
      ' M' + x + ' ' + y2 + ' C' + x + ' ' + (y2 + (h - y2) * 0.6) + ' ' + rx + ' ' + (y2 + (h - y2) * 0.4) + ' ' + rx + ' ' + (h + 2));
    $('.road__dash', svg).setAttribute('d', 'M' + x + ' ' + y1 + ' V' + y2);
  }

  var agStops = [];
  function layoutAgences() {
    var map = $('.ag__map'); if (!map) return;
    var svg = $('.ruban--ag');
    var s = fitSvg(svg);
    var dots = $$('.stop__dot', map).map(function (d) { var r = relRect(d, map); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    if (!dots.length) return;
    var x0 = dots[0].x;
    var d = 'M' + x0 + ' -40 L' + x0 + ' ' + dots[0].y;
    for (var i = 1; i < dots.length; i++) {
      var p = dots[i - 1], q = dots[i], my = (p.y + q.y) / 2, sw = (i % 2 ? 16 : -16);
      d += ' C' + (p.x + sw) + ' ' + my + ' ' + (q.x - sw) + ' ' + my + ' ' + q.x + ' ' + q.y;
    }
    d += ' L' + dots[dots.length - 1].x + ' ' + (s.h + 2);
    $('.ag__track', svg).setAttribute('d', d);
    $('.ruban__path', svg).setAttribute('d', d);
    var total = s.h + 40;
    agStops = dots.map(function (p) { return (p.y + 40) / total; });
  }

  function layoutDevis() {
    var sec = $('#devis'); if (!sec) return;
    var svg = $('.ruban--devis');
    var s = fitSvg(svg);
    var rx = railX();
    var ta = relRect($('#f-demande'), sec);
    var y = ta.bottom + 1;
    $('.ruban__path', svg).setAttribute('d', 'M' + rx + ' -2 V' + y + ' H' + ta.right + ' M' + rx + ' ' + y + ' V' + (s.h + 2));
  }

  function layoutAll() {
    layoutHeroRuban(); layoutEtage(); layoutDescente(); layoutGent(); layoutRoute(); layoutAgences(); layoutDevis();
  }

  /* ================= Scroll-Choreografie ================= */
  function lines(sel) { var el = document.querySelector(sel); return el ? $$('.line > span', el) : []; }

  function buildScroll(ctx) {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    var mob = ctx.conditions.mob;
    var bandInset = mob ? 'inset(52% 0% 6% 0%)' : 'inset(58% 14% 8% 14%)';
    /* Startzustände gestaffelter Elemente explizit setzen (fromTo+stagger rendert in Timelines nur das erste sofort) */
    gsap.set(lines('#t-etage').concat(lines('#t-descente'), lines('#t-route'), lines('#t-devis')), { yPercent: 105 });
    gsap.set('.gent__words .w', { xPercent: 110, autoAlpha: 0 });

    /* --- K1 Hero: Ruban wächst aus dem Umhang, Weiß schiebt sich von unten --- */
    var heroTl = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
    heroTl.fromTo('.ruban--hero .ruban__path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', duration: 0.6 }, 0)
      .to('.hero__inner', { yPercent: -40, autoAlpha: 0, ease: 'none', duration: 0.5 }, 0)
      .to('.hero__agences, .hero__play', { autoAlpha: 0, ease: 'none', duration: 0.25 }, 0)
      .fromTo('.hero__wipe', { scaleY: 0 }, { scaleY: 1, ease: 'none', duration: 0.65 }, 0.35);

    /* --- K2 À l'étage: Tür öffnet sich, Linie verschnürt den Rahmen --- */
    var et = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.track--etage', start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } });
    et.fromTo('.etage__door', { clipPath: mob ? 'inset(50% 0% 50% 0%)' : 'inset(0% 50% 0% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'expo.inOut', duration: 0.42 }, 0)
      .fromTo('.etage__door img', { scale: 1.25 }, { scale: 1, duration: 0.6 }, 0)
      .fromTo(lines('#t-etage'), { yPercent: 105 }, { yPercent: 0, stagger: 0.06, duration: 0.18, ease: 'power3.out' }, 0.06)
      .fromTo('.etage__text .lead', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 0.3)
      .fromTo('.ruban--etage .r-main', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.55 }, 0)
      .fromTo('.ruban--etage .r-branch', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.12 }, 0.4)
      .fromTo('.ruban--etage .r-tie1', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.06 }, 0.52)
      .fromTo('.ruban--etage .r-tie2', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.06 }, 0.57)
      /* Stück wird hinausgetragen, Grund wird Nacht */
      .to('.etage__door', { x: mob ? 0 : '-24vw', y: mob ? '-46vh' : '-34vh', rotation: mob ? 0 : -4, autoAlpha: 0, ease: 'expo.in', duration: 0.2 }, 0.78)
      .to('.ruban--etage .r-branch, .ruban--etage .r-tie1, .ruban--etage .r-tie2', { autoAlpha: 0, duration: 0.12 }, 0.8)
      .to('.stage--etage', { backgroundColor: '#282858', color: '#ffffff', duration: 0.2 }, 0.8);

    /* --- K3 La descente: Kamerafahrt die Leiter hinunter (Wow) --- */
    var keys = mob
      ? [{ t: 0, px: 0.63, py: 0.13, s: 1.45 }, { t: 0.3, px: 0.66, py: 0.34, s: 1.35 }, { t: 0.55, px: 0.7, py: 0.55, s: 1.2 }, { t: 0.72, px: 0.6, py: 0.6, s: 1 }]
      : [{ t: 0, px: 0.63, py: 0.12, s: 1.5 }, { t: 0.3, px: 0.67, py: 0.36, s: 1.42 }, { t: 0.55, px: 0.7, py: 0.56, s: 1.26 }, { t: 0.72, px: 0.5, py: 0.55, s: 1 }];
    var frame = $('.descente__frame');
    var railL = $('.rail--l'), railR = $('.rail--r'), railM = $('.rail--m');
    var stations = $$('.descente__stations li');
    var smooth = function (t) { return t * t * (3 - 2 * t); };
    function renderDescente(p) {
      var k = keys[keys.length - 1], a, b, i;
      for (i = 0; i < keys.length - 1; i++) {
        if (p <= keys[i + 1].t) { a = keys[i]; b = keys[i + 1]; break; }
      }
      var cam;
      if (a) {
        var t = smooth(clamp01((p - a.t) / (b.t - a.t)));
        cam = { px: a.px + (b.px - a.px) * t, py: a.py + (b.py - a.py) * t, s: a.s + (b.s - a.s) * t };
      } else { cam = k; }
      gsap.set(frame, camera(cam.px, cam.py, cam.s));
      /* Holme laufen der Kamera leicht voraus */
      var lead = clamp01((cam.py * 675 + 0.2 * 675 - 58) / 340);
      if (p >= 0.6) lead = 1;
      railL.style.strokeDashoffset = String(1 - lead);
      railR.style.strokeDashoffset = String(1 - lead);
      railM.style.strokeDashoffset = String(1 - clamp01((p - 0.6) / 0.16));
      var idx = p < 0.24 ? 0 : p < 0.5 ? 1 : 2;
      stations.forEach(function (li, j) { li.classList.toggle('is-on', j === idx); });
    }
    var proxy = { p: 0 };
    var de = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.track--descente', start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true,
      onRefresh: function () { renderDescente(proxy.p); } } });
    de.fromTo(proxy, { p: 0 }, { p: 1, duration: 1, onUpdate: function () { renderDescente(proxy.p); } }, 0)
      .fromTo(lines('#t-descente'), { yPercent: 105 }, { yPercent: 0, stagger: 0.04, duration: 0.08, ease: 'power3.out' }, 0.7)
      .fromTo('.descente__text .btn', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.06 }, 0.76)
      /* Match-Cut: das Foto schrumpft auf die Fläche des Bandes von K4 */
      .to('.descente__text, .descente__stations, .descente__label', { autoAlpha: 0, duration: 0.05 }, 0.88)
      .to('.descente__veil', { autoAlpha: 0, duration: 0.06 }, 0.88)
      .fromTo('.descente__cam', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: bandInset, ease: 'expo.inOut', duration: 0.12 }, 0.88)
      .to('.stage--descente', { backgroundColor: '#ffffff', duration: 0.1 }, 0.9);
    renderDescente(0);

    /* --- K4 Les Gentlemen: Wort für Wort, der LKW fährt durchs Fenster --- */
    var ge = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.track--gentlemen', start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } });
    ge.fromTo('.gent__band', { clipPath: bandInset }, { clipPath: bandInset, duration: 0.001 }, 0)
      .fromTo('.gent__words .w', { xPercent: 110, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, stagger: 0.1, duration: 0.24, ease: 'power3.out' }, 0.02)
      .fromTo('.ruban--gent .ruban__path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.55 }, 0)
      .fromTo('.gent__band img', { xPercent: 0 }, { xPercent: -28, duration: 1 }, 0)
      .to('.gent__band', { clipPath: 'inset(0% 0% 0% 0%)', ease: 'expo.inOut', duration: 0.3 }, 0.62)
      .fromTo('.gent__night', { opacity: 0 }, { opacity: 0.9, duration: 0.2 }, 0.8);

    /* --- K5 Sur la route: Fahrbahnmarkierung läuft mit --- */
    gsap.fromTo('.road__solid', { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none',
      scrollTrigger: { trigger: '.route', start: 'top 80%', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true } });
    gsap.fromTo('.road__dash', { strokeDashoffset: 0 }, { strokeDashoffset: -480, ease: 'none',
      scrollTrigger: { trigger: '.route', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.route__img--a img', { scale: 1.12, yPercent: -5 }, { yPercent: 5, ease: 'none',
      scrollTrigger: { trigger: '.route__img--a', start: 'top bottom', end: 'bottom top', scrub: true } });
    if (!mob) {
      gsap.fromTo('.route__img--b', { y: 70 }, { y: -70, ease: 'none',
        scrollTrigger: { trigger: '.route__img--b', start: 'top bottom', end: 'bottom top', scrub: true } });
    }
    gsap.fromTo(lines('#t-route'), { yPercent: 105 }, { yPercent: 0, stagger: 0.08, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: '#t-route', start: 'top 85%', toggleActions: 'play none none reverse' } });

    /* --- K6 Nos agences: Route zeichnet sich, Halte rasten ein --- */
    var stops = $$('.stop');
    function renderStops(p) {
      stops.forEach(function (s, i) { if (!s.classList.contains('is-picked')) s.classList.toggle('is-reached', p >= (agStops[i] || 1) - 0.01); });
    }
    var pinned = !mob && window.innerHeight > 700;
    gsap.fromTo('.ruban--ag .ruban__path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none',
      scrollTrigger: pinned
        ? { trigger: '.track--agences', start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true, onUpdate: function (st) { renderStops(st.progress); } }
        : { trigger: '.ag__map', start: 'top 80%', end: 'bottom 45%', scrub: 0.6, invalidateOnRefresh: true, onUpdate: function (st) { renderStops(st.progress); } } });

    /* --- K7 Votre devis: Linie legt sich unter « Votre demande » --- */
    gsap.fromTo('.ruban--devis .ruban__path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none',
      scrollTrigger: { trigger: '#devis', start: 'top 70%', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true } });
    gsap.fromTo('.devis__img img', { scale: 1.08 }, { scale: 1, ease: 'none',
      scrollTrigger: { trigger: '.devis__img', start: 'top bottom', end: 'bottom 40%', scrub: true } });
    gsap.fromTo(lines('#t-devis'), { yPercent: 105 }, { yPercent: 0, stagger: 0.08, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: '#t-devis', start: 'top 85%', toggleActions: 'play none none reverse' } });
    gsap.fromTo('.foot__thread', { scaleY: 0, transformOrigin: 'top' }, { scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'top 60%', scrub: true } });

    return function () { /* cleanup by matchMedia */ };
  }

  /* ================= Start ================= */
  function init() {
    if (document.fonts && document.fonts.load) {
      ['400 16px "DM Serif Display"', '400 16px Manrope', '600 16px Manrope', '700 16px Manrope', '500 12px "IBM Plex Mono"']
        .forEach(function (f) { document.fonts.load(f).catch(function () {}); });
    }
    initVideo();
    initMenu();
    initAgences();
    initForm();
    initFoot();
    initDock();
    layoutAll();

    var reduce = mqReduce.matches;
    if (!hasGsap || reduce) {
      root.classList.add('no-motion');
      /* statisch: Kamera auf Endbild */
      if (descente.W) {
        var c = camera(0.55, 0.55, 1);
        $('.descente__frame').style.transform = 'translate(' + c.x + 'px,' + c.y + 'px)';
      }
      $$('.descente__stations li').forEach(function (li, i) { li.classList.toggle('is-on', i === 2); });
      $$('.stop').forEach(function (s) { s.classList.add('is-reached'); });
      var t;
      window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(layoutAll, 150); });
      return;
    }

    var gsap = window.gsap, ST = window.ScrollTrigger;
    gsap.registerPlugin(ST);
    ST.addEventListener('refreshInit', layoutAll);

    var mm = gsap.matchMedia();
    mm.add({ mob: '(max-width: 767px)', desk: '(min-width: 768px)' }, function (ctx) {
      layoutAll();
      return buildScroll(ctx);
    });

    /* nach dem Laden der Schriften/Bilder neu messen */
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
    window.addEventListener('load', function () { ST.refresh(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

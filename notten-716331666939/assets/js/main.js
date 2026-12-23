/* Geveltechniek-Oost · "Het kozijn als lijn" · Technik-Fassung */
(function () {
  'use strict';

  var doc = document.documentElement;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LANDSCAPE_PHONE = window.matchMedia('(max-height: 500px) and (orientation: landscape)').matches;
  var STATIC = RM || LANDSCAPE_PHONE;
  if (STATIC) doc.classList.add('rm');

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var isMob = function () { return window.innerWidth < 768; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------------- Hero-Film ---------------- */
  var film = $('.hero__film');
  var filmKnop = $('.film-knop');
  function setKnop(playing) {
    if (!filmKnop) return;
    filmKnop.dataset.state = playing ? 'play' : 'pause';
    filmKnop.setAttribute('aria-label', playing ? 'Film pauzeren' : 'Film afspelen');
    $('.film-knop__lab', filmKnop).textContent = playing ? 'Pauze' : 'Afspelen';
  }
  function speel() {
    var p = film.play();
    if (p && p.catch) p.catch(function () { setKnop(false); });
  }
  if (film) {
    var mobielFilm = window.matchMedia('(max-width: 767px)').matches && !LANDSCAPE_PHONE;
    film.muted = true;
    film.setAttribute('muted', '');
    film.poster = mobielFilm ? 'assets/img/hero-mobil-poster.webp' : 'assets/img/hero-desktop-poster.webp';
    film.src = mobielFilm ? 'assets/video/hero-mobil.mp4' : 'assets/video/hero-desktop.mp4';
    film.addEventListener('playing', function () { film.classList.add('is-klaar'); setKnop(true); });
    film.addEventListener('pause', function () { setKnop(false); });
    film.addEventListener('loadeddata', function () { film.classList.add('is-klaar'); });
    speel();
    filmKnop.addEventListener('click', function () {
      if (film.paused) speel(); else film.pause();
    });
    var eersteTik = function () { if (film.paused && filmKnop.dataset.state === 'pause' && !film.dataset.handPauze) speel(); };
    filmKnop.addEventListener('click', function () { film.dataset.handPauze = film.paused ? '1' : ''; });
    document.addEventListener('touchstart', eersteTik, { once: true, passive: true });
  }

  /* ---------------- Kopfzeile ---------------- */
  var kop = $('#kop');
  var navLinks = $$('[data-nav]');
  var secties = navLinks.map(function (a) { return $(a.getAttribute('href')); });
  function opScroll() {
    var y = window.scrollY;
    kop.classList.toggle('is-compact', y > 40);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    kop.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    var mid = y + window.innerHeight * 0.45, actief = -1;
    secties.forEach(function (s, i) { if (s && s.offsetTop <= mid) actief = i; });
    navLinks.forEach(function (a, i) { a.classList.toggle('is-actief', i === actief && mid < $('#wijzer').offsetTop); });
    balkCheck(y);
  }

  /* ---------------- Menü ---------------- */
  var burger = $('.kop__burger'), menu = $('#menu');
  function menuZet(open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Menu sluiten' : 'Menu openen');
    if (open) { menu.hidden = false; requestAnimationFrame(function () { menu.classList.add('is-open'); }); }
    else { menu.classList.remove('is-open'); setTimeout(function () { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 600); }
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { menuZet(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { menuZet(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') menuZet(false); });

  /* ---------------- Mobile Leiste ---------------- */
  var balk = $('.balk'), contactSec = $('#contact'), heroSec = $('.scene--hero');
  function balkCheck(y) {
    if (!balk) return;
    var naHero = y > heroSec.offsetHeight - window.innerHeight * 0.6;
    var ct = contactSec.getBoundingClientRect().top;
    balk.classList.toggle('is-zichtbaar', naHero && ct > window.innerHeight * 0.85);
  }

  /* ---------------- Cover-Abbildung: Bildkoordinate -> Bühnenpixel ---------------- */
  function coverMap(img, nx, ny) {
    var w = img.offsetWidth, h = img.offsetHeight;
    var W = img.naturalWidth || +img.getAttribute('width'), H = img.naturalHeight || +img.getAttribute('height');
    var s = Math.max(w / W, h / H), dw = W * s, dh = H * s;
    var pos = getComputedStyle(img).objectPosition.split(' ');
    var px = parseFloat(pos[0]) / 100, py = parseFloat(pos[1] || '50%') / 100;
    if (isNaN(px)) px = 0.5; if (isNaN(py)) py = 0.5;
    var ox = (w - dw) * px, oy = (h - dh) * py;
    return { x: ox + nx * dw, y: oy + ny * dh };
  }

  /* ---------------- Letter roll ---------------- */
  $$('[data-roll]').forEach(function (el) {
    var t = el.textContent; el.textContent = '';
    el.setAttribute('aria-label', t);
    t.split('').forEach(function (c) {
      var s = document.createElement('span'); s.className = 'ch'; s.setAttribute('aria-hidden', 'true');
      s.textContent = c === ' ' ? ' ' : c; el.appendChild(s);
    });
  });
  function rolIn(el) {
    if (!window.gsap || STATIC) return;
    gsap.fromTo($$('.ch', el), { yPercent: 100 }, { yPercent: 0, duration: 0.55, ease: 'power3.out', stagger: 0.018, overwrite: true });
  }

  /* ---------------- Formular-Vorbelegung ---------------- */
  var vraagVeld = $('#f-vraag');
  function vulVraag(tekst) {
    if (!vraagVeld || !tekst) return;
    vraagVeld.value = tekst;
    vraagVeld.dataset.auto = '1';
  }
  $$('[data-vraag]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (!vraagVeld.value || vraagVeld.dataset.auto) vulVraag(a.dataset.vraag);
    });
  });
  if (vraagVeld) vraagVeld.addEventListener('input', function () { vraagVeld.dataset.auto = ''; });

  /* ---------------- Formular (mailto) ---------------- */
  var form = $('#formulier');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var naam = $('#f-naam').value.trim(), tel = $('#f-tel').value.trim(), mail = $('#f-mail').value.trim(), vraag = vraagVeld.value.trim();
      var fout = $('.formulier__fout', form);
      var mailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail);
      if (!naam || !mailOk || !vraag) {
        fout.hidden = false;
        (!naam ? $('#f-naam') : !mailOk ? $('#f-mail') : vraagVeld).focus();
        return;
      }
      fout.hidden = true;
      var onderwerp = 'Adviesaanvraag via de website – ' + naam;
      var body = 'Naam: ' + naam + '\nTelefoonnummer: ' + (tel || '-') + '\nE-mailadres: ' + mail + '\n\nUw vraag:\n' + vraag;
      var knop = $('.knop-verstuur', form);
      knop.classList.add('is-verstuurd');
      knop.setAttribute('aria-label', 'Verstuurd');
      window.location.href = 'mailto:info@geveltechniek-oost.nl?subject=' + encodeURIComponent(onderwerp) + '&body=' + encodeURIComponent(body);
      setTimeout(function () { knop.classList.remove('is-verstuurd'); knop.removeAttribute('aria-label'); }, 6000);
    });
  }

  /* ---------------- Renovatie-wijzer ---------------- */
  var WIJZER = {
    kozijnen: { titel: 'Kozijnen', vraag: 'Welk systeem?', opties: [
      { n: 'KOCHS K-vision', f: ['Ontwikkeld met een 100% loodvrije stabilisator en 100% recyclebaar.', 'Het kunststof materiaal is tot wel tien keer herbruikbaar voor nieuwe kozijnen.'] },
      { n: 'Finstral', f: ['Er zijn al meer dan een kwart miljoen Finstral kozijnen geleverd, alleen al in Nederland.', 'Alle hang- en sluitwerk heeft het Politie Keurmerk Veilig Wonen.'] },
      { n: 'Weet ik nog niet', f: ['Kunststof kozijnen zijn in vergelijking met houten exemplaren goedkoper in aanschaf en in onderhoud.', 'Bijna niet meer van hout te onderscheiden door de mooie houtnerf structuur in het kunststof profiel.'] }
    ] },
    gevel: { titel: 'Gevelbekleding', vraag: 'Welk Keralit-profiel?', opties: [
      { n: 'Sponningdeel 190' }, { n: 'Sponningdeel 143' }, { n: 'Potdeksel 177' }
    ], f: ['Keralit geeft 10 jaar garantie op zowel de basis van het product, als op kleurechtheid.', 'Keralit is verkrijgbaar in 37 kleuren. Dat betekent nooit meer schilderen!'] },
    zon: { titel: 'Zonwering en horren', vraag: 'Wat zoekt u?', opties: [
      { n: 'Screens', f: ['Screens beperken het binnenkomende zonlicht tot wel 80% zonder dat u het uitzicht hoeft te missen.', 'Een screen filtert direct invallend zonlicht en houdt 80% van de warmte tegen.'] },
      { n: 'Rolluiken', f: ['Degalux BV is onze zonweringsproducent.', 'Degalux is maatwerkspecialist: hun artikelen worden op maat, speciaal voor u vervaardigd.'] },
      { n: 'Plisse horren', f: ['Dankzij horren kunt u optimaal en volledig beschermd ventileren en houdt u ongedierte buiten.', 'KeJe B.V. is onze horren en raamdecoratie producent.'] },
      { n: 'Horren', f: ['Dankzij horren kunt u optimaal en volledig beschermd ventileren en houdt u ongedierte buiten.', 'KeJe heeft voor nagenoeg alle ramen en deuren een juiste oplossing om insecten buiten het huis te houden.'] }
    ] },
    kap: { titel: 'Terrasoverkapping', vraag: 'Welk type?', opties: [
      { n: 'Terrasoverkapping' }, { n: 'Serre' }, { n: 'Carport' }
    ], extra: [['Polycarbonaat', 'Glas'], ['Modern', 'Klassiek']],
      f: ['6063-T6 aluminium: draagt 80 kg per m² (zonder veiligheidsmarge zelfs 100 kg/m²).', 'Voorzien van een CE keurmerk; levertijden van circa 2 weken voor de bouwpakketten.'] }
  };
  var tegels = $$('.tegel'), hop = $('.tegels__hop'), stap2 = $('.wijzer__stap--2'), optiesEl = $('.opties:not(.opties--extra)'), extraEl = $('.opties--extra'), uitslag = $('.uitslag');
  var keuze = { vak: null, optie: null, extra: [] };
  function hopNaar(el) {
    if (!el) { hop.style.opacity = 0; return; }
    hop.style.opacity = 1;
    hop.style.width = el.offsetWidth + 'px'; hop.style.height = el.offsetHeight + 'px';
    hop.style.transform = 'translate(' + el.offsetLeft + 'px,' + el.offsetTop + 'px)';
  }
  function maakKnop(tekst, groep, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'optie'; b.textContent = tekst;
    b.setAttribute('aria-pressed', 'false'); b.dataset.groep = groep; b.dataset.i = i;
    return b;
  }
  function toonUitslag() {
    var d = WIJZER[keuze.vak];
    if (!d || keuze.optie === null) { uitslag.hidden = true; return; }
    var o = d.opties[keuze.optie];
    var naam = d.titel + ' – ' + o.n + (keuze.extra.length ? ' · ' + keuze.extra.filter(Boolean).join(' · ') : '');
    $('.uitslag__titel', uitslag).textContent = naam;
    var ul = $('.uitslag__feiten', uitslag); ul.innerHTML = '';
    (o.f || d.f).forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    uitslag.hidden = false;
    uitslag.dataset.tekst = 'Ik heb renovatieplannen: ' + naam + '. Graag vrijblijvend advies.';
    if (window.gsap && !STATIC) gsap.fromTo(uitslag, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' });
  }
  tegels.forEach(function (t) {
    t.addEventListener('click', function () {
      keuze = { vak: t.dataset.vak, optie: null, extra: [] };
      tegels.forEach(function (x) { x.setAttribute('aria-pressed', x === t ? 'true' : 'false'); });
      hopNaar(t);
      var d = WIJZER[keuze.vak];
      $('.wijzer__vraag').textContent = d.vraag;
      optiesEl.innerHTML = '';
      d.opties.forEach(function (o, i) { optiesEl.appendChild(maakKnop(o.n, 'hoofd', i)); });
      extraEl.innerHTML = '';
      extraEl.hidden = !d.extra;
      if (d.extra) d.extra.forEach(function (g, gi) { g.forEach(function (n, i) { extraEl.appendChild(maakKnop(n, 'extra' + gi, i)); }); });
      stap2.hidden = false; uitslag.hidden = true;
      if (window.gsap && !STATIC) gsap.fromTo($$('.optie', stap2), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.05, ease: 'power3.out' });
    });
  });
  stap2.addEventListener('click', function (e) {
    var b = e.target.closest('.optie'); if (!b) return;
    var g = b.dataset.groep;
    $$('.optie[data-groep="' + g + '"]', stap2).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    if (g === 'hoofd') keuze.optie = +b.dataset.i;
    else keuze.extra[+g.replace('extra', '')] = b.textContent;
    toonUitslag();
  });
  $('[data-wijzer-mee]').addEventListener('click', function () { vulVraag(uitslag.dataset.tekst); });
  window.addEventListener('resize', function () { hopNaar($('.tegel[aria-pressed="true"]')); });

  /* ---------------- Partner-Laufband ---------------- */
  var banden = $$('.band');
  var tagEl = $('.partners__tag');
  banden.forEach(function (b) {
    var spoor = $('.band__spoor', b);
    var kids = Array.prototype.slice.call(spoor.children);
    kids.forEach(function (k) { var c = k.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.setAttribute('tabindex', '-1'); spoor.appendChild(c); });
    b._x = 0; b._dir = +b.dataset.richting; b._pauze = false;
    b.addEventListener('mouseenter', function () { b._pauze = true; });
    b.addEventListener('mouseleave', function () { b._pauze = false; });
  });
  $$('.band button.naam').forEach(function (n) {
    var toon = function () {
      $$('.band button.naam').forEach(function (x) { x.classList.toggle('is-actief', x.textContent === n.textContent); });
      tagEl.textContent = n.textContent + ' · ' + n.dataset.tag;
    };
    n.addEventListener('mouseenter', toon); n.addEventListener('focus', toon);
    n.addEventListener('click', function () { toon(); var b = n.closest('.band'); b._pauze = !b._pauze; });
  });
  var snelheid = 0;
  function bandTik() {
    banden.forEach(function (b) {
      if (b.offsetParent === null) return;
      var spoor = b.firstElementChild, half = spoor.scrollWidth / 2;
      if (!b._pauze) b._x -= (0.45 + snelheid) * b._dir;
      if (b._x <= -half) b._x += half;
      if (b._x > 0) b._x -= half;
      spoor.style.transform = 'translate3d(' + b._x.toFixed(2) + 'px,0,0)';
    });
    snelheid *= 0.92;
  }

  /* ================= GSAP-Szenen ================= */
  if (!window.gsap || !window.ScrollTrigger) {
    window.addEventListener('scroll', opScroll, { passive: true }); opScroll();
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  if (!RM) gsap.ticker.add(bandTik);

  function szene(sel, bouw, rmStand, onUpd) {
    var tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    var sec = $(sel);
    if (!STATIC && parseFloat(getComputedStyle(sec).marginTop) < 0) {
      sec.classList.add('wacht');
      ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom top',
        onToggle: function (st) { sec.classList.toggle('wacht', !st.isActive && st.progress === 0); },
        onRefresh: function (st) { sec.classList.toggle('wacht', st.progress === 0 && window.scrollY < st.start); } });
    }
    bouw(tl);
    if (STATIC) {
      tl.progress(rmStand);
      if (onUpd) onUpd(rmStand);
      return tl;
    }
    ScrollTrigger.create({
      trigger: sel, start: 'top top', end: 'bottom bottom', scrub: 0.6, animation: tl,
      invalidateOnRefresh: true,
      onUpdate: onUpd ? function (st) { onUpd(st.progress); } : null
    });
    if (onUpd) onUpd(0);
    return tl;
  }

  /* --- K1 Hero: Rahmen wächst, Fenster öffnet sich --- */
  szene('.scene--hero', function (tl) {
    tl.to('.hero__kozijn', { scale: 6, duration: 1, ease: 'power1.in' }, 0)
      .to('.hero__titel', { opacity: 0, y: -40, duration: 0.3 }, 0.05)
      .to(['.hero__plek', '.hero__tekst', '.hero__acties'], { opacity: 0, y: -30, duration: 0.25 }, 0)
      .to('.hero__scroll', { opacity: 0, duration: 0.1 }, 0)
      .to('.hero__dim', { backgroundColor: 'rgba(20,23,25,.32)', duration: 0.5 }, 0.1)
      .set('.hero__venster', { opacity: 1 }, 0.42)
      .fromTo('.hero__venster', { clipPath: 'inset(38% 38% 38% 38%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.58, ease: 'power2.inOut' }, 0.42);
  }, 0);

  /* --- K2 Montage --- */
  var k2Beeld = $('.k2__beeld'), k2Img = $('.k2__beeld img'), k2Lijn = $('.k2__lijn'), k2LijnH = $('.k2__lijn-h');
  var vakken = $$('.vak'), k2Actief = -1;
  function k2Rahmen() { return isMob() ? { t: 12, r: 5, b: 44, l: 5 } : { t: 14, r: 50, b: 10, l: 4.2 }; }
  function k2Layout() {
    var st = k2Beeld.parentElement, H = st.offsetHeight, W = st.offsetWidth, f = k2Rahmen();
    var p = coverMap(k2Img, 0.43, 0.5);
    var x = clamp(p.x, W * f.l / 100 + 8, W * (1 - f.r / 100) - 8);
    var top = H * f.t / 100, bot = H * (1 - f.b / 100);
    k2Lijn.style.left = (x - 1.5) + 'px'; k2Lijn.style.top = top + 'px'; k2Lijn.style.height = (bot - top) + 'px';
    k2LijnH.style.left = x + 'px'; k2LijnH.style.top = (bot - 1.5) + 'px'; k2LijnH.style.width = (W * (1 - f.r / 100) - x) + 'px';
  }
  szene('.scene--k2', function (tl) {
    tl.fromTo(k2Beeld, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: function () { var f = k2Rahmen(); return 'inset(' + f.t + '% ' + f.r + '% ' + f.b + '% ' + f.l + '%)'; }, duration: 0.25, ease: 'power2.inOut' }, 0)
      .fromTo(k2Img, { scale: 1.15 }, { scale: 1, duration: 0.78 }, 0)
      .fromTo('.k2__paneel', { opacity: 0, x: function () { return isMob() ? 0 : 60; }, y: function () { return isMob() ? 30 : 0; } }, { opacity: 1, x: 0, y: 0, duration: 0.18, ease: 'power2.out' }, 0.12)
      .fromTo(k2Lijn, { scaleY: 0 }, { scaleY: 1, duration: 0.45, ease: 'power2.inOut' }, 0.25)
      .fromTo(k2LijnH, { scaleX: 0 }, { scaleX: 1, duration: 0.08 }, 0.7)
      .to(k2Beeld, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.18, ease: 'power2.in' }, 0.8)
      .to(k2Img, { scale: 1.8, duration: 0.2, ease: 'power2.in' }, 0.8)
      .to('.k2__schaduw', { opacity: 0.92, duration: 0.18 }, 0.82)
      .to('.k2__paneel', { opacity: 0, duration: 0.1 }, 0.8)
      .to([k2Lijn, k2LijnH], { opacity: 0, duration: 0.08 }, 0.84);
  }, 0.72, function (p) {
    var i = p < 0.25 ? 0 : Math.min(3, Math.floor((p - 0.25) / 0.125));
    if (STATIC) i = -1;
    if (i !== k2Actief) {
      k2Actief = i;
      vakken.forEach(function (v, j) { v.classList.toggle('is-actief', j === i || STATIC); });
      if (i >= 0) rolIn($('.rol', vakken[i]));
    }
  });

  /* --- K3 Doorsnede (Wow) --- */
  var k3Img = $('.k3__foto img'), feiten = $$('.feit'), kamers = $$('.kamer'), nrs = $$('.profiel__nrs text'), k3Actief = -2;
  function k3Origin() { var p = coverMap(k3Img, 0.76, 0.74); gsap.set(k3Img, { transformOrigin: p.x + 'px ' + p.y + 'px' }); }
  szene('.scene--k3', function (tl) {
    tl.fromTo('.k3__foto', { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0)
      .fromTo(k3Img, { scale: 1 }, { scale: 2.5, duration: 0.22, ease: 'power2.in' }, 0.03)
      .to('.k3__foto', { opacity: 0, duration: 0.12, immediateRender: false }, 0.17)
      .to('.k3__tekening', { opacity: 1, duration: 0.06 }, 0.18)
      .fromTo('.profiel', { scale: 0.6, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.16, ease: 'power2.out' }, 0.18)
      .to('.profiel__omtrek', { strokeDashoffset: 0, duration: 0.14, ease: 'power2.inOut' }, 0.2)
      .to('.profiel__wand path', { strokeDashoffset: 0, duration: 0.1, stagger: 0.012, ease: 'power2.inOut' }, 0.26)
      .to('.profiel__maat', { opacity: 1, duration: 0.05 }, 0.32)
      .to('.k3__kop', { opacity: 1, duration: 0.06 }, 0.24)
      .fromTo('.k3__kop .kop2', { yPercent: 30 }, { yPercent: 0, duration: 0.08, ease: 'power3.out' }, 0.24);
    kamers.forEach(function (k, i) {
      var t = 0.36 + i * 0.066;
      tl.to(k, { opacity: 0.22, duration: 0.03 }, t)
        .to(nrs[i], { opacity: 1, duration: 0.03 }, t)
        .fromTo(feiten[i], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.04, ease: 'power2.out' }, t);
    });
    tl.to('.k3__slot', { opacity: 1, duration: 0.05 }, 0.8)
      .to(['.feiten', '.k3__kop', '.k3__slot'], { opacity: 0, duration: 0.05 }, 0.89)
      .to('.profiel', { rotate: 90, scaleX: 2.4, scaleY: 0.2, opacity: 0, duration: 0.08, ease: 'power2.in' }, 0.89)
      .fromTo('.k3__strek', { scaleX: 0 }, { scaleX: 1, duration: 0.06, ease: 'power2.out' }, 0.9)
      .fromTo('.k3__veeg', { scaleY: 0, height: '100%' }, { scaleY: 1, duration: 0.07, ease: 'power2.inOut' }, 0.93)
      .to('.k3__strek', { backgroundColor: '#1A6FA8', duration: 0.04 }, 0.95);
  }, 0.87, function (p) {
    var i = STATIC ? 7 : Math.floor((p - 0.36) / 0.066);
    i = clamp(i, -1, 6);
    if (i !== k3Actief) {
      k3Actief = i;
      feiten.forEach(function (f, j) { f.classList.toggle('is-actief', j === i); });
      kamers.forEach(function (k, j) { k.style.fill = j === i ? '#6FB3E0' : ''; });
    }
  });

  /* --- K4 Keralit: Plank voor plank --- */
  var planken = $$('.plank').reverse(), pfs = $$('.pf'), pns = $$('.pn'), k4Fase = -1;
  var tellers = $$('[data-tel]');
  function k4Venster() {
    var st = $('.k4'), r = $('.planken').getBoundingClientRect(), s = st.getBoundingClientRect();
    var t = (r.top + r.height * 0.22 - s.top) / s.height * 100, b = (s.bottom - (r.bottom - r.height * 0.22)) / s.height * 100;
    var l = (r.left + r.width * 0.3 - s.left) / s.width * 100, rr = (s.right - (r.right - r.width * 0.3)) / s.width * 100;
    return 'inset(' + t.toFixed(2) + '% ' + rr.toFixed(2) + '% ' + b.toFixed(2) + '% ' + l.toFixed(2) + '%)';
  }
  szene('.scene--k4', function (tl) {
    tl.fromTo('.k4__lijn', { scaleX: 1 }, { scaleX: 0, transformOrigin: '100% 50%', duration: 0.08, ease: 'power2.in' }, 0.02)
      .fromTo('.k4__tekst', { opacity: function () { return isMob() ? 1 : 0; }, y: function () { return isMob() ? 0 : 30; } }, { opacity: 1, y: 0, duration: 0.06, ease: 'power2.out' }, 0)
      .fromTo('.k4__gevel', { opacity: function () { return isMob() ? 1 : 0; } }, { opacity: 1, duration: 0.05 }, 0.02);
    var t = 0.06;
    planken.forEach(function (p, i) {
      var gap = i < 4 ? 0.055 : 0.05;
      tl.fromTo(p, { xPercent: -112, y: 0 }, { xPercent: 0, duration: 0.05, ease: 'power3.out' }, t)
        .fromTo(p, { y: -4 }, { y: 0, duration: 0.02, ease: 'back.out(4)' }, t + 0.045);
      t += gap;
    });
    var tel = { v: 0 };
    tl.to(tel, { v: 1, duration: 0.08, ease: 'power2.out', onUpdate: function () {
      tellers.forEach(function (el) { el.textContent = Math.round(tel.v * +el.dataset.tel); });
    } }, 0.76)
      .set('.k4__venster', { opacity: 1 }, 0.87)
      .fromTo('.k4__venster', { clipPath: k4Venster }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.13, ease: 'power2.inOut' }, 0.87);
  }, 0.86, function (p) {
    var f = p < 0.29 ? 0 : p < 0.55 ? 1 : 2;
    if (STATIC) f = 2;
    if (f !== k4Fase) {
      k4Fase = f;
      pfs.forEach(function (x, j) { x.classList.toggle('is-on', j === f); });
      pns.forEach(function (x, j) { x.classList.toggle('is-on', j === f); });
    }
  });

  /* --- K5 Zonwering: das Tuch zakt --- */
  var k5Img = $('.k5__foto img'), doek = $('.doek'), zon = $('.k5__zon'), pct = $('.k5__pct');
  function k5Layout() {
    var a = coverMap(k5Img, 0.10, 0.05), b = coverMap(k5Img, 0.59, 0.79);
    doek.style.left = a.x + 'px'; doek.style.top = a.y + 'px'; doek.style.width = (b.x - a.x) + 'px'; doek.style.height = (b.y - a.y) + 'px';
    var c = coverMap(k5Img, 0.76, 0.22), d = coverMap(k5Img, 1.0, 0.9);
    zon.style.left = c.x + 'px'; zon.style.top = c.y + 'px'; zon.style.width = (d.x - c.x) + 'px'; zon.style.height = (d.y - c.y) + 'px';
  }
  var tuch = { d: 0 };
  function tuchZet() {
    doek.style.setProperty('--d', tuch.d.toFixed(4));
    zon.style.setProperty('--schaduw', (tuch.d * 0.42).toFixed(3));
    pct.textContent = Math.round(tuch.d * 80);
  }
  szene('.scene--k5', function (tl) {
    tl.fromTo('.k5__kaart', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.1, ease: 'power2.out' }, 0.02)
      .to('.doek__rail', { scaleY: 1, duration: 0.1, ease: 'power2.inOut' }, 0.04)
      .to(tuch, { d: 1, duration: 0.68, onUpdate: tuchZet }, 0.14)
      .to(['.k5__foto', '.doek', '.k5__zon', '.k5__kaart'], { y: function () { return -window.innerHeight * 1.02; }, duration: 0.14, ease: 'power2.in' }, 0.86);
  }, 0.5);
  if (STATIC) { tuch.d = 0.5; tuchZet(); }
  var schakel = $('.schakel'), effect = $('.k5__effect');
  $$('.schakel__knop').forEach(function (b) {
    b.addEventListener('click', function () {
      var donker = b.dataset.doek === 'donker';
      $$('.schakel__knop').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      schakel.classList.toggle('is-donker', donker);
      doek.classList.toggle('is-donker', donker);
      effect.textContent = donker ? 'Hoe donkerder de kleur van het doek, des te meer licht je buiten houdt.' : 'Hoe lichter de kleur van het doek, hoe meer warmte er afgestoten wordt.';
    });
  });

  /* --- K6 Overkapping baut sich auf --- */
  var onderdelen = $$('.onderdelen li');
  szene('.scene--k6', function (tl) {
    tl.fromTo('.k6__tekst', { opacity: function () { return isMob() ? 1 : 0; }, y: function () { return isMob() ? 0 : 30; } }, { opacity: 1, y: 0, duration: 0.06, ease: 'power2.out' }, 0)
      .fromTo('.k6__goot-in', { scaleX: 1 }, { scaleX: 0, transformOrigin: '0% 50%', duration: 0.12, ease: 'power2.in' }, 0.03)
      .to('.kap__goot', { strokeDashoffset: 0, duration: 0.12, ease: 'power2.inOut' }, 0.05)
      .to('.kap__balk', { strokeDashoffset: 0, duration: 0.1, ease: 'power2.inOut' }, 0.13)
      .to('.kap__palen path', { strokeDashoffset: 0, duration: 0.1, stagger: 0.04, ease: 'power2.inOut' }, 0.2)
      .to('.kap__sparren path', { strokeDashoffset: 0, duration: 0.06, stagger: 0.02, ease: 'power2.inOut' }, 0.36)
      .to('.kap__platen path', { opacity: 1, duration: 0.05, stagger: 0.03 }, 0.5);
    [0.08, 0.22, 0.32, 0.52, 0.64, 0.72, 0.78].forEach(function (t, i) {
      tl.to(onderdelen[i], { opacity: 1, x: 0, duration: 0.05, ease: 'power2.out' }, t);
    });
    tl.to('.kap', { rotateY: function () { return isMob() ? 0 : 12; }, rotateX: function () { return isMob() ? 0 : 4; }, duration: 0.12, ease: 'power2.inOut' }, 0.86);
  }, 1);

  /* --- K7 Wijzer: Einflug der Kacheln + Linie --- */
  if (!STATIC) {
    gsap.from('.tegel', { y: -50, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'back.out(1.6)', clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.tegels', start: 'top 88%', once: true } });
    gsap.fromTo('.wijzer__lijn', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.wijzer', start: 'bottom 95%', end: 'bottom 40%', scrub: 0.6 } });
    /* --- K8 Laufband an Scroll-Geschwindigkeit --- */
    ScrollTrigger.create({ trigger: '.partners', start: 'top bottom', end: 'bottom top', onUpdate: function (st) { snelheid = clamp(Math.abs(st.getVelocity()) / 400, 0, 6); } });
    /* --- K9 Kontakt --- */
    gsap.fromTo('.contact__foto', { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.formulier__rand rect', { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.formulier', start: 'top 85%', end: 'top 35%', scrub: 0.6 } });
  } else {
    gsap.set('.formulier__rand rect', { strokeDashoffset: 0 });
    gsap.set('.wijzer__lijn', { scaleX: 1 });
  }

  /* ---------------- Layout & Refresh ---------------- */
  function layout() {
    k2Layout(); k3Origin(); k5Layout();
    hopNaar($('.tegel[aria-pressed="true"]'));
  }
  layout();
  ScrollTrigger.addEventListener('refreshInit', layout);
  window.addEventListener('scroll', opScroll, { passive: true });
  window.addEventListener('resize', opScroll);
  opScroll();
  $$('img').forEach(function (im) { if (!im.complete) im.addEventListener('load', function () { layout(); }, { once: true }); });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();

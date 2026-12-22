/* Adema Sleutelspecialist · Technik-Fassung
   Een sleutel wordt gesneden: Fräsbahn, Sleutelcheck, Sleutelgat-Fahrt, Gravur, Türschloss. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var motion = hasGsap && !reduce;
  if (hasGsap) window.gsap.registerPlugin(window.ScrollTrigger);
  if (motion) doc.classList.add('motion');

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var mqMobil = window.matchMedia('(max-width: 767px)');

  /* object-fit: cover nachrechnen, damit Overlays exakt auf Fotodetails sitzen */
  function cover(iw, ih, bw, bh, px, py) {
    var s = Math.max(bw / iw, bh / ih);
    var dw = iw * s, dh = ih * s;
    return { s: s, dw: dw, dh: dh, ox: (bw - dw) * px, oy: (bh - dh) * py };
  }
  function focusPos(iw, ih, bw, bh, fx, fy) {
    var c = cover(iw, ih, bw, bh, 0.5, 0.5);
    var px = c.dw > bw + 1 ? clamp((c.dw * fx - bw / 2) / (c.dw - bw), 0, 1) : 0.5;
    var py = c.dh > bh + 1 ? clamp((c.dh * fy - bh / 2) / (c.dh - bh), 0, 1) : 0.5;
    return { px: px, py: py };
  }

  /* ---------- Jahr ---------- */
  var jaar = $('#jaar');
  if (jaar) jaar.textContent = String(new Date().getFullYear());

  /* ---------- Hero-Film ---------- */
  (function heldFilm() {
    var v = $('.held__film');
    var btn = $('.held__play');
    if (!v || !btn) return;
    var mobil = mqMobil.matches;
    var txt = $('.held__play-txt', btn);
    var userPaused = false;
    v.muted = true; v.defaultMuted = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    v.poster = mobil ? v.dataset.posterMobil : v.dataset.posterDesktop;
    v.src = mobil ? v.dataset.mobil : v.dataset.desktop; /* genau einmal gesetzt */

    function setBtn(paused) {
      btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      btn.setAttribute('aria-label', paused ? 'Film afspelen' : 'Film pauzeren');
      if (txt) txt.textContent = paused ? 'Afspelen' : 'Pauze';
    }
    function play() {
      var p = v.play();
      if (p && typeof p.catch === 'function') p.catch(function () { setBtn(true); });
    }
    v.addEventListener('playing', function () { v.classList.add('speelt'); setBtn(false); });
    v.addEventListener('pause', function () { setBtn(true); });
    btn.addEventListener('click', function () {
      if (v.paused) { userPaused = false; play(); } else { userPaused = true; v.pause(); }
    });
    v.addEventListener('click', function () { if (v.paused) { userPaused = false; play(); } });
    window.addEventListener('touchstart', function () { if (v.paused && !userPaused) play(); }, { once: true, passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) { if (!userPaused) play(); }
        else if (!v.paused) { v.pause(); }
      }).observe($('.overlap'));
    }
    play();
  })();

  /* ---------- Kopf + Menü ---------- */
  var kop = $('#kop');
  var held = $('.held');
  var burger = $('.kop__burger');
  var menu = $('#menu');
  var menuOpen = false;

  function setMenu(open) {
    menuOpen = open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    $('.kop__burger-txt', burger).textContent = open ? 'Sluiten' : 'Menu';
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(function () { menu.classList.add('is-open'); });
      document.body.style.overflow = 'hidden';
      kop.classList.add('is-vast');
      var first = $('a', menu); if (first) first.focus({ preventScroll: true });
    } else {
      menu.classList.remove('is-open');
      menu.hidden = true;
      document.body.style.overflow = '';
      onScroll();
    }
  }
  burger.addEventListener('click', function () { setMenu(!menuOpen); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOpen) { setMenu(false); burger.focus(); } });

  /* ---------- Formular vorbelegen ---------- */
  var vraag = $('#f-vraag');
  function vulVraag(t) { if (vraag && t) { vraag.value = t; vraag.dispatchEvent(new Event('input')); } }
  $$('[data-vraag]').forEach(function (a) { a.addEventListener('click', function () { vulVraag(a.getAttribute('data-vraag')); }); });

  /* ---------- Sleutelcheck ---------- */
  var SOORTEN = {
    cilinder: { naam: 'Cilindersleutel', zin: 'Cilindersleutels? We maken ze allemaal. De meeste sleutels hebben we op voorraad en zijn klaar terwijl u wacht.',
      t: [100, 100, 114, 100, 120, 104, 116, 100, 110, 100], b: [140, 140, 140, 140, 140, 140, 140, 140, 140, 140] },
    code: { naam: 'Sleutel op code', zin: 'Sleutels op code maken we ook: we maken ze allemaal.',
      t: [100, 110, 100, 118, 100, 112, 100, 120, 100, 106], b: [140, 140, 140, 140, 140, 140, 140, 140, 140, 140] },
    auto: { naam: 'Autosleutel', zin: 'Met of zonder transponder, we maken ze allemaal.',
      t: [104, 111, 104, 113, 104, 111, 104, 113, 104, 108], b: [136, 129, 136, 127, 136, 129, 136, 127, 136, 132] },
    kluis: { naam: 'Kluissleutel', zin: 'Kluissleutels? We maken ze allemaal.',
      t: [104, 104, 104, 104, 104, 104, 104, 104, 104, 104], b: [136, 136, 136, 136, 136, 136, 176, 166, 182, 136] },
    bouw: { naam: 'Bouwsleutel', zin: 'Wij hebben een groot assortiment bouwsleutels in allerlei soorten en maten.',
      t: [100, 100, 108, 100, 100, 112, 100, 100, 104, 100], b: [140, 140, 140, 140, 140, 140, 140, 140, 140, 140] },
    oud: { naam: 'Oude of zeldzame sleutel', zin: 'Kom zeker even langs: de kans is groot dat wij nog een exemplaar in de winkel hebben liggen.',
      t: [110, 110, 110, 110, 110, 110, 110, 110, 110, 110], b: [130, 130, 130, 130, 130, 130, 168, 178, 168, 130] }
  };
  var BAARD_X = [166, 210, 254, 298, 342, 386, 430, 474, 518, 560];
  var baardEl = $('#sleutelBaard');
  var baardNu = { t: SOORTEN.cilinder.t.slice(), b: SOORTEN.cilinder.b.slice() };
  function baardPad(st) {
    var d = 'M' + BAARD_X[0] + ' ' + st.b[0].toFixed(1);
    for (var i = 1; i < 10; i++) d += ' L' + BAARD_X[i] + ' ' + st.b[i].toFixed(1);
    d += ' L592 120';
    for (var j = 9; j >= 0; j--) d += ' L' + BAARD_X[j] + ' ' + st.t[j].toFixed(1);
    return d + ' Z';
  }
  function tekenBaard() { if (baardEl) baardEl.setAttribute('d', baardPad(baardNu)); }
  tekenBaard();

  var check = $('#sleutelcheck');
  var chips = $$('.chip');
  var hop = $('.chips__hop');
  var antwoord = $('#checkAntwoord');
  var soortTxt = $('#checkSoort');
  var gekozen = 'cilinder';

  function plaatsHop(el, box, h) {
    if (!el || !h) return;
    h.style.width = el.offsetWidth + 'px';
    h.style.height = el.offsetHeight + 'px';
    h.style.transform = 'translate(' + el.offsetLeft + 'px,' + el.offsetTop + 'px)';
  }
  function kies(chip, focus) {
    var key = chip.getAttribute('data-soort');
    var s = SOORTEN[key];
    gekozen = key;
    chips.forEach(function (c) {
      var on = c === chip;
      c.setAttribute('aria-checked', on ? 'true' : 'false');
      c.tabIndex = on ? 0 : -1;
    });
    if (focus) chip.focus();
    plaatsHop(chip, null, hop);
    check.setAttribute('data-soort', key);
    antwoord.textContent = s.zin;
    soortTxt.textContent = s.naam;
    if (hasGsap && !reduce) {
      var doel = {};
      for (var i = 0; i < 10; i++) { doel['t' + i] = s.t[i]; doel['b' + i] = s.b[i]; }
      var prox = {};
      for (var k = 0; k < 10; k++) { prox['t' + k] = baardNu.t[k]; prox['b' + k] = baardNu.b[k]; }
      doel.duration = 0.5; doel.ease = 'power2.inOut';
      doel.onUpdate = function () {
        for (var m = 0; m < 10; m++) { baardNu.t[m] = prox['t' + m]; baardNu.b[m] = prox['b' + m]; }
        tekenBaard();
      };
      window.gsap.killTweensOf(baardProxy.ref);
      baardProxy.ref = prox;
      window.gsap.to(prox, doel);
      window.gsap.fromTo(antwoord, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out' });
    } else {
      baardNu.t = s.t.slice(); baardNu.b = s.b.slice(); tekenBaard();
    }
  }
  var baardProxy = { ref: {} };
  chips.forEach(function (c, i) {
    c.tabIndex = c.getAttribute('aria-checked') === 'true' ? 0 : -1;
    c.addEventListener('click', function () { kies(c); });
    c.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = chips[(i + 1) % chips.length];
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = chips[(i - 1 + chips.length) % chips.length];
      if (n) { e.preventDefault(); kies(n, true); }
    });
  });
  var checkCta = $('#checkCta');
  if (checkCta) checkCta.addEventListener('click', function () {
    vulVraag(SOORTEN[gekozen].naam + ' namaken – foto’s van beide zijden volgen per e-mail');
  });

  /* ---------- Graveerwerk ---------- */
  var plaat = $('#plaat');
  var plaatTekst = $('#plaatTekst');
  var plaatPunt = $('#plaatPunt');
  var matKnoppen = $$('.mat__knop');
  var matHop = $('.mat__hop');
  var invoer = $('#gravInvoer');
  var materiaal = 'aluminium';
  var MAT_NAAM = { kunststof: 'Kunststof', aluminium: 'Aluminium', messing: 'Messing', plexiglas: 'Plexiglas' };

  function plaatsMatHop() {
    var on = $('.mat__knop[aria-checked="true"]');
    if (!on || !matHop) return;
    matHop.style.width = on.offsetWidth + 'px';
    matHop.style.height = on.offsetHeight + 'px';
    matHop.style.transform = 'translate(' + on.offsetLeft + 'px,' + on.offsetTop + 'px)';
  }
  function pasTekstIn() {
    plaatTekst.setAttribute('font-size', '96');
    var w = 0;
    try { w = plaatTekst.getComputedTextLength(); } catch (e) { w = 0; }
    if (w > 690) plaatTekst.setAttribute('font-size', String(Math.floor(96 * 690 / w)));
  }
  var graveerTween = null;
  function graveer() {
    if (!plaatTekst) return;
    pasTekstIn();
    if (!hasGsap || reduce) {
      plaatTekst.style.strokeDasharray = ''; plaatTekst.style.strokeDashoffset = ''; plaatTekst.style.fillOpacity = '1';
      return;
    }
    var bb; try { bb = plaatTekst.getBBox(); } catch (e) { bb = { x: 120, width: 560, y: 90, height: 90 }; }
    if (graveerTween) graveerTween.kill();
    var tl = window.gsap.timeline();
    tl.set(plaatTekst, { strokeDasharray: 2400, strokeDashoffset: 2400, fillOpacity: 0 })
      .set(plaatPunt, { attr: { cx: bb.x, cy: bb.y + bb.height * 0.62 }, opacity: 1 })
      .to(plaatTekst, { strokeDashoffset: 0, duration: 2.2, ease: 'power1.inOut' }, 0)
      .to(plaatPunt, { attr: { cx: bb.x + bb.width }, duration: 2.2, ease: 'power1.inOut' }, 0)
      .to(plaatPunt, { attr: { cy: bb.y + bb.height * 0.2 }, duration: 0.18, yoyo: true, repeat: 11, ease: 'sine.inOut' }, 0)
      .to(plaatTekst, { fillOpacity: 1, duration: 0.6, ease: 'power2.out' }, 1.9)
      .to(plaatPunt, { opacity: 0, duration: 0.3 }, 2.1);
    graveerTween = tl;
  }
  matKnoppen.forEach(function (k, i) {
    k.tabIndex = k.getAttribute('aria-checked') === 'true' ? 0 : -1;
    function kiesMat(focus) {
      materiaal = k.getAttribute('data-mat');
      matKnoppen.forEach(function (o) { var on = o === k; o.setAttribute('aria-checked', on ? 'true' : 'false'); o.tabIndex = on ? 0 : -1; });
      plaat.setAttribute('data-mat', materiaal);
      plaatsMatHop();
      if (focus) k.focus();
      graveer();
    }
    k.addEventListener('click', function () { kiesMat(false); });
    k.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = matKnoppen[(i + 1) % matKnoppen.length];
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = matKnoppen[(i - 1 + matKnoppen.length) % matKnoppen.length];
      if (n) { e.preventDefault(); n.click(); n.focus(); }
    });
  });
  var invoerTimer = 0;
  if (invoer) invoer.addEventListener('input', function () {
    plaatTekst.textContent = invoer.value.trim() || 'Naamplaatje';
    pasTekstIn();
    clearTimeout(invoerTimer);
    invoerTimer = setTimeout(graveer, 450);
  });
  var gravCta = $('#gravCta');
  if (gravCta) gravCta.addEventListener('click', function () {
    var t = (invoer && invoer.value.trim()) || 'Naamplaatje';
    vulVraag('Graveerwerk – materiaal: ' + MAT_NAAM[materiaal] + ' – tekst: “' + t + '”');
  });
  if ('IntersectionObserver' in window && plaat) {
    if (hasGsap && !reduce) window.gsap.set(plaatTekst, { fillOpacity: 0, strokeDasharray: 2400, strokeDashoffset: 2400 });
    var io = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { graveer(); io.disconnect(); }
    }, { threshold: 0.45 });
    io.observe(plaat);
  } else { graveer(); }

  /* ---------- Formular ---------- */
  var vorm = $('#vorm');
  var melding = $('#vormMelding');
  var geladen = Date.now();
  if (vorm) vorm.addEventListener('submit', function (e) {
    e.preventDefault();
    var naam = $('#f-naam'), tel = $('#f-tel'), mail = $('#f-mail');
    $$('.veld', vorm).forEach(function (v) { v.classList.remove('is-fout'); });
    var fout = [];
    if (!naam.value.trim()) { fout.push('uw naam'); naam.parentNode.classList.add('is-fout'); }
    var mailOk = !mail.value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim());
    if (!mailOk) { fout.push('een geldig e-mailadres'); mail.parentNode.classList.add('is-fout'); }
    if (!tel.value.trim() && !mail.value.trim()) { fout.push('een telefoonnummer of e-mailadres'); tel.parentNode.classList.add('is-fout'); mail.parentNode.classList.add('is-fout'); }
    if (!vraag.value.trim()) { fout.push('uw vraag'); vraag.parentNode.classList.add('is-fout'); }
    if (fout.length) { melding.textContent = 'Vul nog in: ' + fout.join(', ') + '.'; return; }
    if (Date.now() - geladen < 2500) { melding.textContent = 'Een moment, probeer het zo opnieuw.'; return; }
    var body = 'Naam: ' + naam.value.trim() + '\nTelefoon: ' + (tel.value.trim() || '–') + '\nE-mail: ' + (mail.value.trim() || '–') + '\n\n' + vraag.value.trim();
    var href = 'mailto:zutphen@adema-sleutelspecialist.nl?subject=' + encodeURIComponent('Vraag via de website – ' + naam.value.trim()) + '&body=' + encodeURIComponent(body);
    var knop = $('.btn-sent', vorm);
    knop.classList.add('is-sent');
    melding.textContent = 'Uw e-mailprogramma opent met uw bericht. Liever bellen? (053) 431 14 90.';
    window.location.href = href;
  });

  /* ---------- Openingstijden (Europe/Amsterdam) ---------- */
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var ROOSTER = {
    enschede: { 1: [540, 1050], 2: [540, 1050], 3: [540, 1050], 4: [540, 1050], 5: [540, 1050] },
    zutphen: { 1: [540, 1050], 2: [540, 1050], 3: [540, 1050], 4: [540, 1050], 5: [540, 1050], 6: [540, 750] }
  };
  function nuAmsterdam() {
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Amsterdam', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
    var dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
    return { dow: dow, min: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
  }
  function hhmm(m) { return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); }
  function status() {
    var nu = nuAmsterdam();
    $$('.vest').forEach(function (v) {
      var r = ROOSTER[v.getAttribute('data-vest')];
      var el = $('[data-status]', v);
      var vandaag = r[nu.dow];
      if (vandaag && nu.min >= vandaag[0] && nu.min < vandaag[1]) {
        el.textContent = 'Nu open · tot ' + hhmm(vandaag[1]);
        el.classList.add('is-open');
        return;
      }
      el.classList.remove('is-open');
      for (var d = 0; d < 8; d++) {
        var dag = (nu.dow + d) % 7, t = r[dag];
        if (t && (d > 0 || nu.min < t[0])) {
          var wanneer = d === 0 ? 'vandaag' : d === 1 ? 'morgen' : DAGEN[dag];
          el.textContent = 'Nu gesloten · weer open ' + wanneer + ' ' + hhmm(t[0]);
          return;
        }
      }
      el.textContent = 'Nu gesloten';
    });
  }
  status();
  setInterval(status, 60000);

  /* ---------- Fräsbahn: Fortschritt + Kapitelnavigation ---------- */
  var frees = $('#frees');
  var blank = $('#freesBlank');
  var rand = $('#freesRand');
  var freesKop = $('#freesKop');
  var tandenBox = $('#freesTanden');
  var belbalk = $('#belbalk');
  var contact = $('#contact');
  var HOOFDSTUK = [['sleutels', 'Sleutels'], ['sleutelcheck', 'Sleutelcheck'], ['sloten', 'Sloten'], ['kluizen', 'Kluizen'], ['autosleutels', 'Autosleutels'], ['graveren', 'Graveren'], ['buitendienst', 'Buitendienst']];
  var tanden = HOOFDSTUK.map(function (h) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'frees__tand';
    b.setAttribute('data-label', h[1]);
    b.setAttribute('aria-label', 'Naar ' + h[1]);
    tandenBox.appendChild(b);
    var t = { id: h[0], el: document.getElementById(h[0]), btn: b, x: 0, y: 0, cut: reduce ? 1 : 0, doel: reduce ? 1 : 0 };
    b.addEventListener('click', function () {
      window.scrollTo({ top: Math.ceil(paginaTop(t.el)) + 2, behavior: reduce ? 'auto' : 'smooth' });
    });
    return t;
  });
  var navLinks = $$('.kop__nav a[href^="#"]');
  var FW = 0, FH = 30, rand0 = 9, diepte = 14, maxScroll = 1;

  function paginaTop(el) { return el.getBoundingClientRect().top + window.pageYOffset; }
  function layoutFrees() {
    FW = window.innerWidth; FH = frees.offsetHeight || 30;
    rand0 = Math.round(FH * 0.3); diepte = Math.round(FH * 0.5);
    maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    var pad = 20;
    tanden.forEach(function (t) {
      t.y = clamp(paginaTop(t.el) - 2, 0, maxScroll);
      t.x = pad + (t.y / maxScroll) * (FW - pad * 2);
    });
    var gap = FW < 768 ? 50 : 44;
    for (var i = 1; i < tanden.length; i++) if (tanden[i].x - tanden[i - 1].x < gap) tanden[i].x = tanden[i - 1].x + gap;
    var last = tanden[tanden.length - 1].x, lim = FW - 28;
    if (last > lim) {
      var f = (lim - tanden[0].x) / (last - tanden[0].x);
      tanden.forEach(function (t) { t.x = tanden[0].x + (t.x - tanden[0].x) * f; });
    }
    tanden.forEach(function (t) { t.btn.style.left = t.x.toFixed(1) + 'px'; });
    tekenFrees();
    onScroll();
  }
  function tekenFrees() {
    var hw = Math.max(6, FH * 0.34);
    var prof = '';
    tanden.forEach(function (t) {
      var d = diepte * t.cut;
      prof += ' L' + (t.x - hw).toFixed(1) + ' ' + rand0 + ' L' + t.x.toFixed(1) + ' ' + (rand0 + d).toFixed(1) + ' L' + (t.x + hw).toFixed(1) + ' ' + rand0;
    });
    blank.setAttribute('d', 'M0 ' + FH + ' L0 ' + rand0 + prof + ' L' + FW + ' ' + rand0 + ' L' + FW + ' ' + FH + ' Z');
    rand.setAttribute('d', 'M0 ' + rand0 + prof + ' L' + FW + ' ' + rand0);
  }
  var snijTimer = 0;
  function onScroll() {
    var y = window.pageYOffset;
    var vh = window.innerHeight;
    /* Kopf */
    if (!menuOpen) kop.classList.toggle('is-vast', y > held.offsetHeight - kop.offsetHeight - 12);
    /* Fräskopf */
    var p = clamp(y / maxScroll, 0, 1);
    var kx = 20 + p * (FW - 40);
    freesKop.style.transform = 'translate3d(' + kx.toFixed(1) + 'px,' + (rand0 - 9) + 'px,0)';
    if (!reduce) {
      frees.classList.add('is-snijden');
      clearTimeout(snijTimer);
      snijTimer = setTimeout(function () { frees.classList.remove('is-snijden'); }, 160);
    }
    /* Zähne */
    var actief = null;
    tanden.forEach(function (t) {
      var doel = y >= t.y - 4 ? 1 : 0;
      if (doel) actief = t;
      if (reduce) return;
      if (doel !== t.doel) {
        t.doel = doel;
        if (hasGsap) window.gsap.to(t, { cut: doel, duration: doel ? 0.35 : 0.25, ease: doel ? 'back.out(1.4)' : 'power2.in', onUpdate: tekenFrees, overwrite: true });
        else { t.cut = doel; tekenFrees(); }
      }
    });
    navLinks.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      a.classList.toggle('is-actief', !!actief && actief.id === id);
    });
    /* Kontakt: Fräsbahn wird zum Ornament, Anrufleiste verschwindet über dem Formular */
    var cr = contact.getBoundingClientRect();
    var amEnde = cr.top < vh * 0.7;
    frees.classList.toggle('is-weg', amEnde);
    var belZicht = mqMobil.matches && y > held.offsetHeight * 0.85 && !amEnde;
    belbalk.classList.toggle('is-zichtbaar', belZicht);
    doc.style.setProperty('--frees-bottom', belZicht ? 'calc(58px + env(safe-area-inset-bottom))' : '0px');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { layoutFrees(); plaatsHop($('.chip[aria-checked="true"]'), null, hop); plaatsMatHop(); });
  if (mqMobil.addEventListener) mqMobil.addEventListener('change', function () { doc.style.setProperty('--belbalk-h', mqMobil.matches ? 'calc(58px + env(safe-area-inset-bottom))' : '0px'); });
  doc.style.setProperty('--belbalk-h', mqMobil.matches ? 'calc(58px + env(safe-area-inset-bottom))' : '0px');

  layoutFrees();
  plaatsHop($('.chip[aria-checked="true"]'), null, hop);
  plaatsMatHop();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { plaatsHop($('.chip[aria-checked="true"]'), null, hop); plaatsMatHop(); pasTekstIn(); layoutFrees(); });
  window.addEventListener('load', function () {
    if (hasGsap) window.ScrollTrigger.refresh();
    layoutFrees();
  });

  if (!motion) return;

  /* =====================================================================
     SCROLL-FILM
     ===================================================================== */
  var gsap = window.gsap, ST = window.ScrollTrigger;
  ST.addEventListener('refresh', layoutFrees);

  /* Schlüsselloch-Silhouette als Polygon (Kreis + Schaft), Mittelpunkt cx/cy */
  function sleutelgat(cx, cy, r) {
    var pts = [], ccy = cy - r * 0.35;
    var a1 = Math.acos(0.42), a2 = Math.PI - a1 - Math.PI * 2;
    var n = 36;
    for (var i = 0; i <= n; i++) {
      var a = a1 + (a2 - a1) * (i / n);
      pts.push([cx + r * Math.cos(a), ccy + r * Math.sin(a)]);
    }
    pts.push([cx - r * 0.72, ccy + r * 2.15]);
    pts.push([cx + r * 0.72, ccy + r * 2.15]);
    return 'polygon(' + pts.map(function (p) { return p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px'; }).join(',') + ')';
  }

  var BOUTEN = [[633, 197], [680, 222], [710, 275], [722, 346], [712, 415], [682, 470], [633, 495], [583, 478], [541, 418], [527, 341], [541, 262], [580, 208]]
    .map(function (b) { return [b[0] / 900, b[1] / 675]; });

  var mm = gsap.matchMedia();
  mm.add({ desk: '(min-width: 900px)', mob: '(max-width: 899px)' }, function (ctx) {
    var desk = ctx.conditions.desk, mob = ctx.conditions.mob;

    /* K1 → K2: Video wird gerahmt, die Schlüsselwand schiebt sich darüber */
    gsap.timeline({ scrollTrigger: { trigger: '.sleutels', start: 'top bottom', end: 'top top', scrub: true } })
      .to('.held__frame', { scale: 0.92, ease: 'none' }, 0)
      .to('.held__copy', { yPercent: -10, opacity: 0.25, ease: 'none' }, 0);

    /* K2 Sleutels */
    var items = $$('.kinetiek li');
    if (desk) {
      var t2 = gsap.timeline({ scrollTrigger: { trigger: '.sleutels__track', start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } });
      gsap.set('.sleutels__media', { clipPath: 'inset(0% 0% 0% 0%)' });
      t2.fromTo('.sleutels__media img', { scale: 1.14, xPercent: 2.5, yPercent: -2.5 }, { scale: 1, xPercent: 0, yPercent: 0, ease: 'none', duration: 10 }, 0)
        .fromTo('.sleutels__licht', { top: '-12%', autoAlpha: 0 }, { top: '-6%', autoAlpha: 1, duration: 0.4 }, 0);
      items.forEach(function (li, i) {
        t2.from(li, { x: function () { return window.innerWidth * 0.42; }, autoAlpha: 0, duration: 1, ease: 'power3.out' }, 0.35 + i * 0.95)
          .to('.sleutels__licht', { top: (8 + i * 15) + '%', duration: 0.95, ease: 'power2.inOut' }, 0.35 + i * 0.95);
      });
      ['.sleutels__zeldzaam', '.sleutels__acc', '.sleutels__copy .pen'].forEach(function (sel, i) {
        t2.fromTo(sel, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: 'power3.out' }, 6.2 + i * 0.25);
      });
      t2.to('.sleutels__licht', { autoAlpha: 0, duration: 0.5 }, 6.6)
        .to('.sleutels__media', { clipPath: 'inset(43% 0% 43% 0%)', ease: 'expo.inOut', duration: 2 }, 7.8)
        .to({}, { duration: 0.4 });
    } else {
      gsap.fromTo('.sleutels__media img', { scale: 1.16 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.sleutels', start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.fromTo('.sleutels__licht', { top: '-15%', autoAlpha: 1 }, { top: '95%', ease: 'none', scrollTrigger: { trigger: '.kinetiek', start: 'top 85%', end: 'bottom 45%', scrub: true } });
      items.forEach(function (li) {
        gsap.from(li, { x: 56, autoAlpha: 0, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 94%', end: 'top 74%', scrub: 0.6 } });
      });
    }

    /* K3 Sleutelcheck: Schlüssel zeichnet sich, steckt sich beim Verlassen ins Schloss */
    var sleutelLijnen = $$('.sleutel .sleutel__kop, .sleutel .sleutel__gat, .sleutel .sleutel__baard');
    gsap.fromTo(sleutelLijnen, { strokeDasharray: '1 1', strokeDashoffset: 1 }, {
      strokeDashoffset: 0, duration: 1.4, stagger: 0.15, ease: 'power2.inOut',
      scrollTrigger: { trigger: '.check', start: 'top 72%', once: true },
      onComplete: function () { gsap.set(sleutelLijnen, { clearProps: 'strokeDasharray,strokeDashoffset' }); }
    });
    if (desk) {
      gsap.to('.sleutel', { rotation: 90, x: function () { return window.innerWidth * 0.55; }, ease: 'power2.in', transformOrigin: '85% 50%',
        scrollTrigger: { trigger: '.check', start: 'bottom 88%', end: 'bottom 15%', scrub: true, invalidateOnRefresh: true } });
    }

    /* K4 → K5 Sleutelgat-Fahrt */
    var sStage = $('.slot__stage');
    var cil = $('.slot__cil');
    var kluis = $('.slot__kluis');
    var kluisImg = $('.slot__kluis img');
    var kluisTekst = $('.slot__tekst--kluizen');
    var bouten = $$('.bouten i');
    var vonk = $('.slot__vonk');
    var wis = $('.slot__wis');
    var G = {};
    function geomSlot() {
      var W = sStage.clientWidth, H = sStage.clientHeight;
      G.W = W; G.H = H;
      var c = cover(2304, 1728, W, H, 0.5, 0.5);
      G.K = { x: c.ox + 0.541 * c.dw, y: c.oy + 0.519 * c.dh };
      var fp = focusPos(2304, 1728, W, H, 0.694, 0.511);
      kluisImg.style.objectPosition = (fp.px * 100).toFixed(2) + '% ' + (fp.py * 100).toFixed(2) + '%';
      var k = cover(2304, 1728, W, H, fp.px, fp.py);
      G.D = { x: k.ox + 0.694 * k.dw, y: k.oy + 0.511 * k.dh };
      G.S = clamp(1.9 / c.s, 2.4, 5.2);
      G.r0 = 0.016 * c.dw * G.S;
      G.rMax = Math.hypot(W, H) * 1.15;
      G.lift = 0;
      if (mob) {
        var paneelTop = H - kluisTekst.offsetHeight;
        var hdr = kop.offsetHeight;
        G.lift = Math.min(0, (hdr + paneelTop) / 2 - G.D.y);
      }
      bouten.forEach(function (b, i) {
        b.style.left = (k.ox + BOUTEN[i][0] * k.dw).toFixed(1) + 'px';
        b.style.top = (k.oy + BOUTEN[i][1] * k.dh).toFixed(1) + 'px';
      });
      G.laatste = { x: k.ox + BOUTEN[11][0] * k.dw, y: k.oy + BOUTEN[11][1] * k.dh };
      gat.r = 0; gat.apply();
      ring.r = 0; ring.apply();
    }
    var gat = { r: 0, apply: function () { kluis.style.clipPath = gat.r < 0.5 ? 'polygon(0 0,0 0,0 0)' : sleutelgat(G.D.x, G.D.y, gat.r); } };
    var ring = { r: 0, apply: function () { wis.style.clipPath = 'circle(' + ring.r.toFixed(1) + 'px at ' + G.D.x.toFixed(1) + 'px ' + (G.D.y + G.lift).toFixed(1) + 'px)'; } };
    geomSlot();
    ST.addEventListener('refreshInit', geomSlot);

    if (desk) gsap.set(kluisTekst, { yPercent: -50 });
    var t4 = gsap.timeline({ scrollTrigger: { trigger: '.slot__track', start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } });
    t4.set(cil, { transformOrigin: '0 0' }, 0)
      .to('.slot__tekst--sloten', { y: -40, autoAlpha: 0, duration: 0.8, ease: 'power2.in' }, 1.9)
      .to('.slot__schaduw', { autoAlpha: 0, duration: 1 }, 1.9)
      .fromTo(cil, { x: 0, y: 0, scale: 1 }, {
        x: function () { return G.D.x - G.S * G.K.x; }, y: function () { return G.D.y - G.S * G.K.y; }, scale: function () { return G.S; },
        duration: 3, ease: 'power2.inOut'
      }, 1.2)
      .fromTo(gat, { r: 0 }, { r: function () { return G.rMax; }, duration: 2, ease: 'power3.in', onUpdate: gat.apply }, 3.7)
      .to(cil, { filter: 'brightness(0.55)', duration: 1.6, ease: 'none' }, 3.8);
    if (desk) {
      t4.fromTo(kluisTekst, { x: -70, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 1, ease: 'power3.out' }, 5.7);
    } else {
      t4.fromTo(kluis, { y: 0 }, { y: function () { return G.lift; }, duration: 1, ease: 'power2.inOut' }, 5.6)
        .fromTo(kluisTekst, { yPercent: 100 }, { yPercent: 0, duration: 1, ease: 'power3.out' }, 5.8);
    }
    t4.fromTo(bouten, { autoAlpha: 0, scale: 0.3 }, { autoAlpha: 1, scale: 1, stagger: 0.18, duration: 0.35, ease: 'back.out(2)' }, 6.1)
      .fromTo(vonk, { x: function () { return G.laatste.x; }, y: function () { return G.laatste.y + G.lift; }, autoAlpha: 0 },
        { x: function () { return G.W * 0.5; }, y: function () { return G.H - 12; }, autoAlpha: 1, duration: 0.6, ease: 'power2.in' }, 8.4)
      .to(vonk, { autoAlpha: 0, duration: 0.15 }, 9.0)
      .fromTo(ring, { r: 0 }, { r: function () { return G.rMax; }, duration: 1.3, ease: 'power2.inOut', onUpdate: ring.apply }, 8.8)
      .to({}, { duration: 2.6 });

    /* K6 Autosleutels: Bahn faltet sich zum Klappschlüssel */
    var klapLijnen = $$('.klap .klap__lijn, .klap .klap__groef');
    var gordijn = $('.auto__gordijn');
    gsap.fromTo('.auto__stage', { y: function () { return -0.42 * window.innerHeight; } }, { y: 0, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: '.auto', start: 'top 112%', end: 'top top', scrub: true, invalidateOnRefresh: true } });
    var t6 = gsap.timeline({ scrollTrigger: { trigger: '.auto__track', start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } });
    t6.fromTo('.auto__tekst > *', { y: 28 }, { y: 0, stagger: 0.15, duration: 0.7, ease: 'power3.out' }, 0)
      .fromTo('.klap__rail', { strokeDasharray: '1 1', strokeDashoffset: 0 }, { strokeDashoffset: -1, duration: 1.2, ease: 'none' }, 0.1)
      .fromTo(klapLijnen, { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.8, stagger: 0.12, ease: 'power1.inOut' }, 0.2)
      .fromTo('.klap__chip, .klap__chiptxt', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, 1.9)
      .fromTo('.klap__baard', { rotation: -178 }, { rotation: 0, svgOrigin: '300 160', duration: 1.8, ease: 'back.out(1.3)' }, 2.4)
      .fromTo(gordijn, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power2.inOut' }, 4.9)
      .fromTo('.auto__gordijn span', { y: 0 }, { y: function () { return gordijn.clientHeight - 2; }, duration: 1.2, ease: 'power2.inOut' }, 4.9)
      .to({}, { duration: 3.9 });

    /* K7 Graveerwerk: Schild kippt beim Verlassen nach hinten weg */
    gsap.fromTo('.plaat', { rotationX: 0, y: 0 }, { rotationX: 48, y: -24, scale: 0.94, ease: 'none',
      scrollTrigger: { trigger: '.grav', start: 'bottom 75%', end: 'bottom top', scrub: true } });

    /* K8 Buitendienst: Schlüssel ins Türschloss, Tür öffnet sich zum Kontakt */
    var oStage = $('.ort__stage');
    var scene = $('.ort__scene');
    var oImg = $('.ort__img');
    var lampen = $$('.ort__lamp');
    var oSleutel = $('.ort__sleutel');
    var open = $('.ort__open');
    var oTekst = $('.ort__tekst');
    var O = {};
    function geomOrt() {
      var W = oStage.clientWidth, H = oStage.clientHeight;
      O.W = W; O.H = H;
      var fp = mob ? focusPos(2560, 1440, W, H, 0.69, 0.5) : { px: 0.5, py: 0.5 };
      oImg.style.objectPosition = (fp.px * 100).toFixed(2) + '% ' + (fp.py * 100).toFixed(2) + '%';
      var o = cover(2560, 1440, W, H, fp.px, fp.py);
      var P = function (fx, fy) { return { x: o.ox + fx * o.dw, y: o.oy + fy * o.dh }; };
      var tl = P(0.633, 0.29), br = P(0.75, 0.772);
      O.C = { x: (tl.x + br.x) / 2, y: (tl.y + br.y) / 2 };
      O.S = mob ? 1.12 : 1.2;
      var sc = function (p) { return { x: O.C.x + (p.x - O.C.x) * O.S, y: O.C.y + (p.y - O.C.y) * O.S }; };
      var a = sc(tl), b = sc(br);
      O.deur = { l: a.x, t: a.y, r: b.x, b: b.y };
      var slot = P(0.65, 0.56);
      var l1 = P(0.481, 0.405), l2 = P(0.976, 0.346);
      lampen[0].style.left = l1.x + 'px'; lampen[0].style.top = l1.y + 'px';
      lampen[1].style.left = l2.x + 'px'; lampen[1].style.top = l2.y + 'px';
      var kw = oSleutel.clientWidth || 140;
      var kh = kw * 0.3;
      oSleutel.style.left = (slot.x - kw * 0.987).toFixed(1) + 'px';
      oSleutel.style.top = (slot.y - kh / 2).toFixed(1) + 'px';
      scene.style.transformOrigin = O.C.x.toFixed(1) + 'px ' + O.C.y.toFixed(1) + 'px';
      deur.o = 0; deur.e = 0; deur.apply();
    }
    var deur = {
      o: 0, e: 0,
      apply: function () {
        var d = O.deur; if (!d) return;
        var l = d.r - (d.r - d.l) * deur.o;
        var top = d.t, right = O.W - d.r, bottom = O.H - d.b, left = l;
        if (deur.o <= 0.001) { left = d.r; }
        var k = 1 - deur.e;
        open.style.clipPath = 'inset(' + (top * k).toFixed(1) + 'px ' + (right * k).toFixed(1) + 'px ' + (bottom * k).toFixed(1) + 'px ' + (left * k).toFixed(1) + 'px)';
      }
    };
    geomOrt();
    ST.addEventListener('refreshInit', geomOrt);

    var t8 = gsap.timeline({ scrollTrigger: { trigger: '.ort__track', start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } });
    t8.fromTo(scene, { scale: 1 }, { scale: function () { return O.S; }, duration: 2.2, ease: 'none' }, 0);
    if (mob) t8.to(oTekst, { y: 70, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, 1.4);
    t8.fromTo(oSleutel, { y: function () { return O.H * 0.7; }, rotation: -90, autoAlpha: 0 },
      { y: 0, rotation: -90, autoAlpha: 1, duration: 1.3, ease: 'power3.out' }, 1.7)
      .to(oSleutel, { rotation: -180, duration: 0.7, ease: 'back.inOut(1.6)' }, 3.0)
      .fromTo(lampen, { autoAlpha: 0 }, { autoAlpha: 0.95, duration: 0.8, ease: 'power1.out' }, 3.0);
    if (desk) t8.to(oTekst, { x: -40, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, 3.6);
    t8.fromTo(deur, { o: 0 }, { o: 1, duration: 0.8, ease: 'power2.inOut', onUpdate: deur.apply }, 3.7)
      .fromTo(deur, { e: 0 }, { e: 1, duration: 1.0, ease: 'expo.in', onUpdate: deur.apply, immediateRender: false }, 4.5)
      .to({}, { duration: 4.5 });

    /* K9 Kontakt */
    gsap.fromTo('.contact__ornament path', { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut',
      scrollTrigger: { trigger: '.contact', start: 'top 80%', once: true } });
    gsap.from('.vorm .veld, .vorm__acties', { y: 26, autoAlpha: 0, stagger: 0.06, duration: 0.6, ease: 'power3.out',
      scrollTrigger: { trigger: '.vorm', start: 'top 88%', once: true } });

    return function () {
      ST.removeEventListener('refreshInit', geomSlot);
      ST.removeEventListener('refreshInit', geomOrt);
      kluis.style.clipPath = ''; wis.style.clipPath = ''; open.style.clipPath = '';
    };
  });
})();

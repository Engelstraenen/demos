/* Clínica Veterinaria Vera Valdebebas – main.js */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMobile = function () { return window.matchMedia('(max-width: 767px)').matches; };
  window.__px = window.__px || { cruz: 0, anillo: 0, reduce: reduce };

  /* ---------------- Servicios (Texte aus der Originalseite) ---------------- */
  var SVC = [
    { n: 'Planes de Salud', t: 'Los planes de salud que ofrecemos están basados en la medicina preventiva con unas condiciones económicas muy interesantes, porque nos preocupa la salud de vuestras mascotas.', c: { beats: 3, amp: 34, t: 10 } },
    { n: 'Medicina Preventiva', t: 'Un completo programa de medicina preventiva para mantener a tu mascota en unas óptimas condiciones de salud: vacunaciones y desparasitaciones, programas nutricionales con dietas específicas de alta calidad y seguimiento especial del animal geriátrico con controles periódicos para adelantarse a la aparición de enfermedades.', c: { beats: 3, amp: 22, t: 8 } },
    { n: 'Medicina Interna', t: 'Especialidades como Oncología, Endocrinología, Neurología, Gastroenterología, Urología, Hematología y Neumología forman parte del Servicio de Medicina Interna.', c: { beats: 4, amp: 40, t: 12 } },
    { n: 'Medicina Neonatos', t: 'Ofrecemos atención del neonato durante el parto o cesárea. La exploración es individual y, a la vez, se realizan las maniobras de reanimación o estimulación.', c: { beats: 6, amp: 26, t: 6 } },
    { n: 'Medicina Geriátricos', t: 'Sin duda, las mejoras en las atenciones médico veterinarias, las pautas alimenticias y los cuidados higiénicos han incrementado las expectativas de vida media de nuestras mascotas.', c: { beats: 2, amp: 30, t: 14 } },
    { n: 'Diagnóstico por Imagen', t: 'La radiología es el método más común y más utilizado de diagnóstico por imagen de perros, gatos y pequeños animales.', c: { beats: 3, amp: 46, t: 6, sq: true } },
    { n: 'Odontología', t: 'Hacemos chequeos dentales tanto de mascotas adultas como de cachorros. Los cachorros suelen tener problemas con la caída de los dientes de leche y los animales mayores, problemas de gingivitis y periodontitis.', c: { beats: 4, amp: 28, t: 10 } },
    { n: 'Oftalmología', t: 'En nuestra clínica damos servicio de oftalmología tanto en las consultas como en las cirugías.', c: { beats: 5, amp: 16, t: 4 } },
    { n: 'Dermatología', t: 'Picores, heridas que no curan, alopecias que aparecen de repente. Estos síntomas son uno de los motivos más frecuentes de consulta y muchas veces están vinculados a otras enfermedades. Haciendo adecuadas pruebas dermatológicas diagnosticamos el problema.', c: { beats: 4, amp: 30, t: 10, jit: true } },
    { n: 'Cirugía Traumatológica y Ortopédica', t: 'La Clínica Veterinaria Vera Valdebebas dispone de un Servicio Externo de Traumatología, contando con un equipo de prestigiosos colaboradores.', c: { beats: 3, amp: 50, t: 14 } },
    { n: 'Cirugía Tejidos Blandos', t: 'Cirugía de tejidos blandos: orales, gastrointestinales, del aparato genital… y cirugías preventivas: castraciones, esterilizaciones, etc.', c: { beats: 3, amp: 56, t: 16, dbl: true } },
    { n: 'Servicio de animales Exóticos', t: 'Ofrecemos servicio de animales exóticos con una persona especializada en ello.', c: { beats: 7, amp: 18, t: 5 } },
    { n: 'Peluquería', t: 'Ofrecemos servicio de peluquería para perros, gatos y conejos las tardes de los lunes, miércoles y viernes. Con cita previa.', c: { beats: 3, amp: 20, t: 18 } }
  ];

  function ecg(p) {
    var W = 600, Y = 70, seg = W / p.beats, d = 'M0 ' + Y, x = 0;
    for (var i = 0; i < p.beats; i++) {
      var s = i * seg, k = seg / 100;
      var a = p.amp * (p.jit ? (i % 2 ? .75 : 1.05) : 1);
      d += ' H' + (s + 18 * k).toFixed(1);
      d += ' Q' + (s + 24 * k).toFixed(1) + ' ' + (Y - 7) + ' ' + (s + 30 * k).toFixed(1) + ' ' + Y;
      d += ' H' + (s + 38 * k).toFixed(1);
      if (p.sq) {
        d += ' V' + (Y - a) + ' H' + (s + 46 * k).toFixed(1) + ' V' + (Y + a * .4) + ' H' + (s + 52 * k).toFixed(1) + ' V' + Y;
      } else {
        d += ' L' + (s + 41 * k).toFixed(1) + ' ' + (Y + 6) + ' L' + (s + 45 * k).toFixed(1) + ' ' + (Y - a) + ' L' + (s + 49 * k).toFixed(1) + ' ' + (Y + a * .45) + ' L' + (s + 52 * k).toFixed(1) + ' ' + Y;
        if (p.dbl) d += ' L' + (s + 55 * k).toFixed(1) + ' ' + (Y - a * .8) + ' L' + (s + 59 * k).toFixed(1) + ' ' + (Y + a * .35) + ' L' + (s + 62 * k).toFixed(1) + ' ' + Y;
      }
      d += ' H' + (s + 66 * k).toFixed(1);
      d += ' Q' + (s + 74 * k).toFixed(1) + ' ' + (Y - p.t) + ' ' + (s + 82 * k).toFixed(1) + ' ' + Y;
      x = s + seg;
      d += ' H' + x.toFixed(1);
    }
    return d;
  }

  /* ---------------- Wähler ---------------- */
  var list = $('#srvList'), acc = $('#acc');
  var mName = $('#mName'), mText = $('#mText'), mIdx = $('#mIdx'), mCurve = $('#mCurve'), mNote = $('#mNote'), mCita = $('#mCita');
  var state = { animal: '', svc: 0, locked: false };

  SVC.forEach(function (s, i) {
    var li = document.createElement('li');
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = s.n; b.dataset.i = i;
    b.addEventListener('click', function () { state.locked = true; setSvc(i); });
    li.appendChild(b); list.appendChild(li);
    var det = document.createElement('details');
    det.innerHTML = '<summary><span></span><i aria-hidden="true"></i></summary><p></p>';
    det.querySelector('summary span').textContent = s.n;
    det.querySelector('p').textContent = s.t;
    acc.appendChild(det);
  });

  function setSvc(i) {
    if (i === state.svc && mText.textContent) return;
    state.svc = i;
    var s = SVC[i];
    mName.textContent = s.n;
    mText.textContent = s.t;
    mIdx.textContent = String(i + 1).padStart(2, '0') + ' / 13';
    mCurve.setAttribute('d', ecg(s.c));
    if (!reduce && mCurve.getTotalLength) {
      var L = mCurve.getTotalLength();
      mCurve.style.transition = 'none';
      mCurve.style.strokeDasharray = L; mCurve.style.strokeDashoffset = L;
      mCurve.getBoundingClientRect();
      mCurve.style.transition = 'stroke-dashoffset .9s cubic-bezier(.22,1,.36,1)';
      mCurve.style.strokeDashoffset = 0;
    }
    $$('button', list).forEach(function (b) { b.classList.toggle('is-on', +b.dataset.i === i); });
    updateNote();
  }
  function updateNote() {
    var a = state.animal, s = SVC[state.svc];
    var notes = [];
    if (a === 'Exótico' && state.svc !== 11) notes.push('Para exóticos contamos además con una persona especializada: Servicio de animales Exóticos.');
    if (state.svc === 12 && a === 'Exótico') notes.push('La peluquería es para perros, gatos y conejos.');
    mNote.hidden = !notes.length; mNote.textContent = notes.join(' ');
    var motivo = (a ? a + ' – ' : '') + s.n;
    mCita.dataset.cita = motivo;
  }
  setSvc(0);

  // Tier-Auswahl mit Selection hop
  var hop = $('[data-hop="animal"]'), ind = $('.hop__ind', hop);
  function moveHop(btn) {
    if (!btn) { ind.style.opacity = 0; return; }
    ind.style.opacity = 1;
    ind.style.width = btn.offsetWidth + 'px';
    ind.style.transform = 'translateX(' + (btn.offsetLeft - 5) + 'px)';
  }
  $$('.chip', hop).forEach(function (c) {
    c.addEventListener('click', function () {
      var on = c.getAttribute('aria-pressed') !== 'true';
      $$('.chip', hop).forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
      state.animal = on ? c.dataset.animal : '';
      moveHop(on ? c : null);
      var pel = $('[data-peluqueria]');
      pel.disabled = state.animal === 'Exótico';
      if (pel.disabled && pel.getAttribute('aria-pressed') === 'true') pel.setAttribute('aria-pressed', 'false');
      if (state.animal === 'Exótico' && !state.locked) { state.locked = true; setSvc(11); }
      updateNote();
    });
  });
  window.addEventListener('resize', function () { moveHop($('.chip[aria-pressed="true"]', hop)); });
  $$('.cn').forEach(function (b) {
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () {
      $$('.cn').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      state.locked = true;
      setSvc(+b.dataset.svc);
      if (isMobile()) $('#monitor').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
  });

  /* ---------------- Formular vorbelegen ---------------- */
  var motivo = $('#motivo');
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-cita]');
    if (!a) return;
    var v = a.dataset.cita;
    if (v && motivo) motivo.value = v + (motivo.value && motivo.value.indexOf(v) === -1 ? '' : '') ;
  });

  /* ---------------- Kopfzeile ---------------- */
  var hd = $('#hd'), darkSecs = $$('.hero, .sec--dark');
  function onScrollHd() {
    var y = window.scrollY;
    hd.classList.toggle('is-small', y > 80);
    var probe = (parseInt(getComputedStyle(hd).height, 10) || 64) / 2;
    var dark = darkSecs.some(function (s) { var r = s.getBoundingClientRect(); return r.top <= probe && r.bottom >= probe; });
    hd.classList.toggle('on-dark', dark);
  }
  window.addEventListener('scroll', onScrollHd, { passive: true });
  onScrollHd();

  // Drawer
  var mb = $('#menuBtn'), dr = $('#drawer');
  function setMenu(open) {
    mb.setAttribute('aria-expanded', open); mb.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    dr.classList.toggle('is-open', open); dr.setAttribute('aria-hidden', !open);
    document.body.classList.toggle('menu-open', open);
  }
  mb.addEventListener('click', function () { setMenu(mb.getAttribute('aria-expanded') !== 'true'); });
  $$('a', dr).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* ---------------- Hero-Film ---------------- */
  var v = $('#heroVideo'), pb = $('#heroPlay');
  if (v) {
    var mob = isMobile() && !window.matchMedia('(orientation: landscape) and (max-height: 500px)').matches;
    v.poster = mob ? 'assets/img/hero-mobil-poster.jpg' : 'assets/img/hero-desktop-poster.jpg';
    v.src = mob ? 'assets/video/hero-mobil.mp4' : 'assets/video/hero-desktop.mp4';
    v.muted = true;
    var setBtn = function (paused) { pb.setAttribute('aria-pressed', paused ? 'true' : 'false'); pb.setAttribute('aria-label', paused ? 'Reproducir vídeo' : 'Pausar vídeo'); };
    v.addEventListener('playing', function () { v.classList.add('is-playing'); setBtn(false); });
    v.addEventListener('pause', function () { setBtn(true); });
    var tryPlay = function () { var p = v.play(); if (p && p.catch) p.catch(function () { setBtn(true); }); };
    tryPlay();
    pb.addEventListener('click', function () { if (v.paused) tryPlay(); else v.pause(); });
    document.addEventListener('touchstart', function once() { if (v.paused && pb.getAttribute('data-user') !== '1') tryPlay(); document.removeEventListener('touchstart', once); }, { passive: true });
    pb.addEventListener('click', function () { pb.setAttribute('data-user', '1'); });
  }

  /* ---------------- Öffnungszeiten live ---------------- */
  var HOURS = { 0: [], 1: [[600, 840], [960, 1200]], 2: [[600, 840], [960, 1200]], 3: [[600, 1020]], 4: [[600, 840], [960, 1200]], 5: [[600, 1020]], 6: [[600, 840]] };
  var DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  window.__px.hours = HOURS;
  function madridNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[o.weekday];
      return { d: wd, m: (+o.hour % 24) * 60 + (+o.minute), hh: o.hour, mm: o.minute };
    } catch (e) { var n = new Date(); return { d: n.getDay(), m: n.getHours() * 60 + n.getMinutes(), hh: String(n.getHours()).padStart(2, '0'), mm: String(n.getMinutes()).padStart(2, '0') }; }
  }
  var fmt = function (m) { return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  function status() {
    var n = madridNow(), today = HOURS[n.d], open = null, nextToday = null;
    today.forEach(function (r) { if (n.m >= r[0] && n.m < r[1]) open = r; else if (n.m < r[0] && !nextToday) nextToday = r; });
    var short, long, isOpen = !!open;
    if (open) { short = 'Abierto ahora'; long = 'Hoy hasta las ' + fmt(open[1]) + ' h'; }
    else if (nextToday) { short = 'Cerrado ahora'; long = 'Abrimos hoy a las ' + fmt(nextToday[0]) + ' h'; }
    else {
      var d = n.d, k = 0;
      do { d = (d + 1) % 7; k++; } while (!HOURS[d].length && k < 8);
      short = 'Cerrado ahora'; long = 'Abrimos ' + (k === 1 ? 'mañana' : 'el ' + DAYS[d]) + ' a las ' + fmt(HOURS[d][0][0]) + ' h';
    }
    $$('[data-status-short]').forEach(function (e) { e.textContent = short; });
    $$('[data-status-long]').forEach(function (e) { e.textContent = long; });
    $$('.dot').forEach(function (e) { e.classList.toggle('is-closed', !isOpen); });
    $$('#times > div').forEach(function (r) { r.classList.toggle('is-today', r.dataset.days.split(',').indexOf(String(n.d)) > -1); });
    $$('[data-clock]').forEach(function (e) { e.textContent = n.hh + ':' + n.mm; });
    window.__px.today = n.d;
  }
  status(); setInterval(status, 30000);

  /* ---------------- Mobil-Leiste ---------------- */
  var mbar = $('#mbar'), hero = $('#inicio'), cita = $('#cita');
  function onScrollBar() {
    var hb = hero.getBoundingClientRect().bottom, ct = cita.getBoundingClientRect().top;
    mbar.classList.toggle('is-on', hb < 80 && ct > window.innerHeight * .55);
  }
  window.addEventListener('scroll', onScrollBar, { passive: true }); onScrollBar();

  /* ---------------- Tilt (Lift and tilt) ---------------- */
  $$('[data-tilt]').forEach(function (el) {
    var img = $('img', el);
    if (reduce) return;
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      img.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg'); img.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg');
    });
    el.addEventListener('pointerleave', function () { img.style.setProperty('--ry', '0deg'); img.style.setProperty('--rx', '0deg'); });
  });
  if (!reduce && 'DeviceOrientationEvent' in window && isMobile()) {
    window.addEventListener('deviceorientation', function (e) {
      if (e.gamma == null) return;
      var g = Math.max(-20, Math.min(20, e.gamma)), b = Math.max(-20, Math.min(20, (e.beta || 45) - 45));
      window.__px.tilt = { x: g / 20, y: b / 20 };
      $$('[data-tilt] img').forEach(function (img) { img.style.setProperty('--ry', (g * .4).toFixed(2) + 'deg'); img.style.setProperty('--rx', (-b * .3).toFixed(2) + 'deg'); });
    }, { passive: true });
  }
  window.addEventListener('pointermove', function (e) { window.__px.ptr = { x: e.clientX / window.innerWidth - .5, y: e.clientY / window.innerHeight - .5 }; }, { passive: true });

  // Glas-Spotlight
  $$('.btn--glass').forEach(function (b) {
    b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.setProperty('--mx', (e.clientX - r.left) + 'px'); b.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  });

  /* ---------------- GPS kopieren ---------------- */
  var cb = $('#copyGps');
  cb.addEventListener('click', function () {
    var t = '40.496633, -3.612213';
    var done = function () { cb.classList.add('is-done'); cb.firstChild.textContent = '✓ Copiado'; setTimeout(function () { cb.classList.remove('is-done'); cb.firstChild.textContent = 'Copiar'; }, 2200); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, done);
    else { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); done(); }
  });

  /* ---------------- Formular (mailto) ---------------- */
  var form = $('#form'), err = $('#formErr'), send = $('#sendBtn');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    if (!f.nombre.value.trim() || !f.telefono.value.trim() || !f.motivo.value.trim()) { err.hidden = false; (f.nombre.value.trim() ? (f.telefono.value.trim() ? f.motivo : f.telefono) : f.nombre).focus(); return; }
    err.hidden = true;
    var body = 'Nombre: ' + f.nombre.value + '\nTeléfono: ' + f.telefono.value + '\nCorreo: ' + f.correo.value + '\n\n¿En qué podemos ayudarte?\n' + f.motivo.value;
    var href = 'mailto:clinicaveterinariavaldebebas@gmail.com?subject=' + encodeURIComponent('Solicitud de cita – ' + f.nombre.value) + '&body=' + encodeURIComponent(body);
    send.classList.add('is-sent');
    setTimeout(function () { window.location.href = href; }, 650);
  });

  /* ---------------- Cookie-Hinweis ---------------- */
  var ck = $('#cookie');
  var ckWanted = true;
  try { ckWanted = !localStorage.getItem('vvck'); } catch (e) {}
  if (ckWanted) {
    ck.hidden = false; ck.classList.add('is-hidden');
    var showCk = function () { if (window.scrollY > window.innerHeight * .7) { ck.classList.remove('is-hidden'); window.removeEventListener('scroll', showCk); } };
    window.addEventListener('scroll', showCk, { passive: true }); showCk();
  }
  $$('button', ck).forEach(function (b) { b.addEventListener('click', function () { try { localStorage.setItem('vvck', b.dataset.ck); } catch (e) {} ck.hidden = true; }); });

  /* ---------------- Scrollytelling (GSAP) ---------------- */
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  function dash(path) { var L = path.getTotalLength(); path.style.strokeDasharray = L; path.style.strokeDashoffset = L; return L; }

  if (reduce) {
    // statisch: alles sichtbar, Wähler ohne Auto-Blättern
    return;
  }

  // K1 Hero: Zoom + Pulslinie
  var hp = $('#heroPulse');
  dash(hp);
  gsap.to(hp, { strokeDashoffset: hp.getTotalLength() * .45, duration: 1.6, delay: .5, ease: 'power2.out' });
  gsap.timeline({ scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom top', scrub: .6 } })
    .to(hp, { strokeDashoffset: 0, ease: 'none' }, 0)
    .to('.hero__media', { scale: 1.08, filter: 'brightness(.6)', ease: 'none' }, 0)
    .to('.hero__content', { y: -60, opacity: .2, ease: 'none' }, 0);

  var mm = gsap.matchMedia();

  // K2 – 3D-Kreuz (Pin per sticky)
  mm.add('(min-width: 768px)', function () {
    var tl = gsap.timeline({ scrollTrigger: { trigger: '.track--nos', start: 'top top', end: 'bottom bottom', scrub: .6, onUpdate: function (s) { window.__px.cruz = s.progress; } } });
    gsap.from('.nos__text .ov, .nos__text .h2, .nos__text .lead', { y: 40, opacity: 0, stagger: .1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.track--nos', start: 'top 65%' } });
    tl.from('.kin span', { xPercent: 110, stagger: .16, duration: .3, ease: 'power3.out' }, .05)
      .from('.nos__text .pen', { opacity: 0, y: 20, duration: .15 }, .5)
      .to('.nos__3d', { scale: 1.5, opacity: 0, duration: .22, ease: 'power2.in' }, .78);
  });
  mm.add('(max-width: 767px)', function () {
    ScrollTrigger.create({ trigger: '.nos', start: 'top bottom', end: 'bottom top', onUpdate: function (s) { window.__px.cruz = s.progress * .8; } });
    gsap.from('.kin span', { xPercent: 100, stagger: .12, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.kin', start: 'top 85%' } });
  });

  // K3 – Wähler: Scroll blättert die 13 Leistungen
  mm.add('(min-width: 768px)', function () {
    ScrollTrigger.create({
      trigger: '.track--srv', start: 'top top', end: 'bottom bottom',
      onUpdate: function (s) { if (state.locked) return; var i = Math.min(12, Math.floor(s.progress * 13)); setSvc(i); }
    });
    gsap.from('.srv__pick, .srv__body', { y: 50, opacity: 0, stagger: .1, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.track--srv', start: 'top 70%' } });
  });

  // K4 – OP-Szene + Wow (Licht flutet)
  mm.add('(min-width: 0px)', function () {
    var sts = $$('.qx__st');
    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: '.track--qx', start: 'top top', end: 'bottom bottom', scrub: .7,
        onUpdate: function (s) {
          var p = s.progress, idx = p < .3 ? 0 : (p < .58 ? 1 : 2);
          sts.forEach(function (el, i) { el.classList.toggle('is-on', i === idx && p < .9); });
        }
      }
    });
    tl.fromTo('.qx__img--a', { scale: 1.02, xPercent: 0 }, { scale: 1.14, xPercent: -4, ease: 'none', duration: .45 }, 0)
      .fromTo('.qx__fg', { xPercent: 0 }, { xPercent: 10, ease: 'none', duration: .45 }, 0)
      .to('.qx__l2', { opacity: 1, duration: .1, ease: 'none' }, .3)
      .fromTo('.qx__img--b', { scale: 1.0 }, { scale: 1.5, transformOrigin: '54% 68%', ease: 'power1.in', duration: .6 }, .3)
      .to('.qx__head', { opacity: 0, y: -30, duration: .1 }, .62)
      .to('.qx__shade', { opacity: .3, duration: .2 }, .7)
      .to('.qx__bloom', { opacity: 1, scale: 4, duration: .08, ease: 'none' }, .8)
      .to('.qx__bloom', { scale: function () { return Math.hypot(window.innerWidth, window.innerHeight) / 7; }, duration: .14, ease: 'power2.in' }, .86);
  });

  // K5 – Karte steigt aus dem Licht
  gsap.from('.tilt', { y: 120, scale: .9, opacity: 0, rotateX: 12, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.hosp', start: 'top 80%' } });
  gsap.from('.hosp__text > *', { y: 34, opacity: 0, stagger: .1, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.hosp__text', start: 'top 80%' } });
  var fl = $('.flatline path'); dash(fl);
  gsap.to(fl, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.hosp', start: 'center center', end: 'bottom top', scrub: .5 } });

  // K6 – Lebenslinie horizontal
  mm.add('(min-width: 768px)', function () {
    var rail = $('#vidaRail'), vp = $('#vidaPath'), n = $('#vidaN'), svg = $('.vida__line');
    var build = function () {
      var inner = $('.vida__inner'), W = inner.offsetWidth, Y = 110, d = 'M0 ' + Y;
      $$('.vst').forEach(function (st, i) {
        var x = st.offsetLeft + (st.classList.contains('vst--end') ? 0 : 6) + 40, a = [70, 55, 62, 80, 50][i] || 40;
        if (st.classList.contains('vst--end')) { d += ' H' + (x - 30) + ' L' + (x - 14) + ' ' + (Y - 18) + ' L' + x + ' ' + Y; return; }
        d += ' H' + (x - 30) + ' L' + (x - 22) + ' ' + (Y + 8) + ' L' + (x - 12) + ' ' + (Y - a) + ' L' + x + ' ' + (Y + a * .45) + ' L' + (x + 10) + ' ' + Y;
      });
      d += ' H' + W;
      svg.setAttribute('viewBox', '0 0 ' + W + ' 150'); vp.setAttribute('d', d);
      return dash(vp);
    };
    build();
    ScrollTrigger.addEventListener('refreshInit', build);
    var dist = function () { return Math.max(0, rail.scrollWidth - window.innerWidth); };
    var tl = gsap.timeline({ scrollTrigger: { trigger: '.track--vida', start: 'top top', end: 'bottom bottom', scrub: .6, invalidateOnRefresh: true,
      onUpdate: function (s) { n.textContent = '0' + Math.min(5, 1 + Math.floor(s.progress * 5.2)); } } });
    tl.to(rail, { x: function () { return -dist(); }, ease: 'none', duration: 1 }, 0)
      .to(vp, { strokeDashoffset: 0, ease: 'none', duration: 1 }, 0);
    $$('.vst__n').forEach(function (h, i) {
      tl.from(h, { y: 30, color: 'rgba(168,51,107,.05)', duration: .1 }, Math.max(0, i * .17 - .06));
    });
    return function () { gsap.set(rail, { clearProps: 'transform' }); };
  });
  mm.add('(max-width: 767px)', function () {
    $$('.vst').forEach(function (el) { gsap.from(el, { x: -24, opacity: 0, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } }); });
  });

  // K7 – Square fill der Nachmittage
  var cells = $$('.week__row i.on');
  cells.forEach(function (c) { c.style.setProperty('--fill', 0); });
  ScrollTrigger.create({ trigger: '.week', start: 'top 75%', once: true, onEnter: function () {
    cells.forEach(function (c, i) { gsap.to(c, { '--fill': 1, duration: .7, delay: i * .25, ease: 'power3.out' }); });
  } });
  gsap.from('.week__row', { x: 30, opacity: 0, stagger: .05, duration: .6, ease: 'power2.out', scrollTrigger: { trigger: '.week', start: 'top 80%' } });

  // K8 – Wochenring + Route
  ScrollTrigger.create({ trigger: '.hor', start: 'top bottom', end: 'center center', scrub: true, onUpdate: function (s) { window.__px.anillo = s.progress; } });
  var rp = $('#routePath'); dash(rp);
  gsap.to(rp, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.route', start: 'top 80%', end: 'bottom 60%', scrub: .5 } });
  $$('.route__stops li').forEach(function (li) {
    gsap.from($('.sign', li), { y: 16, rotate: -14, scale: .6, opacity: 0, duration: .6, ease: 'back.out(2.2)', scrollTrigger: { trigger: li, start: 'top 82%' } });
  });
  gsap.from('.times > div', { y: 24, opacity: 0, stagger: .08, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '.times', start: 'top 82%' } });

  // K9 – Bereiche fahren ein, Unterstreichung wandert
  var areas = $$('.job__areas li');
  areas.forEach(function (li) {
    gsap.from($('span', li), { xPercent: li.dataset.dir === 'l' ? -60 : 60, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 88%' } });
  });
  ScrollTrigger.create({ trigger: '.job__areas', start: 'top 70%', end: 'bottom 30%', onUpdate: function (s) {
    var i = Math.min(areas.length - 1, Math.floor(s.progress * areas.length));
    areas.forEach(function (a, k) { a.classList.toggle('is-on', k === i); });
  } });

  // K10 – Linie läuft ins Formular
  var ci = $('.cita__in path'); dash(ci);
  gsap.to(ci, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.cita', start: 'top 90%', end: 'top 30%', scrub: .5 } });
  gsap.from('.form > *', { y: 26, opacity: 0, stagger: .06, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '.form', start: 'top 82%' } });
  var ff = $('.ft__flat path'); dash(ff);
  gsap.to(ff, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', scrollTrigger: { trigger: '.ft', start: 'top 90%' } });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();

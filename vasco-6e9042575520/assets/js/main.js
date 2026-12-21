/* Vasco Motor, S.A. · "El círculo" · Demo-Entwurf PROJEKT EX */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var mqMobile = window.matchMedia('(max-width: 767px)');
  var reduce = root.classList.contains('rm');
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (!hasGsap) { root.classList.add('rm'); reduce = true; }

  /* ---------- Hilfen ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function map(v, a, b) { return clamp((v - a) / (b - a), 0, 1); }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpLog(a, b, t) { return Math.exp(lerp(Math.log(a), Math.log(b), t)); }
  function isMobile() { return mqMobile.matches; }

  /* Bildkoordinaten (Anteile der Fotobreite/-höhe), gemessen am Original */
  var IMG = { w: 3402, h: 2256 };               // Labor, Block und Turbos haben dasselbe Format
  var GAUGE = { x: 0.834, y: 0.202, r: 0.0175 }; // zweites Manometer von links am großen Prüfstand
  var GAUGES = { x: 0.862, y: 0.205 };           // Mitte der vier Manometer
  var BENCH = { x: 0.82, y: 0.46 };              // großer Prüfstand
  var BORE = { x: 0.566, y: 0.286, r: 0.049 };   // mittlere Zylinderbohrung, mittlerer Block
  var INLET = { x: 0.722, y: 0.335 };            // Verdichtereinlass rechter Turbo
  var TURBOS = [
    { x: 0.0288, y: 0.0426, w: 0.3645, h: 0.6489, dx: -1, dy: -0.6, k: 1.0 },
    { x: 0.1867, y: 0.2522, w: 0.4586, h: 0.6658, dx: 0, dy: 1, k: 0.8 },
    { x: 0.5353, y: 0.0647, w: 0.4089, h: 0.5625, dx: 1, dy: -0.5, k: 1.2 }
  ];

  function rectIn(el, stage) {
    var r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
    return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
  }
  function fitScale(region) { return Math.min(region.w / IMG.w, region.h / IMG.h); }
  /* Kamera: Bildpunkt (fx,fy) liegt bei (px,py) der Bühne, Maßstab s */
  function place(img, st) {
    var tx = st.px - st.fx * IMG.w * st.s;
    var ty = st.py - st.fy * IMG.h * st.s;
    img.style.transform = 'translate3d(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px,0) scale(' + st.s.toFixed(5) + ')';
  }
  function mix(a, b, t) {
    return { fx: lerp(a.fx, b.fx, t), fy: lerp(a.fy, b.fy, t), s: lerpLog(a.s, b.s, t), px: lerp(a.px, b.px, t), py: lerp(a.py, b.py, t) };
  }
  function keyframes(list, p) {
    for (var i = 1; i < list.length; i++) {
      if (p <= list[i].t || i === list.length - 1) {
        var a = list[i - 1], b = list[i];
        return mix(a.st, b.st, ease(map(p, a.t, b.t)));
      }
    }
    return list[0].st;
  }
  function ringR(stage) { return clamp(Math.min(stage.w, stage.h) * 0.09, 46, 82); }
  function setRing(svg, c, cx, cy, r, draw, op) {
    c.setAttribute('cx', cx.toFixed(1)); c.setAttribute('cy', cy.toFixed(1)); c.setAttribute('r', Math.max(r, 0.1).toFixed(1));
    c.style.strokeDashoffset = (1 - draw).toFixed(3);
    c.style.opacity = op.toFixed(3);
  }
  $$('.cam, .turbo').forEach(function (img) { img.style.width = img.classList.contains('turbo') ? '' : IMG.w + 'px'; });

  /* ---------- K1 Hero-Film ---------- */
  var video = $('.hero__video');
  var pp = $('.playpause');
  if (video) {
    var file = mqMobile.matches ? 'assets/video/hero-mobil.mp4' : 'assets/video/hero-desktop.mp4';
    video.muted = true;
    video.setAttribute('muted', '');
    video.poster = mqMobile.matches ? 'assets/img/hero-mobil-poster.jpg' : 'assets/img/hero-desktop-poster.jpg';
    video.src = file;
    var setState = function (playing) {
      pp.setAttribute('data-state', playing ? 'play' : 'pause');
      pp.setAttribute('aria-label', playing ? 'Pausar el vídeo' : 'Reproducir el vídeo');
    };
    var tryPlay = function () {
      var pr = video.play();
      if (pr && pr.catch) pr.catch(function () { setState(false); });
    };
    video.addEventListener('playing', function () { video.classList.add('is-ready'); setState(true); });
    video.addEventListener('pause', function () { setState(false); });
    tryPlay();
    pp.addEventListener('click', function () {
      if (video.paused) { tryPlay(); } else { video.pause(); }
    });
    var firstTouch = function () { if (video.paused && pp.getAttribute('data-user') !== 'off') tryPlay(); };
    pp.addEventListener('click', function () { pp.setAttribute('data-user', video.paused ? 'off' : 'on'); });
    window.addEventListener('touchstart', firstTouch, { once: true, passive: true });
  }

  /* ---------- Menü ---------- */
  var menuBtn = $('.top__menu'), menu = $('#menu');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    $('.top__menu-l').textContent = open ? 'Cerrar' : 'Menú';
    if (open) { menu.hidden = false; var f = $('a', menu); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 60); }
    else { setTimeout(function () { if (!root.classList.contains('menu-open')) menu.hidden = true; }, 600); }
    document.body.style.overflow = open ? 'hidden' : '';
  }
  menuBtn.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); }
  });

  /* ---------- K6 Wähler „¿Qué pieza es?" ---------- */
  var DATA = {
    'Motor completo': [
      'Rectificación de cilindros', 'Rectificación de cigüeñal', 'Rectificación de base de bloque', 'Verificación de bielas',
      'Alineación de bielas y montaje de pistones', 'Verificación de bancada', 'Comprobación a presión de culata',
      'Rectificación de base de culata', 'Rectificación de válvulas', 'Rectificación de asiento de válvulas',
      'Cambio de guía de válvulas', 'Reglaje de válvulas',
      'Materiales sustituidos: Pistones · Juego de casquillos de biela, bancada y axiales · Juego de juntas de motor · Retenes de motor · Refrigerador de aceite · Kit de distribución · Bomba de agua'
    ],
    'Culata': [
      'Comprobación a presión de culata', 'Rectificación de base de culata', 'Rectificación de válvulas',
      'Rectificación de asiento de válvulas', 'Cambio de guía de válvulas', 'Reglaje de válvulas'
    ],
    'Inyectores y bombas': [
      'Comprobación, calibración y reparación de todo tipo de inyectores y bombas.',
      'Equipos de diagnosis y bancos de pruebas especializados.',
      'Verificar el correcto funcionamiento de cada componente, detectar posibles averías y efectuar su reparación o ajuste con la máxima precisión.'
    ],
    'Turbo': [
      'Verificar, regular y reparar turbos de forma precisa y eficiente.',
      'Venta de una amplia gama de turbos nuevos y recambios de primeras marcas.'
    ],
    'Recambios': [
      'Para todas las marcas y aplicaciones: automoción, marino e industrial.',
      'Pistones', 'Segmentos', 'Cojinetes de cigüeñal', 'Válvulas', 'Guías', 'Árboles de levas', 'Taqués',
      'Juntas de motor', 'Junta de culata', 'Tornillos de culata'
    ],
    'Pieza gripada en mis instalaciones': [
      'Extracción de calentadores gripados o rotos', 'Extracción de inyectores gripados',
      'Extracción de tornillos rotos', 'Reparación de roscas'
    ]
  };
  var WAY = {
    'Recogedla vosotros': 'Recogida y entrega diaria con vehículos propios.',
    'La llevo al taller': 'Parque empresarial Arbuio, Pabellón 30 · Alonsotegi – 48810 (Bizkaia).',
    'Venid con el coche taller': 'Coche taller: nos desplazamos hasta sus instalaciones para realizar reparaciones especializadas.'
  };
  var choice = { pieza: '', camino: '' };
  var pick = $('.pick'), resList = $('.result__list'), resEmpty = $('.result__empty'),
      resWay = $('.result__way'), resSum = $('.result__sum'), resGo = $('.result__go');

  function summary() { return [choice.pieza, choice.camino].filter(Boolean).join(' · '); }
  function renderResult() {
    resList.innerHTML = '';
    var items = DATA[choice.pieza] || [];
    items.forEach(function (t, i) {
      var li = document.createElement('li');
      li.textContent = t;
      li.style.animationDelay = (i * 0.04) + 's';
      resList.appendChild(li);
    });
    resEmpty.hidden = !!choice.pieza;
    resWay.textContent = WAY[choice.camino] || '';
    resSum.textContent = choice.pieza ? 'Consulta: ' + summary() : '';
    resGo.disabled = !choice.pieza;
    pick.classList.toggle('has-1', !!choice.pieza);
  }
  function setChoice(group, value) {
    choice[group] = value;
    $$('.chips[data-group="' + group + '"] .chip').forEach(function (c) {
      var on = c.getAttribute('data-v') === value;
      c.setAttribute('aria-checked', on ? 'true' : 'false');
      c.tabIndex = on ? 0 : -1;
    });
    var g = $('.chips[data-group="' + group + '"]');
    if (!value) { var first = $('.chip', g); if (first) first.tabIndex = 0; }
    renderResult();
  }
  $$('.chips').forEach(function (g) {
    var group = g.getAttribute('data-group');
    var chips = $$('.chip', g);
    chips.forEach(function (c, i) {
      c.tabIndex = i === 0 ? 0 : -1;
      c.addEventListener('click', function () { setChoice(group, c.getAttribute('data-v')); });
      c.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = chips[(i + 1) % chips.length];
        if (k === 'ArrowLeft' || k === 'ArrowUp') n = chips[(i - 1 + chips.length) % chips.length];
        if (k === 'Home') n = chips[0];
        if (k === 'End') n = chips[chips.length - 1];
        if (n) { e.preventDefault(); n.focus(); setChoice(group, n.getAttribute('data-v')); }
      });
    });
  });
  function sizeRod() {
    var labels = $$('.pick__label'), rod = $('.pick__rod');
    if (labels.length < 2 || !rod) return;
    var a = labels[0].getBoundingClientRect(), b = labels[1].getBoundingClientRect(), p = pick.getBoundingClientRect();
    rod.style.top = (a.bottom - p.top) + 'px';
    rod.style.height = Math.max(0, b.top - a.bottom) + 'px';
  }
  sizeRod();
  window.addEventListener('resize', sizeRod);
  renderResult();

  var msg = $('#f-msg'), nombre = $('#f-nombre');
  resGo.addEventListener('click', function () {
    if (!choice.pieza) return;
    var line = 'Consulta: ' + summary();
    var cur = msg.value.replace(/^Consulta: .*\n?/, '');
    msg.value = line + '\n' + cur;
    $('#contacto').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { nombre.focus({ preventScroll: true }); }, reduce ? 0 : 700);
  });
  /* Vorbelegung aus den Kapitel-CTAs */
  $$('[data-pieza]').forEach(function (a) {
    a.addEventListener('click', function () {
      setChoice('pieza', a.getAttribute('data-pieza'));
      if (a.hasAttribute('data-camino')) setChoice('camino', a.getAttribute('data-camino'));
    });
  });

  /* ---------- K8 Formular (mailto) ---------- */
  var form = $('#form'), err = $('.form__err');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = nombre.value.trim(), t = $('#f-tel').value.trim(), m = $('#f-mail').value.trim(), q = msg.value.trim();
    var miss = [];
    if (!n) miss.push('Nombre');
    if (!t && !m) miss.push('Teléfono o correo electrónico');
    if (!q) miss.push('¿Qué necesitas?');
    if (m && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) miss.push('Correo electrónico válido');
    if (miss.length) { err.textContent = 'Falta: ' + miss.join(', ') + '.'; return; }
    err.textContent = '';
    var body = 'Nombre: ' + n + '\nTeléfono: ' + (t || '–') + '\nCorreo electrónico: ' + (m || '–') + '\n\n' + q;
    window.location.href = 'mailto:info@vascomotor.com?subject=' + encodeURIComponent('Consulta web') + '&body=' + encodeURIComponent(body);
  });

  /* ---------- Horario: heutige Zeile ---------- */
  (function () {
    var d = new Date(), day = d.getDay(), mon = d.getMonth(), key = null;
    if (day >= 1 && day <= 5) {
      if (mon === 6 || mon === 7) key = 'ja';
      else key = day === 5 ? 'v' : 'lj';
    }
    if (key) { var tr = $('.horario tr[data-h="' + key + '"]'); if (tr) tr.classList.add('hoy'); }
  })();

  /* ---------- Mobil-Leiste + Pleuel-Leiste ---------- */
  var mbar = $('.mbar'), pleuel = $('.pleuel'), hero = $('.hero');
  var formVisible = false, footVisible = false;
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (x.target === form) formVisible = x.isIntersecting;
        if (x.target.classList.contains('foot')) footVisible = x.isIntersecting;
      });
      chrome();
    }, { threshold: 0 });
    io.observe(form); io.observe($('.foot'));
  }
  var stops = $$('.pleuel__stops a');
  var stopSecs = stops.map(function (a) { return document.getElementById(a.getAttribute('data-stop')); });
  stops.forEach(function (a, i) { a.parentNode.style.top = (i / (stops.length - 1) * 180) + 'px'; });
  var dot = $('.pleuel__dot');
  function chrome() {
    var y = window.scrollY, vh = window.innerHeight;
    var past = y > hero.offsetHeight * 0.75;
    mbar.classList.toggle('on', past && !formVisible && !footVisible);
    pleuel.classList.toggle('on', past);
    var tops = stopSecs.map(function (s) { return s.getBoundingClientRect().top + y; });
    var probe = y + vh * 0.5, idx = 0;
    for (var i = 0; i < tops.length; i++) if (probe >= tops[i]) idx = i;
    var a = tops[0], b = tops[tops.length - 1];
    var prog = clamp((probe - a) / (b - a), 0, 1);
    dot.style.top = (prog * 180) + 'px';
    stops.forEach(function (s, i) { s.classList.toggle('is-on', i === idx && past); });
  }
  window.addEventListener('scroll', chrome, { passive: true });
  window.addEventListener('resize', chrome);
  chrome();

  /* ======================================================================
     Szenen
     ====================================================================== */
  var scenes = [];

  /* ---- K2 Laboratorio diesel → Wow: del manómetro al cilindro ---- */
  (function () {
    var sec = $('#diesel'), stage = $('.stage', sec), layer = $('.layer', sec), cam = $('.cam', layer),
        iris = $('.iris', sec), irisCam = $('.cam', iris), svg = $('.ring', sec), ring = $('.ring__c', svg),
        frame = $('.frame', sec), panel = $('.panel', sec), steps = $$('.step', sec), sws = $$('.sw', sec),
        cta = $('.sw-cta', sec);
    var L = {};
    function layout() {
      var r = stage.getBoundingClientRect();
      L.W = r.width; L.H = r.height;
      L.region = rectIn(frame, stage);
      L.R = ringR({ w: L.W, h: L.H });
      L.fit = fitScale(L.region);
      L.cx = L.region.x + L.region.w / 2; L.cy = L.region.y + L.region.h / 2;
      L.sGauge = L.R / (GAUGE.r * 1.12 * IMG.w);
      L.sBore = L.R / (BORE.r * IMG.w);
      L.diag = Math.sqrt(L.W * L.W + L.H * L.H) / 2 + 30;
      var mob = isMobile();
      L.kf = [
        { t: 0, st: { fx: 0.5, fy: 0.5, s: L.fit, px: L.cx, py: L.cy } },
        { t: 0.16, st: { fx: 0.5, fy: 0.5, s: L.fit * 1.04, px: L.cx, py: L.cy } },
        { t: 0.42, st: { fx: BENCH.x, fy: BENCH.y, s: L.fit * (mob ? 2.4 : 1.9), px: L.cx, py: L.cy } },
        { t: 0.66, st: { fx: GAUGES.x, fy: GAUGES.y, s: L.fit * (mob ? 4.2 : 3.4), px: L.cx, py: L.cy } },
        { t: 0.86, st: { fx: GAUGE.x, fy: GAUGE.y, s: L.sGauge, px: L.W / 2, py: L.H / 2 } },
        { t: 1, st: { fx: GAUGE.x, fy: GAUGE.y, s: L.sGauge * 1.4, px: L.W / 2, py: L.H / 2 } }
      ];
      svg.setAttribute('viewBox', '0 0 ' + L.W + ' ' + L.H);
      place(irisCam, { fx: BORE.x, fy: BORE.y, s: L.sBore, px: L.W / 2, py: L.H / 2 });
    }
    function render(p, still) {
      if (!L.kf) layout();
      var mob = isMobile();
      if (still) { place(cam, L.kf[0].st); layer.style.clipPath = ''; panel.style.opacity = ''; return; }
      var st = keyframes(L.kf, p);
      place(cam, st);
      /* Bild bleibt im eigenen Feld, bis die Erklärung ausgeblendet ist */
      var c = ease(map(p, 0.7, 0.84)), g = L.region;
      if (mob) {
        layer.style.clipPath = c >= 1 ? 'none' : 'inset(' + lerp(g.y, 0, c).toFixed(1) + 'px 0 ' + lerp(L.H - g.y - g.h, 0, c).toFixed(1) + 'px 0)';
      } else {
        layer.style.clipPath = c >= 1 ? 'none' : 'inset(' + lerp(g.y, 0, c).toFixed(1) + 'px ' + lerp(L.W - g.x - g.w, 0, c).toFixed(1) + 'px ' + lerp(L.H - g.y - g.h, 0, c).toFixed(1) + 'px ' + lerp(g.x, 0, c).toFixed(1) + 'px round ' + lerp(0, 0, c) + 'px)';
      }
      /* Schritte */
      var marks = [0.03, 0.2, 0.4, 0.56];
      if (mob) {
        var a = p < marks[1] ? 0 : p < marks[2] ? 1 : p < marks[3] ? 2 : 3;
        sws.forEach(function (el, i) { el.classList.toggle('on', i === a); el.style.opacity = ''; el.style.transform = ''; });
        steps.forEach(function (el) { el.style.setProperty('--l', 1); });
      } else {
        steps.forEach(function (el, i) {
          var t = map(p, marks[i], marks[i] + 0.07);
          el.style.opacity = t.toFixed(3);
          el.style.transform = 'translateY(' + ((1 - t) * 14).toFixed(1) + 'px)';
          el.style.setProperty('--l', ease(map(p, marks[i] + 0.02, marks[i] + 0.12)).toFixed(3));
        });
        var tc = map(p, marks[3], marks[3] + 0.07);
        cta.style.opacity = tc.toFixed(3);
        cta.style.transform = 'translateY(' + ((1 - tc) * 14).toFixed(1) + 'px)';
      }
      panel.style.opacity = (1 - map(p, 0.72, 0.79)).toFixed(3);
      panel.style.visibility = p > 0.8 ? 'hidden' : 'visible';
      /* Roter Ring um das Manometer */
      var gx = st.px + (GAUGE.x - st.fx) * IMG.w * st.s, gy = st.py + (GAUGE.y - st.fy) * IMG.h * st.s;
      var gr = GAUGE.r * 1.12 * IMG.w * st.s;
      var draw = ease(map(p, 0.6, 0.72));
      var irisT = map(p, 0.86, 0.985);
      var r = p < 0.86 ? gr : L.R;
      if (p >= 0.93) {
        var o = map(p, 0.93, 1);
        r = L.R * (1 + 0.02 * Math.sin(Math.PI * Math.min(o * 1.6, 1)) * (1 - o));
      }
      setRing(svg, ring, p < 0.86 ? gx : L.W / 2, p < 0.86 ? gy : L.H / 2, r, draw, draw > 0 ? 1 : 0);
      /* Iris: im Manometer erscheint die Zylinderbohrung */
      if (p >= 0.855) {
        iris.classList.add('on');
        var ir = lerp(L.R, L.diag, ease(irisT));
        iris.style.clipPath = 'circle(' + ir.toFixed(1) + 'px at 50% 50%)';
      } else {
        iris.classList.remove('on');
      }
    }
    scenes.push({ sec: sec, layout: layout, render: render, pin: true });
  })();

  /* ---- K3 Rectificado: Rückzug von der Bohrung, Hoja de trabajo ---- */
  (function () {
    var sec = $('#rectificado'), stage = $('.stage', sec), cam = $('.cam', sec), svg = $('.ring', sec), ring = $('.ring__c', svg),
        frame = $('.frame', sec), panel = $('.panel', sec), hoja = $('.hoja', sec), win = $('.hoja__win', sec),
        list = $('.hoja__list', sec), items = $$('.hoja__list li', sec), mat = $('.mat', sec), matItems = $$('.mat__row span', sec),
        cta = $('.panel > .btn', sec);
    var L = {};
    function layout() {
      var r = stage.getBoundingClientRect();
      L.W = r.width; L.H = r.height;
      L.region = rectIn(frame, stage);
      L.R = ringR({ w: L.W, h: L.H });
      L.fit = fitScale(L.region);
      L.cx = L.region.x + L.region.w / 2; L.cy = L.region.y + L.region.h / 2;
      L.sBore = L.R / (BORE.r * IMG.w);
      L.kf = [
        { t: 0, st: { fx: BORE.x, fy: BORE.y, s: L.sBore, px: L.W / 2, py: L.H / 2 } },
        { t: 0.24, st: { fx: 0.5, fy: 0.5, s: L.fit, px: L.cx, py: L.cy } },
        { t: 0.85, st: { fx: 0.5, fy: 0.5, s: L.fit * 1.035, px: L.cx, py: L.cy } },
        { t: 1, st: { fx: 0.5, fy: 0.5, s: L.fit * 1.05, px: L.cx, py: L.cy } }
      ];
      svg.setAttribute('viewBox', '0 0 ' + L.W + ' ' + L.H);
    }
    function scrollList(k) {
      var wh = win.clientHeight, lh = list.scrollHeight;
      if (lh <= wh) { list.style.transform = ''; return; }
      var it = items[clamp(k, 0, items.length - 1)];
      var off = clamp(it.offsetTop - wh * 0.35, 0, lh - wh);
      list.style.transform = 'translateY(' + (-off).toFixed(1) + 'px)';
    }
    function render(p, still) {
      if (!L.kf) layout();
      if (still) {
        place(cam, L.kf[1].st);
        items.forEach(function (li) { li.classList.add('done'); li.classList.remove('cur'); });
        list.style.transform = ''; return;
      }
      var st = keyframes(L.kf, p);
      place(cam, st);
      var rr = BORE.r * IMG.w * st.s;
      var bx = st.px + (BORE.x - st.fx) * IMG.w * st.s, by = st.py + (BORE.y - st.fy) * IMG.h * st.s;
      setRing(svg, ring, bx, by, rr, 1, 1 - map(p, 0.04, 0.16));
      panel.style.opacity = map(p, 0.16, 0.26).toFixed(3);
      panel.style.visibility = p < 0.15 ? 'hidden' : 'visible';
      var k = Math.floor(map(p, 0.27, 0.8) * 12.999) - (p < 0.27 ? 1 : 0);
      items.forEach(function (li, i) {
        li.classList.toggle('done', i < k || p >= 0.8);
        li.classList.toggle('cur', i === k && p < 0.8);
      });
      scrollList(k);
      var hm = map(p, 0.8, 0.86), mm = map(p, 0.84, 0.92);
      hoja.style.opacity = (1 - hm).toFixed(3);
      hoja.style.visibility = hm >= 1 ? 'hidden' : 'visible';
      mat.style.opacity = mm > 0 ? '1' : '0';
      mat.style.visibility = mm > 0 ? 'visible' : 'hidden';
      matItems.forEach(function (s, i) {
        var t = ease(map(p, 0.84 + i * 0.01, 0.88 + i * 0.01));
        s.style.opacity = t.toFixed(3);
        s.style.transform = 'translateY(' + ((1 - t) * -28).toFixed(1) + 'px)';
      });
      if (cta) cta.style.opacity = '';
    }
    scenes.push({ sec: sec, layout: layout, render: render, pin: true });
  })();

  /* ---- K4 Turbos: Farbflut aus dem Einlass, Verben, Wischkante ---- */
  (function () {
    var sec = $('#turbos'), stage = $('.stage', sec), flood = $('.flood', sec), frame = $('.frame', sec), panel = $('.panel', sec),
        turbos = $$('.turbo', sec), verbs = $$('.verb', sec), wipe = $('.wipe', sec), line = $('.wipe__line', sec),
        word = $('.wipe__w', sec);
    var L = {};
    function layout() {
      var r = stage.getBoundingClientRect();
      L.W = r.width; L.H = r.height;
      L.region = rectIn(frame, stage);
      L.s = fitScale(L.region);
      L.cw = IMG.w * L.s; L.ch = IMG.h * L.s;
      L.ox = L.region.x + (L.region.w - L.cw) / 2; L.oy = L.region.y + (L.region.h - L.ch) / 2;
      turbos.forEach(function (img, i) { img.style.width = (TURBOS[i].w * L.cw).toFixed(1) + 'px'; });
      var t3 = TURBOS[2];
      L.inlet = { x: L.ox + INLET.x * L.cw + t3.dx * 0.1 * L.cw * t3.k, y: L.oy + INLET.y * L.ch + t3.dy * 0.1 * L.cw * t3.k };
      var dx = Math.max(L.inlet.x, L.W - L.inlet.x), dy = Math.max(L.inlet.y, L.H - L.inlet.y);
      L.full = Math.sqrt(dx * dx + dy * dy) + 20;
    }
    function render(p, still) {
      if (!L.W) layout();
      var near = still ? 1 : ease(map(p, 0.08, 0.72));
      var out = still ? 0 : ease(map(p, 0.84, 0.97));
      turbos.forEach(function (img, i) {
        var t = TURBOS[i];
        var d = (1 - near) * 0.1 * L.cw * t.k;
        var x = L.ox + t.x * L.cw + t.dx * d + (t.dx || 0) * out * L.W * 0.7;
        var y = L.oy + t.y * L.ch + t.dy * d + (t.dx === 0 ? out * L.H * 0.9 : 0);
        img.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      });
      if (still) { flood.style.clipPath = 'none'; verbs.forEach(function (v) { v.classList.add('on'); }); return; }
      var fr = lerp(6, L.full, ease(map(p, 0, 0.14)));
      flood.style.clipPath = p >= 0.14 ? 'none' : 'circle(' + fr.toFixed(1) + 'px at ' + L.inlet.x.toFixed(1) + 'px ' + L.inlet.y.toFixed(1) + 'px)';
      panel.style.opacity = (map(p, 0.1, 0.18) * (1 - map(p, 0.84, 0.89))).toFixed(3);
      var a = p < 0.38 ? 0 : p < 0.6 ? 1 : 2;
      verbs.forEach(function (v, i) { v.classList.toggle('on', i === a); });
      var w = map(p, 0.86, 0.97);
      wipe.style.clipPath = 'inset(0 0 ' + ((1 - w) * 100).toFixed(2) + '% 0)';
      line.style.opacity = w > 0 && w < 1 ? '1' : '0';
      line.style.transform = 'translateY(' + (w * L.H).toFixed(1) + 'px)';
      word.style.transform = 'scale(' + lerp(1, 1.28, ease(map(p, 0.9, 1))).toFixed(3) + ')';
    }
    scenes.push({ sec: sec, layout: layout, render: render, pin: true });
  })();

  /* ---- K5 Recambios: waagerechte Fahrt ---- */
  (function () {
    var sec = $('#recambios'), stage = $('.stage', sec), row = $('.rail__row', sec), words = $$('.word', sec);
    var L = {};
    function layout() {
      L.W = stage.getBoundingClientRect().width;
      row.style.transform = '';
      var first = words[0].getBoundingClientRect(), last = words[words.length - 1].getBoundingClientRect(), rr = row.getBoundingClientRect();
      L.start = (first.left - rr.left) + first.width / 2 - L.W / 2;
      L.end = (last.left - rr.left) + last.width / 2 - L.W / 2;
      L.start = Math.min(L.start, 0);
    }
    function render(p, still) {
      if (L.W === undefined) layout();
      if (still) { row.style.transform = ''; words.forEach(function (w) { w.classList.add('on'); }); return; }
      var t = map(p, 0.04, 0.9);
      var x = -lerp(L.start, L.end, t);
      row.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
      var mid = L.W / 2, best = -1, bd = 1e9;
      words.forEach(function (w, i) {
        var r = w.getBoundingClientRect();
        var c = r.left + (r.width - parseFloat(getComputedStyle(w).paddingRight || 0)) / 2;
        var d = Math.abs(c - mid);
        if (d < bd) { bd = d; best = i; }
        var dd = Math.abs(r.right - mid);
        w.style.setProperty('--p', (1 + 0.4 * Math.max(0, 1 - dd / 140)).toFixed(3));
      });
      words.forEach(function (w, i) { w.classList.toggle('on', i === best); });
      stage.classList.toggle('is-white', p > 0.93);
    }
    scenes.push({ sec: sec, layout: layout, render: render, pin: true });
  })();

  /* ---------- Szenen verdrahten ---------- */
  function renderStill() {
    scenes.forEach(function (s) { s.layout(); s.render(1, true); });
  }

  if (reduce) {
    renderStill();
    window.addEventListener('resize', renderStill);
    if (window.ScrollTrigger) window.addEventListener('load', renderStill);
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  scenes.forEach(function (s) {
    var proxy = { p: 0 };
    s.proxy = proxy;
    s.layout();
    s.render(0);
    gsap.to(proxy, {
      p: 1, ease: 'none',
      scrollTrigger: { trigger: s.sec, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true },
      onUpdate: function () { s.render(proxy.p); }
    });
  });
  ScrollTrigger.addEventListener('refresh', function () {
    scenes.forEach(function (s) { s.layout(); s.render(s.proxy.p); });
  });

  /* K1: Text fährt hoch, Verlauf wird leichter */
  gsap.to('.hero__content', { yPercent: -30, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.4 } });
  gsap.to('.hero__shade', { opacity: 0.35, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.4 } });
  gsap.to('.hero__scroll', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '30% top', scrub: true } });

  /* K6: Chips landen, Fahrspur */
  gsap.from('.chip', {
    y: -28, opacity: 0, duration: 0.5, ease: 'power3.out', stagger: 0.035,
    scrollTrigger: { trigger: '.consulta__grid', start: 'top 80%', once: true }
  });
  gsap.from('.consulta__lane', { scaleY: 0, transformOrigin: '50% 0', ease: 'none', scrollTrigger: { trigger: '.consulta__lane', start: 'top bottom', end: 'bottom 60%', scrub: 0.5 } });

  /* K7: Kreis öffnet sich vom Vorderrad, Abfahrtstafel, Abdunkeln */
  var mmK7 = gsap.matchMedia();
  mmK7.add('(min-width: 768px)', function () {
    var photo = $('.taller__photo'), img = $('.taller__photo img');
    var wheel = function () {
      var box = photo.getBoundingClientRect(), iw = 1600, ih = 1752;
      var vh = window.innerHeight, w = box.width, h = Math.min(box.height, vh);
      var s = Math.max(w / iw, h / ih);
      var ox = (w - iw * s) * 0.5, oy = (h - ih * s) * 0.7;
      return { x: ox + 0.66 * iw * s, y: oy + 0.87 * ih * s, w: w, h: box.height };
    };
    var st = { r: 0 };
    var apply = function () {
      var wv = wheel();
      var full = Math.sqrt(Math.max(wv.x, wv.w - wv.x) * Math.max(wv.x, wv.w - wv.x) + Math.max(wv.y, wv.h - wv.y) * Math.max(wv.y, wv.h - wv.y)) + 20;
      photo.style.clipPath = st.r >= 0.999 ? 'none' : 'circle(' + (st.r * full).toFixed(1) + 'px at ' + wv.x.toFixed(1) + 'px ' + wv.y.toFixed(1) + 'px)';
    };
    var tw = gsap.to(st, { r: 1, ease: 'none', onUpdate: apply, scrollTrigger: { trigger: '.taller', start: 'top 85%', end: 'top 5%', scrub: 0.6, onRefresh: apply } });
    var kb = gsap.fromTo(img, { scale: 1 }, { scale: 1.06, xPercent: -1.5, ease: 'none', scrollTrigger: { trigger: '.taller', start: 'top top', end: 'bottom top', scrub: 0.6 } });
    var dim = gsap.to('.taller__dim', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.taller', start: 'bottom 95%', end: 'bottom 25%', scrub: 0.6 } });
    apply();
    return function () { photo.style.clipPath = ''; tw.kill(); kb.kill(); dim.kill(); };
  });
  mmK7.add('(max-width: 767px)', function () {
    var panelK7 = $('.taller__panel');
    var lane = gsap.fromTo(panelK7, { '--lane': 0 }, { '--lane': 1, ease: 'none', scrollTrigger: { trigger: panelK7, start: 'top 75%', end: 'bottom 70%', scrub: 0.5 } });
    return function () { lane.kill(); panelK7.style.removeProperty('--lane'); };
  });
  gsap.from('.board li', {
    x: -36, opacity: 0, duration: 0.6, ease: 'power3.out', stagger: 0.12,
    scrollTrigger: { trigger: '.board', start: 'top 85%', once: true }
  });

  /* K8: Logo-Kreise docken an, Pleuel-Stange wird gezeichnet */
  gsap.from('.disc--r', { x: function () { return isMobile() ? 40 : 90; }, scale: 0.4, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.duo', start: 'top 95%', end: 'top 55%', scrub: 0.6 } });
  gsap.from('.disc--g', { x: function () { return isMobile() ? 60 : 160; }, scale: 0.4, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.duo', start: 'top 95%', end: 'top 55%', scrub: 0.6 } });
  gsap.from('.duo__rod', { scaleX: 0, ease: 'none', scrollTrigger: { trigger: '.duo', start: 'top 70%', end: 'top 45%', scrub: 0.6 } });
  gsap.from('.foot__rod', { scaleY: 0, transformOrigin: '50% 0', ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'top 60%', scrub: 0.5 } });

  /* Layout nach Bild-/Schriftladen neu messen */
  var refresh = function () { ScrollTrigger.refresh(); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  window.addEventListener('load', function () { refresh(); sizeRod(); chrome(); });
  mqMobile.addEventListener ? mqMobile.addEventListener('change', refresh) : mqMobile.addListener(refresh);
})();

/* Castells Vilaseca · demo PROJEKT EX · todo local, sin peticiones externas */
(function () {
  'use strict';

  var d = document;
  var root = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  root.classList.add('js');
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (RM) root.classList.add('rm');
  var mqPhone = window.matchMedia('(max-width: 767px)');
  var mqNarrow = window.matchMedia('(max-width: 899px)');
  var G = window.gsap;
  var ST = window.ScrollTrigger;
  var HAS_G = !!(G && ST);
  if (HAS_G) G.registerPlugin(ST);

  var fmt = function (n, dec) {
    return Number(n).toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ------------------------------------------------------------------
     1 · Vídeo del hero (src una sola vez por JS, pausa siempre posible)
     ------------------------------------------------------------------ */
  var video = $('#heroVideo');
  var vbtn = $('#vbtn');
  var userPaused = false;

  function setVBtn(paused) {
    vbtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
    vbtn.setAttribute('aria-label', paused ? 'Reproducir vídeo' : 'Pausar vídeo');
  }
  function tryPlay() {
    var p = video.play();
    if (p && p.catch) {
      p.then(function () { setVBtn(false); }).catch(function () { setVBtn(true); });
    }
  }
  if (video) {
    var phone = mqPhone.matches;
    video.poster = phone ? 'assets/img/hero-mobil-poster.webp' : 'assets/img/hero-desktop-poster.webp';
    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute('muted', '');
    video.src = phone ? 'assets/video/hero-mobil.mp4' : 'assets/video/hero-desktop.mp4';
    video.addEventListener('playing', function () { video.classList.add('is-playing'); setVBtn(false); });
    video.addEventListener('pause', function () { setVBtn(true); });
    tryPlay();
    vbtn.addEventListener('click', function () {
      if (video.paused) { userPaused = false; tryPlay(); }
      else { userPaused = true; video.pause(); }
    });
    // Primer toque desbloquea el vídeo si el navegador rechazó el autoplay (modo ahorro).
    var unlock = function () {
      if (video.paused && !userPaused) tryPlay();
      d.removeEventListener('touchstart', unlock);
      d.removeEventListener('click', unlock);
    };
    d.addEventListener('touchstart', unlock, { passive: true });
    d.addEventListener('click', unlock);
  }

  /* ------------------------------------------------------------------
     2 · Estado en vivo (horario real: L–V 8–18 h, hora de Barcelona)
     ------------------------------------------------------------------ */
  var statusEl = $('#status');
  function updateStatus() {
    if (!statusEl) return;
    var parts = {};
    try {
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
        .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    } catch (e) { return; }
    var days = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
    var wd = days[parts.weekday] || 1;
    var h = parseInt(parts.hour, 10) + parseInt(parts.minute, 10) / 60;
    var open = wd <= 5 && h >= 8 && h < 18;
    var txt;
    if (open) txt = 'Abierto ahora · de lunes a viernes de 8 a 18 h · No cerramos a mediodía';
    else if (wd <= 5 && h < 8) txt = 'Cerrado · abrimos hoy a las 8 h';
    else if (wd <= 4) txt = 'Cerrado · abrimos mañana a las 8 h';
    else txt = 'Cerrado · abrimos el lunes a las 8 h';
    statusEl.classList.toggle('is-open', open);
    $('.status__txt', statusEl).textContent = txt;
  }
  updateStatus();
  setInterval(updateStatus, 60000);

  /* ------------------------------------------------------------------
     3 · Menú móvil
     ------------------------------------------------------------------ */
  var burger = $('#burger');
  var menu = $('#menu');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.hidden = !open;
    root.style.overflow = open ? 'hidden' : '';
    if (open) { var f = $('a', menu); if (f) f.focus(); }
  }
  burger.addEventListener('click', function () { setMenu(menu.hidden); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });
  mqNarrow.addEventListener && mqNarrow.addEventListener('change', function (e) { if (!e.matches) setMenu(false); });

  /* ------------------------------------------------------------------
     4 · Perfilómetro (tabla real «Pesos i mides», Doble T IPN)
        [perfil, h, b, e, e1, kg/m]
     ------------------------------------------------------------------ */
  var IPN = [
    [80, 80, 42, 3.9, 5.9, 6.10], [100, 100, 50, 4.5, 6.8, 8.53], [120, 120, 58, 5.1, 7.7, 11.48],
    [140, 140, 66, 5.7, 8.6, 14.76], [160, 160, 74, 6.3, 9.5, 18.35], [180, 180, 82, 6.9, 10.4, 22.45],
    [200, 200, 90, 7.5, 11.3, 26.95], [220, 220, 98, 8.1, 12.2, 31.88], [240, 240, 106, 8.7, 13.1, 37.11],
    [260, 260, 113, 9.4, 14.1, 42.95], [280, 280, 119, 10.1, 15.2, 49.20], [300, 300, 125, 10.8, 16.2, 55.56],
    [320, 320, 131, 11.5, 17.3, 62.63], [340, 340, 137, 12.2, 18.3, 69.80], [360, 360, 143, 13.0, 19.5, 78.11],
    [380, 380, 149, 13.7, 20.5, 86.10], [400, 400, 155, 14.4, 21.6, 94.92], [450, 450, 170, 16.2, 24.3, 117.88],
    [500, 500, 185, 18.0, 27.0, 144.53], [550, 550, 200, 19.0, 30.0, 171.18], [600, 600, 215, 21.6, 32.4, 203.98]
  ];
  var range = $('#ipnRange');
  var lenIn = $('#ipnLen');
  var cur = 0;
  var userTouched = false;
  var o = {
    size: $('#oSize'), h: $('#oH'), b: $('#oB'), e: $('#oE'), kg: $('#oKg'), tot: $('#oTot'), cap: $('#ipnCap'),
    path: $('#ipnPath'), hl: $('#dimHl'), ht: $('#dimHt'), bl: $('#dimBl'), bt: $('#dimBt'), el: $('#dimEl'), et: $('#dimEt')
  };

  function lenVal() {
    var v = parseFloat(String(lenIn.value).replace(',', '.'));
    return isFinite(v) && v > 0 ? v : 0;
  }
  function drawIPN(r) {
    var k = 0.82, cx = 290, cy = 312;
    var H = r[1] * k, B = r[2] * k, tw = Math.max(r[3] * k, 2.2), tf = Math.max(r[4] * k, 3);
    var top = cy - H / 2, bot = cy + H / 2, L = cx - B / 2, R = cx + B / 2;
    var tTip = tf * 0.62, tRoot = tf * 1.38;
    var w = tw / 2;
    var pts = [[L, top], [R, top], [R, top + tTip], [cx + w, top + tRoot], [cx + w, bot - tRoot], [R, bot - tTip], [R, bot],
      [L, bot], [L, bot - tTip], [cx - w, bot - tRoot], [cx - w, top + tRoot], [L, top + tTip]];
    o.path.setAttribute('d', 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L') + ' Z');
    var vb = Math.max(280, H * 1.55 + 70);
    var u = vb / 600;
    o.path.ownerSVGElement.setAttribute('viewBox', (cx - vb * 0.5).toFixed(1) + ' ' + (cy - vb * 0.53).toFixed(1) + ' ' + vb.toFixed(1) + ' ' + (vb * 1.07).toFixed(1));
    [o.ht, o.bt, o.et].forEach(function (t) { t.setAttribute('font-size', (22 * u).toFixed(1)); });
    var hx = L - 34 * u;
    var tk = 7 * u;
    o.hl.setAttribute('d', 'M' + hx + ' ' + top + ' L' + hx + ' ' + bot + ' M' + (hx - tk) + ' ' + top + ' L' + (hx + tk) + ' ' + top + ' M' + (hx - tk) + ' ' + bot + ' L' + (hx + tk) + ' ' + bot);
    o.ht.setAttribute('x', hx - 14 * u); o.ht.setAttribute('y', cy + 7 * u); o.ht.setAttribute('text-anchor', 'end');
    o.ht.textContent = 'h ' + r[1];
    var by = top - 26 * u;
    o.bl.setAttribute('d', 'M' + L + ' ' + by + ' L' + R + ' ' + by + ' M' + L + ' ' + (by - tk) + ' L' + L + ' ' + (by + tk) + ' M' + R + ' ' + (by - tk) + ' L' + R + ' ' + (by + tk));
    o.bt.setAttribute('x', cx); o.bt.setAttribute('y', by - 14 * u); o.bt.setAttribute('text-anchor', 'middle');
    o.bt.textContent = 'b ' + r[2];
    var ex = R + 26 * u;
    o.el.setAttribute('d', 'M' + (cx + w) + ' ' + cy + ' L' + ex + ' ' + cy);
    o.et.setAttribute('x', ex + 8 * u); o.et.setAttribute('y', cy + 7 * u); o.et.setAttribute('text-anchor', 'start');
    o.et.textContent = 'e ' + fmt(r[3], 1);
  }
  function renderIPN(i) {
    i = clamp(Math.round(i), 0, IPN.length - 1);
    var r = IPN[i];
    cur = i;
    range.value = i;
    range.style.setProperty('--p', (i / (IPN.length - 1) * 100) + '%');
    range.setAttribute('aria-valuetext', 'IPN ' + r[0] + ', ' + fmt(r[5], 2) + ' kg por metro');
    o.size.textContent = r[0];
    o.h.textContent = r[1];
    o.b.textContent = r[2];
    o.e.textContent = fmt(r[3], 1);
    o.kg.textContent = fmt(r[5], 2);
    o.cap.textContent = 'IPN ' + r[0] + ' · ' + fmt(r[5], 2) + ' kg/m';
    o.tot.textContent = fmt(r[5] * lenVal(), 1);
    drawIPN(r);
  }
  range.addEventListener('input', function () { userTouched = true; renderIPN(+range.value); });
  lenIn.addEventListener('input', function () { userTouched = true; renderIPN(cur); });
  renderIPN(0);

  // Pestañas: sólo IPN tiene valores en la tabla; el resto lleva a la consulta.
  var tabs = $$('.tab');
  var meterIpn = $('#meterIpn');
  var meterAsk = $('#meterAsk');
  var askTipo = $('#askTipo');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      userTouched = true;
      tabs.forEach(function (x) { var on = x === t; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
      var isIpn = t.getAttribute('data-tipo') === 'Doble T IPN';
      meterIpn.hidden = !isIpn;
      meterAsk.hidden = isIpn;
      askTipo.textContent = t.getAttribute('data-tipo');
      if (HAS_G) ST.refresh();
    });
  });

  /* ------------------------------------------------------------------
     5 · Formulario (4 campos, progreso, mailto como recurso)
     ------------------------------------------------------------------ */
  var form = $('#form');
  var fields = ['#fNombre', '#fTel', '#fMail', '#fQue'].map(function (s) { return $(s); });
  var fQue = $('#fQue');
  var pbar = $('#pbar');
  var fillRect = $('#fillRect');
  var pctOut = $('#pct');
  var msg = $('#formMsg');

  function progress() {
    var n = fields.filter(function (f) { return f.value.trim().length > 0; }).length;
    var pct = n * 25;
    pbar.style.transform = 'scaleX(' + (pct / 100) + ')';
    pctOut.textContent = pct;
    if (HAS_G && !RM) G.to(fillRect, { attr: { y: 100 - pct }, duration: 0.6, ease: 'power3.out' });
    else fillRect.setAttribute('y', 100 - pct);
  }
  fields.forEach(function (f) {
    f.addEventListener('input', function () { f.parentNode.classList.remove('is-bad'); progress(); });
  });

  function goPedido(text) {
    if (text) {
      var v = fQue.value.trim();
      fQue.value = v ? v + '\n' + text : text;
      progress();
    }
    var target = $('#pedido');
    var y = target.getBoundingClientRect().top + window.pageYOffset - 70;
    window.scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
    setTimeout(function () { fQue.focus({ preventScroll: true }); }, RM ? 50 : 900);
  }
  $('#addIpn').addEventListener('click', function () {
    var r = IPN[cur];
    var l = lenVal();
    goPedido('Viga IPN ' + r[0] + (l ? ', ' + fmt(l, l % 1 ? 1 : 0) + ' m' : ''));
  });
  $('#addAsk').addEventListener('click', function () {
    goPedido(askTipo.textContent + ': consúltenos las medidas');
  });
  $$('[data-prefill]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); goPedido(a.getAttribute('data-prefill')); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = [];
    fields.forEach(function (f) {
      var ok = f.value.trim().length > 0;
      if (f.type === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim());
      f.parentNode.classList.toggle('is-bad', !ok);
      if (!ok) bad.push(f);
    });
    var chk = $('#fOk');
    if (bad.length) {
      msg.className = 'form__msg is-err';
      msg.textContent = 'Revisa los campos marcados, por favor.';
      bad[0].focus();
      return;
    }
    if (!chk.checked) {
      msg.className = 'form__msg is-err';
      msg.textContent = 'Acepta la Política de privacidad para enviar.';
      chk.focus();
      return;
    }
    var body = 'Nombre: ' + fields[0].value.trim() + '\nTeléfono: ' + fields[1].value.trim() +
      '\nCorreo electrónico: ' + fields[2].value.trim() + '\n\n¿Qué necesitas?\n' + fields[3].value.trim();
    msg.className = 'form__msg';
    msg.textContent = 'Se abre tu programa de correo con el pedido preparado. Si no se abre, escríbenos a info@castellsvilaseca.cat o llama al 933 316 500.';
    window.location.href = 'mailto:info@castellsvilaseca.cat?subject=' + encodeURIComponent('Pedido / presupuesto') + '&body=' + encodeURIComponent(body);
  });

  /* ------------------------------------------------------------------
     6 · Barra móvil, navegación activa, volver arriba
     ------------------------------------------------------------------ */
  var mbar = $('#mbar');
  var pedidoVisible = false;
  var pieVisible = false;
  function updateBar() {
    var on = window.pageYOffset > window.innerHeight * 0.9 && !pedidoVisible && !pieVisible && menu.hidden;
    mbar.classList.toggle('is-on', on);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { en.forEach(function (x) { pedidoVisible = x.isIntersecting; }); updateBar(); }, { rootMargin: '0px 0px -25% 0px' }).observe($('#pedido'));
    new IntersectionObserver(function (en) { en.forEach(function (x) { pieVisible = x.isIntersecting; }); updateBar(); }).observe($('#pie'));
    var navLinks = $$('.head__nav a');
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        navLinks.forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('href') === '#' + x.target.id ? 'true' : 'false'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['#perfiles', '#servicios', '#productos', '#empresa'].forEach(function (s) { io.observe($(s)); });
  }
  window.addEventListener('scroll', updateBar, { passive: true });
  updateBar();

  function toTop(e) {
    if (e) e.preventDefault();
    window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
  }
  $('#upBtn').addEventListener('click', toTop);
  $('#toTop').addEventListener('click', toTop);

  /* ------------------------------------------------------------------
     7 · Surtido: carril horizontal (escritorio) o lista + carrusel
     ------------------------------------------------------------------ */
  var railIn = $('#railIn');
  var carousel = $('#carousel');
  var phs = $$('.ph', railIn);
  var phAnchors = phs.map(function (p) { return p.nextElementSibling; });
  function setRailOff(off) {
    root.classList.toggle('rail-off', off);
    if (off) phs.forEach(function (p) { carousel.appendChild(p); });
    else phs.forEach(function (p, i) { railIn.insertBefore(p, phAnchors[i]); });
  }

  // Si un escenario es más alto que la pantalla, se fija por abajo (nunca se corta contenido).
  function fitStages() {
    $$('[data-fit]').forEach(function (el) {
      var s = el.closest('.stage');
      s.style.height = '';
      s.style.top = '';
      if (RM) return;
      var need = el.scrollHeight;
      var vh = window.innerHeight;
      if (need > s.clientHeight + 4) {
        s.style.height = need + 'px';
        s.style.top = (vh - need) + 'px';
      }
    });
  }

  /* ------------------------------------------------------------------
     8 · Escenas GSAP + ScrollTrigger
     ------------------------------------------------------------------ */
  var I_PATH = 'M10 10 L90 10 L90 20 L60 26 L56 30 L56 70 L60 74 L90 80 L90 90 L10 90 L10 80 L40 74 L44 70 L44 30 L40 26 L10 20 Z';

  if (!HAS_G || RM) {
    setRailOff(true);
    // Estado estático: todo visible, contadores en su valor final.
    if (RM) { $('#histYear').textContent = '1880 – 2003'; }
    return;
  }

  var mm = G.matchMedia();

  /* --- K1 → K2: zoom en un tubo, el borde se vuelve el perfil del logo --- */
  (function hero() {
    var tl = G.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom bottom', scrub: 0.6 }
    });
    tl.to('#heroCopy', { yPercent: -35, autoAlpha: 0, duration: 0.14 }, 0)
      .to('#heroHint, #vbtn', { autoAlpha: 0, duration: 0.06 }, 0)
      .to('#heroWall', { opacity: 1, duration: 0.08 }, 0.02)
      .to('.hero__shade', { opacity: 0, duration: 0.2 }, 0.06)
      .fromTo('#heroWall', { scale: 1 }, { scale: 14, ease: 'power2.in', duration: 0.5 }, 0.06)
      .to('#heroBlack', { opacity: 1, duration: 0.1 }, 0.47)
      .fromTo('#heroProfile', { autoAlpha: 0, scale: 2.8 }, { autoAlpha: 1, scale: 1, duration: 0.18, ease: 'power2.out' }, 0.44)
      .to('#morphPath', { attr: { d: I_PATH }, duration: 0.22, ease: 'power2.inOut' }, 0.66)
      .to('#morphPath', { fill: 'rgba(248,200,40,0.16)', duration: 0.12 }, 0.8)
      .to('#heroInto', { autoAlpha: 1, duration: 0.08 }, 0.86)
      .to({}, { duration: 0.06 }, 0.94);
  })();

  /* --- K2: el perfilómetro recorre IPN 80 → 600 --- */
  ST.create({
    trigger: '#perfiles', start: 'top top', end: 'bottom bottom', scrub: true,
    onUpdate: function (self) {
      if (userTouched) return;
      var i = Math.round(clamp(self.progress / 0.8, 0, 1) * (IPN.length - 1));
      if (i !== cur) renderIPN(i);
    }
  });
  G.from('.perfil__panel > *, .meter__size', {
    y: 30, autoAlpha: 0, stagger: 0.06, duration: 0.8, ease: 'power3.out',
    scrollTrigger: { trigger: '#perfiles', start: 'top 70%' }
  });
  G.timeline({ scrollTrigger: { trigger: '#perfiles', start: 'top top', end: 'bottom bottom', scrub: 0.6 } })
    .to('#ipnSvg', { rotationY: 82, transformPerspective: 900, autoAlpha: 0.15, ease: 'power2.in', duration: 0.14 }, 0.86)
    .to({}, { duration: 0.01 }, 0.99);
  G.from('#ipnSvg', {
    rotationY: 0, scale: 0.6, autoAlpha: 0, duration: 1, ease: 'expo.out',
    scrollTrigger: { trigger: '#perfiles', start: 'top 60%' }
  });

  /* --- K3: corte a medida --- */
  var cutLine = $('#cutLine');
  var corteB = $('#corteB');
  var wipe = { a: 175, la: 60.5 };
  function setWipe() {
    var a = wipe.a;
    corteB.style.clipPath = 'polygon(0% 100%, 100% 100%, 100% ' + (a - 75) + '%, 0% ' + a + '%)';
    cutLine.setAttribute('y1', wipe.la + 1.5);
    cutLine.setAttribute('y2', wipe.la - 76.5);
  }

  mm.add('(min-width: 900px)', function () {
    setRailOff(false);

    // K3 escritorio
    wipe.a = 175; wipe.la = 60.5;
    cutLine.setAttribute('x1', -2); cutLine.setAttribute('x2', 102);
    var c = G.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#servicios', start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
    c.fromTo('#corteA img', { scale: 1.02 }, { scale: 1.3, duration: 0.55 }, 0)
      .fromTo(cutLine, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.18 }, 0.04)
      .fromTo(wipe, { a: 175 }, { a: 60.5, duration: 0.06, ease: 'power2.out', onUpdate: setWipe }, 0.4)
      .fromTo(wipe, { a: 60.5, la: 60.5 }, { a: -2, la: -2, duration: 0.12, ease: 'power1.inOut', onUpdate: setWipe, immediateRender: false }, 0.46)
      .to(cutLine, { opacity: 0, duration: 0.04 }, 0.58);
    $$('.svc__w').forEach(function (w, i) {
      var t = 0.1 + i * 0.17;
      c.fromTo(w, { x: '55vw', autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.12, ease: 'power3.out' }, t)
        .fromTo('[data-tag="' + i + '"]', { autoAlpha: 0, x: 30 }, { autoAlpha: 1, x: 0, duration: 0.06 }, t + 0.1);
    });
    c.fromTo('#corteEnd, .corte__cta', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.62)
      .fromTo('#corteLight', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.14, ease: 'power2.inOut' }, 0.84)
      .fromTo('#corteLight .bar', { x: '-40vw' }, { x: '110vw', duration: 0.16 }, 0.84);
    c.call(setWipe, null, 0);

    // K4 escritorio: carril horizontal
    var sec = $('#productos');
    var dist = function () { return Math.max(0, railIn.scrollWidth - window.innerWidth); };
    var setH = function () { sec.style.height = (dist() * 0.7 + window.innerHeight * 1.8) + 'px'; };
    setH();
    var oEl = $('#wO');
    var wEnd = $('#wEnd');
    var s = G.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true, onRefreshInit: setH }
    });
    s.to(railIn, { x: function () { return -dist(); }, duration: 0.78 }, 0)
      .fromTo('#railProg', { scaleX: 0 }, { scaleX: 1, duration: 0.78 }, 0)
      .fromTo('.ph img', { xPercent: -6 }, { xPercent: 6, duration: 0.78 }, 0)
      .to(wEnd, {
        scale: 9, duration: 0.17, ease: 'power2.in',
        transformOrigin: function () { return (oEl.offsetLeft + oEl.offsetWidth / 2) + 'px ' + (oEl.offsetTop + oEl.offsetHeight * 0.58) + 'px'; }
      }, 0.8)
      .to('#railIn > li:not(#wEnd), .surtido__head, .surtido__foot', { autoAlpha: 0, duration: 0.05 }, 0.8)
      .to('#surtWhite', { opacity: 1, duration: 0.07 }, 0.9)
      .to({}, { duration: 0.03 }, 0.97);

    // K5 escritorio: líneas amarillas hacia la foto
    var main = $('.cli__main');
    var lis = $$('.cli__list li');
    var lw = function () {
      var r = main.getBoundingClientRect();
      lis.forEach(function (li) { li.style.setProperty('--gap', Math.max(0, li.getBoundingClientRect().left - r.right - 14) + 'px'); });
    };
    lw();
    lis.forEach(function (li) {
      G.fromTo(li, { '--lw': '0px' }, {
        '--lw': function () { return li.style.getPropertyValue('--gap') || '0px'; }, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: li, start: 'top 82%', onRefresh: lw }
      });
    });

    return function () {
      sec.style.height = '';
      corteB.style.clipPath = '';
    };
  });

  mm.add('(max-width: 899px)', function () {
    setRailOff(true);
    var c = G.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#servicios', start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
    c.fromTo('#corteB img', { scale: 1.12 }, { scale: 1, duration: 0.7 }, 0);
    $$('.svc__w').forEach(function (w, i) {
      c.fromTo(w, { x: 60, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.1, ease: 'power3.out' }, 0.08 + i * 0.17);
    });
    c.fromTo('#corteEnd, .corte__cta', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.6)
      .fromTo('#corteLight', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.14, ease: 'power2.inOut' }, 0.84)
      .fromTo('#corteLight .bar', { x: '-40vw' }, { x: '110vw', duration: 0.16 }, 0.84);
    G.from('.w', { y: 24, autoAlpha: 0, stagger: 0.05, duration: 0.6, ease: 'power3.out', scrollTrigger: { trigger: '#railIn', start: 'top 85%' } });
  });

  /* --- K5: parallax y zoom de baldosas --- */
  $$('[data-par]').forEach(function (el) {
    var f = parseFloat(el.getAttribute('data-par'));
    var amt = (f - 1) * 600;
    G.fromTo(el, { y: -amt / 2 }, { y: amt / 2, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  G.fromTo('.cli__t1 img', { scale: 1 }, { scale: 1.15, ease: 'none', scrollTrigger: { trigger: '.cli__t1', start: 'top bottom', end: 'bottom top', scrub: true } });
  G.from('.cli__copy > *', { y: 30, autoAlpha: 0, stagger: 0.08, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.cli__copy', start: 'top 80%' } });
  G.fromTo('#bridgeLine', { rotation: 0 }, { rotation: 90, ease: 'none', scrollTrigger: { trigger: '#bridge', start: 'top 85%', end: 'bottom 30%', scrub: 0.4 } });

  /* --- K6: desde 1880 --- */
  (function hist() {
    var yearEl = $('#histYear');
    var yr = { v: 1880 };
    var h = G.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#empresa', start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
    h.fromTo('#histFill', { scaleY: 0 }, { scaleY: 1, duration: 1 }, 0)
      .fromTo('#histBg img', { scale: 1 }, { scale: 1.12, duration: 1 }, 0)
      .fromTo('#histShade', { opacity: 0.7 }, { opacity: 0.2, duration: 0.35 }, 0.3)
      .fromTo('#phA', { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -30, duration: 0.06 }, 0.2)
      .fromTo(yr, { v: 1880 }, { v: 2003, duration: 0.14, ease: 'power2.inOut', onUpdate: function () { yearEl.textContent = Math.round(yr.v); } }, 0.18)
      .fromTo('#phB', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.07, ease: 'power3.out' }, 0.27)
      .to('#phB', { autoAlpha: 0, y: -30, duration: 0.06 }, 0.44)
      .fromTo('#phC', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, 0.5)
      .fromTo('#phC .phase__intro', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.06 }, 0.5);
    $$('#phC .team li').forEach(function (li, i) {
      h.fromTo(li, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.06, ease: 'power3.out' }, 0.56 + i * 0.05);
    });
    h.fromTo('#histTeam', { yPercent: 130 }, { yPercent: 0, duration: 0.14, ease: 'power2.out' }, 0.8)
      .to({}, { duration: 0.06 }, 0.94);
    if (mqNarrow.matches) h.to('#phC', { autoAlpha: 0, duration: 0.06 }, 0.8);
  })();
  G.fromTo('#turnH', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.news__turn', start: 'top 90%', end: 'bottom 60%', scrub: 0.4 } });

  /* --- K7: campos en cascada --- */
  G.from('.pedido__main > *, .pedido__info > *', { y: 24, autoAlpha: 0, stagger: 0.05, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: '#pedido', start: 'top 75%' } });
  G.from('.markI', { y: -80, rotation: -8, autoAlpha: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '#pedido', start: 'top 70%' } });
  G.from('.pie__logo', { y: -60, autoAlpha: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '#pie', start: 'top 85%' } });

  /* --- Ajustes de altura --- */
  ST.addEventListener('refreshInit', fitStages);
  fitStages();
  var rt;
  window.addEventListener('load', function () { ST.refresh(); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { ST.refresh(); });
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { ST.refresh(); }, 200); });
})();

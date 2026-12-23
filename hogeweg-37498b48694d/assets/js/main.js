/* Hogeweg Auto's · "De werkbon" – Szenen und Interaktionen */
(function () {
  'use strict';

  var doc = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var eio = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var eout = function (t) { return 1 - Math.pow(1 - t, 3); };
  var ein = function (t) { return t * t * t; };

  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var RM = mqReduce.matches || !hasGsap;
  if (RM) doc.classList.add('rm');
  var isMobile = function () { return window.innerWidth < 768; };

  /* ---------- Öffnungszeiten live (Europe/Amsterdam) ---------- */
  function nowNL() {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      var map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return { d: map[o.weekday], m: (+o.hour % 24) * 60 + (+o.minute) };
    } catch (e) { var n = new Date(); return { d: n.getDay(), m: n.getHours() * 60 + n.getMinutes() }; }
  }
  function openState() {
    var t = nowNL(), work = t.d >= 1 && t.d <= 5, open = work && t.m >= 510 && t.m < 1020;
    var shortT, longT;
    if (open) { shortT = 'Werkplaats nu open · tot 17.00'; longT = 'Nu open · tot 17.00'; }
    else if (work && t.m < 510) { shortT = 'Werkplaats gesloten · vandaag vanaf 08.30'; longT = 'Gesloten · vandaag 08.30'; }
    else if (t.d >= 1 && t.d <= 4) { shortT = 'Werkplaats gesloten · morgen vanaf 08.30'; longT = 'Gesloten · morgen 08.30'; }
    else { shortT = 'Werkplaats gesloten · maandag vanaf 08.30'; longT = 'Gesloten · maandag 08.30'; }
    doc.classList.toggle('is-open', open);
    $$('[data-open-short]').forEach(function (e) { e.textContent = shortT; });
    $$('[data-open-long]').forEach(function (e) { e.textContent = longT; });
    var today = $('#hours li[data-d="' + t.d + '"]');
    $$('#hours li').forEach(function (li) { li.classList.remove('is-today'); });
    if (today) today.classList.add('is-today');
  }
  openState();
  setInterval(openState, 60000);

  /* ---------- Hero-Film ---------- */
  var vid = $('#heroVideo'), vidCtl = $('#vidCtl');
  var userPaused = false;
  function setPaused(p) {
    vidCtl.setAttribute('aria-pressed', p ? 'true' : 'false');
    vidCtl.setAttribute('aria-label', p ? 'Film afspelen' : 'Film pauzeren');
  }
  function tryPlay() {
    var pr = vid.play();
    if (pr && pr.catch) pr.catch(function () { setPaused(true); });
  }
  if (vid) {
    var mobileFile = window.innerWidth < 768 && window.innerHeight > window.innerWidth;
    vid.poster = mobileFile ? vid.dataset.posterMobile : vid.dataset.posterDesktop;
    vid.src = mobileFile ? vid.dataset.srcMobile : vid.dataset.srcDesktop;
    vid.muted = true; vid.defaultMuted = true;
    vid.addEventListener('playing', function () { vid.classList.add('is-playing'); setPaused(false); });
    vid.addEventListener('pause', function () { setPaused(true); });
    tryPlay();
    vidCtl.addEventListener('click', function () {
      if (vid.paused) { userPaused = false; tryPlay(); } else { userPaused = true; vid.pause(); }
    });
    var kick = function () { if (vid.paused && !userPaused) tryPlay(); window.removeEventListener('touchstart', kick); window.removeEventListener('pointerdown', kick); };
    window.addEventListener('touchstart', kick, { passive: true });
    window.addEventListener('pointerdown', kick);
  }

  /* ---------- Kopfleiste + Menü ---------- */
  var bar = $('#bar'), burger = $('#burger'), menu = $('#menu');
  function onScrollBar() { bar.classList.toggle('is-slim', window.scrollY > 60); }
  window.addEventListener('scroll', onScrollBar, { passive: true });
  onScrollBar();
  $$('.roll').forEach(function (r) { r.setAttribute('data-r', r.textContent); });
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('menu-open', open);
    if (open) { menu.hidden = false; var f = $('a', menu); if (f) f.focus({ preventScroll: true }); }
    else { menu.hidden = true; }
  }
  burger.addEventListener('click', function () { setMenu(menu.hidden); });
  menu.addEventListener('click', function (e) { if (e.target === menu || e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (!menu.hidden) { setMenu(false); burger.focus(); } closeDrawer(); } });

  /* ---------- Werkbon-Rand ---------- */
  var rail = $('#bonRail');
  var railRows = $$('#bonRail li');
  var order = railRows.map(function (li) { return li.dataset.step; });
  function stampStep(step) {
    var idx = order.indexOf(step);
    railRows.forEach(function (li, i) {
      if (i <= idx && li.dataset.step !== 'afspraak') li.classList.add('is-done');
    });
    if (step === 'afspraak-sent') railRows[railRows.length - 1].classList.add('is-done');
  }
  function hereStep(step) { railRows.forEach(function (li) { li.classList.toggle('is-here', li.dataset.step === step); }); }
  rail.classList.add('is-in');
  setTimeout(function () { stampStep('ontvangst'); }, RM ? 0 : 1300);

  /* ---------- Formular-Vorbelegung ---------- */
  var anl = $('#anliegen');
  function prefill(txt) {
    if (!txt) return;
    if (!anl.value.trim() || anl.dataset.auto === '1') { anl.value = txt; anl.dataset.auto = '1'; }
    validate();
  }
  $$('[data-prefill]').forEach(function (a) {
    a.addEventListener('click', function () { prefill(a.getAttribute('data-prefill')); });
  });
  anl.addEventListener('input', function () { anl.dataset.auto = '0'; });

  /* ---------- Geometrie-Helfer ---------- */
  function coverMap(bw, bh, iw, ih, ox, oy) {
    var k = Math.max(bw / iw, bh / ih), rw = iw * k, rh = ih * k;
    var offx = (bw - rw) * ox, offy = (bh - rh) * oy;
    return function (u, v) { return [offx + u * rw, offy + v * rh, rw, rh]; };
  }
  var SVGNS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs, parent) { var e = document.createElementNS(SVGNS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

  /* ================= K2 APK aan de brug ================= */
  var apk = { stage: $('#apkStage'), cam: $('#apkCam'), xray: $('#apkXray'), svg: $('#apkLines'), dots: $('#apkDots'), intro: $('#apkIntro'), group: $('#apkGroup'), reg: $('#apkReg') };
  var PTS = {
    verlichting: [0.466, 0.356], carrosserie: [0.585, 0.33], schokdempers: [0.493, 0.405], banden: [0.484, 0.468],
    remmen: [0.598, 0.445], stuur: [0.62, 0.418], milieu: [0.458, 0.425]
  };
  var SIDE = { verlichting: ['l', .28], schokdempers: ['l', .42], banden: ['l', .56], milieu: ['l', .69], carrosserie: ['r', .26], stuur: ['r', .4], remmen: ['r', .54] };
  var labels = $$('#apkLabels li');
  var apkItems = labels.map(function (li, i) {
    var k = li.dataset.k;
    var dot = document.createElement('span'); dot.className = 'hs'; apk.dots.appendChild(dot);
    var line = svgEl('path', {}, apk.svg);
    var end = svgEl('circle', { r: 2.6 }, apk.svg);
    var start = k === 'milieu' ? [0.57, 0.67] : [0.22 + i * 0.055, 0.22 + i * 0.055 + 0.07];
    return { k: k, li: li, dot: dot, line: line, end: end, win: start, pulsed: false };
  });
  var countEl = $('[data-count]');
  var apkGeo = {};
  function apkMeasure() {
    var W = apk.stage.clientWidth, H = RM ? window.innerHeight : apk.stage.clientHeight;
    var w = Math.max(W, H * 16 / 9), h = w * 9 / 16;
    apk.cam.style.width = w + 'px'; apk.cam.style.height = h + 'px';
    apkGeo = { W: W, H: H, w: w, h: h, mob: isMobile(), gut: parseFloat(getComputedStyle(apk.intro).left) || 60 };
    labels.forEach(function (li) { li._w = li.offsetWidth; li._h = li.offsetHeight; });
  }
  function apkRender(p) {
    var g = apkGeo, W = g.W, H = g.H, mob = g.mob;
    var z = eio(seg(p, 0, 0.2));
    var sT = mob ? 1.3 : 1.42;
    var s = 1 + (sT - 1) * z;
    var f0x = mob ? 0.58 : 0.5;
    var fx = lerp(f0x, mob ? 0.54 : 0.54, z), fy = lerp(0.5, 0.40, z);
    var ax = W / 2, ay = lerp(H / 2, mob ? H * 0.37 : H * 0.5, z);
    var pan = eio(seg(p, 0.56, 0.72));
    fy += 0.03 * pan; fx -= 0.02 * pan;
    var dive = seg(p, 0.9, 1);
    var dv = ein(dive);
    if (dive > 0) {
      s = lerp(s, 9, dv);
      fx = lerp(fx, 0.525, eio(dive)); fy = lerp(fy, 0.33, eio(dive));
      ax = lerp(ax, W / 2, eio(dive)); ay = lerp(ay, H / 2, eio(dive));
    }
    var tx = ax - fx * g.w * s, ty = ay - fy * g.h * s;
    apk.cam.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0) scale(' + s.toFixed(4) + ')';
    apk.cam.style.opacity = (1 - seg(p, 0.955, 0.995)).toFixed(3);
    var toScr = function (pt) { return [tx + pt[0] * g.w * s, ty + pt[1] * g.h * s]; };
    var car = toScr([0.56, 0.41]);
    apk.xray.style.opacity = (Math.max(z * 0.95, 0.5 * (1 - seg(p, 0.15, 0.24))) * (1 - dive)).toFixed(3);
    apk.xray.style.setProperty('--fx', car[0].toFixed(0) + 'px');
    apk.xray.style.setProperty('--fy', car[1].toFixed(0) + 'px');

    apk.intro.style.opacity = (1 - seg(p, 0.15, 0.21)).toFixed(3);
    apk.intro.style.transform = 'translateY(' + (-30 * seg(p, 0.15, 0.21)).toFixed(1) + 'px)';
    apk.intro.style.visibility = p > 0.215 ? 'hidden' : 'visible';

    var dim = 1 - 0.78 * seg(p, 0.74, 0.8);
    var gone = 1 - seg(p, 0.89, 0.93);
    var cur = -1;
    apkItems.forEach(function (it, i) {
      var t = seg(p, it.win[0], it.win[1]);
      var d = toScr(PTS[it.k]);
      it.dot.style.left = d[0].toFixed(1) + 'px'; it.dot.style.top = d[1].toFixed(1) + 'px';
      it.dot.style.opacity = (t > 0 ? dim * gone : 0).toFixed(3);
      if (t > 0) cur = i;
      if (t > 0 && !it.pulsed) { it.pulsed = true; it.dot.classList.add('is-pulse'); }
      if (t === 0 && it.pulsed) { it.pulsed = false; it.dot.classList.remove('is-pulse'); }
      if (mob) {
        it.line.setAttribute('d', ''); it.end.setAttribute('r', 0);
        it.li.style.transform = '';
        it.li.style.opacity = '';
        return;
      }
      var side = SIDE[it.k], lw = it.li._w, lh = it.li._h;
      var gut = apkGeo.gut;
      var rail = parseFloat(getComputedStyle(doc).getPropertyValue('--rail')) || 0;
      var lx = side[0] === 'l' ? gut : W - gut - rail - lw;
      var ly = side[1] * H;
      var ex = side[0] === 'l' ? lx + lw : lx, ey = ly + Math.min(22, lh / 2);
      var mx = side[0] === 'l' ? lerp(ex, d[0], 0.45) : lerp(ex, d[0], 0.45);
      var dpath = 'M' + d[0].toFixed(1) + ' ' + d[1].toFixed(1) + ' L' + mx.toFixed(1) + ' ' + ey.toFixed(1) + ' L' + ex.toFixed(1) + ' ' + ey.toFixed(1);
      it.line.setAttribute('d', dpath);
      var len = Math.hypot(mx - d[0], ey - d[1]) + Math.abs(ex - mx);
      it.line.style.strokeDasharray = len.toFixed(1);
      it.line.style.strokeDashoffset = (len * (1 - eout(t))).toFixed(1);
      it.line.style.opacity = (dim * gone).toFixed(3);
      it.end.setAttribute('cx', ex.toFixed(1)); it.end.setAttribute('cy', ey.toFixed(1));
      it.end.setAttribute('r', t >= 1 ? 2.6 : 0);
      it.end.style.opacity = (dim * gone).toFixed(3);
      var lo = seg(t, 0.55, 1);
      it.li.style.opacity = (lo * dim * gone).toFixed(3);
      it.li.style.transform = 'translate3d(' + (lx + (side[0] === 'l' ? -14 : 14) * (1 - lo)).toFixed(1) + 'px,' + ly.toFixed(1) + 'px,0)';
    });
    if (mob) {
      labels.forEach(function (li, i) { li.classList.toggle('is-cur', i === cur); });
      $('#apkLabels').style.opacity = ((cur >= 0 ? 1 : 0) * dim * gone).toFixed(3);
      $('#apkLabels').style.visibility = (cur >= 0 && p < 0.8) ? 'visible' : 'hidden';
    }
    apkItems.forEach(function (it, i) { it.dot.classList.toggle('is-active', i === cur && p < 0.74); });
    var gtxt = p < 0.56 ? 'Verkeersveiligheid' : (p < 0.75 ? 'Milieu' : 'Registratie');
    if (apk.group.textContent !== gtxt) apk.group.textContent = gtxt;
    apk.group.style.opacity = (seg(p, 0.22, 0.26) * gone).toFixed(3);
    if (countEl) countEl.textContent = Math.round(lerp(1950, 1980, eout(seg(p, 0.6, 0.7))));

    var r = seg(p, 0.76, 0.86);
    var regEy = $('.eyebrow', apk.reg), kin = $('.kin .mask>span', apk.reg), rt = $('.apk__regtxt', apk.reg), cta = $('.apk__cta', apk.reg);
    regEy.style.opacity = (seg(p, 0.75, 0.79) * gone).toFixed(3);
    kin.style.transform = 'translateX(' + (-104 * (1 - eout(r))).toFixed(1) + '%)';
    apk.reg.style.opacity = gone.toFixed(3);
    rt.style.opacity = (seg(p, 0.8, 0.85) * gone).toFixed(3);
    cta.classList.toggle('is-on', p > 0.82 && p < 0.92);
    apk.reg.style.visibility = p > 0.935 ? 'hidden' : 'visible';
  }
  function apkStatic() {
    // reduzierte Bewegung: Endzustand der Prüfpunkte, kein Zoom-Dive
    apkRender(0.7);
    var kin = $('.kin .mask>span', apk.reg);
    kin.style.transform = 'none';
    $('.eyebrow', apk.reg).style.opacity = 1; $('.apk__regtxt', apk.reg).style.opacity = 1;
    $('.apk__cta', apk.reg).classList.add('is-on');
    apk.reg.style.opacity = 1; apk.reg.style.visibility = 'visible';
    if (apkGeo.mob) { labels.forEach(function (li) { li.classList.add('is-cur'); }); $('#apkLabels').style.opacity = 1; $('#apkLabels').style.visibility = 'visible'; }
  }

  /* ================= K3 Uitlezen ================= */
  var read = { bgImg: $('#readBg img'), dawn: $('#readDawn'), foot: $('#readFoot') };
  function readReveal(q) {
    var t = eout(seg(q, 0, 1));
    read.bgImg.style.opacity = seg(q, 0.05, 0.35).toFixed(3);
    read.bgImg.style.transform = 'scale(' + lerp(6, 1, t).toFixed(4) + ')';
  }
  function readDawn(q) {
    read.dawn.style.opacity = q.toFixed(3);
    read.foot.style.color = q > 0.45 ? 'var(--ink)' : '#fff';
  }

  /* ================= K4 Banden ================= */
  var ty = { stage: $('#tyreStage'), frame: $('#tyreFrame'), a: $('#tyrePhA'), b: $('#tyrePhB'), svg: $('#tyreSvg'), A: $('#tyreA'), B: $('#tyreB'), tags: $$('.tyre__tag') };
  var tyGeo = {};
  var m1 = svgEl('line', {}, ty.svg), m2 = svgEl('line', {}, ty.svg), hubRing = svgEl('circle', {}, ty.svg);
  var tl1 = svgEl('line', { class: 'lt' }, ty.svg), tl2 = svgEl('line', { class: 'lt' }, ty.svg);
  var tyreRing = svgEl('circle', {}, ty.svg);
  function tyMeasure() {
    var bw = ty.frame.clientWidth, bh = ty.frame.clientHeight;
    var mapA = coverMap(bw, bh, 2304, 1728, 0.67, 0.44), mapB = coverMap(bw, bh, 2304, 1728, 0.69, 0.44);
    tyGeo = { bw: bw, bh: bh, hubA: mapA(0.67, 0.44), hubB: mapB(0.69, 0.44), mount: mapB(0.62, 0.13), table: mapB(0.65, 0.72), tyreR: mapB(0.935, 0.44)[0] - mapB(0.69, 0.44)[0] };
    ty.tags.forEach(function (t) { t._w = t.offsetWidth; t._h = t.offsetHeight; });
  }
  function tyRender(r) {
    var g = tyGeo; if (!g.bw) return;
    var h = g.hubA;
    // Messlinien aus K3 rasten auf der Nabe ein
    var ml = eout(seg(r, 0, 0.16)), mf = 1 - seg(r, 0.2, 0.3);
    var sx1 = 0, sy1 = g.bh * 0.06, sx2 = 0, sy2 = g.bh * 0.94;
    m1.setAttribute('x1', sx1); m1.setAttribute('y1', sy1); m1.setAttribute('x2', lerp(sx1, h[0], ml)); m1.setAttribute('y2', lerp(sy1, h[1], ml));
    m2.setAttribute('x1', sx2); m2.setAttribute('y1', sy2); m2.setAttribute('x2', lerp(sx2, h[0], ml)); m2.setAttribute('y2', lerp(sy2, h[1], ml));
    m1.style.opacity = m2.style.opacity = mf.toFixed(3);
    hubRing.setAttribute('cx', h[0]); hubRing.setAttribute('cy', h[1]);
    hubRing.setAttribute('r', (ml >= 1 ? 10 + 18 * seg(r, 0.16, 0.24) : 0).toFixed(1));
    hubRing.style.opacity = (seg(r, 0.15, 0.17) * mf).toFixed(3);
    // Roll-Wechsel
    var t = eio(seg(r, 0.38, 0.62));
    ty.a.style.transformOrigin = (h[0]) + 'px ' + (h[1]) + 'px';
    ty.a.style.transform = 'translateX(' + (-18 * t) + '%) rotate(' + (-32 * t).toFixed(2) + 'deg) scale(' + (1 + 0.12 * t).toFixed(3) + ')';
    ty.a.style.opacity = (1 - seg(r, 0.5, 0.62)).toFixed(3);
    var hb = g.hubB;
    var rad = lerp(0, Math.hypot(g.bw, g.bh) * 1.05, t);
    ty.b.style.clipPath = 'circle(' + rad.toFixed(1) + 'px at ' + hb[0].toFixed(1) + 'px ' + hb[1].toFixed(1) + 'px)';
    ty.b.style.webkitClipPath = ty.b.style.clipPath;
    ty.b.style.transformOrigin = hb[0] + 'px ' + hb[1] + 'px';
    ty.b.style.transform = 'rotate(' + (28 * (1 - t)).toFixed(2) + 'deg) scale(' + (1.12 - 0.12 * t).toFixed(3) + ')';
    var fade = seg(r, 0.86, 0.98);
    ty.b.style.opacity = (1 - 0.82 * fade).toFixed(3);
    // Texte
    ty.A.style.opacity = (1 - seg(r, 0.36, 0.46)).toFixed(3);
    ty.A.style.transform = 'translateY(' + (-16 * seg(r, 0.36, 0.46)).toFixed(1) + 'px)';
    var bo = seg(r, 0.56, 0.66);
    ty.B.style.opacity = bo.toFixed(3);
    ty.B.style.transform = 'translateY(' + (16 * (1 - bo)).toFixed(1) + 'px)';
    ty.B.classList.toggle('is-on', bo > 0.05);
    // Beschriftung Montierkopf / Drehteller
    var tg = [[g.mount, seg(r, 0.66, 0.74), tl1, [-1, -0.3]], [g.table, seg(r, 0.72, 0.8), tl2, [-1, 0.2]]];
    tg.forEach(function (x, i) {
      var tag = ty.tags[i], pt = x[0], v = x[1] * (1 - fade);
      var tx = Math.max(12, pt[0] - 190), tyy = clamp(pt[1] + x[3][1] * 60 - 14, 10, g.bh - 44);
      tag.style.left = tx + 'px'; tag.style.top = tyy + 'px'; tag.style.opacity = v.toFixed(3);
      var lx = tx + (tag._w || 110), ly = tyy + (tag._h || 30) / 2;
      x[2].setAttribute('x1', lx); x[2].setAttribute('y1', ly);
      x[2].setAttribute('x2', lerp(lx, pt[0], eout(x[1]))); x[2].setAttribute('y2', lerp(ly, pt[1], eout(x[1])));
      x[2].style.opacity = v.toFixed(3);
    });
    // Reifenkontur bleibt als Linie und wird zum Stempel
    var rr = seg(r, 0.84, 0.92), shrink = eio(seg(r, 0.92, 1));
    var cx = lerp(hb[0], g.bw * 0.82, shrink), cy = lerp(hb[1], g.bh * 0.18, shrink);
    var R = lerp(g.tyreR * 0.98, 34, shrink);
    tyreRing.setAttribute('cx', cx.toFixed(1)); tyreRing.setAttribute('cy', cy.toFixed(1)); tyreRing.setAttribute('r', Math.max(0, R).toFixed(1));
    var circ = 2 * Math.PI * Math.max(R, 1);
    tyreRing.style.strokeDasharray = circ.toFixed(1);
    tyreRing.style.strokeDashoffset = (circ * (1 - rr)).toFixed(1);
    tyreRing.style.strokeWidth = (2 + 1.5 * shrink).toFixed(2);
    tyreRing.style.opacity = rr > 0 ? 1 : 0;
  }

  /* ================= K7 Tor ================= */
  var gate = { sec: $('#afspraak'), photo: $('#gatePhoto'), strip: $('#gateStrip'), lamps: $$('.gate__lamp') };
  var gateGeo = {};
  function gateMeasure() {
    var bw = gate.photo.clientWidth, bh = gate.photo.clientHeight;
    var map = coverMap(bw, bh, 2560, 1440, 0.74, 0.59);
    var a = map(0.515, 0.79), b = map(0.965, 0.79);
    gateGeo = { a: a, b: b };
    gate.strip.style.left = a[0] + 'px'; gate.strip.style.top = (a[1] - 6) + 'px';
    gate.strip.style.width = (b[0] - a[0]) + 'px';
    var l1 = map(0.475, 0.534), l2 = map(0.915, 0.293);
    gate.lamps[0].style.left = l1[0] + 'px'; gate.lamps[0].style.top = l1[1] + 'px';
    gate.lamps[1].style.left = l2[0] + 'px'; gate.lamps[1].style.top = l2[1] + 'px';
  }
  var lightLevel = 0;
  function setLight(n) {
    lightLevel = n;
    gate.strip.style.opacity = (0.18 + 0.2 * n).toFixed(2);
    gate.strip.style.transform = 'scaleX(' + (0.55 + 0.1125 * n).toFixed(3) + ') scaleY(' + (1 + 0.9 * n).toFixed(2) + ')';
    gate.sec.classList.toggle('lvl-4', n >= 4);
    $$('.form__meter i').forEach(function (i, k) { i.classList.toggle('on', k < n); });
    $('#lightTxt').textContent = 'Licht aan de deur: ' + n + ' / 4';
  }
  function gateRender(q) {
    gate.photo.style.transform = 'scale(' + (1 + 0.12 * eio(q)).toFixed(4) + ')';
  }

  /* ================= Formular ================= */
  var form = $('#form');
  var fields = {
    naam: [form.elements.naam, function (v) { return v.trim().length >= 2; }],
    telefoon: [form.elements.telefoon, function (v) { return (v.match(/\d/g) || []).length >= 8 && /^[0-9+()\s\-]+$/.test(v.trim()); }],
    email: [form.elements.email, function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }],
    anliegen: [form.elements.anliegen, function (v) { return v.trim().length >= 3; }]
  };
  function validate(showBad) {
    var n = 0, firstBad = null;
    Object.keys(fields).forEach(function (k) {
      var el = fields[k][0], ok = fields[k][1](el.value), wrap = el.closest('.fld');
      if (ok) n++;
      wrap.classList.toggle('is-ok', ok);
      wrap.classList.toggle('is-bad', !ok && (showBad || (el.dataset.touched === '1' && el.value.length > 0)));
      el.setAttribute('aria-invalid', ok ? 'false' : (showBad ? 'true' : 'false'));
      if (!ok && !firstBad) firstBad = el;
    });
    setLight(n);
    return firstBad;
  }
  Object.keys(fields).forEach(function (k) {
    var el = fields[k][0];
    el.addEventListener('input', function () { validate(); });
    el.addEventListener('blur', function () { el.dataset.touched = '1'; validate(); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = validate(true), msg = $('#formMsg'), btn = $('#sendBtn');
    if (bad) { msg.textContent = 'Vul nog even alle vier de velden in – dan gaat het licht aan de deur helemaal aan.'; bad.focus(); return; }
    var v = function (k) { return fields[k][0].value.trim(); };
    var subject = 'Afspraak / vraag via de website – ' + v('naam');
    var body = 'Naam: ' + v('naam') + '\nTelefoon: ' + v('telefoon') + '\nE-mail: ' + v('email') + '\n\nWaarmee kunnen we u helpen?\n' + v('anliegen') + '\n';
    var href = 'mailto:info@hogeweg-auto.nl?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    btn.classList.add('is-sent');
    msg.textContent = 'Uw e-mailprogramma opent met de ingevulde gegevens. Lukt dat niet? Bel 026 361 69 36.';
    stampStep('afspraak-sent');
    window.location.href = href;
  });
  validate();

  /* Route erst nach Klick */
  $('#routeBtn').addEventListener('click', function () { var h = $('#routeHint'); h.hidden = !h.hidden; });

  /* ================= K5 Werkbon ================= */
  var vehSeg = $('#vehSeg'), klSeg = $('#klSeg');
  function glide(segEl) {
    var act = $('[aria-checked="true"],[aria-selected="true"]', segEl), gl = $('.seg__glide', segEl);
    if (!act) return;
    gl.style.width = act.offsetWidth + 'px'; gl.style.height = act.offsetHeight + 'px';
    gl.style.transform = 'translate(' + act.offsetLeft + 'px,' + act.offsetTop + 'px)';
  }
  var veh = 'Personenauto';
  $$('button', vehSeg).forEach(function (b) {
    b.addEventListener('click', function () {
      $$('button', vehSeg).forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
      veh = b.dataset.v; $('#paperVeh').textContent = veh; glide(vehSeg);
    });
  });
  vehSeg.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var bs = $$('button', vehSeg), i = bs.findIndex(function (x) { return x.getAttribute('aria-checked') === 'true'; });
    var n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; n.click(); n.focus();
  });
  var picked = [];
  var rowsEl = $('#paperRows'), countB = $('#paperCount'), emptyEl = $('#paperEmpty');
  function updCount() {
    countB.textContent = picked.length; countB.classList.remove('tick'); void countB.offsetWidth; countB.classList.add('tick');
    emptyEl.hidden = picked.length > 0;
  }
  $$('#jobs button').forEach(function (b) {
    var name = b.childNodes[1].textContent.trim();
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop');
      if (on) {
        picked.push(name);
        var li = document.createElement('li'); li.textContent = name; li.dataset.n = name; rowsEl.appendChild(li);
      } else {
        picked = picked.filter(function (x) { return x !== name; });
        var old = $$('li', rowsEl).filter(function (x) { return x.dataset.n === name && !x.classList.contains('is-out'); })[0];
        if (old) { old.classList.add('is-out'); setTimeout(function () { old.remove(); }, RM ? 0 : 460); }
      }
      updCount();
    });
  });
  $('#sendBon').addEventListener('click', function () {
    if (!picked.length) {
      emptyEl.textContent = 'Kies eerst minstens één werkzaamheid.';
      var p = $('#paper'); p.animate && !RM && p.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 320 });
      return;
    }
    var txt = veh + ': ' + picked.join(', ');
    anl.value = txt; anl.dataset.auto = '1'; validate();
    var wb = $('#werkbon');
    if (!RM) { wb.classList.add('is-sent'); setTimeout(function () { wb.classList.remove('is-sent'); }, 1600); }
    setTimeout(function () {
      document.getElementById('afspraak').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
      setTimeout(function () { fields.naam[0].focus({ preventScroll: true }); }, RM ? 0 : 900);
    }, RM ? 0 : 420);
  });

  /* ================= K6 Kentekenloket ================= */
  var klCta = $('#klCta'), klLabel = $('#klCtaLabel');
  $$('button', klSeg).forEach(function (b) {
    b.addEventListener('click', function () {
      $$('button', klSeg).forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); x.tabIndex = x === b ? 0 : -1; });
      glide(klSeg);
      var over = b.dataset.v === 'overschrijven';
      var pOver = $('#kl-over'), pOther = $('#kl-other');
      var show = over ? pOver : pOther, hide = over ? pOther : pOver;
      hide.hidden = true; show.hidden = false;
      pOther.setAttribute('aria-labelledby', b.id);
      if (!RM && show.animate) show.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.22,1,.36,1)' });
      klCta.setAttribute('data-prefill', 'Kentekenloket: ' + b.dataset.v);
      klLabel.textContent = over ? 'Kenteken overschrijven – afspraak maken' : (b.dataset.v === 'schorsen' ? 'Schorsen – afspraak maken' : 'Schorsing beëindigen – afspraak maken');
    });
  });
  klSeg.addEventListener('keydown', function (e) {
    if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].indexOf(e.key) < 0) return;
    e.preventDefault();
    var bs = $$('button', klSeg), i = bs.findIndex(function (x) { return x.getAttribute('aria-selected') === 'true'; });
    var fwd = e.key === 'ArrowRight' || e.key === 'ArrowDown';
    var n = bs[(i + (fwd ? 1 : bs.length - 1)) % bs.length]; n.click(); n.focus();
  });
  $$('button', klSeg).forEach(function (x, i) { x.tabIndex = i === 0 ? 0 : -1; });
  // Headline Wort für Wort: Plex Mono -> Bricolage
  var klH = $('.kl__h');
  klH.innerHTML = klH.textContent.split(' ').map(function (w) { return '<span class="w mw">' + w + '</span>'; }).join(' ');
  var words = $$('.w', klH);

  /* ================= Detail-Lade ================= */
  var drawer = $('#drawer'), dBody = $('#drawerBody'), lastFocus = null;
  function openDrawer(id) {
    var tpl = document.getElementById(id); if (!tpl) return;
    lastFocus = document.activeElement;
    dBody.innerHTML = ''; dBody.appendChild(tpl.content.cloneNode(true));
    drawer.hidden = false; document.body.style.overflow = 'hidden';
    $('.drawer__panel', drawer).focus();
  }
  function closeDrawer() {
    if (drawer.hidden) return;
    drawer.hidden = true; document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  $$('[data-drawer]').forEach(function (b) { b.addEventListener('click', function () { openDrawer(b.dataset.drawer); }); });
  $$('[data-close]', drawer).forEach(function (b) { b.addEventListener('click', closeDrawer); });

  /* ================= Footer ================= */
  $('#toTop').addEventListener('click', function () {
    var done = railRows.filter(function (li) { return li.classList.contains('is-done'); }).reverse();
    done.forEach(function (li, i) { setTimeout(function () { li.classList.remove('is-done'); }, RM ? 0 : i * 90); });
    window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
    setTimeout(function () { stampStep('ontvangst'); }, RM ? 0 : 1400);
  });

  /* ================= Sichtbarkeit (ohne Scrub) ================= */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var el = en.target;
      if (el.classList.contains('kinline') && en.isIntersecting) el.classList.add('is-in');
      if (el.id === 'relay' && en.isIntersecting) { el.classList.add('is-run'); el.style.setProperty('--rl', 1); }
      if (el.id === 'paper' && en.isIntersecting) { $('#stamp').classList.add('is-on'); }
      if (el.id === 'stampFoot' && en.isIntersecting) el.classList.add('is-on');
      if (el === klH && en.isIntersecting) {
        klH.classList.remove('is-pending');
        words.forEach(function (w, i) { setTimeout(function () { w.classList.remove('mw'); }, RM ? 0 : 160 + i * 110); });
      }
    });
  }, { threshold: 0.35 });
  $$('.kinline').forEach(function (k) { io.observe(k); });
  io.observe($('#relay')); io.observe($('#paper')); io.observe($('#stampFoot')); io.observe(klH);
  klH.classList.add('is-pending');

  // Daumen-Leiste: nach dem Hero sichtbar, über dem Formular aus
  var thumb = $('#thumb'), heroOut = false, formIn = false;
  function thumbUpd() { thumb.classList.toggle('is-on', heroOut && !formIn); }
  new IntersectionObserver(function (en) { heroOut = !en[0].isIntersecting; thumbUpd(); }, { threshold: 0.05 }).observe($('#ontvangst'));
  new IntersectionObserver(function (en) { formIn = en[0].isIntersecting; thumbUpd(); }, { threshold: 0, rootMargin: '0px 0px -10% 0px' }).observe(form);

  // Werkbon-Rand: kompakt nach dem Hero, aus bei Kapitel 5
  new IntersectionObserver(function (en) { rail.classList.toggle('is-compact', !en[0].isIntersecting); }, { threshold: 0.6 }).observe($('#ontvangst'));
  new IntersectionObserver(function (en) { rail.classList.toggle('is-hidden', en[0].isIntersecting); }, { threshold: 0.25 }).observe($('#werkbon'));
  // Stempel je Kapitel
  var secIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { var st = en.target.getAttribute('data-step-sec'); stampStep(st); hereStep(st); }
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  $$('[data-step-sec]').forEach(function (s) { secIO.observe(s); });

  /* ================= Scroll-Szenen ================= */
  function measureAll() { apkMeasure(); tyMeasure(); gateMeasure(); glide(vehSeg); glide(klSeg); }
  measureAll();
  setLight(lightLevel);

  if (RM) {
    apkStatic(); readReveal(1); readDawn(0);
    tyRender(0.8); gateRender(0);
    gate.photo.style.clipPath = 'none';
    var jobsEl = $('#jobs'); jobsEl.style.setProperty('--pen', '100%');
    words.forEach(function (w) { w.classList.remove('mw'); });
    $('#relay').classList.add('is-run'); $('#relay').style.setProperty('--rl', 1);
    $('#stamp').classList.add('is-on'); $('#stampFoot').classList.add('is-on');
    $$('.kinline').forEach(function (k) { k.classList.add('is-in'); });
    window.addEventListener('resize', function () { measureAll(); apkStatic(); tyRender(0.8); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measureAll(); apkStatic(); tyRender(0.8); });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  var stateK2 = { p: 0 }, stateK4 = { p: 0 }, stateK7 = { p: 0 };

  apkRender(0);
  gsap.to(stateK2, { p: 1, ease: 'none', onUpdate: function () { apkRender(stateK2.p); },
    scrollTrigger: { trigger: '.apk__track', start: 'top top', end: 'bottom bottom', scrub: 0.6 } });

  readReveal(0);
  ScrollTrigger.create({ trigger: '#werkplaats', start: 'top top', end: function () { return '+=' + window.innerHeight * 0.85; }, scrub: true,
    onUpdate: function (s) { readReveal(s.progress); }, onRefresh: function (s) { readReveal(s.progress); } });
  ScrollTrigger.create({ trigger: '#readFoot', start: 'top 95%', end: 'bottom 55%', scrub: true,
    onUpdate: function (s) { readDawn(s.progress); }, onRefresh: function (s) { readDawn(s.progress); } });

  tyRender(0);
  gsap.to(stateK4, { p: 1, ease: 'none', onUpdate: function () { tyRender(stateK4.p); },
    scrollTrigger: { trigger: '.tyre__track', start: 'top top', end: 'bottom bottom', scrub: 0.6 } });

  // Kugelschreiber-Linie entlang der Liste
  var jobs = $('#jobs'), jobLis = $$('li', jobs);
  jobs.classList.add('is-pending');
  ScrollTrigger.create({ trigger: jobs, start: 'top 82%', end: 'bottom 62%', scrub: 0.4,
    onUpdate: function (s) {
      var pc = s.progress * 100;
      jobs.style.setProperty('--pen', pc.toFixed(1) + '%');
      jobs.style.setProperty('--penop', s.progress > 0 && s.progress < 1 ? 1 : 0);
      var H = jobs.offsetHeight;
      jobLis.forEach(function (li) { if ((li.offsetTop + 10) / H * 100 <= pc + 2) li.classList.add('is-seen'); });
    },
    onLeave: function () { jobLis.forEach(function (li) { li.classList.add('is-seen'); }); } });

  // Dämmerung: Papierkante wird Lichtlinie
  ScrollTrigger.create({ trigger: '#klDusk', start: 'top bottom', end: 'bottom top', scrub: true,
    onUpdate: function (s) { $('#klDusk').style.setProperty('--edge', (0.2 + 0.8 * s.progress).toFixed(3)); } });

  // Tor: von unten aufziehen, dann Dolly (nur Desktop/Tablet gepinnt)
  var mm = gsap.matchMedia();
  mm.add('(min-width: 768px)', function () {
    gate.photo.style.clipPath = 'inset(100% 0 0 0)';
    var st1 = ScrollTrigger.create({ trigger: '#afspraak', start: 'top bottom', end: 'top top', scrub: true,
      onUpdate: function (s) { var c = eout(s.progress); gate.photo.style.clipPath = 'inset(' + ((1 - c) * 100).toFixed(2) + '% 0 0 0)'; },
      onLeave: function () { gate.photo.style.clipPath = 'none'; } });
    var tw = gsap.to(stateK7, { p: 1, ease: 'none', onUpdate: function () { gateRender(stateK7.p); },
      scrollTrigger: { trigger: '.gate__track', start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
    return function () { st1.kill(); tw.scrollTrigger && tw.scrollTrigger.kill(); tw.kill(); gate.photo.style.clipPath = 'none'; gate.photo.style.transform = ''; };
  });
  mm.add('(max-width: 767px)', function () {
    gate.photo.style.clipPath = 'none';
    var tw = gsap.to(stateK7, { p: 1, ease: 'none', onUpdate: function () { gateRender(stateK7.p); },
      scrollTrigger: { trigger: '#gatePhoto', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    return function () { tw.scrollTrigger && tw.scrollTrigger.kill(); tw.kill(); };
  });

  ScrollTrigger.addEventListener('refreshInit', measureAll);
  ScrollTrigger.addEventListener('refresh', function () { apkRender(stateK2.p); tyRender(stateK4.p); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();

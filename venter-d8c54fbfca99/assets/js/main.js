/* Venter Sistemas · Technik-Fassung · main.js */
(function () {
  'use strict';

  var doc = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mobileMQ = window.matchMedia('(max-width: 767px)');
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var motionOn = function () { return hasGsap && !reduceMQ.matches; };

  function syncMotionClass() { doc.classList.toggle('motion', motionOn()); }
  syncMotionClass();

  if (hasGsap) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.defaults({ ease: 'power2.inOut' });
  }

  /* ---------------- Kopf, Fortschritt, Mobil-Leiste ---------------- */
  var hdr = $('[data-hdr]');
  var mbar = $('[data-mbar]');
  var k1 = $('#vista');
  var formEl = $('[data-form]');
  var formVisible = false;
  var ticking = false;

  function heroThreshold() {
    var end = k1.offsetTop + k1.offsetHeight - window.innerHeight * 1.25;
    return Math.max(end, window.innerHeight * 0.6);
  }

  function onScroll() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;
    var past = y > heroThreshold();
    hdr.classList.toggle('is-solid', past);
    var max = doc.scrollHeight - window.innerHeight;
    hdr.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    if (mbar) mbar.classList.toggle('is-on', past && !formVisible && !doc.classList.contains('menu-lock'));
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  if ('IntersectionObserver' in window && formEl) {
    new IntersectionObserver(function (entries) {
      formVisible = entries[0].isIntersecting;
      onScroll();
    }, { threshold: 0.05 }).observe(formEl);
  }

  /* ---------------- Vollbild-Menü ---------------- */
  var burger = $('[data-burger]');
  var menu = $('[data-menu]');
  function setMenu(open) {
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', String(open));
    burger.querySelector('.hdr__burger-txt').textContent = open ? 'Cerrar' : 'Menú';
    hdr.classList.toggle('menu-open', open);
    doc.classList.toggle('menu-lock', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { var first = menu.querySelector('a'); if (first) first.focus(); }
    onScroll();
  }
  burger.addEventListener('click', function () { setMenu(menu.hidden); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); }
  });
  window.addEventListener('resize', function () { if (window.innerWidth > 1180 && !menu.hidden) setMenu(false); });

  /* ---------------- Hero-Film ---------------- */
  var video = $('[data-hero-video]');
  var vidBtn = $('[data-vid-toggle]');
  function setVidUI(paused) {
    vidBtn.setAttribute('aria-pressed', String(paused));
    vidBtn.querySelector('.vid-toggle__txt').textContent = paused ? 'Reproducir vídeo' : 'Pausar vídeo';
    vidBtn.setAttribute('aria-label', paused ? 'Reproducir vídeo' : 'Pausar vídeo');
  }
  if (video) {
    var mobileSrc = mobileMQ.matches;
    video.muted = true;
    video.setAttribute('poster', mobileSrc ? 'assets/img/hero-mobil-poster.webp' : 'assets/img/hero-desktop-poster.webp');
    video.src = mobileSrc ? 'assets/video/hero-mobil.mp4' : 'assets/video/hero-desktop.mp4';
    video.addEventListener('playing', function () { video.classList.add('is-playing'); setVidUI(false); });
    video.addEventListener('pause', function () { setVidUI(true); });
    var tryPlay = function () {
      var p = video.play();
      if (p && p.catch) p.catch(function () { setVidUI(true); });
    };
    tryPlay();
    var unlock = function () {
      if (video.paused && vidBtn.getAttribute('data-user-paused') !== '1') tryPlay();
      document.removeEventListener('pointerdown', unlock);
      document.removeEventListener('touchstart', unlock);
    };
    document.addEventListener('pointerdown', unlock, { passive: true });
    document.addEventListener('touchstart', unlock, { passive: true });
    vidBtn.addEventListener('click', function () {
      if (video.paused) { vidBtn.removeAttribute('data-user-paused'); tryPlay(); }
      else { vidBtn.setAttribute('data-user-paused', '1'); video.pause(); }
    });
  }

  /* ---------------- Beschlag: Tropfen und Spuren ---------------- */
  (function drops() {
    var seed = 7;
    var rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    var ns = 'http://www.w3.org/2000/svg';
    $$('[data-fog]').forEach(function (fog) {
      var svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 100 100');
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('aria-hidden', 'true');
      var i, el;
      for (i = 0; i < 70; i++) {
        el = document.createElementNS(ns, 'ellipse');
        var r = 0.12 + rnd() * 0.42;
        el.setAttribute('cx', (rnd() * 100).toFixed(2));
        el.setAttribute('cy', (rnd() * 100).toFixed(2));
        el.setAttribute('rx', r.toFixed(2));
        el.setAttribute('ry', (r * 1.25).toFixed(2));
        el.setAttribute('fill', 'rgba(255,255,255,' + (0.35 + rnd() * 0.4).toFixed(2) + ')');
        svg.appendChild(el);
      }
      for (i = 0; i < 9; i++) {
        el = document.createElementNS(ns, 'path');
        var x = 6 + rnd() * 88, y = rnd() * 50, len = 14 + rnd() * 36, w = (rnd() - 0.5) * 1.6;
        el.setAttribute('d', 'M' + x.toFixed(2) + ' ' + y.toFixed(2) + ' q' + w.toFixed(2) + ' ' + (len / 2).toFixed(2) + ' ' + (w / 2).toFixed(2) + ' ' + len.toFixed(2));
        el.setAttribute('fill', 'none');
        el.setAttribute('stroke', 'rgba(255,255,255,.42)');
        el.setAttribute('stroke-width', (0.18 + rnd() * 0.22).toFixed(2));
        el.setAttribute('vector-effect', 'non-scaling-stroke');
        el.style.strokeWidth = (1.2 + rnd() * 1.4).toFixed(1) + 'px';
        svg.appendChild(el);
      }
      fog.appendChild(svg);
    });
  })();

  /* ---------------- Anliegen vorbelegen ---------------- */
  var msg = $('[data-msg]');
  var lastPrefill = '';
  var typer = null;
  function prefill(text) {
    if (!msg || !text) return;
    var cur = msg.value.trim();
    var target = (!cur || cur === lastPrefill) ? text : (cur.indexOf(text) > -1 ? cur : cur + '\n' + text);
    lastPrefill = target;
    if (typer) window.clearInterval(typer);
    if (!motionOn()) { msg.value = target; return; }
    var start = (cur && target.indexOf(cur) === 0) ? cur.length : 0;
    var steps = 24, i = 0;
    msg.value = target.slice(0, start);
    typer = window.setInterval(function () {
      i++;
      msg.value = target.slice(0, start + Math.round((target.length - start) * i / steps));
      if (i >= steps) { window.clearInterval(typer); typer = null; }
    }, 25);
  }
  function goContact() {
    var c = $('#contacto');
    if (c) c.scrollIntoView({ behavior: motionOn() ? 'smooth' : 'auto', block: 'start' });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-prefill]');
    if (!a) return;
    prefill(a.getAttribute('data-prefill'));
    var dlg = a.closest('dialog');
    if (dlg) { e.preventDefault(); dlg.close(); window.setTimeout(goContact, 30); }
  });

  /* ---------------- Dialoge „Más información“ ---------------- */
  $$('[data-open-dialog]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var d = document.getElementById(btn.getAttribute('data-open-dialog'));
      if (d && d.showModal) { d.showModal(); d._opener = btn; }
    });
  });
  $$('dialog.dlg').forEach(function (d) {
    d.addEventListener('click', function (e) {
      if (e.target === d || (e.target.closest('[data-close]') && !e.target.closest('[data-prefill]'))) d.close();
    });
    d.addEventListener('close', function () { if (d._opener && !d.contains(document.activeElement)) d._opener.focus({ preventScroll: true }); });
  });

  /* ---------------- K4 · Konfigurator ---------------- */
  var COLORS = [
    ['Blanco', '#ffffff'], ['Negro', '#000000'], ['Gris antracita', '#33373d'], ['Gris', '#808285'],
    ['Gris Plata', '#abb8c3'], ['Anodizado Plata', '#abb8c3'], ['Anodizado Inox', '#d1d5db'], ['Azul', '#1863dc'],
    ['Crema', null], ['Bronce', null], ['Marrón', null], ['Roble Dorado', null], ['Nogal', null],
    ['Caoba', null], ['Embero', null], ['Sapelly', null], ['Verde', null], ['Rojo', null], ['Otros', null]
  ];
  var APERTURA = {
    'abatible': 'Abatible', 'practicable': 'Practicable', 'oscilobatiente': 'Oscilobatiente',
    'oscilo-paralela': 'Oscilo-paralela', 'corredera': 'Corredera', 'corredera-elevable': 'Corredera elevable'
  };
  var cfgForm = $('[data-config]');
  var win = $('[data-win]');
  var s1 = $('[data-s1]'), s2 = $('[data-s2]'), curtain = $('[data-curtain]');
  var sumEl = $('[data-sum]');
  var colorWrap = $('[data-colors]');

  COLORS.forEach(function (c, i) {
    var lab = document.createElement('label');
    lab.className = 'chip';
    if (!c[1]) lab.setAttribute('data-wood', 'true');
    else lab.style.setProperty('--sw', c[1]);
    lab.innerHTML = '<input type="radio" name="color" value="' + c[0] + '"' + (i === 0 ? ' checked' : '') + '><span>' + c[0] + '</span>';
    colorWrap.appendChild(lab);
  });

  function sashSVG(w, h, hdl) {
    var p = 18;
    var ring = 'M0 0H' + w + 'V' + h + 'H0Z M' + p + ' ' + p + 'V' + (h - p) + 'H' + (w - p) + 'V' + p + 'Z';
    var hx = hdl === 'r' ? w - p / 2 - 3 : (hdl === 'l' ? p / 2 - 3 : -100);
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
      '<path class="s-prof" fill-rule="evenodd" d="' + ring + '"/>' +
      '<path class="s-veta" fill-rule="evenodd" fill="url(#veta)" d="' + ring + '"/>' +
      '<rect class="s-glass" x="' + p + '" y="' + p + '" width="' + (w - 2 * p) + '" height="' + (h - 2 * p) + '"/>' +
      '<line class="s-ref" x1="' + (p + (w - 2 * p) * 0.18) + '" y1="' + (h - p - 14) + '" x2="' + (w - p - 14) + '" y2="' + (p + (h - 2 * p) * 0.42) + '"/>' +
      (hx > 0 ? '<rect class="s-hdl" x="' + hx + '" y="' + (h / 2 - 20) + '" width="6" height="40" rx="3"/>' : '') +
      '</svg>';
  }

  var HOLE_W = 320, HOLE_H = 380;
  function layout(type) {
    var st1 = s1.style, st2 = s2.style;
    if (type === 'practicable') {
      st1.left = '0'; st1.width = '50%'; st2.left = '50%'; st2.width = '50%'; st2.display = '';
      s1.innerHTML = sashSVG(HOLE_W / 2, HOLE_H, 'r');
      s2.innerHTML = sashSVG(HOLE_W / 2, HOLE_H, 'n');
    } else if (type === 'corredera' || type === 'corredera-elevable' || type === 'oscilo-paralela') {
      st1.left = '0'; st1.width = '52%'; st2.left = '48%'; st2.width = '52%'; st2.display = '';
      s1.innerHTML = sashSVG(HOLE_W * 0.52, HOLE_H, 'r');
      s2.innerHTML = sashSVG(HOLE_W * 0.52, HOLE_H, 'l');
      s2.style.zIndex = 2; s1.style.zIndex = 1;
    } else {
      st1.left = '0'; st1.width = '100%'; st2.display = 'none';
      s1.innerHTML = sashSVG(HOLE_W, HOLE_H, 'r');
    }
  }

  var state = { material: 'PVC', apertura: 'oscilobatiente', color: 'Blanco', persiana: 'no' };
  var currentTl = null;

  function summary() {
    return 'Ventana de ' + state.material + ' · ' + APERTURA[state.apertura] + ' · ' + state.color + ' · ' +
      (state.persiana === 'si' ? 'con persiana' : 'sin persiana');
  }

  function openWindow(animate) {
    if (!hasGsap) return;
    if (currentTl) currentTl.kill();
    gsap.set([s1, s2], { clearProps: 'transform', x: 0, y: 0, z: 0, xPercent: 0, rotationX: 0, rotationY: 0 });
    var t = state.apertura;
    var tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } });
    if (state.persiana === 'si') {
      tl.fromTo(curtain, { scaleY: 0 }, { scaleY: 0.85, duration: 0.45 }, 0).to(curtain, { scaleY: 0.12, duration: 0.45 }, 0.45);
    } else {
      tl.to(curtain, { scaleY: 0, duration: 0.3 }, 0);
    }
    var o = state.persiana === 'si' ? 0.9 : 0;
    if (t === 'abatible') {
      tl.set(s1, { transformOrigin: '0% 50%' }, o).to(s1, { rotationY: -44, duration: 0.9 }, o);
    } else if (t === 'practicable') {
      tl.set(s1, { transformOrigin: '0% 50%' }, o).set(s2, { transformOrigin: '100% 50%' }, o)
        .to(s1, { rotationY: -42, duration: 0.9 }, o).to(s2, { rotationY: 42, duration: 0.9 }, o);
    } else if (t === 'oscilobatiente') {
      tl.set(s1, { transformOrigin: '50% 100%' }, o)
        .to(s1, { rotationX: -12, duration: 0.4 }, o)
        .to(s1, { rotationX: 0, duration: 0.2 }, o + 0.5)
        .set(s1, { transformOrigin: '0% 50%' }, o + 0.7)
        .to(s1, { rotationY: -44, duration: 0.6 }, o + 0.7);
    } else if (t === 'oscilo-paralela') {
      tl.set(s2, { transformOrigin: '50% 100%' }, o)
        .to(s2, { rotationX: -8, duration: 0.3 }, o)
        .to(s2, { rotationX: 0, z: 40, duration: 0.25 }, o + 0.3)
        .to(s2, { xPercent: -86, duration: 0.45 }, o + 0.55);
    } else if (t === 'corredera') {
      tl.to(s2, { xPercent: -86, duration: 0.9 }, o);
    } else if (t === 'corredera-elevable') {
      tl.to(s2, { y: -6, duration: 0.25 }, o).to(s2, { xPercent: -86, duration: 0.65 }, o + 0.25);
    }
    currentTl = tl;
    if (animate) tl.play(0); else tl.progress(1);
  }

  function readState() {
    var fd = new FormData(cfgForm);
    state.material = fd.get('material') || 'PVC';
    state.apertura = fd.get('apertura') || 'oscilobatiente';
    state.color = fd.get('color') || 'Blanco';
    state.persiana = fd.get('persiana') || 'no';
  }

  function render(changed) {
    readState();
    var col = COLORS.filter(function (c) { return c[0] === state.color; })[0];
    win.style.setProperty('--prof', col && col[1] ? col[1] : '#ffffff');
    win.setAttribute('data-wood', col && col[1] ? 'false' : 'true');
    win.setAttribute('data-persiana', state.persiana);
    win.setAttribute('data-material', state.material.toLowerCase());
    if (changed === 'apertura' || !changed) { win.setAttribute('data-type', state.apertura); layout(state.apertura); }
    sumEl.textContent = summary();
    if (changed === 'apertura' || changed === 'persiana' || changed === 'material' || !changed) openWindow(motionOn() && !!changed);
  }
  cfgForm.addEventListener('change', function (e) { render(e.target.name); });
  win.addEventListener('click', function () { openWindow(motionOn()); });
  render(null);
  $('[data-prefill-config]').addEventListener('click', function () { prefill(summary()); });

  /* ---------------- K6 · Liste ---------------- */
  var k6Choice = '';
  $$('[data-k6-list] button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('[data-k6-list] button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      k6Choice = b.getAttribute('data-item');
    });
  });
  $('[data-prefill-k6]').addEventListener('click', function () {
    prefill('Presupuesto para nuevos cerramientos: ' + (k6Choice || 'otros cerramientos'));
  });

  /* ---------------- Formular (mailto) ---------------- */
  var status = $('[data-status]');
  formEl.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = formEl.elements;
    var bad = [];
    var check = function (el, ok) { el.setAttribute('aria-invalid', String(!ok)); if (!ok) bad.push(el); };
    check(f.nombre, f.nombre.value.trim().length > 1);
    check(f.telefono, /[0-9]{6,}/.test(f.telefono.value.replace(/[\s().+-]/g, '')));
    check(f.email, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim()));
    check(f.mensaje, f.mensaje.value.trim().length > 2);
    check(f.privacidad, f.privacidad.checked);
    if (bad.length) {
      status.classList.add('is-error');
      status.textContent = 'Revisa los campos marcados y acepta la política de privacidad.';
      bad[0].focus();
      return;
    }
    status.classList.remove('is-error');
    var body = [
      'Nombre: ' + f.nombre.value.trim(),
      'Teléfono: ' + f.telefono.value.trim(),
      'Email: ' + f.email.value.trim(),
      '',
      '¿Qué necesito?',
      f.mensaje.value.trim()
    ].join('\n');
    var url = 'mailto:info@venter.es?subject=' + encodeURIComponent('Solicitud de presupuesto · ' + f.nombre.value.trim()) +
      '&body=' + encodeURIComponent(body);
    status.textContent = 'Se abre tu programa de correo con la solicitud. Si no se abre, escríbenos a info@venter.es.';
    window.location.href = url;
  });
  $$('input, textarea', formEl).forEach(function (el) {
    el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') el.setAttribute('aria-invalid', 'false'); });
  });

  /* ---------------- Zähler und klare Zitate ---------------- */
  var countEl = $('[data-count]');
  function runCount() {
    var target = parseInt(countEl.getAttribute('data-count'), 10);
    if (!motionOn()) { countEl.textContent = target; return; }
    var t0 = null;
    var step = function (ts) {
      if (!t0) t0 = ts;
      var k = clamp((ts - t0) / 1200, 0, 1);
      countEl.textContent = Math.round(target * (1 - Math.pow(1 - k, 4)));
      if (k < 1) window.requestAnimationFrame(step);
    };
    countEl.textContent = '0';
    window.requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { runCount(); cio.disconnect(); }
    }, { threshold: 0.6 });
    cio.observe(countEl.parentNode);
    var qio = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('is-clear'); qio.unobserve(x.target); } });
    }, { threshold: 0.5 });
    $$('.k9-q').forEach(function (q) { qio.observe(q); });
  } else {
    $$('.k9-q').forEach(function (q) { q.classList.add('is-clear'); });
  }

  /* ---------------- K3 · Pfosten ---------------- */
  var k3Stage = $('[data-k3-stage]');
  var post = $('[data-k3-post]');
  var k3 = { v: 50, drag: false };
  function applySplit(v) {
    v = clamp(v, 30, 70);
    k3.v = v;
    k3Stage.style.setProperty('--split', v.toFixed(2));
    k3Stage.style.setProperty('--ba', (v < 50 ? (50 - v) / 20 * 8 : 0).toFixed(2));
    k3Stage.style.setProperty('--bb', (v > 50 ? (v - 50) / 20 * 8 : 0).toFixed(2));
    k3Stage.style.setProperty('--oa', (0.2 + 0.8 * clamp((v - 30) / 20, 0, 1)).toFixed(2));
    k3Stage.style.setProperty('--ob', (0.2 + 0.8 * clamp((70 - v) / 20, 0, 1)).toFixed(2));
    post.setAttribute('aria-valuenow', Math.round(v));
    post.setAttribute('aria-valuetext', v > 52 ? 'Aluminio en primer plano' : (v < 48 ? 'PVC en primer plano' : 'Mitad aluminio, mitad PVC'));
  }
  function fromPointer(e) {
    var r = k3Stage.getBoundingClientRect();
    return mobileMQ.matches ? (e.clientY - r.top) / r.height * 100 : (e.clientX - r.left) / r.width * 100;
  }
  post.addEventListener('pointerdown', function (e) {
    if (!doc.classList.contains('motion')) return;
    k3.drag = true; post.setPointerCapture(e.pointerId); applySplit(fromPointer(e));
  });
  post.addEventListener('pointermove', function (e) { if (k3.drag) applySplit(fromPointer(e)); });
  var endDrag = function () { k3.drag = false; };
  post.addEventListener('pointerup', endDrag);
  post.addEventListener('pointercancel', endDrag);
  post.addEventListener('keydown', function (e) {
    var d = 0;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') d = 4;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') d = -4;
    if (e.key === 'Home') { applySplit(30); e.preventDefault(); return; }
    if (e.key === 'End') { applySplit(70); e.preventDefault(); return; }
    if (d) { e.preventDefault(); applySplit(k3.v + d); }
  });

  /* ---------------- Scroll-Szenen (GSAP) ---------------- */
  if (hasGsap) {
    var mm = gsap.matchMedia();
    mm.add({
      desk: '(min-width: 768px)',
      mob: '(max-width: 767px)',
      motion: '(prefers-reduced-motion: no-preference)'
    }, function (ctx) {
      var c = ctx.conditions;
      syncMotionClass();
      if (!c.motion) { applySplit(50); return; }

      /* K1 · beschlagenes Fenster öffnet sich */
      var k1Stage = $('.k1-stage');
      var h1 = $('.k1-h');
      gsap.set('.k1-mullion', { scaleY: 0 });
      gsap.set(h1, { filter: 'blur(1.6px)', opacity: 0.8, textShadow: '0 0 22px rgba(255,255,255,.75)' });
      var tl1 = gsap.timeline({
        scrollTrigger: { trigger: '.k1-track', start: 'top top', end: 'bottom bottom', scrub: 0.6 }
      });
      tl1.to('.k1-hint', { autoAlpha: 0, duration: 0.06 }, 0.02)
        .to('.k1-mullion', { scaleY: 1, duration: 0.18 }, 0)
        .to('.sash--r', { xPercent: -100, duration: 0.42 }, 0.14)
        .to('[data-fog]', { '--clear': 116, duration: 0.42 }, 0.22)
        .to(h1, { filter: 'blur(0px)', opacity: 1, textShadow: '0 0 0px rgba(255,255,255,0)', duration: 0.22 }, 0.44)
        .to(['.k1-copy', '.vid-toggle'], { autoAlpha: 0, y: -28, duration: 0.12 }, 0.74)
        .to(k1Stage, { '--fi': 1, duration: 0.24, ease: 'power3.inOut' }, 0.76);

      /* K2 · Foto öffnet sich von der Scheibe aus */
      gsap.fromTo('[data-k2-photo]', { clipPath: 'inset(38% 38% 38% 38%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
        scrollTrigger: { trigger: '[data-k2-photo]', start: 'top 92%', end: 'top 30%', scrub: 0.6 }
      });
      gsap.from('.k2 .ln > span', {
        yPercent: 110, duration: 0.9, stagger: 0.09, ease: 'expo.out',
        scrollTrigger: { trigger: '.k2-text', start: 'top 80%' }
      });
      gsap.from(['.k2-p', '.k2-stat', '.k2-words', '.k2-text .link-arrow'], {
        y: 26, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'expo.out',
        scrollTrigger: { trigger: '.k2-p', start: 'top 88%' }
      });
      gsap.fromTo('.k2-drop span', { scaleY: 0 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: '.k2-drop', start: 'top 90%', end: 'bottom 55%', scrub: 0.6 }
      });

      /* K3 · Mittelpfosten wandert */
      var obj = { v: 50 };
      applySplit(50);
      gsap.set('.k3-white', { opacity: 0 });
      gsap.set('.k3-sketch .draw', { strokeDashoffset: 2800 });
      var tl3 = gsap.timeline({
        scrollTrigger: { trigger: '.k3-track', start: 'top top', end: 'bottom bottom', scrub: 0.6 },
        onUpdate: function () { if (!k3.drag) applySplit(obj.v); }
      });
      tl3.to(obj, { v: 70, duration: 0.26 }, 0.02)
        .to(obj, { v: 30, duration: 0.3 }, 0.3)
        .to(obj, { v: 50, duration: 0.16 }, 0.6)
        .to('.k3-white', { opacity: 1, duration: 0.12, ease: 'none' }, 0.8)
        .to('.k3-sketch .draw', { strokeDashoffset: 0, duration: 0.16, ease: 'power1.inOut' }, 0.84);

      /* K4 → K5 · Fenster wird zum Rahmen */
      gsap.fromTo('.k5', { clipPath: c.mob ? 'inset(6% 10% 0% 10%)' : 'inset(10% 26% 0% 26%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
        scrollTrigger: { trigger: '.k5', start: 'top bottom', end: 'top 20%', scrub: 0.6 }
      });

      /* K5 · Fahrt hinter dem festen Rahmen (nur Desktop) */
      if (c.desk) {
        var strip = $('[data-k5-strip]');
        var imgs = $$('.k5-slide img');
        var num = $('[data-k5-num]'), word = $('[data-k5-word]');
        var words = ['Terraza', 'Piscina', 'Galería'];
        var last = -1;
        var tl5 = gsap.timeline({
          scrollTrigger: {
            trigger: '.k5-track', start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true,
            onUpdate: function (self) {
              var idx = clamp(Math.round(clamp(self.progress / 0.82, 0, 1) * 2), 0, 2);
              if (idx !== last) { last = idx; num.textContent = '0' + (idx + 1); word.textContent = words[idx]; }
            }
          }
        });
        tl5.to(strip, { x: function () { return -(strip.scrollWidth - window.innerWidth); }, ease: 'none', duration: 0.82 }, 0)
          .fromTo(imgs, { xPercent: -6 }, { xPercent: 6, ease: 'none', duration: 0.82 }, 0)
          .to(imgs[2], { scale: 1.4, duration: 0.16, ease: 'power2.in' }, 0.84)
          .to('.k5-frame', { scale: 1.9, opacity: 0, duration: 0.14, ease: 'power2.in' }, 0.86)
          .to('.k5-white', { opacity: 1, duration: 0.08, ease: 'none' }, 0.92);
      }

      /* K6 · Zeilen ziehen sich wie Lamellen auf */
      gsap.from('.k6-list li', {
        clipPath: 'inset(0% 0% 100% 0%)', duration: 0.7, stagger: 0.08, ease: 'expo.out',
        scrollTrigger: { trigger: '.k6-list', start: 'top 82%' }
      });
      gsap.fromTo('.k6-photo img', { scale: 1.12 }, {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: '.k6-photo', start: 'top bottom', end: 'bottom top', scrub: 0.6 }
      });

      /* K7 · Rollladen fährt herunter, Wörter steigen Lamelle für Lamelle */
      gsap.fromTo('[data-k7-stage]', { clipPath: 'inset(0% 0% 100% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
        scrollTrigger: { trigger: '.k7-track', start: 'top 95%', end: 'top top', scrub: 0.6 }
      });
      var tl7 = gsap.timeline({
        scrollTrigger: { trigger: '.k7-track', start: 'top top', end: 'bottom bottom', scrub: 0.6 }
      });
      tl7.from('.k7-h .lama > span', { yPercent: 100, duration: 0.4, stagger: 0.14 }, 0)
        .from('.k7-body', { opacity: 0, y: 30, duration: 0.2 }, 0.62);

      /* K8 · Foto-Parallax und Grundlinie */
      gsap.fromTo('.k8-photo img', { yPercent: -8 }, {
        yPercent: 0, ease: 'none',
        scrollTrigger: { trigger: '.k8-photo', start: 'top bottom', end: 'bottom top', scrub: 0.6 }
      });
      gsap.fromTo('.k8-base', { scaleX: 0 }, {
        scaleX: 1, ease: 'none',
        scrollTrigger: { trigger: '.k8-base', start: 'top 95%', end: 'top 55%', scrub: 0.6 }
      });

      return function () { applySplit(50); };
    });

    reduceMQ.addEventListener && reduceMQ.addEventListener('change', function () {
      syncMotionClass();
      ScrollTrigger.refresh();
    });
    window.addEventListener('load', function () { ScrollTrigger.refresh(); onScroll(); });
  } else {
    applySplit(50);
  }
})();

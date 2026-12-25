/* remmers Tischlerei – Demo v2 */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Navigation ---------- */
  var nav = $('#nav');
  var burger = $('#burger');
  var drawer = $('#drawer');
  var scrim = $('#scrim');

  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    scrim.hidden = !open;
    if (open) { var first = $('a', drawer); if (first) first.focus({ preventScroll: true }); }
  }
  burger.addEventListener('click', function () { setMenu(!drawer.classList.contains('is-open')); });
  scrim.addEventListener('click', function () { setMenu(false); });
  $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  var lastY = 0;
  function onScrollNav() {
    var y = window.scrollY;
    nav.classList.toggle('is-compact', y > 40);
    lastY = y;
  }
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  /* aktive Sektion in der Navigation */
  var navLinks = $$('.nav__links a');
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = '#' + e.target.id;
        navLinks.forEach(function (a) { a.classList.toggle('is-cur', a.getAttribute('href') === id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['bereiche', 'showreel', 'galerie', 'betrieb', 'karriere', 'kontakt'].forEach(function (id) {
      var el = document.getElementById(id); if (el) secObs.observe(el);
    });

    /* Abschnittsköpfe: Linie zeichnet sich */
    var heads = $$('.sec-head');
    heads.forEach(function (h) { h.classList.add('reveal'); });
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); revObs.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    heads.forEach(function (h) { revObs.observe(h); });
  }

  /* ---------- Projektbereiche ---------- */
  var areas = [
    { t: 'Küche', s: 'Private Küche', f: 'kueche' },
    { t: 'Wohnen und Einzelstücke', s: 'Wohnen, Schlafen, Arbeiten', f: 'wohnen' },
    { t: 'Bad und Wellness', s: 'Private Bäder, öffentliche Anlagen', f: 'bad' },
    { t: 'Gastronomie', s: 'Restaurant, Bar, Café', f: 'gastro' },
    { t: 'Verwaltung und Empfang', s: 'Büros, Besprechungsräume, Tresen', f: 'verwaltung' },
    { t: 'Einzelhandel', s: 'Shops, Geschäfte, Bistros', f: 'einzelhandel' },
    { t: 'Tische und Bänke', s: 'Essen, Sitzen, Wohlfühlen', f: 'tische' },
    { t: 'Treppen und Türen', s: 'Rauf - Runter, Rein - Raus', f: 'treppen' }
  ];
  var areaEls = $$('.area');
  var stageImgs = $$('.stage__img');
  var stageInfo = $('.stage__info');
  var current = 0;
  var mqMobile = window.matchMedia('(max-width: 900px)');

  // Fotos der Bereiche vorladen (nur Desktop-Bühne)
  if (!mqMobile.matches) {
    areaEls.forEach(function (li) { var im = new Image(); im.src = $('img', li).getAttribute('src'); });
  }

  function activate(i, force) {
    if (i === current && !force) return;
    var prev = current;
    current = i;
    areaEls.forEach(function (li, k) {
      var on = k === i;
      li.classList.toggle('is-active', on);
      $('.area__btn', li).setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    if (mqMobile.matches) return;
    var src = $('img', areaEls[i]).getAttribute('src');
    var top = stageImgs.filter(function (im) { return im.classList.contains('is-on'); })[0] || stageImgs[0];
    var next = top === stageImgs[0] ? stageImgs[1] : stageImgs[0];
    next.classList.remove('is-in');
    next.src = src;
    void next.offsetWidth;
    next.classList.add('is-in');
    var done = function () {
      top.classList.remove('is-on');
      next.classList.remove('is-in');
      next.classList.add('is-on');
    };
    if (reduce) done(); else setTimeout(done, 820);
    $('#stageNo').textContent = String(i + 1).padStart(2, '0') + ' / 08';
    $('#stageT').textContent = areas[i].t;
    $('#stageS').textContent = areas[i].s;
    $('#stageMore').setAttribute('data-filter', areas[i].f);
    stageInfo.classList.remove('swap'); void stageInfo.offsetWidth; stageInfo.classList.add('swap');
    return prev;
  }
  areaEls.forEach(function (li, i) {
    var btn = $('.area__btn', li);
    btn.addEventListener('click', function () {
      if (mqMobile.matches && current === i && li.classList.contains('is-active')) {
        li.classList.remove('is-active'); btn.setAttribute('aria-expanded', 'false'); current = -1; return;
      }
      activate(i, true);
    });
    btn.addEventListener('mouseenter', function () { if (!mqMobile.matches) activate(i); });
    btn.addEventListener('focus', function () { if (!mqMobile.matches) activate(i); });
  });

  /* ---------- Showreel ---------- */
  var reel = $('#showreel');
  var vid = $('#reelVideo');
  var pp = $('#reelPP');
  var big = $('#reelBig');
  var scrub = $('#reelScrub');
  var fill = $('#reelFill');
  var knob = $('#reelKnob');
  var timeEl = $('#reelTime');
  var userPaused = false;
  var inView = false;

  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); return '00:' + String(s).padStart(2, '0'); }
  function paintTime() {
    var d = vid.duration || 12;
    var p = Math.min(1, (vid.currentTime || 0) / d);
    fill.style.transform = 'scaleX(' + p + ')';
    knob.style.left = (p * 100) + '%';
    timeEl.textContent = fmt(vid.currentTime) + ' / ' + fmt(d);
    scrub.setAttribute('aria-valuenow', Math.round(vid.currentTime || 0));
  }
  function setPlaying(on) {
    reel.classList.toggle('is-playing', on);
    pp.setAttribute('aria-label', on ? 'Pause' : 'Abspielen');
  }
  function play() {
    var pr = vid.play();
    if (pr && pr.catch) pr.catch(function () { setPlaying(false); });
  }
  vid.addEventListener('play', function () { setPlaying(true); });
  vid.addEventListener('pause', function () { setPlaying(false); });
  vid.addEventListener('timeupdate', paintTime);
  vid.addEventListener('loadedmetadata', paintTime);
  function toggle() {
    if (vid.paused) { userPaused = false; play(); } else { userPaused = true; vid.pause(); }
  }
  pp.addEventListener('click', toggle);
  big.addEventListener('click', toggle);
  vid.addEventListener('click', toggle);

  var dragging = false;
  function seekFrom(e) {
    var r = scrub.getBoundingClientRect();
    var p = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    if (vid.duration) { vid.currentTime = p * vid.duration; paintTime(); }
  }
  scrub.addEventListener('pointerdown', function (e) { dragging = true; scrub.setPointerCapture(e.pointerId); seekFrom(e); });
  scrub.addEventListener('pointermove', function (e) { if (dragging) seekFrom(e); });
  scrub.addEventListener('pointerup', function () { dragging = false; });
  scrub.addEventListener('pointercancel', function () { dragging = false; });
  scrub.addEventListener('keydown', function (e) {
    if (!vid.duration) return;
    if (e.key === 'ArrowRight') { vid.currentTime = Math.min(vid.duration, vid.currentTime + 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { vid.currentTime = Math.max(0, vid.currentTime - 1); e.preventDefault(); }
    if (e.key === ' ' || e.key === 'Enter') { toggle(); e.preventDefault(); }
    paintTime();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        inView = e.isIntersecting;
        if (inView) {
          if (vid.preload !== 'auto') vid.preload = 'auto';
          if (!userPaused && !reduce) play();
        } else if (!vid.paused) {
          vid.pause();
        }
      });
    }, { threshold: 0.35 }).observe(vid);
  }

  /* ---------- 3D-Explosion: 60 Frames auf Canvas ---------- */
  var build = $('#fertigung');
  var canvas = $('#buildCanvas');
  var ctx = canvas.getContext('2d');
  var N = 60;
  var frames = new Array(N);
  var loaded = new Array(N);
  var frameNo = $('#frameNo');
  var prog = $('#buildProg');
  var marks = $$('.mark');
  var target = 0, shown = -1, smooth = 0, started = false, raf = 0;

  function src(i) { return 'film/' + String(i + 1).padStart(3, '0') + '.webp'; }
  function loadFrame(i) {
    if (frames[i]) return;
    var im = new Image();
    im.decoding = 'async';
    im.onload = function () { loaded[i] = true; if (Math.round(smooth) === i || shown === -1) draw(true); };
    im.src = src(i);
    frames[i] = im;
  }
  function loadAll() {
    if (started) return; started = true;
    // erst grob verteilt, dann lückenlos – so ist früh jede Scrollposition abgedeckt
    var order = [];
    for (var step = 8; step >= 1; step = Math.floor(step / 2)) {
      for (var i = 0; i < N; i += step) if (order.indexOf(i) < 0) order.push(i);
      if (step === 1) break;
    }
    order.forEach(loadFrame);
  }
  function nearestLoaded(i) {
    if (loaded[i]) return i;
    for (var d = 1; d < N; d++) {
      if (i - d >= 0 && loaded[i - d]) return i - d;
      if (i + d < N && loaded[i + d]) return i + d;
    }
    return -1;
  }
  function draw(force) {
    var i = Math.max(0, Math.min(N - 1, Math.round(smooth)));
    var k = nearestLoaded(i);
    if (k < 0) return;
    if (k === shown && !force) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(frames[k], 0, 0, canvas.width, canvas.height);
    shown = k;
    frameNo.textContent = String(i + 1).padStart(2, '0');
  }
  function progress() {
    var r = build.getBoundingClientRect();
    var total = r.height - window.innerHeight;
    return total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
  }
  function tick() {
    raf = 0;
    var diff = target - smooth;
    smooth += reduce ? diff : diff * 0.18;
    if (Math.abs(diff) < 0.02) smooth = target;
    draw(false);
    if (smooth !== target) raf = requestAnimationFrame(tick);
  }
  function onBuildScroll() {
    var p = progress();
    target = p * (N - 1);
    prog.style.transform = 'scaleX(' + p + ')';
    marks.forEach(function (m) {
      var a = parseFloat(m.getAttribute('data-from')), b = parseFloat(m.getAttribute('data-to'));
      m.classList.toggle('is-on', p >= a && p <= b);
    });
    if (!raf) raf = requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) loadAll();
    }, { rootMargin: '150% 0px' }).observe(build);
  } else { loadAll(); }
  loadFrame(0);
  window.addEventListener('scroll', onBuildScroll, { passive: true });
  window.addEventListener('resize', onBuildScroll);
  onBuildScroll();

  /* ---------- Galerie + Lightbox ---------- */
  var gal = $('#gal');
  var items = $$('.gal__item', gal);
  var filters = $$('.filter');
  function applyFilter(f) {
    filters.forEach(function (b) {
      var on = b.getAttribute('data-f') === f;
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var n = 0;
    items.forEach(function (it) {
      var show = f === 'alle' || it.getAttribute('data-c') === f;
      it.hidden = !show;
      if (show) { n++; it.classList.remove('pop'); void it.offsetWidth; it.classList.add('pop'); }
    });
    gal.classList.toggle('is-filtered', f !== 'alle');
    gal.style.removeProperty('--cols');
    if (f !== 'alle' && window.innerWidth > 640) gal.style.setProperty('--cols', String(Math.min(n, 3)));
  }
  filters.forEach(function (b) { b.addEventListener('click', function () { applyFilter(b.getAttribute('data-f')); }); });
  var more = $('#stageMore');
  if (more) more.addEventListener('click', function () { applyFilter(more.getAttribute('data-filter')); });
  window.addEventListener('resize', function () {
    var on = $('.filter.is-on'); if (on && on.getAttribute('data-f') !== 'alle') applyFilter(on.getAttribute('data-f'));
  });

  var lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  var lbIndex = 0, lastFocus = null;
  function visibleItems() { return items.filter(function (it) { return !it.hidden; }); }
  function showLb(i) {
    var list = visibleItems();
    lbIndex = (i + list.length) % list.length;
    var img = $('img', list[lbIndex]);
    lbImg.src = img.getAttribute('src');
    lbImg.alt = img.alt;
    lbCap.textContent = $('.gal__cap', list[lbIndex]).textContent + '  ·  ' + String(lbIndex + 1).padStart(2, '0') + ' / ' + String(list.length).padStart(2, '0');
    lb.classList.remove('swap'); void lb.offsetWidth; lb.classList.add('swap');
  }
  function openLb(it) {
    lastFocus = document.activeElement;
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    showLb(visibleItems().indexOf(it));
    $('#lbClose').focus();
  }
  function closeLb() {
    lb.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  items.forEach(function (it) { $('button', it).addEventListener('click', function () { openLb(it); }); });
  $('#lbClose').addEventListener('click', closeLb);
  $('#lbPrev').addEventListener('click', function () { showLb(lbIndex - 1); });
  $('#lbNext').addEventListener('click', function () { showLb(lbIndex + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.hidden) {
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') showLb(lbIndex - 1);
      if (e.key === 'ArrowRight') showLb(lbIndex + 1);
      if (e.key === 'Tab') {
        var f = $$('button', lb), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
        else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
      }
    } else if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      setMenu(false); burger.focus();
    }
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) showLb(lbIndex + (dx < 0 ? 1 : -1));
    tx = null;
  });

  /* ---------- Formulare (Demo, kein Versand) ---------- */
  var mailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var telRe = /^[+()\d\s\/-]{6,}$/;
  function setErr(input, msg) {
    var field = input.closest('.field');
    if (field) {
      field.classList.toggle('is-err', !!msg);
      var out = $('.field__err', field); if (out) out.textContent = msg || '';
    }
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function validate(form) {
    var ok = true, firstBad = null;
    $$('input[required]:not([type=checkbox]), textarea[required]', form).forEach(function (el) {
      var v = el.value.trim(), msg = '';
      if (!v) msg = 'Bitte ausfüllen.';
      else if (el.type === 'email' && !mailRe.test(v)) msg = 'Bitte eine gültige E-Mail-Adresse eingeben.';
      else if (el.name === 'kontakt' && !mailRe.test(v) && !telRe.test(v)) msg = 'Bitte Telefonnummer oder E-Mail-Adresse eingeben.';
      else if (el.name === 'name' && v.length < 2) msg = 'Bitte den vollständigen Namen eingeben.';
      setErr(el, msg);
      if (msg) { ok = false; firstBad = firstBad || el; }
    });
    var cb = $('input[type=checkbox][required]', form);
    var cbErr = $('.field__err--check', form);
    if (cb && !cb.checked) { ok = false; cbErr.textContent = 'Bitte der Datenschutzerklärung zustimmen.'; firstBad = firstBad || cb; }
    else if (cbErr) cbErr.textContent = '';
    if (firstBad) firstBad.focus();
    return ok;
  }
  $$('form.form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(form)) return;
      var btn = $('button[type=submit]', form);
      btn.disabled = true;
      $('.btn__label', btn).textContent = 'Wird geprüft …';
      setTimeout(function () {
        form.classList.add('is-sent');
        var ok = $('.form__ok', form);
        ok.hidden = false;
        ok.setAttribute('tabindex', '-1');
        ok.focus({ preventScroll: true });
      }, reduce ? 0 : 650);
    });
    $$('input, textarea', form).forEach(function (el) {
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') setErr(el, ''); });
    });
  });
})();

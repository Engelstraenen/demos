/* TEFAUR · « Le trait » – main.js
   Ein Strich aus dem Logo-Giebel führt durch alle Kapitel.
   GSAP + ScrollTrigger lokal (assets/vendor). Ohne GSAP oder bei reduzierter
   Bewegung bleibt jeder Inhalt statisch sichtbar. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mqMobile = window.matchMedia('(max-width: 767px)');
  var reduced = doc.classList.contains('rm');
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var animate = hasGsap && !reduced;

  /* ---------- ?farbe=leaf:7fbf76,sun:fed083 ---------- */
  (function farbe() {
    var m = /[?&]farbe=([^&]+)/.exec(location.search);
    if (!m) return;
    decodeURIComponent(m[1]).split(',').forEach(function (pair) {
      var kv = pair.split(':');
      if (kv.length === 2 && /^[a-z]+$/.test(kv[0]) && /^[0-9a-f]{6}$/i.test(kv[1])) {
        var hex = kv[1];
        doc.style.setProperty('--' + kv[0], '#' + hex);
        doc.style.setProperty('--' + kv[0] + '-rgb', [0, 2, 4].map(function (i) { return parseInt(hex.substr(i, 2), 16); }).join(','));
      }
    });
  })();

  /* ---------- Helfer ---------- */
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function ease3(t) { return 1 - Math.pow(1 - t, 3); }

  function prepLine(el) {
    var len = 0;
    try { len = el.getTotalLength(); } catch (e) { len = 0; }
    if (!len) len = 2000;
    el.style.strokeDasharray = len + ' ' + len;
    el.style.strokeDashoffset = len;
    el._len = len;
    return len;
  }
  function drawLine(el, t) { if (el._len) el.style.strokeDashoffset = el._len * (1 - clamp(t, 0, 1)); }
  function showLine(el) { el.style.strokeDasharray = 'none'; el.style.strokeDashoffset = 0; }

  /* Position eines Bildpunkts (fx, fy in 0..1) in einem object-fit:cover-Bild */
  function coverPoint(img, fx, fy, box) {
    var W = box ? box.width : img.clientWidth, H = box ? box.height : img.clientHeight;
    var nw = img.naturalWidth || +img.getAttribute('width'), nh = img.naturalHeight || +img.getAttribute('height');
    var s = Math.max(W / nw, H / nh), dw = nw * s, dh = nh * s;
    var pos = getComputedStyle(img).objectPosition.split(' ');
    var px = parseFloat(pos[0]) / 100, py = parseFloat(pos[1] || '50%') / 100;
    if (isNaN(px)) px = 0.5; if (isNaN(py)) py = 0.5;
    return { x: (W - dw) * px + fx * dw, y: (H - dh) * py + fy * dh, dw: dw, dh: dh, W: W, H: H };
  }

  var counted = new WeakSet();
  function countUp(el) {
    if (counted.has(el)) return;
    counted.add(el);
    var end = parseFloat(el.getAttribute('data-count'));
    if (!animate || isNaN(end)) { el.textContent = el.getAttribute('data-count'); return; }
    var o = { v: 0 };
    gsap.to(o, { v: end, duration: end > 20 ? 0.9 : 0.6, ease: 'power3.out', onUpdate: function () { el.textContent = Math.round(o.v); } });
  }
  function countIn(root) { $$('[data-count]', root).forEach(countUp); }

  /* ---------- Menü ---------- */
  var burger = $('.burger'), menu = $('#menu');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    menu.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { var f = $('a', menu); if (f) f.focus(); }
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });
  mqMobile.addEventListener && window.matchMedia('(min-width: 1241px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });

  /* ---------- Hero-Film ---------- */
  var video = $('.hero__video'), playBtn = $('.hero__play');
  var userPaused = false;
  function setBtn(paused) {
    playBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
    playBtn.setAttribute('aria-label', paused ? 'Lancer le film' : 'Mettre le film en pause');
  }
  function tryPlay() {
    var p = video.play();
    if (p && p.catch) p.catch(function () { setBtn(true); });
  }
  (function initVideo() {
    var phone = mqMobile.matches && !window.matchMedia('(max-height: 500px)').matches;
    video.poster = phone ? 'assets/img/hero-mobil-poster.jpg' : 'assets/img/hero-desktop-poster.jpg';
    video.muted = true; video.defaultMuted = true;
    video.setAttribute('muted', '');
    video.src = (phone ? 'assets/video/hero-mobil.mp4' : 'assets/video/hero-desktop.mp4') + '?v=1';
    var ready = function () { video.classList.add('is-ready'); };
    video.addEventListener('loadeddata', ready);
    video.addEventListener('playing', function () { ready(); if (!userPaused) setBtn(false); });
    video.addEventListener('pause', function () { setBtn(true); });
    tryPlay();
    playBtn.addEventListener('click', function () {
      if (video.paused) { userPaused = false; tryPlay(); } else { userPaused = true; video.pause(); }
    });
    var kick = function () { if (video.paused && !userPaused) tryPlay(); };
    document.addEventListener('touchstart', kick, { once: true, passive: true });
    document.addEventListener('pointerdown', kick, { once: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        en.forEach(function (e) {
          if (e.isIntersecting) { if (!userPaused) tryPlay(); }
          else if (!video.paused) { video.pause(); }
        });
      }, { threshold: 0.02 }).observe($('.hero'));
    }
  })();

  /* ---------- Mobil-Leiste ---------- */
  (function dock() {
    var bar = $('.dock'); if (!bar || !('IntersectionObserver' in window)) return;
    var heroOut = false, formIn = false;
    function upd() { bar.classList.toggle('is-on', heroOut && !formIn); }
    new IntersectionObserver(function (en) { heroOut = !en[0].isIntersecting; upd(); }, { threshold: 0, rootMargin: '0px 0px -40% 0px' }).observe($('.hero'));
    new IntersectionObserver(function (en) { formIn = en[0].isIntersecting; upd(); }, { threshold: 0 }).observe($('#contact'));
  })();

  /* ---------- Navigation aktiv ---------- */
  (function navActive() {
    if (!('IntersectionObserver' in window)) return;
    var links = $$('.top__nav a');
    var map = { 'le-toit': 0, 'gouttieres': 0, 'sous-le-toit': 0, 'l-eau': 1, 'la-chaleur': 2, 'les-murs': 3, 'tarifs': 4, 'equipe': 4, 'contact': 5 };
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (l) { l.classList.remove('is-on'); });
          var i = map[e.target.id]; if (i !== undefined) links[i].classList.add('is-on');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  })();

  /* ---------- Formular & Vorbelegung ---------- */
  var form = $('#form'), msg = $('#f-msg');
  var state = { material: 'Ardoise', fuel: 'gaz' };
  function prefill(text) {
    if (!text) return;
    msg.value = text;
    msg.dispatchEvent(new Event('input'));
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-sujet]');
    if (!a) return;
    var s = a.getAttribute('data-sujet');
    if (s === 'toit') s = 'Toiture – ' + state.material;
    if (s === 'chaudiere') s = 'Entretien chaudière ' + state.fuel;
    prefill(s + ' : ');
    setTimeout(function () { var n = $('#f-nom'); if (n && !n.value) n.focus({ preventScroll: true }); }, 700);
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var out = $('.form__msg', form);
    var fields = { nom: $('#f-nom'), tel: $('#f-tel'), mail: $('#f-mail'), msg: msg };
    var bad = [];
    [fields.nom, fields.tel, fields.msg].forEach(function (f) { var ok = f.value.trim().length > 1; f.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok) bad.push(f); });
    if (fields.mail.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.mail.value)) { fields.mail.setAttribute('aria-invalid', 'true'); bad.push(fields.mail); } else fields.mail.setAttribute('aria-invalid', 'false');
    if (bad.length) { out.textContent = 'Merci de compléter : ' + bad.map(function (f) { return $('label[for="' + f.id + '"]').textContent; }).join(', ') + '.'; bad[0].focus(); return; }
    var body = 'Nom : ' + fields.nom.value.trim() + '\nTéléphone : ' + fields.tel.value.trim() + '\nE-mail : ' + (fields.mail.value.trim() || '–') + '\n\n' + fields.msg.value.trim() + '\n';
    var href = 'mailto:contact@tefaur.fr?subject=' + encodeURIComponent('Demande via le site – ' + fields.nom.value.trim()) + '&body=' + encodeURIComponent(body);
    out.textContent = 'Votre messagerie s’ouvre avec la demande prête. Rien ne part sans votre clic sur « envoyer ».';
    window.location.href = href;
  });

  /* ---------- Fiches (Unterseiten) ---------- */
  var lastFocus = null;
  function openFiche(id) {
    var d = document.getElementById('fiche-' + id);
    if (!d) return;
    lastFocus = document.activeElement;
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    document.body.style.overflow = 'hidden';
    d.scrollTop = 0;
  }
  $$('[data-fiche]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); openFiche(a.getAttribute('data-fiche')); });
  });
  $$('dialog.fiche').forEach(function (d) {
    d.addEventListener('close', function () {
      document.body.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    });
    $$('[data-close]', d).forEach(function (b) {
      b.addEventListener('click', function () { if (d.open) d.close(); });
    });
  });
  if (/^#fiche-/.test(location.hash)) openFiche(location.hash.replace('#fiche-', ''));

  /* ---------- K6 Gaz / Fioul ---------- */
  var fuelBtns = $$('.seg__b'), tarifRows = $$('.tarif li');
  function setFuel(f) {
    state.fuel = f;
    fuelBtns.forEach(function (b) { var on = b.getAttribute('data-fuel') === f; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    tarifRows.forEach(function (li) { var fu = li.getAttribute('data-fuel'); li.classList.toggle('is-off', !!fu && fu !== f); });
    if (!animate || k6Progress >= 0.99) visibleRows().forEach(function (li) { li.classList.add('is-on'); countIn(li); });
    else applyK6(k6Progress);
  }
  function visibleRows() { return tarifRows.filter(function (li) { return !li.classList.contains('is-off'); }); }
  var k6Progress = animate ? 0 : 1;
  fuelBtns.forEach(function (b) { b.addEventListener('click', function () { setFuel(b.getAttribute('data-fuel')); }); });

  /* ---------- Simulator ---------- */
  var sim = $('#simulateur');
  var ZONE = { 1: 35, 2: 45, 3: 55, 4: 70 };
  var ZONE_TXT = { 1: 'zone 1 (Croissy)', 2: 'zone 2 (< 10 km)', 3: 'zone 3 (10–15 km)', 4: 'zone 4 (15–20 km)' };
  var FORFAIT = {
    degorgement: { p: 140, t: 'Forfait dégorgement, 1 h de main-d’œuvre et déplacement inclus' },
    ramonage: { p: 90, t: 'Ramonage cheminée bois ou conduit de chaudière, déplacement inclus' },
    chaudiere: { p: 165, t: 'Entretien chaudière gaz sans contrat' }
  };
  var simText = '';
  function fmt(n) { return String(n); }
  function calc() {
    var zone = +sim.querySelector('input[name="zone"]:checked').value;
    var art = sim.querySelector('input[name="art"]:checked').value;
    var h = +sim.querySelector('input[name="h"]').value;
    var fx = sim.querySelector('input[name="forfait"]:checked');
    var paris = art === 'paris';
    $$('input[name="zone"]', sim).forEach(function (i) { i.disabled = paris || !!fx; });
    sim.querySelector('input[name="h"]').disabled = !!fx;
    $$('input[name="art"]', sim).forEach(function (i) { i.disabled = !!fx; });
    $('.sim__paris', sim).hidden = !paris || !!fx;
    var out = $('output', sim); out.innerHTML = '<b>' + h + '</b> h';
    sim.querySelector('input[name="h"]').setAttribute('aria-valuetext', h + (h > 1 ? ' heures' : ' heure'));
    var line, total;
    if (fx) {
      var F = FORFAIT[fx.value];
      total = F.p; line = F.t + ' : forfait affiché';
      simText = 'Estimation : ' + F.t + ', ' + total + ' € HT – merci de me rappeler';
    } else if (paris) {
      total = h * 90; line = 'Paris : main-d’œuvre ' + h + ' h × 90 € HT (déplacement à confirmer)';
      simText = 'Estimation : Paris, ' + h + ' h × 90 € HT = ' + total + ' € HT hors déplacement – merci de me rappeler';
    } else {
      total = ZONE[zone] + h * 70;
      line = 'Déplacement ' + ZONE[zone] + ' € HT + main-d’œuvre ' + h + ' h × 70 € HT';
      simText = 'Estimation : ' + ZONE_TXT[zone] + ', dépannage ' + h + ' h, ' + total + ' € HT – merci de me rappeler';
    }
    $('.sim__calc', sim).textContent = line;
    var tb = $('.sim__total b', sim);
    if (animate && tb.textContent !== fmt(total)) {
      var o = { v: +tb.textContent || 0 };
      gsap.to(o, { v: total, duration: 0.35, ease: 'power2.out', onUpdate: function () { tb.textContent = Math.round(o.v); } });
    } else tb.textContent = fmt(total);
    markZone(paris || fx ? 0 : zone);
  }
  function markZone(z) {
    $$('.zones__hit circle').forEach(function (c) { c.classList.toggle('is-sel', +c.getAttribute('data-z') === z); });
    $$('.ring').forEach(function (c) { c.classList.toggle('is-sel', +c.getAttribute('data-z') === z); });
    $$('.zlist li').forEach(function (li) { li.classList.toggle('is-sel', +li.getAttribute('data-z') === z); });
  }
  sim.addEventListener('change', function (e) {
    if (e.target.name === 'forfait' && e.target.checked) {
      $$('input[name="forfait"]', sim).forEach(function (i) { if (i !== e.target) i.checked = false; });
    }
    calc();
  });
  sim.addEventListener('input', function (e) { if (e.target.name === 'h') calc(); });
  sim.addEventListener('submit', function (e) {
    e.preventDefault();
    prefill(simText);
    var c = document.getElementById('contact');
    c.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { $('#f-nom').focus({ preventScroll: true }); }, reduced ? 0 : 900);
  });
  $$('.zones__hit circle').forEach(function (c) {
    c.addEventListener('click', function () {
      var z = c.getAttribute('data-z');
      var r = sim.querySelector('input[name="zone"][value="' + z + '"]');
      sim.querySelector('input[name="art"][value="depannage"]').checked = true;
      $$('input[name="forfait"]', sim).forEach(function (i) { i.checked = false; });
      r.checked = true; calc();
    });
  });
  calc();

  /* ---------- Marquee (Gemeinden) ---------- */
  var marqueeRow = $('.marquee__row');
  (function marquee() {
    var items = $$('li', marqueeRow);
    items.forEach(function (li) { marqueeRow.appendChild(li.cloneNode(true)).setAttribute('aria-hidden', 'true'); });
    $$('li', marqueeRow).forEach(function (li) {
      li.addEventListener('click', function () { $$('li.is-hot', marqueeRow).forEach(function (x) { x.classList.remove('is-hot'); }); li.classList.add('is-hot'); });
    });
    if (reduced) { marqueeRow.parentNode.style.overflowX = 'auto'; return; }
    var x = 0, vel = 0, last = performance.now();
    function tick(now) {
      var dt = Math.min(64, now - last); last = now;
      var half = marqueeRow.scrollWidth / 2;
      var boost = hasGsap ? Math.min(8, Math.abs(ScrollTrigger.getAll().length ? (window.__scrollVel || 0) : 0) / 300) : 0;
      vel = lerp(vel, 0.045 + boost * 0.12, 0.08);
      x -= vel * dt;
      if (half > 0 && -x >= half) x += half;
      marqueeRow.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();

  if (mqMobile.matches) $('#k3Trait').setAttribute('d', 'M0,30 H24 V900');

  /* ======================================================
     Ohne Animation: alles statisch, vollständig
     ====================================================== */
  if (!animate) {
    $$('[data-count]').forEach(function (el) { el.textContent = el.getAttribute('data-count'); });
    $$('.tarif li, .zlist li').forEach(function (li) { li.classList.add('is-on'); });
    setFuel('gaz');
    buildBars(true);
    $$('svg line, svg path, svg polyline').forEach(function (l) { if (!l.closest('.hero__gable')) showLine(l); });
    $$('.k2__img').forEach(function (im) { im.loading = 'eager'; });
    (function k2Static() {
      var imgs = $$('.k2__img'), names = $$('.k2__name'), stops = $$('.rail__stop'), mats = ['Ardoise', 'Zinc', 'Tuile'];
      var dot = $('.rail__dot');
      stops.forEach(function (b, i) {
        b.addEventListener('click', function () {
          imgs.forEach(function (im, j) { im.classList.toggle('is-on', j === i); });
          names.forEach(function (n, j) { n.classList.toggle('is-on', j === i); });
          stops.forEach(function (s, j) { s.classList.toggle('is-on', j === i); s.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
          $('.k2__cap-n').textContent = '0' + (i + 1);
          dot.style.left = (i * b.parentNode.clientWidth / 3) + 'px';
          state.material = mats[i];
        });
      });
    })();
    return;
  }

  /* ======================================================
     GSAP-Szenen
     ====================================================== */
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  var mobile = mqMobile.matches;
  window.addEventListener('resize', function () { mobile = mqMobile.matches; });

  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) { window.__scrollVel = s.getVelocity(); } });

  /* --- K1 Hero: Giebel wird First, dann Schiene --- */
  (function hero() {
    var poly = $('#heroTrait');
    var A = { ax: 470, ay: 330, bx: 560, by: 300, cx: 650, cy: 330, o: 0 };
    function set() { poly.setAttribute('points', A.ax + ',' + A.ay + ' ' + A.bx + ',' + A.by + ' ' + A.cx + ',' + A.cy); poly.style.opacity = A.o; }
    set();
    var tl = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 }, onUpdate: set });
    tl.to(A, { o: 0.95, duration: 0.08, ease: 'none' }, 0)
      .to(A, { ax: -40, ay: 520, bx: 640, by: 150, cx: 1700, cy: 420, duration: 0.42, ease: 'power2.inOut' }, 0.02)
      .to(A, { ax: -60, ay: 600, bx: 800, by: 600, cx: 1680, cy: 600, duration: 0.28, ease: 'power2.inOut' }, 0.46)
      .to(A, { o: 0, duration: 0.1 }, 0.74)
      .to('.hero__inner', { yPercent: -18, ease: 'none', duration: 1 }, 0)
      .to('.hero__media', { yPercent: 8, ease: 'none', duration: 1 }, 0)
      .to('.hero__wipe', { scaleY: 1, ease: 'power1.in', duration: 0.42 }, 0.58);
  })();

  /* --- K2 Material-Pin --- */
  var k2Station = 0;
  (function k2() {
    var imgs = $$('.k2__img'), names = $$('.k2__name'), stops = $$('.rail__stop');
    var dot = $('.rail__dot'), line = $('.rail__line line'), cap = $('.k2__cap-n');
    var rail = $('.rail');
    prepLine(line);
    imgs.forEach(function (im, i) { if (i) im.style.clipPath = 'polygon(0% 0%,0% 0%,-30% 100%,0% 100%)'; });
    var mats = ['Ardoise', 'Zinc', 'Tuile'];
    function setStation(i) {
      if (i === k2Station) return;
      var dir = i > k2Station ? 1 : -1;
      names.forEach(function (n, j) {
        if (j === i) gsap.fromTo(n, { y: 0, yPercent: 105 * dir }, { y: 0, yPercent: 0, duration: 0.52, ease: 'power3.out', overwrite: true });
        else if (j === k2Station) gsap.to(n, { yPercent: -105 * dir, duration: 0.52, ease: 'power3.out', overwrite: true });
      });
      stops.forEach(function (s, j) { s.classList.toggle('is-on', j === i); s.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
      cap.textContent = '0' + (i + 1);
      k2Station = i; state.material = mats[i];
    }
    names.forEach(function (n, j) { n.classList.remove('is-on'); gsap.set(n, { y: 0, yPercent: j ? 105 : 0 }); });
    function wipe(im, t) {
      var X = lerp(0, 132, t);
      im.style.clipPath = 'polygon(0% 0%,' + X + '% 0%,' + (X - 30) + '% 100%,0% 100%)';
    }
    var st = ScrollTrigger.create({
      trigger: '.k2__track', start: 'top top', end: 'bottom bottom', scrub: 0.6,
      onUpdate: function (s) {
        var p = s.progress;
        drawLine(line, seg(p, 0, 0.12));
        wipe(imgs[1], ease3(seg(p, 0.24, 0.4)));
        wipe(imgs[2], ease3(seg(p, 0.54, 0.7)));
        var dp = p < 0.24 ? 0 : p < 0.4 ? seg(p, 0.24, 0.4) * 0.5 : p < 0.54 ? 0.5 : p < 0.7 ? 0.5 + seg(p, 0.54, 0.7) * 0.5 : 1;
        var stopW = rail.clientWidth / 3;
        dot.style.left = (stopW * 0 + dp * stopW * 2) + 'px';
        setStation(p < 0.32 ? 0 : p < 0.62 ? 1 : 2);
        var z = seg(p, 0.8, 1);
        imgs[2].style.transform = 'scale(' + lerp(1, 1.6, z * z) + ')';
        $('.k2__cap').style.opacity = 1 - z;
      }
    });
    stops.forEach(function (b, i) {
      b.addEventListener('click', function () {
        var target = [0.12, 0.46, 0.74][i];
        var y = st.start + (st.end - st.start) * target;
        window.scrollTo({ top: y, behavior: 'smooth' });
      });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          var n = clamp(i + (e.key === 'ArrowRight' ? 1 : -1), 0, 2);
          stops[n].focus(); stops[n].click();
        }
      });
    });
  })();

  /* --- K3 Rinne + Parallaxe --- */
  (function k3() {
    var p = $('#k3Trait');
    prepLine(p);
    ScrollTrigger.create({ trigger: '.k3', start: 'top 75%', end: 'bottom 60%', scrub: 0.6, onUpdate: function (s) { drawLine(p, s.progress); } });
  })();
  $$('.par').forEach(function (el) {
    var sp = parseFloat(el.getAttribute('data-speed')) || 1;
    var d = (sp - 1) * (mobile ? 90 : 220);
    gsap.fromTo(el, { y: d }, { y: -d, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* --- P3 Wow + K4 Velux-Pin --- */
  (function k4() {
    var stage = $('.k4__stage'), outer = $('.k4__out'), outImg = $('.k4__out img');
    var inner = $('.k4__in'), persp = $('.k4__persp'), inImg = $('.k4__img');
    var gSvg = $('.k4__gable'), gPoly = $('#p3Gable');
    var lines = $$('.k4__lines line'), text = $('.k4__text'), bloom = $('.k4__bloom'), hint = $('.k4__hint');
    lines.forEach(prepLine);
    var geo = null;
    function measure() {
      var r = stage.getBoundingClientRect();
      var c = coverPoint(outImg, 0.5, 0.325, r);
      var win = coverPoint(inImg, 0.46, 0.38, r);
      geo = { W: r.width, H: r.height, cx: c.x, cy: c.y, s0: c.dw * 0.075, s1: Math.max(r.width, r.height) * 7, wx: win.x / r.width * 100, wy: win.y / r.height * 100 };
      gSvg.setAttribute('viewBox', '0 0 ' + r.width + ' ' + r.height);
      bloom.style.transformOrigin = geo.wx + '% ' + geo.wy + '%';
      bloom.style.background = 'radial-gradient(circle at ' + geo.wx + '% ' + geo.wy + '%,#fff 0 28%,rgba(255,255,255,.9) 50%,rgba(255,255,255,0) 72%)';
    }
    function tri(s) {
      var h = s * 0.62;
      var ax = geo.cx, ay = geo.cy - h * 0.52, by = geo.cy + h * 0.48;
      return [[ax, ay], [ax + s, by], [ax - s, by]];
    }
    gsap.set(text, { autoAlpha: 0, y: 40 });
    var st = ScrollTrigger.create({
      trigger: '.k4__track', start: 'top top', end: 'bottom bottom', scrub: 0.6,
      onRefresh: measure,
      onUpdate: function (s) {
        if (!geo) measure();
        var p = s.progress;
        /* 0 – 0.44 : Giebel-Maske fährt durchs Dachfenster */
        var m = seg(p, 0.04, 0.44);
        var appear = seg(p, 0, 0.06);
        var sz = geo.s0 * Math.pow(geo.s1 / geo.s0, m * m);
        var pts = tri(sz);
        var str = pts.map(function (q) { return q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px'; }).join(',');
        inner.style.clipPath = appear > 0 ? 'polygon(' + str + ')' : 'polygon(0 0,0 0,0 0)';
        gPoly.setAttribute('points', pts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '));
        gPoly.style.opacity = appear * (1 - seg(p, 0.38, 0.46));
        outer.style.opacity = 1 - 0.75 * m;
        outImg.style.transform = 'scale(' + lerp(1, 1.35, m) + ')';
        outImg.style.transformOrigin = (geo.cx / geo.W * 100) + '% ' + (geo.cy / geo.H * 100) + '%';
        hint.style.opacity = 1 - seg(p, 0.02, 0.1);
        var tilt = seg(p, 0.28, 0.46);
        persp.style.transform = 'rotateX(' + lerp(25, 0, ease3(tilt)) + 'deg) scale(' + lerp(1.18, 1, ease3(seg(p, 0.1, 0.46))) + ')';
        /* 0.5 – 0.84 : Velux, Sparren, Text */
        var ti = seg(p, 0.48, 0.58), to = seg(p, 0.86, 0.93);
        gsap.set(text, { autoAlpha: ti * (1 - to), y: 40 * (1 - ease3(ti)) });
        lines.forEach(function (l, i) { drawLine(l, seg(p, 0.52 + i * 0.05, 0.66 + i * 0.05)); });
        inImg.style.filter = 'brightness(' + lerp(0.62, 1.12, seg(p, 0.55, 0.82)).toFixed(3) + ') contrast(1.05)';
        /* Glühen im oberen Fenster, dann Bloom */
        var glow = seg(p, 0.56, 0.8), bl = seg(p, 0.86, 1);
        bloom.style.opacity = Math.min(1, glow * 0.55 + bl);
        bloom.style.transform = 'scale(' + lerp(lerp(0.15, 0.4, glow), 4.2, bl * bl) + ')';
      }
    });
    window.addEventListener('resize', function () { geo = null; });
    if (outImg.complete) measure(); else outImg.addEventListener('load', function () { measure(); st.refresh && ScrollTrigger.refresh(); });
  })();

  /* --- K5 Wasser: Zoom, Linie fällt, Stäbe + Nacht --- */
  (function k5() {
    gsap.fromTo('.k5__zoom img', { scale: 1 }, { scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.k5__big', start: 'top bottom', end: 'bottom top', scrub: true } });
    var t = $('#k5Trait'); prepLine(t);
    ScrollTrigger.create({ trigger: '.k5__big', start: 'top 70%', end: 'bottom 40%', scrub: 0.6, onUpdate: function (s) { drawLine(t, s.progress); } });
    gsap.fromTo('.k5__small', { y: 80 }, { y: -60, ease: 'none', scrollTrigger: { trigger: '.k5__small', start: 'top bottom', end: 'bottom top', scrub: true } });
  })();
  function buildBars(staticMode) {
    var g = $('.bridge56 .bars'), ns = 'http://www.w3.org/2000/svg';
    if (g && !g.childNodes.length) {
      for (var i = 0; i < 9; i++) {
        var l = document.createElementNS(ns, 'line');
        l.setAttribute('x1', 380); l.setAttribute('x2', 620);
        var y = 70 + i * 32; l.setAttribute('y1', y); l.setAttribute('y2', y);
        g.appendChild(l);
      }
    }
    var c = $('.k6__wipe .courses');
    if (c && !c.childNodes.length) {
      for (var j = 0; j < 6; j++) {
        var yy = 40 + j * 44;
        var h = document.createElementNS(ns, 'line');
        h.setAttribute('x1', 0); h.setAttribute('x2', 1000); h.setAttribute('y1', yy); h.setAttribute('y2', yy);
        c.appendChild(h);
        for (var k = 0; k < 7; k++) {
          var v = document.createElementNS(ns, 'line');
          var vx = (j % 2 ? 70 : 0) + k * 140 + 30;
          v.setAttribute('x1', vx); v.setAttribute('x2', vx); v.setAttribute('y1', yy - 44); v.setAttribute('y2', yy);
          if (j) c.appendChild(v);
        }
      }
    }
    if (staticMode) { $$('.bridge56 line, .k6__wipe line').forEach(showLine); }
  }
  buildBars(false);
  (function bridge() {
    var bars = $$('.bridge56 line'); bars.forEach(prepLine);
    ScrollTrigger.create({
      trigger: '.bridge56', start: 'top 85%', end: 'bottom bottom', scrub: 0.6,
      onUpdate: function (s) {
        var p = s.progress;
        bars.forEach(function (b, i) { drawLine(b, seg(p, i * 0.05, 0.35 + i * 0.05)); b.style.stroke = p > 0.55 ? '#fed083' : ''; });
        $('.bridge56__night').style.transform = 'scaleY(' + ease3(seg(p, 0.35, 1)) + ')';
      }
    });
  })();

  /* --- K6 Heizungs-Pin --- */
  var applyK6;
  (function k6() {
    var svg = $('.k6__bars'), img = $('.k6__photo img'), ns = 'http://www.w3.org/2000/svg';
    var bars = [];
    function layout() {
      var box = img.getBoundingClientRect();
      if (!box.width) return;
      svg.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
      svg.setAttribute('preserveAspectRatio', 'none');
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      bars = [];
      for (var i = 0; i < 8; i++) {
        var fy = 0.505 + i * 0.054;
        var a = coverPoint(img, 0.055, fy, box), b = coverPoint(img, 0.315, fy, box);
        var l = document.createElementNS(ns, 'line');
        l.setAttribute('x1', a.x.toFixed(1)); l.setAttribute('y1', a.y.toFixed(1)); l.setAttribute('x2', b.x.toFixed(1)); l.setAttribute('y2', b.y.toFixed(1));
        svg.appendChild(l); prepLine(l); bars.push(l);
      }
      applyK6(k6Progress);
    }
    applyK6 = function (p) {
      k6Progress = p;
      bars.forEach(function (b, i) { drawLine(b, seg(p, 0.04 + i * 0.085, 0.13 + i * 0.085)); });
      var rows = visibleRows();
      rows.forEach(function (li, i) {
        var on = p >= 0.1 + i * 0.12;
        if (on && !li.classList.contains('is-on')) countIn(li);
        li.classList.toggle('is-on', on);
      });
      tarifRows.forEach(function (li) { if (li.classList.contains('is-off')) li.classList.remove('is-on'); });
      var w = seg(p, 0.86, 1);
      $('.k6__wipe').style.transform = 'scaleY(' + ease3(w) + ')';
    };
    ScrollTrigger.create({ trigger: '.k6__track', start: 'top top', end: 'bottom bottom', scrub: 0.5, onRefresh: layout, onUpdate: function (s) { applyK6(s.progress); } });
    var cs = $$('.k6__wipe line'); cs.forEach(showLine);
    if (img.complete) layout(); else img.addEventListener('load', layout);
    setFuel('gaz');
  })();

  /* --- K7 Wörter, Bogen --- */
  $$('.words li').forEach(function (li) {
    gsap.fromTo(li, { xPercent: 28, opacity: 0.12, '--u': 0 }, { xPercent: 0, opacity: 1, '--u': 1, ease: 'power2.out', scrollTrigger: { trigger: li, start: 'top 96%', end: 'top 62%', scrub: 0.5 } });
  });
  (function arc() {
    var p = $('#k7Arc'); prepLine(p);
    ScrollTrigger.create({ trigger: '.k7__arc', start: 'top 90%', end: 'bottom 55%', scrub: 0.6, onUpdate: function (s) { drawLine(p, s.progress); } });
  })();

  /* --- K8 Zonen-Pin --- */
  (function k8() {
    var rings = $$('.ring').sort(function (a, b) { return a.getAttribute('data-z') - b.getAttribute('data-z'); });
    rings.forEach(function (r) { var c = 2 * Math.PI * parseFloat(r.getAttribute('r')); r.style.strokeDasharray = c + ' ' + c; r.style.strokeDashoffset = c; r._len = c; });
    var rows = $$('.zlist li');
    var labs = $$('.zones__lab text');
    ScrollTrigger.create({
      trigger: '.k8__track', start: 'top top', end: 'bottom bottom', scrub: 0.5,
      onUpdate: function (s) {
        var p = s.progress;
        rings.forEach(function (r, i) {
          var t = seg(p, 0.04 + i * 0.2, 0.2 + i * 0.2);
          drawLine(r, t);
          var li = rows[i];
          if (t >= 1 && !li.classList.contains('is-on')) { li.classList.add('is-on'); countIn(li); }
          else if (t < 1 && li.classList.contains('is-on') && p < 0.04 + i * 0.2) li.classList.remove('is-on');
        });
        labs.forEach(function (l, i) { l.style.opacity = i < 2 ? 1 : seg(p, 0.04 + (i - 1) * 0.2, 0.2 + (i - 1) * 0.2); });
      }
    });
  })();

  /* --- K9 Ring, Gerüst, Zähler --- */
  (function k9() {
    gsap.fromTo('.k9__ring', { scale: 0.55, rotation: -20, opacity: 0.4 }, { scale: 1.25, rotation: 40, opacity: 1, ease: 'none', transformOrigin: '50% 50%', scrollTrigger: { trigger: '.k9', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    var poles = $$('.k9__poles line'); poles.forEach(prepLine);
    ScrollTrigger.create({ trigger: '.k9', start: 'top 70%', end: 'center center', scrub: 0.6, onUpdate: function (s) { poles.forEach(function (l) { drawLine(l, s.progress); }); } });
    ScrollTrigger.create({ trigger: '.team', start: 'top 85%', once: true, onEnter: function () { countIn($('.team')); } });
    gsap.fromTo('.k9__wipe', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.k9', start: 'bottom 95%', end: 'bottom 55%', scrub: true } });
  })();

  /* --- K10 Giebel + Unterstreichung, Fuß-Linie --- */
  (function k10() {
    var g = $('.k10__gable polyline'), u = $('.k10__under line');
    prepLine(g); prepLine(u);
    ScrollTrigger.create({ trigger: '.k10__info', start: 'top 85%', end: 'center 45%', scrub: 0.6, onUpdate: function (s) { drawLine(g, seg(s.progress, 0, 0.55)); drawLine(u, seg(s.progress, 0.45, 1)); } });
    gsap.fromTo('.foot', { '--fx': 0 }, { '--fx': 1, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'top 60%', scrub: true } });
  })();

  /* Bilder geladen → Maße neu */
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();

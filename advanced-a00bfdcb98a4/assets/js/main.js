/* Advanced Automotive · Ryde — main.js
   One visit to the workshop, driven by the 17-tooth gear from the logo. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (!hasGsap) doc.classList.remove('fx');
  var FX = doc.classList.contains('fx');
  var NS = 'http://www.w3.org/2000/svg';

  /* ---------------------------------------------------------
     Data — 17 services exactly as on the original site
     --------------------------------------------------------- */
  var SERVICES = [
    'BMW · Mini', 'Mercedes · VW · Audi', 'Land Rover · Range Rover', 'Smart Cars',
    'Servicing Other Makes', 'MOTs', 'Bodywork', 'Health Checks', 'Exhausts',
    'Racing & Off-Road', 'Wheels & Tyres', 'Towing & Accessories', 'Vehicle Diagnostics',
    'Engine Build', 'Welding & Fabrication', 'Wheel Alignment', 'Vehicle Restoration'
  ];
  var TOOTH_MAKE = { 0: 'bmw', 1: 'merc', 2: 'lr', 3: 'smart', 4: 'other' };
  var MAKES = {
    bmw: {
      label: 'BMW · Mini', page: 'bmw-mini-owners.html',
      lead: "You don't have to pay dealership prices for top quality servicing and repairs.",
      text: "Servicing is carried out to your manufacturer's schedule using genuine manufacturer's parts, if you wish, so even if your car is under warranty, you can still benefit from our competitive prices."
    },
    merc: {
      label: 'Mercedes · VW · Audi', page: 'mercedes-vw-audi-owners.html',
      lead: "You don't have to pay dealership prices for top quality servicing and repairs.",
      text: "Servicing is carried out to your manufacturer's schedule using genuine manufacturer's parts, if you wish, so even if your car is under warranty, you can still benefit from our competitive prices."
    },
    lr: {
      label: 'Land Rover · Range Rover', page: 'land-rover-owners.html',
      lead: 'We specialise in on and off-road 4 x 4 servicing and repairs.',
      text: "Servicing is carried out to your manufacturer's schedule using genuine manufacturer's parts, if you wish, so even if your vehicle is under warranty you can still benefit from our competitive prices."
    },
    smart: {
      label: 'Smart Cars', page: 'smart-car-owners.html',
      lead: 'For Smart Car owners we offer a dealership quality service but without the dealership pricetag.',
      text: "Servicing is carried out to the manufacturer's schedule using genuine manufacturer's parts, if you wish, so even if your vehicle is under warranty you can still benefit from our competitive prices."
    },
    other: {
      label: 'Other makes', page: null,
      lead: 'Servicing, MOTs, Repairs and Modifications to all makes and model of vehicle.',
      text: 'With state of the art technology we offer dealership capability – without dealership costs.'
    }
  };

  /* ---------------------------------------------------------
     Gear geometry (shared by meter, header, footer, K5)
     --------------------------------------------------------- */
  var N = 17, STEP = 360 / N;
  function pol(r, deg) { var a = deg * Math.PI / 180; return [r * Math.sin(a), -r * Math.cos(a)]; }
  function f(n) { return Math.round(n * 100) / 100; }
  function ring(R, r) {
    return 'M0,' + (-R) + 'A' + R + ',' + R + ' 0 1 1 0,' + R + 'A' + R + ',' + R + ' 0 1 1 0,' + (-R) + 'Z' +
      'M0,' + (-r) + 'A' + r + ',' + r + ' 0 1 0 0,' + r + 'A' + r + ',' + r + ' 0 1 0 0,' + (-r) + 'Z';
  }
  function tooth(i, rBase, rTip, wBase, wTip) {
    var c = i * STEP, p1 = pol(rBase, c - wBase), p2 = pol(rTip, c - wTip), p3 = pol(rTip, c + wTip), p4 = pol(rBase, c + wBase);
    return 'M' + f(p1[0]) + ',' + f(p1[1]) + 'L' + f(p2[0]) + ',' + f(p2[1]) + 'L' + f(p3[0]) + ',' + f(p3[1]) + 'L' + f(p4[0]) + ',' + f(p4[1]) + 'Z';
  }
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  // mini gears
  $$('svg.gear-mini').forEach(function (svg) {
    var g = el('g', { class: 'gear-mini__rot' }, svg);
    var d = ring(72, 42);
    for (var i = 0; i < N; i++) d += tooth(i, 68, 100, 6.2, 4.4);
    el('path', { class: 'gear-body', d: d, 'fill-rule': 'evenodd' }, g);
    el('circle', { r: 14, fill: '#2B3990' }, g);
  });

  // big gear (K5)
  var gearRot = $('#gearRot');
  var teeth = [], labels = [];
  if (gearRot) {
    el('path', { class: 'gear-body', d: ring(80, 50), 'fill-rule': 'evenodd' }, gearRot);
    el('circle', { r: 46, fill: 'none', stroke: '#2B3990', 'stroke-width': 1, 'stroke-dasharray': '2 4', opacity: '.5' }, gearRot);
    el('circle', { r: 20, fill: '#2B3990' }, gearRot);
    for (var i = 0; i < N; i++) {
      var t = el('path', {
        class: 'gear-tooth', d: tooth(i, 77, 104, 7.4, 5.2),
        tabindex: '0', role: 'button', 'aria-label': SERVICES[i] + ' – add to request', 'data-i': i
      }, gearRot);
      var p = pol(91, i * STEP);
      var lbl = el('text', { class: 'gear-lbl', x: f(p[0]), y: f(p[1] + 2), transform: 'rotate(' + f(i * STEP) + ' ' + f(p[0]) + ' ' + f(p[1]) + ')' }, gearRot);
      lbl.textContent = (i < 9 ? '0' : '') + (i + 1);
      teeth.push(t); labels.push(lbl);
    }
  }

  /* ---------------------------------------------------------
     Hero film — one src, set once, autoplay with fallback
     --------------------------------------------------------- */
  var video = $('#heroVideo'), vtog = $('#vidToggle');
  if (video) {
    var mob = window.matchMedia('(max-width: 767px) and (min-height: 501px)').matches;
    video.poster = mob ? 'assets/img/hero-mobil-lift-poster.webp' : 'assets/img/hero-desktop-poster.webp';
    video.muted = true;
    video.src = mob ? 'assets/video/hero-mobil-lift.mp4' : 'assets/video/hero-desktop.mp4';
    var setPaused = function (p) {
      vtog.classList.toggle('is-paused', p);
      vtog.setAttribute('aria-pressed', p ? 'true' : 'false');
      vtog.setAttribute('aria-label', p ? 'Play background film' : 'Pause background film');
    };
    video.addEventListener('playing', function () { video.classList.add('is-playing'); setPaused(false); });
    video.addEventListener('pause', function () { setPaused(true); });
    var tryPlay = function () { var pr = video.play(); if (pr && pr.catch) pr.catch(function () { setPaused(true); }); };
    tryPlay();
    vtog.addEventListener('click', function () { if (video.paused) tryPlay(); else video.pause(); });
    var unlock = function () { if (video.paused && !vtog.dataset.user) tryPlay(); window.removeEventListener('touchstart', unlock); };
    window.addEventListener('touchstart', unlock, { passive: true });
    vtog.addEventListener('click', function () { vtog.dataset.user = '1'; });
  }

  /* ---------------------------------------------------------
     Header: shrink, letter roll, menu
     --------------------------------------------------------- */
  var hdr = $('#hdr');
  $$('[data-roll]').forEach(function (a) {
    var t = a.textContent;
    a.innerHTML = '<span class="roll"><i>' + t + '</i><i aria-hidden="true">' + t + '</i></span>';
  });
  var burger = $('.burger'), menu = $('#menu');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) { menu.hidden = false; requestAnimationFrame(function () { menu.classList.add('is-open'); }); }
    else { menu.classList.remove('is-open'); menu.hidden = true; }
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });
  }

  /* ---------------------------------------------------------
     K5 / K6 shared state: make + services → request
     --------------------------------------------------------- */
  var state = { make: 'lr', picks: [], touched: false };
  var chipsBox = $('#chips'), chips = [];
  SERVICES.forEach(function (name, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = name;
    b.setAttribute('aria-pressed', 'false'); b.dataset.i = i;
    b.addEventListener('click', function () { togglePick(i); });
    chipsBox.appendChild(b); chips.push(b);
  });
  function togglePick(i, force) {
    var at = state.picks.indexOf(i);
    var on = force === undefined ? at < 0 : force;
    if (on && at < 0) state.picks.push(i);
    if (!on && at >= 0) state.picks.splice(at, 1);
    state.picks.sort(function (a, b) { return a - b; });
    chips[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    state.touched = true;
    renderResult();
  }
  function requestText() {
    var m = MAKES[state.make].label;
    var list = state.picks.map(function (i) { return SERVICES[i]; }).filter(function (s) { return s !== m; });
    return list.length ? m + ' – ' + list.join(', ') : m;
  }
  function renderResult() {
    var txt = requestText();
    $('#resultTxt').textContent = txt.replace(' – ', ' · ').toUpperCase();
    $('#ticketTxt').textContent = txt.replace(' – ', ' · ').toUpperCase();
  }

  // make selector with selection hop
  var seg = $('#makeSeg'), hop = $('.seg__hop'), makeBtns = $$('button', seg);
  var makeText = $('#makeText'), makeMore = $('#makeMore');
  function placeHop() {
    var on = $('button[aria-checked="true"]', seg);
    if (!on) return;
    hop.style.width = on.offsetWidth + 'px';
    hop.style.height = on.offsetHeight + 'px';
    hop.style.transform = 'translate(' + on.offsetLeft + 'px,' + on.offsetTop + 'px)';
  }
  function setMake(key, fromUser) {
    if (!MAKES[key]) return;
    var changed = state.make !== key;
    state.make = key;
    makeBtns.forEach(function (b) {
      var on = b.dataset.make === key;
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
      if (on && fromUser) { b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); }
    });
    placeHop();
    var m = MAKES[key];
    var html = '<p class="make-text__lead">' + m.lead + '</p><p>' + m.text + '</p>';
    if (changed && hasGsap && !reduce) {
      gsap.to(makeText, { yPercent: -35, autoAlpha: 0, duration: .22, ease: 'power2.in', onComplete: function () {
        makeText.innerHTML = html;
        gsap.fromTo(makeText, { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .45, ease: 'power3.out' });
      } });
    } else { makeText.innerHTML = html; }
    if (m.page) {
      makeMore.hidden = false;
      makeMore.href = m.page;
      makeMore.innerHTML = 'Read more for ' + m.label + ' owners <span aria-hidden="true">→</span>';
    } else { makeMore.hidden = true; }
    if (fromUser) state.touched = true;
    renderResult();
  }
  makeBtns.forEach(function (b, idx) {
    b.addEventListener('click', function () { setMake(b.dataset.make, true); });
    b.addEventListener('keydown', function (e) {
      var k = e.key, j = idx;
      if (k === 'ArrowRight' || k === 'ArrowDown') j = (idx + 1) % makeBtns.length;
      else if (k === 'ArrowLeft' || k === 'ArrowUp') j = (idx - 1 + makeBtns.length) % makeBtns.length;
      else return;
      e.preventDefault(); makeBtns[j].focus(); setMake(makeBtns[j].dataset.make, true);
    });
  });
  setMake('lr', false);
  window.addEventListener('resize', placeHop);

  /* ---------------------------------------------------------
     Request → form
     --------------------------------------------------------- */
  var need = $('#f-need'), form = $('#form');
  function goForm() {
    var hh = hdr ? hdr.offsetHeight : 70;
    var y = form.getBoundingClientRect().top + window.pageYOffset - hh - 16;
    window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }
  function fill(txt) {
    need.value = txt;
    need.classList.remove('is-filled'); void need.offsetWidth; need.classList.add('is-filled');
  }
  $$('[data-prefill]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); fill(a.getAttribute('data-prefill')); goForm(); });
  });
  function sendRequest(e) { e.preventDefault(); fill(requestText()); goForm(); }
  $('#sendToGarage').addEventListener('click', sendRequest);
  $('#ticketGo').addEventListener('click', sendRequest);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('#formErr'), name = $('#f-name').value.trim(), phone = $('#f-phone').value.trim(), mail = $('#f-email').value.trim(), msg = need.value.trim();
    var problem = !name ? 'Please tell us your name.' :
      (!phone && !mail) ? 'Please leave a phone number or an email address.' :
      (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) ? 'Please check the email address.' :
      !msg ? 'Please tell us what you need.' : '';
    err.textContent = problem;
    if (problem) return;
    var body = 'Name: ' + name + '\nPhone: ' + (phone || '–') + '\nEmail: ' + (mail || '–') + '\n\nWhat do you need?\n' + msg;
    var href = 'mailto:office@advancedautomotive.co.uk?subject=' + encodeURIComponent('Website Enquiry – ' + name) + '&body=' + encodeURIComponent(body);
    $('#sendBtn').classList.add('is-sent');
    $('#sendBtn').setAttribute('aria-label', 'Request prepared in your email app');
    window.location.href = href;
  });

  // map: two-click solution
  var mapBtn = $('#mapBtn'), mapBox = $('#mapBox');
  mapBtn.addEventListener('click', function () {
    var open = mapBox.hidden;
    mapBox.hidden = !open;
    mapBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    mapBtn.lastChild.textContent = open ? 'Hide map' : 'Show map';
  });
  $('#mapLoad').addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.title = 'Map: Advanced Automotive, 21A Park Road, Ryde';
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    f.src = 'https://www.google.com/maps?q=Advanced+Automotive,+21A+Park+Road,+Ryde,+PO33+1HH&output=embed';
    this.replaceWith(f);
  });

  /* ---------------------------------------------------------
     K5 gear: active tooth, letter roll, interaction
     --------------------------------------------------------- */
  var gearName = $('#gearName'), gearNo = $('#gearNo'), active = -1, gearST = null;
  function rollName(txt, dir) {
    var html = '<span class="gear-name__in">' + txt.split(' ').map(function (w) {
      return '<span class="wd">' + w.split('').map(function (c) {
        return '<span class="ch"><i>' + c.replace('&', '&amp;') + '</i></span>';
      }).join('') + '</span>';
    }).join(' ') + '</span>';
    if (!hasGsap || reduce) { gearName.innerHTML = '<span class="gear-name__in">' + txt.replace('&', '&amp;') + '</span>'; return; }
    gearName.innerHTML = html;
    gsap.fromTo($$('.ch > i', gearName), { yPercent: dir >= 0 ? 110 : -110 }, { yPercent: 0, duration: .55, ease: 'power3.out', stagger: .018 });
  }
  function setActive(i, dir) {
    i = Math.max(0, Math.min(N - 1, i));
    if (i === active) return;
    var prev = active; active = i;
    teeth.forEach(function (t, k) { t.classList.toggle('is-on', k === i); labels[k].classList.toggle('is-on', k === i); });
    gearNo.textContent = (i < 9 ? '0' : '') + (i + 1);
    rollName(SERVICES[i], dir === undefined ? (i > prev ? 1 : -1) : dir);
  }
  setActive(0, 1);
  function toothScroll(i) {
    if (gearST) {
      var span = gearST.end - gearST.start;
      window.scrollTo({ top: gearST.start + (i / (N - 1)) * 0.88 * span + 2, behavior: reduce ? 'auto' : 'smooth' });
    } else {
      setActive(i);
      if (gearRot) gearRot.setAttribute('transform', 'rotate(' + f(-i * STEP) + ')');
    }
  }
  function pickTooth(i) {
    togglePick(i, true);
    if (TOOTH_MAKE[i] !== undefined) setMake(TOOTH_MAKE[i], true);
    var mk = $('#makes');
    window.scrollTo({ top: mk.getBoundingClientRect().top + window.pageYOffset - 10, behavior: reduce ? 'auto' : 'smooth' });
  }
  teeth.forEach(function (t, i) {
    t.addEventListener('click', function () { pickTooth(i); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickTooth(i); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); var n = Math.min(N - 1, i + 1); toothScroll(n); teeth[n].focus({ preventScroll: true }); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); var p = Math.max(0, i - 1); toothScroll(p); teeth[p].focus({ preventScroll: true }); }
    });
  });
  $('#pickService').addEventListener('click', function (e) {
    e.preventDefault();
    pickTooth(active < 0 ? 0 : active);
  });
  // swipe on the gear turns it (mobile)
  var gw = $('#gearWrap'), sx = null, sy = null;
  if (gw) {
    gw.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    gw.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) toothScroll(Math.max(0, Math.min(N - 1, active + (dx < 0 ? 1 : -1))));
      sx = null;
    }, { passive: true });
  }

  /* ---------------------------------------------------------
     K4 mobile plates switch
     --------------------------------------------------------- */
  var plates = $('#plates'), tabs = $$('.wheels__switch button');
  tabs.forEach(function (b) {
    b.addEventListener('click', function () {
      var tgt = $$('.plate', plates)[+b.dataset.slide];
      plates.scrollTo({ left: tgt.offsetLeft - (plates.clientWidth - tgt.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
    });
  });
  if (plates) plates.addEventListener('scroll', function () {
    var i = plates.scrollLeft > plates.scrollWidth / 4 ? 1 : 0;
    tabs.forEach(function (b, k) { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
  }, { passive: true });

  /* ---------------------------------------------------------
     K7 odometer
     --------------------------------------------------------- */
  var digits = $$('.odo__d');
  digits.forEach(function (d) {
    var s = '<span class="strip">';
    for (var k = 0; k < 20; k++) s += '<span>' + (k % 10) + '</span>';
    d.innerHTML = s + '</span>';
  });
  function odo(run) {
    digits.forEach(function (d, k) {
      var strip = $('.strip', d), idx = 10 + (+d.dataset.to);
      var y = -(idx / 20) * 100;
      if (run && hasGsap) gsap.fromTo(strip, { yPercent: 0 }, { yPercent: y, duration: 1.6, delay: k * .08, ease: 'power3.inOut' });
      else strip.style.transform = 'translateY(' + y + '%)';
    });
  }
  var about = $('#about');
  if (FX && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (x.isIntersecting) { odo(true); about.classList.add('is-in'); io.disconnect(); }
      });
    }, { threshold: 0.4 });
    io.observe($('.about__year'));
  } else { odo(false); about.classList.add('is-in'); }

  /* ---------------------------------------------------------
     Scroll UI: header, meter, call bar, ticket
     --------------------------------------------------------- */
  var meter = $('#meter'), meterNo = $('#meterNo'), callbar = $('#callbar'), ticket = $('#ticket');
  var minis = $$('.gear-mini__rot').filter(function (g) { return !g.closest('.about__gear') && !g.closest('.ftr__edge'); });
  var heroTrack = $('#top'), contact = $('.contact'), result = $('#result');
  var chapters = [
    ['top', 1], ['diagnostics', 3], ['wheels', 4], ['services', 5], ['makes', 6], ['about', 7], ['find-us', 8]
  ].map(function (c) { return { el: document.getElementById(c[0]), no: c[1] }; });
  var navLinks = $$('.hdr__nav a');
  var ticking = false, lastNo = 0;
  function onScroll() {
    ticking = false;
    var y = window.pageYOffset, vh = window.innerHeight, mid = vh / 2;
    hdr.classList.toggle('is-condensed', y > 40);
    var max = Math.max(1, doc.scrollHeight - vh);
    var rot = 'rotate(' + f((y / max) * 2 * 360) + ')';
    minis.forEach(function (g) { g.setAttribute('transform', rot); });
    // chapter
    var no = 1;
    chapters.forEach(function (c) { if (c.el && c.el.getBoundingClientRect().top <= mid) no = c.no; });
    if (no === 1) {
      var r = heroTrack.getBoundingClientRect();
      var span = Math.max(1, r.height - vh);
      if (FX ? (-r.top / span) > 0.3 : r.bottom < mid + vh * .5) no = 2;
    }
    var cr = contact.getBoundingClientRect();
    if (cr.top < mid) no = 8;
    if (no !== lastNo) {
      lastNo = no;
      meterNo.textContent = '0' + no;
      var map = { 5: '#services', 6: '#makes', 7: '#about', 8: '#find-us' };
      navLinks.forEach(function (a) { a.classList.toggle('is-here', a.getAttribute('href') === map[no]); });
    }
    // meter hidden while the big gear is on stage
    var gr = $('#services').getBoundingClientRect();
    var gearOnStage = gr.top < vh * .6 && gr.bottom > vh * 1.02;
    meter.classList.toggle('is-hidden', gearOnStage);
    // call bar (mobile) + ticket
    var heroGone = heroTrack.getBoundingClientRect().top < -vh * .6;
    var formNear = cr.top < vh * .92 && cr.bottom > 0;
    callbar.classList.toggle('is-on', heroGone && !formNear && (menu ? menu.hidden : true));
    var rr = result.getBoundingClientRect();
    var showTicket = state.touched && rr.bottom < 0 && !formNear && cr.top > 0;
    ticket.classList.toggle('is-on', showTicket);
    ticket.setAttribute('aria-hidden', showTicket ? 'false' : 'true');
    $('#ticketGo').tabIndex = showTicket ? 0 : -1;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* static fallback: draw everything */
  if (!FX) {
    $$('.readout__txt').forEach(function (t) { t.textContent = t.parentNode.dataset.line; });
    return;
  }

  /* =========================================================
     GSAP choreography (only with motion allowed)
     ========================================================= */
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'none' });
  var mm = gsap.matchMedia();

  // diagnostics typing renderer
  var lines = $$('.readout li').map(function (li) {
    return { li: li, txt: $('.readout__txt', li), st: $('.readout__st', li), full: li.dataset.line, dot: $('.readout__dot', li) };
  });
  function renderType(v) {
    lines.forEach(function (l, k) {
      var p = Math.max(0, Math.min(1, v - k));
      var n = Math.round(p * l.full.length);
      if (l.txt.textContent.length !== n) l.txt.textContent = l.full.slice(0, n);
      l.txt.classList.toggle('is-typing', p > 0 && p < 1);
      l.st.textContent = p >= 1 ? 'OK' : (p > 0 ? '…' : '');
      l.dot.style.opacity = p > 0 ? 1 : .25;
    });
  }
  renderType(0);

  // route path in real pixels
  var routeSvg = $('.route-line'), routePath = $('#routePath'), routeLens = [0, 0, 0, 0, 0];
  function buildRoute() {
    var st = $('.stage--find'), w = st.clientWidth, h = st.clientHeight;
    routeSvg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    var pts = [[1.0, .93], [.82, .93], [.82, .85], [.63, .85], [.63, .76], [.596, .76]].map(function (p) { return [p[0] * w, p[1] * h]; });
    routePath.setAttribute('d', 'M' + pts.map(function (p) { return f(p[0]) + ',' + f(p[1]); }).join('L'));
    routePath.removeAttribute('vector-effect');
    var acc = 0; routeLens = [0];
    for (var k = 1; k < pts.length; k++) { acc += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); routeLens.push(acc); }
    routePath.style.strokeDasharray = acc;
  }

  mm.add({ desk: '(min-width: 900px)', mob: '(max-width: 899px)' }, function (ctx) {
    var desk = ctx.conditions.desk;

    /* ---- K1 → K2: the camera drives onto the car on the lift ---- */
    var pen = $('.pen-line path');
    pen.setAttribute('pathLength', '1');
    gsap.set(pen, { strokeDasharray: 1, strokeDashoffset: 1 });
    var tl2 = gsap.timeline({
      scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom bottom', scrub: 0.6 }
    });
    tl2.fromTo('.hero-media', { scale: 1 }, { scale: desk ? 1.55 : 1.35, duration: 100 }, 0)
      .fromTo('.hero-copy', { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -60, duration: 20 }, 0)
      .fromTo('.vid-toggle', { autoAlpha: 1 }, { autoAlpha: 0, duration: 10 }, 10)
      .fromTo('.scroll-cue', { autoAlpha: 1 }, { autoAlpha: 0, duration: 8 }, 0)
      .fromTo('.hero-dark', { opacity: 0 }, { opacity: .5, duration: 30 }, 8)
      .fromTo('.dealer__kicker', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 10 }, 20)
      .fromTo('.dealer__l1', { xPercent: desk ? -55 : -30, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 26, ease: 'power2.out' }, 22)
      .fromTo('.dealer__l2', { xPercent: desk ? 55 : 30, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 26, ease: 'power2.out' }, 32)
      .to(pen, { strokeDashoffset: 0, duration: 12, ease: 'power2.inOut' }, 58)
      .fromTo('.dealer__body', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 12 }, 60)
      .to('.hero-dark', { opacity: .72, duration: 14 }, 86);

    /* ---- K3: scan line reveals the engine bay, readout types ---- */
    var proxy = { v: 0 };
    var tl3in = gsap.timeline({
      scrollTrigger: { trigger: '#diagnostics', start: 'top 75%', end: 'top top', scrub: 0.6 }
    });
    tl3in.fromTo('.diag__media img', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 10, ease: 'power2.inOut' }, 0)
      .fromTo('.diag__scan', { top: '0%', opacity: 1 }, { top: '100%', duration: 10, ease: 'power2.inOut' }, 0)
      .to('.diag__scan', { opacity: 0, duration: 1 }, 10)
      .fromTo('.diag__panel > *', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 4, stagger: 1 }, 3);
    var tl3 = gsap.timeline({
      scrollTrigger: { trigger: '#diagnostics', start: 'top top', end: 'bottom bottom', scrub: 0.6 }
    });
    tl3.fromTo('.diag__media img', { scale: 1 }, { scale: 1.06, duration: 100 }, 0)
      .to(proxy, { v: 5, duration: 66, onUpdate: function () { renderType(proxy.v); } }, 4)
      .fromTo('.readout__exit', { scaleX: 0 }, { scaleX: 1, duration: 9, ease: 'power3.in' }, 76)
      .fromTo('.diag__wipe', { clipPath: 'inset(50% 0% 50% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 12, ease: 'power3.inOut' }, 86);

    /* ---- K4: horizontal plates (desktop) → tyre becomes the gear ---- */
    if (desk) {
      var row = $('.wheels__row');
      var tl4 = gsap.timeline({
        scrollTrigger: { trigger: '#wheels', start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true }
      });
      gsap.fromTo('.wheels__row', { clipPath: 'inset(50% 0% 50% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power3.out',
        scrollTrigger: { trigger: '#wheels', start: 'top 70%', end: 'top 5%', scrub: 0.6 } });
      tl4.to('.wheels__intro', { autoAlpha: 0, x: -40, duration: 16 }, 8)
        .to(row, { x: function () { return -(row.scrollWidth - window.innerWidth); }, duration: 72 }, 6)
        .fromTo('.wheels__word.w1', { xPercent: 0 }, { xPercent: -28, duration: 80 }, 0)
        .fromTo('.wheels__word.w2', { xPercent: -20 }, { xPercent: 10, duration: 80 }, 0)
        .to('.plate--2 .plate__img img', { scale: 1.5, duration: 20, ease: 'power2.in' }, 78)
        .fromTo('.plate__ring', { autoAlpha: 0, scale: .9 }, { autoAlpha: 1, scale: 1.55, duration: 14, transformOrigin: '50% 50%' }, 80)
        .to('.plate--2 figcaption', { autoAlpha: 0, duration: 4 }, 78)
        .to('.stage--wheels', { backgroundColor: '#F2F1EE', duration: 1 }, 99);
    } else {
      gsap.utils.toArray('.plate').forEach(function (p) {
        gsap.fromTo(p, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 90%' } });
      });
    }

    /* ---- K5: seventeen teeth ---- */
    var gw2 = $('#gearWrap');
    gsap.fromTo(gw2, { scale: .55, rotation: -40, autoAlpha: 0 }, {
      scale: 1, rotation: 0, autoAlpha: 1, ease: 'power2.out',
      scrollTrigger: { trigger: '#services', start: 'top 85%', end: 'top top', scrub: 0.6 }
    });
    var PH = 0.88;
    var tl5 = gsap.timeline({
      scrollTrigger: {
        trigger: '#services', start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true,
        snap: {
          snapTo: function (v) { return v < PH ? Math.round(v / PH * (N - 1)) / (N - 1) * PH : v; },
          duration: { min: .12, max: .35 }, delay: .1, ease: 'power1.inOut', inertia: false, directional: false
        },
        onUpdate: function (self) {
          var p = Math.min(1, self.progress / PH);
          setActive(Math.round(p * (N - 1)));
        }
      }
    });
    gearST = tl5.scrollTrigger;
    tl5.to('#gearRot', { rotation: -(N - 1) * STEP, svgOrigin: '0 0', duration: PH * 100 }, 0)
      .to('#gearRot', { rotation: '-=180', svgOrigin: '0 0', duration: (1 - PH) * 100, ease: 'power2.in' }, PH * 100)
      .to('.gear-copy', { autoAlpha: 0, y: -30, duration: 8 }, PH * 100)
      .to('.stage--gear', { backgroundColor: '#1C1F24', duration: 14 }, PH * 100 + 2)
      .to(gw2, {
        x: function () { return desk ? (window.innerHeight * .21 - 46) : (window.innerWidth / 2 - 91); },
        y: function () { return desk ? -20 : (34 - (window.innerHeight - window.innerWidth * .3)); },
        scale: function () { return desk ? 56 / (window.innerHeight * .78) : 34 / (window.innerWidth * 1.2); },
        duration: (1 - PH) * 100, ease: 'power2.in'
      }, PH * 100)
      .to('.gear-big__marker', { autoAlpha: 0, duration: 4 }, PH * 100);

    /* ---- K6: the selector grows out of the hub ---- */
    gsap.fromTo('.makes__inner', { clipPath: 'circle(6% at 88% 0%)' }, {
      clipPath: 'circle(160% at 88% 0%)', ease: 'power2.out',
      scrollTrigger: { trigger: '#makes', start: 'top bottom', end: 'top 35%', scrub: 0.6 }
    });

    /* ---- K7: sentences in an asymmetric grid, line drops into K8 ---- */
    $$('.about__s').forEach(function (s, k) {
      gsap.fromTo(s, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: .9, ease: 'power3.out', delay: k * .06, scrollTrigger: { trigger: s, start: 'top 88%' } });
    });
    gsap.fromTo('.about__drop', { scaleY: 0 }, { scaleY: 1, scrollTrigger: { trigger: '.about__drop', start: 'top 95%', end: 'bottom 40%', scrub: 0.6 } });
    gsap.fromTo('.about__gear', { rotation: 0 }, { rotation: 120, scrollTrigger: { trigger: '#about', start: 'top bottom', end: 'bottom top', scrub: 1 } });

    /* ---- K8: route draws itself up to the lit door ---- */
    if (desk) buildRoute();
    var tl8 = gsap.timeline({
      scrollTrigger: { trigger: '#find-us', start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true, onRefreshInit: function () { if (desk) buildRoute(); } }
    });
    tl8.fromTo('.find__media', { scale: 1 }, { scale: 1.1, duration: 100 }, 0)
      .fromTo('.find__head', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 8 }, 0);
    var steps = $$('.route__s');
    steps.forEach(function (s, k) {
      var at = 10 + k * 18;
      if (desk) {
        tl8.fromTo(routePath, { strokeDashoffset: function () { return routeLens[routeLens.length - 1] - (k === 0 ? 0 : routeLens[k]); } },
          { strokeDashoffset: function () { return routeLens[routeLens.length - 1] - routeLens[k === 3 ? routeLens.length - 1 : k + 1]; }, duration: 16, immediateRender: k === 0 }, at);
      }
      tl8.fromTo(s, { autoAlpha: 0, x: desk ? 30 : 0, y: desk ? 0 : 20 }, { autoAlpha: 1, x: 0, y: 0, duration: 8, ease: 'power2.out' }, at + 6);
    });
    tl8.fromTo('.find__pin', { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 6, ease: 'back.out(2)' }, 84)
      .fromTo('.find__glow', { opacity: 0 }, { opacity: 1, duration: 14 }, 80);

    return function () { gearST = null; };
  });

  // keep geometry right once fonts and images are in
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); placeHop(); });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); placeHop(); onScroll(); });
})();

/* G F Cross & Sons – "The Line"
   One copper line runs from the hero pipe to the valve at the end. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var RM = doc.classList.contains('rm');
  var mqMobile = window.matchMedia('(max-width: 767px)');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var loadedAt = Date.now();

  /* ---------- ?farbe=bg:F2EEE6,or:C8231F,cu:B8734A (colour test) ---------- */
  (function farbe() {
    var m = /[?&]farbe=([^&]+)/.exec(location.search);
    if (!m) return;
    decodeURIComponent(m[1]).split(',').forEach(function (pair) {
      var kv = pair.split(':');
      if (kv.length === 2 && /^[0-9a-f]{6}$/i.test(kv[1])) {
        var hex = kv[1];
        doc.style.setProperty('--' + kv[0], '#' + hex);
        doc.style.setProperty('--' + kv[0] + '-rgb', [0, 2, 4].map(function (i) { return parseInt(hex.substr(i, 2), 16); }).join(','));
      }
    });
  })();

  /* ---------- Split text into letter spans (letter roll) ---------- */
  function splitChars(el) {
    if (!el || el.dataset.split) return [];
    var txt = el.textContent;
    el.textContent = '';
    el.setAttribute('aria-label', txt);
    var out = [];
    txt.split('').forEach(function (c) {
      var s = document.createElement('span');
      s.className = 'ch';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = c;
      el.appendChild(s);
      out.push(s);
    });
    el.dataset.split = '1';
    return out;
  }

  /* ---------- Hero film ---------- */
  var heroVideo = $('.hero__video');
  var heroToggle = $('.hero__toggle');
  function setPaused(p) {
    heroToggle.setAttribute('aria-pressed', p ? 'true' : 'false');
    heroToggle.setAttribute('aria-label', p ? 'Play background film' : 'Pause background film');
  }
  function playHero() {
    var pr = heroVideo.play();
    if (pr && pr.catch) pr.catch(function () { setPaused(true); });
  }
  if (heroVideo) {
    // set the source exactly once – no swapping after load (Safari safe)
    heroVideo.src = mqMobile.matches ? heroVideo.dataset.srcMobile : heroVideo.dataset.srcDesktop;
    heroVideo.muted = true;
    heroVideo.addEventListener('playing', function () { heroVideo.classList.add('is-ready'); setPaused(false); });
    heroVideo.addEventListener('pause', function () { setPaused(true); });
    playHero();
    heroToggle.addEventListener('click', function () {
      if (heroVideo.paused) playHero(); else heroVideo.pause();
    });
    // first tap anywhere unlocks blocked autoplay (low power mode)
    var unlock = function () { if (heroVideo.paused && heroToggle.getAttribute('aria-pressed') === 'true' && !heroVideo.dataset.userPaused) playHero(); };
    heroToggle.addEventListener('click', function () { heroVideo.dataset.userPaused = heroVideo.paused ? '1' : ''; });
    document.addEventListener('touchstart', unlock, { once: true, passive: true });
    // pause while off screen, resume when back
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        en.forEach(function (e) {
          if (e.isIntersecting) { if (!heroVideo.dataset.userPaused) playHero(); }
          else heroVideo.pause();
        });
      }, { threshold: 0.01 }).observe($('.hero__stage'));
    }
  }

  /* ---------- Header, menu, rail ---------- */
  var hd = $('#hd');
  var burger = $('.hd__burger');
  var menu = $('#menu');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.hidden = !open;
    doc.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { setMenu(menu.hidden); });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });

  var rail = $('.rail');
  var sections = ['top', 'story', 'plant', 'water', 'renewables', 'design', 'projects', 'team', 'contact'].map(function (id) { return document.getElementById(id); });
  var nodes = $$('.rail-nav a');
  var navLinks = $$('.hd__nav a');
  var mbar = $('#mbar');
  var formInView = false;
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    rail.style.setProperty('--p', max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
    hd.classList.toggle('is-solid', y > 40);
    var mark = window.innerHeight * 0.42, cur = 0;
    sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= mark) cur = i; });
    nodes.forEach(function (n, i) { n.classList.toggle('is-on', i === cur); });
    var curId = sections[cur] ? sections[cur].id : '';
    navLinks.forEach(function (a) {
      var h = a.getAttribute('href').slice(1);
      a.classList.toggle('is-on', h === curId || (h === 'plant' && /^(plant|water|renewables|design)$/.test(curId)));
    });
    var heroEnd = $('.hero').getBoundingClientRect().bottom;
    mbar.classList.toggle('is-on', heroEnd < window.innerHeight * 0.5 && !formInView && menu.hidden);
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { en.forEach(function (e) { formInView = e.isIntersecting; onScroll(); }); }, { threshold: 0.12 }).observe($('#form'));
    new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        rail.classList.toggle('is-red', e.isIntersecting);
        if (e.isIntersecting) $('#contact').classList.add('is-lit');
      });
    }, { threshold: 0.2 }).observe($('#contact'));
  }

  /* ---------- Geometry helpers ---------- */
  // x position of a vertical feature (fraction of media width) under object-fit: cover
  function coverX(frac, boxW, boxH, mw, mh) {
    var s = Math.max(boxW / mw, boxH / mh);
    var w = mw * s;
    return frac * w - (w - boxW) / 2;
  }
  var heroStage = $('.hero__stage');
  var heroPipe = $('.hero__pipe');
  var heroPath = $('.hero__pipe-path');
  var fam = $('.fam');
  var bendPath = $('.bend__path');
  function layoutLines() {
    var w = heroStage.clientWidth, h = heroStage.clientHeight;
    var mob = mqMobile.matches;
    var x = mob ? coverX(0.854, w, h, 720, 1280) : coverX(0.64, w, h, 1920, 1080);
    x = Math.round(Math.max(24, Math.min(w - 12, x)));
    heroPipe.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    heroPath.setAttribute('d', 'M' + x + ' ' + Math.round(h * (mob ? 0.06 : 0.04)) + 'V' + (h + 4));
    // family trunk continues the hero pipe on desktop
    var vw = window.innerWidth;
    var gr = Math.max(24, Math.min(96, vw * 0.05));
    var px = Math.max(vw * 0.52, Math.min(x, vw - 430 - gr));
    fam.style.setProperty('--px', px + 'px');
    // the bend: trunk turns left and leaves the frame – K3 line enters from the left
    var trunkX = Math.round(mob ? 28 : px);
    var bend = $('.bend'), bw = bend.clientWidth || vw, bh = bend.clientHeight || 200;
    bend.setAttribute('viewBox', '0 0 ' + bw + ' ' + bh);
    bendPath.setAttribute('d', 'M' + trunkX + ' 0V' + Math.round(bh * 0.34) + 'C' + trunkX + ' ' + Math.round(bh * 0.74) + ' ' + Math.round(trunkX * 0.5) + ' ' + Math.round(bh * 0.8) + ' -6 ' + Math.round(bh * 0.84));
    // water: drain coordinates in the 16:9 still (470–655 px of 900, y 78.6 %)
    var wl = $('.water__line'), fr = $('.water__frame');
    var fw = fr.clientWidth || 600, fh = fr.clientHeight || 400;
    wl.setAttribute('viewBox', '0 0 ' + fw + ' ' + fh);
    var x1 = (mob ? 0.404 : 0.523) * fw, x2 = (mob ? 0.86 : 0.728) * fw, yd = 0.786 * fh;
    $('.water__path').setAttribute('d', 'M' + x1.toFixed(1) + ' ' + (-0.46 * fh).toFixed(1) + 'V' + yd.toFixed(1) + 'H' + x2.toFixed(1));
    // plant line 1: desktop from the left, phone from the top down the vertical pipe
    $('.pl--1').setAttribute('d', mob ? 'M645 -80V168L186 285' : 'M-420 285H186L742 143');
    $('.renew__svg').setAttribute('preserveAspectRatio', mob ? 'xMaxYMid slice' : 'xMidYMid slice');
  }
  layoutLines();

  /* plant room labels: pinned to points on the real pipes */
  var plantStage = $('.plant__stage');
  var plantCam = $('.plant__cam');
  var plantSvg = $('.plant__svg');
  var tags = $$('.tag');
  var tagPosM = [[600, 179], [520, 229], [440, 279], [360, 321]];
  var tagPosD = [[330, 248], [420, 252], [510, 266], [600, 281]];
  function placeTags() {
    var ctm = plantCam.getScreenCTM();
    if (!ctm) return;
    var sr = plantStage.getBoundingClientRect();
    var mob = mqMobile.matches;
    var pos = mob ? tagPosM : tagPosD;
    var pt = plantSvg.createSVGPoint();
    tags.forEach(function (t, i) {
      pt.x = pos[i][0]; pt.y = pos[i][1];
      var p = pt.matrixTransform(ctm);
      var x = p.x - sr.left, y = p.y - sr.top;
      t.style.transform = mob
        ? 'translate(' + (x - t.offsetWidth - 10).toFixed(1) + 'px,' + (y - t.offsetHeight / 2).toFixed(1) + 'px)'
        : 'translate(' + (x + 10).toFixed(1) + 'px,' + (y - t.offsetHeight / 2).toFixed(1) + 'px)';
    });
  }
  placeTags();

  // clip band around the top copper pipe, h = half height in svg units
  var clipPoly = $('.plant__clip');
  var slope = (143 - 285) / (742 - 186);
  function setClip(h) {
    var xa = -500, xb = 1400;
    var ya = 285 + slope * (xa - 186), yb = 285 + slope * (xb - 186);
    clipPoly.setAttribute('points', [xa, ya - h, xb, yb - h, xb, yb + h, xa, ya + h].map(function (n) { return n.toFixed(1); }).join(' ').replace(/(\S+) (\S+)/g, '$1,$2'));
  }

  /* ---------- Water video: load late, play only when visible ---------- */
  var wv = $('.water__video');
  if (wv && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (e.isIntersecting) {
          if (!wv.getAttribute('src')) { wv.src = wv.dataset.src; wv.preload = 'auto'; }
          var p = wv.play(); if (p && p.catch) p.catch(function () {});
        } else if (wv.getAttribute('src')) wv.pause();
      });
    }, { rootMargin: '400px 0px' }).observe(wv);
  }

  /* ---------- Fan only spins while the renewables chapter is visible ---------- */
  var renewSvg = $('.renew__svg');
  var fanArmed = false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      en.forEach(function (e) { renewSvg.classList.toggle('spin', e.isIntersecting && fanArmed && !RM); });
    }, { threshold: 0.2 }).observe(renewSvg);
  }

  /* ---------- Letter roll Design -> Build ---------- */
  var roll = $('[data-roll-word]');
  splitChars($('.roll__a', roll)).forEach(function (c, i) { c.style.transitionDelay = (i * 0.03) + 's'; });
  splitChars($('.roll__b', roll)).forEach(function (c, i) { c.style.transitionDelay = (i * 0.03 + 0.06) + 's'; });

  /* ---------- Projects: what's your building? ---------- */
  var B = {
    college: { label: 'Oxford College', note: 'Oxford Colleges – our college and university projects light up on the plan.' },
    school: { label: 'School', note: 'Schools – New Sports Hall, St Helen and Katharine School.' },
    country: { label: 'Large Country House', note: 'Large Country Houses – three projects on the plan, including a Cotswolds country house and a Northamptonshire manor house.' },
    private: { label: 'Private House', note: 'Private House – North Oxford, 2023: refurbishment of heating system and installation of new bathrooms.' },
    church: { label: 'Church', note: 'We have carried out mechanical services on several churches – tell us about yours.' }
  };
  var S = {
    heating: { label: 'Heating', text: 'Having worked in Oxford for 60 years, we have vast experience installing heating systems within prestigious heritage buildings – radiators, underfloor heating and other heat emitters such as trench heaters.' },
    water: { label: 'Hot & cold water / Sanitaryware', text: 'Hot, cold and above-ground drainage services within a commercial environment, plus sanitaryware – from schools and student accommodation to luxury bathrooms and wet rooms.' },
    vent: { label: 'Ventilation', text: 'Installation, maintenance and repair of domestic and commercial ventilation systems, designed and fitted to meet your specific requirements.' },
    plant: { label: 'Plant room', text: 'We specialise in not only installing, but also designing plant rooms to ensure the most up to date, efficient and economical systems. Highlighted: our plant room and boiler room projects.' },
    renew: { label: 'Renewables', text: 'Ground Source Heat Pumps and Solar Hot Water Panels – we can inform you of all the different types of renewable sources and advise you on the best option.' },
    design: { label: 'Design & Build', text: 'Our own computer aided design team consults with clients and produces drawings, and our on-site team carries out the installation.' }
  };
  var sel = { building: null, system: null };
  var plan = $('.plan');
  var items = $$('.plan__list li');
  var outNote = $('[data-out="building"]');
  var outSys = $('[data-out="system"]');
  function moveHop(group, chip) {
    var hop = $('.chips__hop', group);
    if (!chip) { hop.style.opacity = 0; return; }
    hop.style.width = chip.offsetWidth + 'px';
    hop.style.height = chip.offsetHeight + 'px';
    hop.style.transform = 'translate(' + chip.offsetLeft + 'px,' + chip.offsetTop + 'px)';
    hop.style.opacity = 1;
  }
  function applyPick() {
    var b = sel.building, s = sel.system;
    var any = !!(b || s === 'plant');
    plan.classList.toggle('has-sel', any);
    items.forEach(function (li) {
      var hit = false;
      if (s === 'plant') hit = li.hasAttribute('data-plant');
      else if (b) hit = li.dataset.t === b;
      li.classList.toggle('is-hit', hit && any);
      li.classList.toggle('is-dim', any && !hit);
    });
    outNote.textContent = b ? B[b].note : 'Choose a building – the matching projects light up on the plan.';
    outSys.textContent = s ? S[s].text : 'Choose a system to see what we do.';
  }
  $$('.chips').forEach(function (group) {
    var key = group.dataset.group;
    $$('.chip', group).forEach(function (chip) {
      chip.addEventListener('click', function () {
        var on = chip.getAttribute('aria-checked') === 'true';
        $$('.chip', group).forEach(function (c) { c.setAttribute('aria-checked', 'false'); });
        if (!on) chip.setAttribute('aria-checked', 'true');
        sel[key] = on ? null : chip.dataset.v;
        moveHop(group, on ? null : chip);
        applyPick();
      });
    });
  });
  window.addEventListener('resize', function () {
    $$('.chips').forEach(function (g) { moveHop(g, $('.chip[aria-checked="true"]', g)); });
  });

  /* ---------- Prefill enquiry ---------- */
  var enquiry = $('#enquiry');
  function prefill(text) {
    if (!text) return;
    enquiry.value = text + ' – ';
    setTimeout(function () { try { enquiry.focus({ preventScroll: true }); enquiry.setSelectionRange(enquiry.value.length, enquiry.value.length); } catch (e) {} }, 900);
  }
  $$('[data-enquiry]').forEach(function (a) { a.addEventListener('click', function () { prefill(a.dataset.enquiry); }); });
  $('#pickGo').addEventListener('click', function () {
    var parts = [];
    if (sel.system) parts.push(S[sel.system].label);
    if (sel.building) parts.push(B[sel.building].label);
    prefill(parts.length ? parts.join(' – ') : 'Project enquiry');
  });

  /* ---------- Accordions: plus to cross ---------- */
  $$('.acc__btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      var body = document.getElementById(btn.getAttribute('aria-controls'));
      body.hidden = open;
      if (!open && window.gsap && !RM) gsap.fromTo(body, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.45, ease: 'expo.out' });
    });
  });

  /* ---------- Team: tap = lift and tilt on touch ---------- */
  $$('.ledger li').forEach(function (li) {
    li.addEventListener('click', function () {
      $$('.ledger li').forEach(function (o) { if (o !== li) o.classList.remove('is-tap'); });
      li.classList.toggle('is-tap');
    });
  });

  /* ---------- Form: mailto fallback, "To Sent" ---------- */
  var form = $('#form');
  var msg = $('.form__msg');
  var sendBtn = $('.send');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    var ok = true;
    [['name', function (v) { return v.trim().length > 1; }],
     ['email', function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }],
     ['enquiry', function (v) { return v.trim().length > 3; }]].forEach(function (r) {
      var el = f[r[0]], good = r[1](el.value);
      el.parentNode.classList.toggle('is-bad', !good);
      if (!good && ok) { el.focus(); ok = false; }
    });
    if (!ok) { msg.textContent = 'Please add your name, a valid email and a short description.'; return; }
    if (Date.now() - loadedAt < 1500) return; // simple bot guard, no extra field
    var body = 'Name: ' + f.name.value.trim() + '\nPhone: ' + f.phone.value.trim() + '\nEmail: ' + f.email.value.trim() + '\n\n' + f.enquiry.value.trim();
    var href = 'mailto:info@gfcrossandsons.co.uk?subject=' + encodeURIComponent('Enquiry from ' + f.name.value.trim()) + '&body=' + encodeURIComponent(body);
    sendBtn.classList.add('is-sent');
    msg.textContent = 'Your email app opens with the enquiry ready to send. Prefer the phone? 01865 242358.';
    window.location.href = href;
  });

  /* =========================================================
     Scroll choreography (GSAP + ScrollTrigger, CSS sticky stages)
     ========================================================= */
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  if (RM) {
    // reduced motion: static, fully drawn, nothing hidden
    fanArmed = false;
    $('.cad').classList.add('is-flow');
    roll.classList.add('is-b');
    $$('.st').forEach(function (s) { s.classList.add('is-on'); });
    return;
  }

  var ex = 'expo.out';
  var mm = gsap.matchMedia();

  /* K1 – camera along the pipe, line leaves the photo */
  gsap.timeline({ scrollTrigger: { trigger: '.hero__track', start: 'top top', end: 'bottom bottom', scrub: 0.6 } })
    .fromTo('.hero__media', { scale: 1, yPercent: 0 }, { scale: 1.1, yPercent: -5, ease: 'none', duration: 1 }, 0)
    .fromTo(heroPath, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', duration: 0.75 }, 0.05)
    .fromTo('.hero__title .ln', { y: 0, opacity: 1 }, { y: -70, opacity: 0, stagger: 0.05, ease: 'power2.in', duration: 0.32 }, 0.45)
    .fromTo(['.hero__lead', '.hero__cta', '.hero .kicker', '.instrument'], { opacity: 1, y: 0 }, { opacity: 0, y: -40, stagger: 0.03, duration: 0.3 }, 0.42)
    .fromTo('.hero__dim', { opacity: 0 }, { opacity: 0.78, ease: 'none', duration: 0.45 }, 0.55);

  /* K2 – the family tree grows (desktop: pinned stage) */
  var stations = $$('.st');
  var yearChars = stations.map(function (st) { return splitChars($('[data-roll]', st)); });
  mm.add('(min-width: 768px)', function () {
    var tl = gsap.timeline({ scrollTrigger: {
      trigger: '.fam__track', start: 'top top', end: 'bottom bottom', scrub: 0.6,
      onUpdate: function (self) {
        var p = self.progress;
        stations.forEach(function (st, i) { st.classList.toggle('is-on', p >= 0.06 + i * 0.21); });
      }
    } });
    tl.fromTo('.fam__trunk span', { scaleY: 0 }, { scaleY: 1, ease: 'none', duration: 0.92 }, 0)
      .fromTo('.fam__photo img', { scale: 1.02 }, { scale: 1.32, ease: 'none', duration: 1 }, 0);
    stations.forEach(function (st, i) {
      var t = 0.06 + i * 0.21;
      tl.fromTo($$('.st__branch path', st), { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.02, duration: 0.07, ease: 'none' }, t)
        .fromTo(yearChars[i], { yPercent: 110 }, { yPercent: 0, stagger: 0.006, duration: 0.06, ease: 'none' }, t + 0.01)
        .fromTo($('.st__text', st), { y: 26, clipPath: 'inset(0 0 100% 0)' }, { y: 0, clipPath: 'inset(0 0 0% 0)', duration: 0.08, ease: 'none' }, t + 0.03);
    });
    return function () { stations.forEach(function (st) { st.classList.remove('is-on'); }); };
  });
  mm.add('(max-width: 767px)', function () {
    gsap.fromTo('.fam__trunk span', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.fam__line', start: 'top 70%', end: 'bottom 70%', scrub: 0.5 } });
    gsap.fromTo('.fam__photo img', { scale: 1.02 }, { scale: 1.25, ease: 'none', scrollTrigger: { trigger: '.fam__photo', start: 'top bottom', end: 'bottom top', scrub: true } });
    stations.forEach(function (st, i) {
      gsap.set($$('.st__branch path', st), { strokeDashoffset: 1 });
      gsap.set(yearChars[i], { yPercent: 110 });
      ScrollTrigger.create({ trigger: st, start: 'top 78%', once: true, onEnter: function () {
        st.classList.add('is-on');
        gsap.to($$('.st__branch path', st), { strokeDashoffset: 0, duration: 0.7, stagger: 0.08, ease: 'power2.out' });
        gsap.to(yearChars[i], { yPercent: 0, duration: 0.6, stagger: 0.025, ease: ex });
      } });
    });
  });

  /* bend: trunk turns and runs out to the left */
  gsap.fromTo(bendPath, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.bend', start: 'top 90%', end: 'bottom 40%', scrub: 0.5 } });

  /* K3 – WOW: drawn line becomes the real pipe (match cut) */
  var clipState = { h: 0 };
  var tagsTl = gsap.timeline({ scrollTrigger: {
    trigger: '.plant__track', start: 'top top', end: 'bottom bottom', scrub: 0.6,
    onUpdate: placeTags, onRefresh: placeTags
  } });
  tagsTl
    .fromTo('.pl--1', { strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, ease: 'none', duration: 0.22 }, 0)
    .fromTo(clipState, { h: 0 }, { h: 860, ease: 'power2.in', duration: 0.3, onUpdate: function () { setClip(clipState.h); } }, 0.2)
    .fromTo(['.pl--2', '.pl--3', '.pl--4'], { strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, stagger: 0.05, ease: 'none', duration: 0.14 }, 0.46)
    .to(['.pl--2', '.pl--3', '.pl--4'], { opacity: 0.18, duration: 0.1 }, 0.68)
    .to('.pl--1', { opacity: 0.55, duration: 0.1 }, 0.68)
    .fromTo(tags, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', stagger: 0.04, ease: 'steps(14)', duration: 0.08 }, 0.7)
    .fromTo(plantCam, { scale: 1, x: 0, y: 0, svgOrigin: '640 380' }, { scale: 1.07, x: -18, y: -14, ease: 'none', duration: 0.16 }, 0.84);
  setClip(0);

  /* K4 – line lands on the floor drain, the room opens out of it */
  var waterTl = gsap.timeline({ scrollTrigger: { trigger: '.water__media', start: 'top 88%', end: 'center 45%', scrub: 0.6,
    onLeave: function () { $('.water__glint').classList.add('is-run'); } } });
  waterTl.fromTo('.water__path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', duration: 0.5 }, 0)
    .fromTo('.water__frame', { clipPath: 'inset(78.6% 0% 21.4% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut', duration: 0.5 }, 0.45)
    .to('.water__path', { opacity: 0.3, duration: 0.12 }, 0.88);
  gsap.from($$('.water__copy > *'), { x: function () { return mqMobile.matches ? 0 : -60; }, y: function () { return mqMobile.matches ? 28 : 0; }, opacity: 0, duration: 0.9, stagger: 0.08, ease: ex, scrollTrigger: { trigger: '.water__copy', start: 'top 80%', once: true } });

  /* K5 – line in the gravel turns into the heat pump connection; fan starts */
  gsap.fromTo('.renew__path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: {
    trigger: '.renew__media', start: 'top 80%', end: 'center 50%', scrub: 0.6,
    onUpdate: function (self) { fanArmed = self.progress > 0.96; renewSvg.classList.toggle('spin', fanArmed); }
  } });
  gsap.fromTo('.renew__cam', { scale: 1, svgOrigin: '643 448' }, { scale: 1.45, ease: 'power1.in', scrollTrigger: { trigger: '.renew__media', start: 'center 40%', end: 'bottom top', scrub: 0.6 } });
  gsap.from($$('.renew__copy > *'), { y: 34, opacity: 0, duration: 0.9, stagger: 0.07, ease: ex, scrollTrigger: { trigger: '.renew__copy', start: 'top 80%', once: true } });

  /* K6 – the drawing builds stroke by stroke, Design -> Build, air flows */
  function cadScene(sel) {
    var svg = $(sel);
    var dws = $$('.dw', svg);
    var tl = gsap.timeline({ scrollTrigger: { trigger: '.cad__track', start: 'top top', end: 'bottom bottom', scrub: 0.6,
      onUpdate: function (self) {
        roll.classList.toggle('is-b', self.progress > 0.5);
        $('.cad').classList.toggle('is-flow', self.progress > 0.7);
      } } });
    tl.fromTo(dws, { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.045, duration: 0.14, ease: 'none' }, 0)
      .fromTo($$('.lbls text', svg), { opacity: 0 }, { opacity: 1, stagger: 0.03, duration: 0.06 }, 0.5)
      .fromTo(svg, { scale: 1 }, { scale: 0.94, transformOrigin: '50% 50%', ease: 'none', duration: 0.2 }, 0.8);
    return function () { roll.classList.remove('is-b'); $('.cad').classList.remove('is-flow'); };
  }
  mm.add('(min-width: 768px)', function () { return cadScene('.cad__svg--wide'); });
  mm.add('(max-width: 767px)', function () { return cadScene('.cad__svg--tall'); });
  gsap.from($$('.cad__copy > *'), { y: 30, opacity: 0, stagger: 0.08, duration: 0.9, ease: ex, scrollTrigger: { trigger: '.cad__copy', start: 'top 85%', once: true } });

  /* K7 – pipework plan */
  gsap.fromTo('.plan__trunk', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.plan', start: 'top 75%', end: 'bottom 70%', scrub: 0.5 } });
  ScrollTrigger.batch(items, { start: 'top 88%', once: true, onEnter: function (b) {
    gsap.fromTo(b, { opacity: 0, y: 18 }, { opacity: 1, y: 0, stagger: 0.04, duration: 0.6, ease: ex, clearProps: 'opacity,transform' });
  } });
  $$('.seal').forEach(function (s, i) {
    gsap.from(s, { rotate: i ? -6 : 6, y: 40, opacity: 0, duration: 1.1, ease: ex, scrollTrigger: { trigger: s, start: 'top 88%', once: true } });
  });
  gsap.from('.pick', { y: 30, opacity: 0, duration: 0.9, ease: ex, scrollTrigger: { trigger: '.pick', start: 'top 85%', once: true } });

  /* K8 – ledger lines + valve opens */
  $$('.ledger li').forEach(function (li) {
    gsap.fromTo(li, { '--lx': 0 }, { '--lx': 1, ease: 'none', scrollTrigger: { trigger: li, start: 'top 92%', end: 'top 62%', scrub: 0.5 } });
    gsap.from($('.ledger__n', li), { x: -50, opacity: 0, duration: 0.9, ease: ex, scrollTrigger: { trigger: li, start: 'top 90%', once: true } });
    gsap.from($('.ledger__r', li), { x: 50, opacity: 0, duration: 0.9, ease: ex, scrollTrigger: { trigger: li, start: 'top 90%', once: true } });
  });
  gsap.fromTo('.valve__handle', { rotation: 0, svgOrigin: '120 100' }, { rotation: -90, ease: 'none', scrollTrigger: { trigger: '.valve', start: 'top 85%', end: 'bottom 55%', scrub: 0.6 } });

  /* K9 – contact fields arrive in sequence */
  gsap.from($$('.form > *'), { y: 24, opacity: 0, stagger: 0.06, duration: 0.8, ease: ex, scrollTrigger: { trigger: '.form', start: 'top 85%', once: true } });
  gsap.from($$('.contact__info > *'), { y: 30, opacity: 0, stagger: 0.07, duration: 0.9, ease: ex, scrollTrigger: { trigger: '.contact__info', start: 'top 85%', once: true } });

  /* keep geometry right */
  function relayout() { layoutLines(); placeTags(); ScrollTrigger.refresh(); }
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(relayout, 180); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); placeTags(); });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); placeTags(); });
})();

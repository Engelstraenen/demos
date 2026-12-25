/* Meisterdach · Flaggschiff v2 */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- Menü (Push-over) ---------- */
  const burger = $('.burger');
  const drawer = $('#drawer');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('menu-open', open);
    if (open) $('a', drawer).focus({ preventScroll: true });
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', drawer).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('is-open')) { setMenu(false); burger.focus(); } });
  matchMedia('(min-width: 1121px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  /* ---------- Kopfzeile, Mobilleiste, aktive Navigation ---------- */
  const hdr = $('.hdr');
  const mbar = $('.mbar');
  const hero = $('.hero');
  let lastY = scrollY;
  const onScrollUI = () => {
    const y = scrollY;
    hdr.classList.toggle('is-hidden', y > 120 && y > lastY);
    lastY = y;
    mbar.classList.toggle('is-on', y > hero.offsetHeight * 0.6);
  };
  const navLinks = $$('.nav a');
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['gewerke', 'dachaufbau', 'referenzen', 'betrieb', 'karriere', 'kontakt'].forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });

  /* ---------- Gewerke-Tabs ---------- */
  const tabs = $$('.trades__list [role="tab"]');
  const panels = $$('.trade');
  const selectTab = (i, focus) => {
    tabs.forEach((t, k) => {
      const on = k === i;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      panels[k].hidden = !on;
      panels[k].classList.toggle('is-on', on);
    });
    if (focus) tabs[i].focus();
    const list = $('.trades__list');
    if (list.scrollWidth > list.clientWidth) {
      const t = tabs[i].parentElement;
      list.scrollTo({ left: t.offsetLeft - 20, behavior: reduce ? 'auto' : 'smooth' });
    }
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(i));
    t.addEventListener('keydown', e => {
      const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); selectTab((i + k + tabs.length) % tabs.length, true); }
      if (e.key === 'Home') { e.preventDefault(); selectTab(0, true); }
      if (e.key === 'End') { e.preventDefault(); selectTab(tabs.length - 1, true); }
    });
  });

  // Bilder der verdeckten Tabs vorladen, sobald der Abschnitt naht
  const tradesSec = $('#gewerke');
  new IntersectionObserver(([en], obs) => {
    if (!en.isIntersecting) return;
    $$('.trade img', tradesSec).forEach(img => { img.loading = 'eager'; });
    obs.disconnect();
  }, { rootMargin: '50% 0px' }).observe(tradesSec);

  /* ---------- Showreel ---------- */
  const player = $('[data-player]');
  if (player) {
    const v = $('video', player);
    const scrub = $('.player__scrub', player);
    const time = $('.player__time', player);
    const pp = $('.player__pp', player);
    let wanted = false; // Nutzer will abspielen
    let visible = false;
    let dragging = false;
    const fmt = s => '00:' + String(Math.floor(s || 0)).padStart(2, '0');
    const paint = () => {
      const d = v.duration || 11;
      const p = (v.currentTime / d) * 100;
      if (!dragging) scrub.value = String(Math.round(p * 10));
      scrub.style.setProperty('--p', p + '%');
      time.textContent = fmt(v.currentTime) + ' / ' + fmt(d);
    };
    const play = () => {
      if (v.preload === 'none') v.preload = 'auto';
      const pr = v.play();
      if (pr && pr.catch) pr.catch(() => { player.classList.remove('is-playing'); });
    };
    const sync = () => { (wanted && visible) ? play() : v.pause(); };
    v.addEventListener('play', () => { player.classList.add('is-playing'); pp.setAttribute('aria-label', 'Pause'); });
    v.addEventListener('pause', () => { player.classList.remove('is-playing'); pp.setAttribute('aria-label', 'Abspielen'); });
    v.addEventListener('timeupdate', paint);
    v.addEventListener('loadedmetadata', paint);
    const toggle = () => { wanted = v.paused; sync(); };
    pp.addEventListener('click', toggle);
    $('.player__big', player).addEventListener('click', () => { wanted = true; sync(); });
    v.addEventListener('click', toggle);
    scrub.addEventListener('input', () => {
      dragging = true;
      if (v.preload === 'none') { v.preload = 'auto'; v.load(); }
      const d = v.duration || 11;
      const t = (scrub.value / 1000) * d;
      if (v.readyState >= 1) v.currentTime = t;
      scrub.style.setProperty('--p', (scrub.value / 10) + '%');
      time.textContent = fmt(t) + ' / ' + fmt(d);
    });
    scrub.addEventListener('change', () => { dragging = false; });
    new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      // Autostart beim ersten Sichtkontakt (stumm), danach respektiert er Nutzerwunsch
      if (visible && !player.dataset.seen) { player.dataset.seen = '1'; wanted = true; }
      sync();
    }, { threshold: 0.35 }).observe(player);
  }

  /* ---------- 3D-Dachaufbau: Canvas-Frame-Sequenz ---------- */
  const build = $('.build');
  if (build) {
    const canvas = $('.build__canvas', build);
    const ctx = canvas.getContext && canvas.getContext('2d', { alpha: false });
    const N = 60;
    const frames = new Array(N);
    const loaded = new Array(N).fill(false);
    let count = 0;
    let current = -1;
    let target = 0;
    const now = $('.counter__now', build);
    const bar = $('.counter__bar', build);
    const stations = $$('.station', build);
    const loadBar = $('.build__load', build);
    if (!ctx) build.classList.add('no-canvas');

    const src = i => 'film/' + String(i + 1).padStart(3, '0') + '.webp';
    const nearestLoaded = i => {
      for (let d = 0; d < N; d++) {
        if (loaded[i - d]) return i - d;
        if (loaded[i + d]) return i + d;
      }
      return -1;
    };
    const draw = i => {
      if (!ctx) return;
      const k = nearestLoaded(i);
      if (k < 0 || k === current) return;
      current = k;
      ctx.drawImage(frames[k], 0, 0, canvas.width, canvas.height);
    };
    const load = (i) => new Promise(res => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        frames[i] = img; loaded[i] = true; count++;
        loadBar.style.setProperty('--l', (count / N * 100) + '%');
        if (count === N) build.classList.add('is-loaded');
        if (Math.abs(i - target) < 3 || current < 0) { current = -1; draw(target); }
        res();
      };
      img.onerror = () => res();
      img.src = src(i);
    });
    // Erst Eckframes, dann jedes 4., dann den Rest: früh scrubbbar
    const order = [];
    const push = i => { if (!order.includes(i)) order.push(i); };
    push(0); push(N - 1);
    for (let s of [8, 4, 2, 1]) for (let i = 0; i < N; i += s) push(i);
    let started = false;
    const startLoad = async () => {
      if (started || !ctx) return; started = true;
      const q = order.slice();
      const worker = async () => { while (q.length) await load(q.shift()); };
      await Promise.all([worker(), worker(), worker(), worker()]);
    };
    new IntersectionObserver(([en]) => { if (en.isIntersecting) startLoad(); }, { rootMargin: '150% 0px' }).observe(build);

    const update = () => {
      const r = build.getBoundingClientRect();
      const total = build.offsetHeight - innerHeight;
      const p = clamp(-r.top / (total || 1), 0, 1);
      target = Math.round(p * (N - 1));
      draw(target);
      now.textContent = String(target + 1).padStart(2, '0');
      bar.style.setProperty('--p', (p * 100) + '%');
      stations.forEach(s => {
        const on = p >= +s.dataset.from && p < +s.dataset.to;
        s.classList.toggle('is-on', on);
      });
    };
    build._update = update;
  }

  /* ---------- Reveals & Zähler ---------- */
  const countUp = el => {
    const end = +el.dataset.count;
    const fmt = n => n.toLocaleString('de-DE');
    if (reduce) { el.textContent = fmt(end); return; }
    const t0 = performance.now(), dur = 1400;
    el.textContent = '0';
    const step = t => {
      const k = clamp((t - t0) / dur, 0, 1);
      const e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(Math.round(end * e));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const revealTargets = [
    ...$$('.sechead'), ...$$('.sheet'), ...$$('.org li'), ...$$('.joblist li'), $('.form--project'), $('.player')
  ].filter(Boolean);
  if (!reduce) revealTargets.forEach(el => el.classList.add('rv'));
  const rio = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add('is-in');
      $$('[data-count]', el).forEach(countUp);
      $$('.sheet__bar', el).forEach(b => b.classList.add('is-in'));
      rio.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  [...revealTargets, $('.path'), $('.apply__perks')].filter(Boolean).forEach(el => rio.observe(el));

  /* ---------- Formulare ---------- */
  const validate = form => {
    let ok = true;
    $$('.fld', form).forEach(f => {
      const inp = $('input:not([type=checkbox]):not([type=radio]), select, textarea', f);
      let bad = false;
      if (f.classList.contains('fld--trades')) bad = !$$('input:checked', f).length;
      else if (inp) bad = !inp.checkValidity() || (inp.required && !inp.value.trim());
      f.classList.toggle('is-bad', bad);
      if (bad && ok) { ok = false; (inp || $('input', f)).focus(); }
    });
    $$('.chk', form).forEach(c => {
      const bad = !$('input', c).checked;
      c.classList.toggle('is-bad', bad);
      if (bad && ok) { ok = false; $('input', c).focus(); }
    });
    return ok;
  };
  const wire = (form, msg) => {
    form.addEventListener('input', e => {
      const f = e.target.closest('.fld, .chk');
      if (f && f.classList.contains('is-bad')) f.classList.remove('is-bad');
    });
    form.addEventListener('change', e => {
      const f = e.target.closest('.fld--trades, .chk');
      if (f) f.classList.remove('is-bad');
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!validate(form)) return;
      const btn = $('button[type=submit]', form);
      btn.disabled = true;
      $('span', btn).textContent = 'Wird gesendet …';
      setTimeout(() => {
        const ok = $('.form__ok', form);
        ok.innerHTML = '';
        const strong = document.createElement('span');
        strong.textContent = msg(new FormData(form));
        const note = document.createElement('span');
        note.className = 'mono';
        note.textContent = 'Demo-Vorschau: Es wurden keine Daten übertragen.';
        ok.append(strong, note);
        ok.hidden = false;
        form.reset();
        btn.disabled = false;
        $('span', btn).textContent = 'Erneut senden';
        ok.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      }, 700);
    });
  };
  const applyForm = $('#apply-form');
  const projectForm = $('#project-form');
  wire(applyForm, d => 'Danke, ' + (d.get('name') || '').split(' ')[0] + '. Ihre Kurzbewerbung für „' + d.get('stelle') + '“ ist angekommen. Wir rufen Sie zurück.');
  wire(projectForm, d => 'Danke, ' + d.get('name') + '. Ihre Anfrage (' + d.getAll('gewerk').join(', ') + ', ' + d.get('ort') + ') liegt beim Meister.');

  // Stelle aus der Liste vorwählen
  $$('.joblist button').forEach(b => b.addEventListener('click', () => {
    const sel = $('select[name=stelle]', applyForm);
    sel.value = b.dataset.job;
    sel.closest('.fld').classList.remove('is-bad');
    applyForm.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => $('input[name=name]', applyForm).focus({ preventScroll: true }), reduce ? 0 : 600);
  }));

  // 60-Sekunden-Uhr
  const timer = $('.form__timer', applyForm);
  let tStart = 0, tId = 0;
  applyForm.addEventListener('focusin', () => {
    if (tStart) return;
    tStart = Date.now();
    tId = setInterval(() => {
      const left = Math.max(0, 60 - Math.floor((Date.now() - tStart) / 1000));
      timer.textContent = '00:' + String(left).padStart(2, '0');
      if (!left) clearInterval(tId);
    }, 500);
  });

  /* ---------- Scroll-Loop ---------- */
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      onScrollUI();
      if (build && build._update) build._update();
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  onScroll();
})();

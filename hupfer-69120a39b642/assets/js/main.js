/* Elektro Service Hupfer – Demo-Entwurf. Vanilla JS, keine externen Anfragen. */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- Toast ---------- */
  const toastEl = $('.toast');
  let toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('on'), 2600);
  }

  /* ---------- Wörter teilen (Überschriften) ---------- */
  $$('.split').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.textContent = '';
    words.forEach((w, i) => {
      const outer = document.createElement('span');
      outer.className = 'w';
      outer.setAttribute('aria-hidden', 'true');
      outer.style.setProperty('--i', i);
      const inner = document.createElement('span');
      inner.textContent = w;
      outer.appendChild(inner);
      el.appendChild(outer);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  });

  /* ---------- Einblenden beim Scrollen ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
  $$('.split, .reveal, .reveal-clip').forEach((el) => io.observe(el));

  /* ---------- Zähler 4 + 1 ---------- */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      const target = parseInt(e.target.dataset.count, 10) || 0;
      if (RM.matches) { e.target.textContent = target; return; }
      const t0 = performance.now();
      const dur = 900;
      const step = (now) => {
        const k = clamp((now - t0) / dur);
        e.target.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach((el) => countIO.observe(el));

  /* ---------- Header, Menü, Fortschritt ---------- */
  const hdr = $('.hdr');
  const hero = $('.hero');
  const burger = $('.burger');
  const nav = $('#nav');
  const prog = $('.progress');
  const callbar = $('.callbar');
  const contact = $('#anfrage');
  let lastY = window.scrollY;

  function setMenu(open) {
    document.body.classList.toggle('nav-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
  }
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('nav-open')));
  $$('a', nav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Kapitel-Leiste + aktive Navigation ---------- */
  const rail = $('.rail');
  const chapters = $$('[data-chapter]');
  const railLinks = $$('.rail a');
  const navLinks = $$('.nav a[href^="#"]');
  const darkSections = $$('.hero, .drill, .light, .havarie, .city, .contact, .foot');

  function updateChapters() {
    const mid = window.innerHeight * 0.45;
    let active = null;
    chapters.forEach((c) => {
      const r = c.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) active = c.id;
    });
    railLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + active));
    navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + active));
    // Leiste über dunklen Flächen hell schalten
    let dark = false;
    darkSections.forEach((s) => {
      const r = s.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) dark = true;
    });
    rail.classList.toggle('on-dark', dark);
    rail.classList.toggle('on', hero.getBoundingClientRect().bottom < mid);
  }

  /* ---------- Kernbohrung: gepinnte Szene ---------- */
  const drill = $('.drill');
  const drillSteps = $$('.drill__steps li');
  const drillMat = $('.drill__mat');
  const MATS = ['Mauerwerk', 'Beton', 'Stahlbeton'];
  const ticks = $('.g-ticks');
  if (ticks) {
    const ns = 'http://www.w3.org/2000/svg';
    for (let i = 0; i < 3; i += 1) {
      const a = (i / 3) * Math.PI * 2;
      const l = document.createElementNS(ns, 'line');
      l.setAttribute('x1', 100 + Math.cos(a) * 76);
      l.setAttribute('y1', 100 + Math.sin(a) * 76);
      l.setAttribute('x2', 100 + Math.cos(a) * 96);
      l.setAttribute('y2', 100 + Math.sin(a) * 96);
      ticks.appendChild(l);
    }
  }
  let drillStep = -1;
  function updateDrill() {
    if (!drill) return;
    const r = drill.getBoundingClientRect();
    const total = Math.max(1, r.height - window.innerHeight);
    const p = clamp(-r.top / total);
    drill.style.setProperty('--p', p.toFixed(4));
    const s = Math.min(2, Math.floor(p * 3 + 0.0001));
    if (s !== drillStep) {
      drillStep = s;
      drillSteps.forEach((li, i) => li.classList.toggle('is-on', i === s));
      if (drillMat) drillMat.textContent = MATS[s];
    }
  }

  /* ---------- Parallax Dresden ---------- */
  const para = $$('.parallax');
  function updateParallax() {
    if (RM.matches) return;
    para.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const k = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      el.style.transform = `translate3d(0, ${(k * -8).toFixed(2)}%, 0)`;
    });
  }

  /* ---------- Scroll-Schleife ---------- */
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      prog.style.setProperty('--sp', max > 0 ? (y / max).toFixed(4) : 0);

      const pastHero = hero.getBoundingClientRect().bottom < 80;
      hdr.classList.toggle('solid', pastHero);
      const goingDown = y > lastY + 4;
      const goingUp = y < lastY - 4;
      if (!document.body.classList.contains('nav-open')) {
        if (goingDown && y > window.innerHeight) hdr.classList.add('hide');
        if (goingUp) hdr.classList.remove('hide');
      }
      if (callbar) {
        const cr = contact.getBoundingClientRect();
        const inContact = cr.top < window.innerHeight * 0.7 && cr.bottom > 0;
        callbar.classList.toggle('hide', inContact);
      }
      lastY = y;
      updateChapters();
      updateDrill();
      updateParallax();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Hero-Video: Pause-Knopf, Autoplay-Absicherung ---------- */
  const vid = $('.hero__video');
  const pauseBtn = $('.hero__pause');
  if (vid && pauseBtn) {
    const sync = () => {
      const paused = vid.paused;
      pauseBtn.setAttribute('aria-pressed', String(paused));
      pauseBtn.setAttribute('aria-label', paused ? 'Hintergrundvideo abspielen' : 'Hintergrundvideo anhalten');
    };
    pauseBtn.addEventListener('click', () => {
      if (vid.paused) vid.play().catch(() => {}); else vid.pause();
    });
    vid.addEventListener('play', sync);
    vid.addEventListener('pause', sync);
    const tryPlay = () => { const pr = vid.play(); if (pr) pr.catch(sync); };
    tryPlay();
    // Stromsparmodus: erstes Antippen startet das Video
    document.addEventListener('touchstart', function once() {
      if (vid.paused && pauseBtn.getAttribute('data-user') !== '1') tryPlay();
      document.removeEventListener('touchstart', once);
    }, { passive: true });
    pauseBtn.addEventListener('click', () => pauseBtn.setAttribute('data-user', '1'));
    sync();
  }

  /* ---------- Magnetische Buttons (nur Maus) ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !RM.matches) {
    $$('.magnet').forEach((b) => {
      b.addEventListener('mousemove', (e) => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.18;
        const y = (e.clientY - r.top - r.height / 2) * 0.28;
        b.style.transform = `translate(${x}px, ${y}px)`;
      });
      b.addEventListener('mouseleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- Problem-Wähler (Tabs) ---------- */
  const picker = $('[data-picker]');
  if (picker) {
    const tabs = $$('[role="tab"]', picker);
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      picker.dataset.mood = tab.id.replace('t-', '');
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t, false));
      t.addEventListener('keydown', (e) => {
        let n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') n = tabs[0];
        if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
    select(tabs[0], false);
  }

  /* ---------- Spotlight Messe ---------- */
  const spot = $('[data-spot]');
  if (spot) {
    let user = false;
    let tx = 50; let ty = 45; let cx = 50; let cy = 45;
    let raf = null;
    let visible = false;
    const setPos = (x, y) => {
      spot.style.setProperty('--x', x.toFixed(2) + '%');
      spot.style.setProperty('--y', y.toFixed(2) + '%');
    };
    const fromEvent = (e) => {
      const r = spot.getBoundingClientRect();
      const pt = e.touches ? e.touches[0] : e;
      tx = clamp((pt.clientX - r.left) / r.width, 0, 1) * 100;
      ty = clamp((pt.clientY - r.top) / r.height, 0, 1) * 100;
      if (!user) { user = true; spot.classList.add('touched'); }
    };
    spot.addEventListener('pointermove', fromEvent);
    spot.addEventListener('touchmove', fromEvent, { passive: true });
    spot.addEventListener('pointerdown', fromEvent);
    const loop = (now) => {
      if (!user) {
        // Licht wandert von selbst über die Strahler, bis jemand übernimmt
        const t = now / 1000;
        tx = 50 + Math.sin(t * 0.55) * 30;
        ty = 46 + Math.sin(t * 0.9) * 14;
      }
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      setPos(cx, cy);
      raf = visible ? requestAnimationFrame(loop) : null;
    };
    new IntersectionObserver((en) => {
      visible = en[0].isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    }).observe(spot);
  }

  /* ---------- Container-Größe ---------- */
  const cube = $('.cube__svg');
  const sizeBtns = $$('.size');
  const coBtn = $('#co-btn');
  const volLbl = $('[data-vol]');
  const BASE = [[40, 150], [140, 200], [280, 140], [180, 95]]; // A B C D (Grundfläche)
  const H_MAX = 62;
  const up = (pt, h) => [pt[0], pt[1] - h];
  const poly = (pts) => 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + ' Z';
  function drawBox(group, h) {
    const [A, B, C, D] = BASE;
    const paths = $$('path', group);
    paths[0].setAttribute('d', poly([up(A, h), up(B, h), up(C, h), up(D, h)]));
    paths[1].setAttribute('d', poly([A, B, up(B, h), up(A, h)]));
    paths[2].setAttribute('d', poly([B, C, up(C, h), up(B, h)]));
  }
  let curH = H_MAX * 0.6;
  let anim = null;
  function setVolume(vol) {
    const target = H_MAX * (parseFloat(vol.replace(',', '.')) / 2.5);
    if (RM.matches) { curH = target; drawBox($('.cube__box', cube), curH); return; }
    const from = curH;
    const t0 = performance.now();
    cancelAnimationFrame(anim);
    const step = (now) => {
      const k = clamp((now - t0) / 650);
      const e = 1 - Math.pow(1 - k, 3);
      curH = from + (target - from) * e;
      drawBox($('.cube__box', cube), curH);
      if (k < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  if (cube) {
    drawBox($('.cube__big', cube), H_MAX);
    drawBox($('.cube__box', cube), curH);
    sizeBtns.forEach((b) => {
      b.addEventListener('click', () => {
        sizeBtns.forEach((o) => o.setAttribute('aria-checked', String(o === b)));
        const v = b.dataset.size;
        if (volLbl) volLbl.textContent = v;
        coBtn.textContent = `Container ${v} m³ anfragen`;
        coBtn.dataset.topic = 'Container';
        coBtn.dataset.size = v;
        setVolume(v);
      });
      b.addEventListener('keydown', (e) => {
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
          e.preventDefault();
          const o = sizeBtns.find((x) => x !== b);
          o.focus(); o.click();
        }
      });
    });
    coBtn.dataset.size = '1,5';
  }

  /* ---------- Themen-Buttons füllen die Anfrage ---------- */
  const form = $('#form');
  const msg = $('#f-msg');
  $$('[data-topic]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const topic = btn.dataset.topic;
      const box = $$('input[name="thema"]', form).find((i) => i.value === topic);
      if (box) {
        box.checked = true;
        const chip = box.nextElementSibling;
        chip.classList.remove('flash');
        void chip.offsetWidth;
        chip.classList.add('flash');
      }
      if (topic === 'Container' && btn.dataset.size && msg && !/Container \d/.test(msg.value)) {
        msg.value = (msg.value ? msg.value + '\n' : '') + `Container ${btn.dataset.size} m³ gewünscht.`;
      }
      contact.scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'start' });
      toast(`„${box ? box.nextElementSibling.textContent : topic}“ ist in Ihrer Anfrage eingetragen`);
      setTimeout(() => { const n = $('#f-name'); if (n) n.focus({ preventScroll: true }); }, 900);
    });
  });

  /* ---------- Formular → mailto ---------- */
  if (form) {
    const err = $('.form__err', form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim();
      const tel = String(fd.get('tel') || '').trim();
      $('#f-name').parentElement.classList.toggle('err', !name);
      $('#f-tel').parentElement.classList.toggle('err', !tel);
      if (!name || !tel) { err.hidden = false; (name ? $('#f-tel') : $('#f-name')).focus(); return; }
      err.hidden = true;
      const themen = fd.getAll('thema');
      const lines = [
        'Guten Tag Herr Hupfer,',
        '',
        `Anliegen: ${themen.length ? themen.join(', ') : 'bitte im Text'}`,
        `Für: ${fd.get('kunde')}`,
        `Wunsch: ${fd.get('weg')}`,
        fd.get('ort') ? `Einsatzort: ${fd.get('ort')}` : '',
        '',
        String(fd.get('msg') || '').trim(),
        '',
        `${name}`,
        `Telefon: ${tel}`,
      ].filter((l, i, a) => !(l === '' && a[i - 1] === ''));
      const subject = `Anfrage: ${themen[0] || 'Elektro'}${themen.length > 1 ? ' u. a.' : ''}`;
      const href = 'mailto:elektro-hupfer@t-online.de'
        + '?subject=' + encodeURIComponent(subject)
        + '&body=' + encodeURIComponent(lines.join('\n'));
      window.location.href = href;
      toast('Ihr Mailprogramm öffnet sich mit der fertigen Anfrage');
    });
  }

  /* ---------- Platzhalter-Links ---------- */
  $$('[data-placeholder]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    toast('Platzhalter: Die Angaben des Betriebs folgen im fertigen Auftritt');
  }));

  /* ---------- Privatsphäre-Hinweis ---------- */
  const consent = $('.consent');
  const KEY = 'hupfer-hinweis';
  let seen = false;
  try { seen = localStorage.getItem(KEY) === '1'; } catch (e) { /* privat-Modus */ }
  if (consent && !seen) setTimeout(() => { consent.hidden = false; }, 1400);
  $('[data-consent-ok]').addEventListener('click', () => {
    consent.hidden = true;
    try { localStorage.setItem(KEY, '1'); } catch (e) { /* egal */ }
  });
  $('[data-consent-open]').addEventListener('click', () => { consent.hidden = false; $('[data-consent-ok]').focus(); });
})();

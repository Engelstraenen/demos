/* Dieter Haupt GmbH – Demo-Entwurf · Vanilla JS, keine externen Requests */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  /* ---------- Toast ---------- */
  const toast = $('#toast');
  let toastT;
  const say = (msg) => {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove('is-on'), 3200);
  };

  /* ---------- Hero-Video: Autoplay absichern, Pause-Knopf ---------- */
  const vid = $('#heroVid');
  const vidCtl = $('#vidCtl');
  const setPaused = (p) => {
    vidCtl.classList.toggle('is-paused', p);
    vidCtl.setAttribute('aria-label', p ? 'Hintergrundvideo abspielen' : 'Hintergrundvideo anhalten');
  };
  if (vid) {
    vid.muted = true;
    const tryPlay = () => {
      const p = vid.play();
      if (p && p.catch) p.then(() => setPaused(false)).catch(() => setPaused(true));
    };
    tryPlay();
    // Stromsparmodus: erstes Antippen startet das Video
    const kick = () => { if (vid.paused && !vid.dataset.user) tryPlay(); };
    addEventListener('touchstart', kick, { once: true, passive: true });
    vidCtl.addEventListener('click', () => {
      if (vid.paused) { delete vid.dataset.user; tryPlay(); }
      else { vid.pause(); vid.dataset.user = '1'; setPaused(true); }
    });
    // ausserhalb des Bildes anhalten spart Akku
    new IntersectionObserver(([e]) => {
      if (vid.dataset.user) return;
      if (e.isIntersecting) tryPlay(); else vid.pause();
    }, { threshold: 0.05 }).observe(vid);
  }

  /* ---------- Kopfzeile ---------- */
  const hdr = $('#hdr');
  const hero = $('.hero');
  const darkSecs = $$('.finder, .scene--keller, .anfrage, .ftr');
  let lastY = scrollY;

  /* ---------- Menue ---------- */
  const burger = $('#burger');
  const nav = $('#mnav');
  const burgerLabel = $('.sr', burger);
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    if (burgerLabel) burgerLabel.textContent = open ? 'Menü schließen' : 'Menü öffnen';
    nav.classList.toggle('is-open', open);
    nav.toggleAttribute('inert', !open);
    document.body.classList.toggle('menu-open', open);
    if (open) hdr.classList.remove('is-hidden');
  };
  const closeMenu = () => setMenu(false);
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') !== 'true';
    setMenu(open);
    if (open) { const f = $('a', nav); f && f.focus({ preventScroll: true }); }
  });
  $$('a', nav).forEach((a) => a.addEventListener('click', closeMenu));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { closeMenu(); burger.focus(); } });
  // Wird das Fenster breit (Desktop-Navigation sichtbar), Menü schließen
  matchMedia('(min-width:1181px)').addEventListener('change', (m) => { if (m.matches) closeMenu(); });

  /* ---------- Wort-Reveal + Einblenden ---------- */
  $$('[data-split]').forEach((h) => {
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.textContent = '';
    words.forEach((w, i) => {
      const o = document.createElement('span');
      o.className = 'w';
      o.setAttribute('aria-hidden', 'true');
      const s = document.createElement('span');
      s.textContent = w;
      s.style.transitionDelay = (i * 70) + 'ms';
      o.appendChild(s);
      h.appendChild(o);
      if (i < words.length - 1) h.appendChild(document.createTextNode(' '));
    });
  });
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.25, rootMargin: '0px 0px -8% 0px' });
  $$('[data-split], .rv, .house').forEach((el) => io.observe(el));

  /* ---------- Scroll-Szenen (sticky, Fortschritt 0..1) ---------- */
  const scenes = $$('[data-scene]').map((el) => ({
    el,
    steps: $$('[data-step]', el),
    count: $('[data-count]', el),
    last: -1,
  }));
  const progress = (el) => {
    const r = el.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, el.offsetHeight - innerHeight));
  };

  const runScene = (s) => {
    const p = progress(s.el);
    s.el.style.setProperty('--p', p.toFixed(4));
    if (s.el.id === 'dach') {
      // Bild oeffnet sich im ersten Viertel von gerahmt auf randlos
      const r = s.el.getBoundingClientRect();
      const enter = clamp((innerHeight - r.top) / innerHeight); // Anlauf, bevor die Buehne klebt
      const o = 1 - easeOut(clamp(enter * 0.55 + p * 2.2));
      s.el.style.setProperty('--o', o.toFixed(4));
    }
    const n = s.steps.length;
    if (!n) return;
    const start = s.el.id === 'dach' ? 0.14 : 0.04;
    const i = Math.min(n - 1, Math.floor(clamp((p - start) / (1 - start - 0.04)) * n * 0.9999));
    if (i === s.last) return;
    s.last = i;
    s.steps.forEach((st, k) => {
      st.classList.toggle('is-on', k === i);
      st.classList.toggle('is-done', k < i);
      st.setAttribute('aria-hidden', String(k !== i && s.el.id === 'dach'));
    });
    if (s.count) s.count.textContent = String(i + 1).padStart(2, '0');
  };

  /* ---------- Kinetik-Woerter ---------- */
  const kin = $('[data-kin]');
  const kinWords = kin ? $$('li', kin) : [];
  const runKin = () => {
    if (!kin || reduce) return;
    const r = kin.getBoundingClientRect();
    if (r.bottom < -100 || r.top > innerHeight + 100) return;
    const p = clamp((innerHeight - r.top) / (innerHeight * 1.1));
    const mob = innerWidth < 760;
    kinWords.forEach((li, k) => {
      const dir = Number(li.dataset.dir) || 1;
      const t = easeOut(clamp(p * 1.5 - k * 0.12));
      li.style.setProperty('--x', ((1 - t) * dir * (mob ? 40 : 28)).toFixed(2));
      li.style.setProperty('--a', (0.15 + t * 0.85).toFixed(3));
    });
  };

  /* ---------- Fallrohr-Navigation ---------- */
  const pipeLinks = $$('.pipe a');
  const stSecs = $$('[data-st-sec]');
  const pipeEl = $('.pipe');
  const topbar = $('.topbar');

  const runChrome = () => {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    const pp = clamp(y / Math.max(1, max));
    pipeEl.style.setProperty('--pp', pp.toFixed(4));
    topbar.style.setProperty('--pp', pp.toFixed(4));

    // Kopfzeile
    const overHero = y < hero.offsetHeight - 90;
    const mid = innerHeight * 0.06 + 40;
    const onDark = darkSecs.some((s) => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom >= mid; })
      || (() => { const d = $('#dach'); const r = d.getBoundingClientRect(); return r.top <= 0 && r.bottom >= mid; })();
    hdr.classList.toggle('is-solid', !overHero && !onDark);
    hdr.classList.toggle('is-dark', !overHero && onDark);
    const goingDown = y > lastY + 4;
    const goingUp = y < lastY - 4;
    if (!document.body.classList.contains('menu-open')) {
      if (goingDown && y > innerHeight * 0.9) hdr.classList.add('is-hidden');
      else if (goingUp || y < 50) hdr.classList.remove('is-hidden');
    }
    lastY = y;

    // aktive Station
    let cur = 'top';
    stSecs.forEach((s) => { if (s.getBoundingClientRect().top <= innerHeight * 0.45) cur = s.dataset.stSec; });
    pipeLinks.forEach((a) => a.classList.toggle('on', a.dataset.st === cur));
    $$('.nav ul a, .mnav__list a').forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + cur)));

    // Daumenleiste erst nach dem Hero
    thumb.classList.toggle('is-on', y > innerHeight * 0.6);
  };
  const thumb = $('.thumb');

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      scenes.forEach(runScene);
      runKin();
      runChrome();
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Magnetische Knoepfe ---------- */
  if (fine && !reduce) {
    $$('.magnetic').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22;
        const y = (e.clientY - r.top - r.height / 2) * 0.32;
        b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- Werkstoff-Umschalter ---------- */
  const seg = $('.seg');
  const big = $('[data-mat-big]');
  const setMat = (m) => {
    $$('.seg__b').forEach((b) => {
      const on = b.dataset.mat === m;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', String(on));
    });
    seg.classList.toggle('is-cu', m === 'kupfer');
    $$('[data-mat-panel]').forEach((p) => { p.hidden = p.dataset.matPanel !== m; });
    $$('[data-mat-img]').forEach((f) => {
      const on = f.dataset.matImg === m;
      if (!on && f.classList.contains('is-on')) {
        f.classList.add('is-leaving');
        setTimeout(() => f.classList.remove('is-leaving'), 1150);
      }
      f.classList.toggle('is-on', on);
    });
    big.textContent = m === 'kupfer' ? 'Cu' : 'Zn';
    big.classList.toggle('is-zn', m !== 'kupfer');
  };
  $$('.seg__b').forEach((b) => b.addEventListener('click', () => setMat(b.dataset.mat)));
  seg.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const next = seg.classList.contains('is-cu') ? 'zink' : 'kupfer';
    setMat(next);
    $(`.seg__b[data-mat="${next}"]`).focus();
  });
  setMat('zink');

  /* ---------- Schadensfinder ---------- */
  const SPOTS = [
    { id: 'dach', t: 'Falzdach', x: 205, y: 104,
      s: 'Wasserflecken unter der Dachschräge, lose oder klappernde Bleche nach einem Sturm.',
      w: 'Metall- und Falzdächer in Titanzink oder Kupfer, Traufbleche, Ortgangbleche, Kehlen, Trennlage und Hinterlüftung.' },
    { id: 'schornstein', t: 'Schornstein', x: 397, y: 72,
      s: 'Feuchte Stelle rund um den Schornstein im Dachgeschoss, Risse in der Einfassung.',
      w: 'Schornstein- und Kamineinfassungen, Kaminabdeckungen, Verwahrungen und Brustbleche.' },
    { id: 'gaube', t: 'Gaube', x: 262, y: 167,
      s: 'Die Gaube zieht Wasser, die Verkleidung ist angerostet oder löst sich.',
      w: 'Gaubenverkleidungen, Anschlüsse an Dachfenster, Dunstrohre und Dunsthauben.' },
    { id: 'rinne', t: 'Dachrinne', x: 118, y: 200,
      s: 'Die Rinne läuft bei Regen über, hängt durch oder tropft an den Ecken.',
      w: 'Dachrinnen, Rinnenhalter, Rinnenecken und Dehner, Laubfangsiebe, Rinnenreinigung, Schneefang.' },
    { id: 'fallrohr', t: 'Fallrohr', x: 548, y: 430,
      s: 'Das Fallrohr ist undicht oder verstopft, Wasser läuft an der Fassade herunter.',
      w: 'Fallrohre, Standrohre und Schellen, Anschluss an die Grundleitung, Rinnen- und Rohrsiebe.' },
    { id: 'gesims', t: 'Gesims & Balkon', x: 206, y: 386,
      s: 'Putz platzt unter dem Gesims ab, der Balkon läuft voll, Tauben sitzen auf den Simsen.',
      w: 'Gesims- und Brüstungsabdeckungen, Balkonabläufe, Balkonsanierung, Taubenabwehr.' },
    { id: 'bad', t: 'Bad & WC', x: 400, y: 336,
      s: 'Der Spülkasten läuft nach, die Armatur tropft, das Wasser im Becken läuft nicht ab.',
      w: 'WC, Waschtisch, Dusche, Badewanne, Armaturen, Spülkästen und Druckspüler, Rohrreinigung bei Verstopfung.' },
    { id: 'gas', t: 'Gas in der Küche', x: 392, y: 470,
      s: 'Ein Gasherd soll angeschlossen werden, eine Gassteckdose fehlt oder die Leitung soll verlegt werden.',
      w: 'Gasleitungen, Gassteckdosen, Anschluss von Gasherd und Geräten mit Sicherheitsschlauch, Absperrarmaturen.',
      warn: 'Bei Gasgeruch: keine Schalter oder Telefone im Haus benutzen, Fenster öffnen, Gebäude verlassen und von draußen den Störungsdienst Ihres Gasnetzbetreibers oder die 112 anrufen.' },
    { id: 'keller', t: 'Keller & Leitungen', x: 300, y: 640,
      s: 'Rohrbruch, Wasser im Keller, Rückstau aus dem Bodenablauf oder die Hebeanlage fällt aus.',
      w: 'Trinkwasser- und Steigleitungen, Abwasser- und Grundleitungen, Revisionsschächte, Schmutzwasser-Hebeanlagen und Pumpen, Wasserschadenbeseitigung.' },
  ];
  const NS = 'http://www.w3.org/2000/svg';
  const layer = $('.hs-layer');
  const list = $('#fList');
  const card = $('#fCard');
  let current = 'rinne';

  SPOTS.forEach((sp, i) => {
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'hs');
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', `${i + 1}: ${sp.t}`);
    g.dataset.id = sp.id;
    g.innerHTML = `<circle class="hs__p" cx="${sp.x}" cy="${sp.y}" r="15" style="animation-delay:${(i * 0.28).toFixed(2)}s"></circle><circle class="hs__r" cx="${sp.x}" cy="${sp.y}" r="15"></circle><text x="${sp.x}" y="${sp.y}">${i + 1}</text>`;
    g.addEventListener('click', () => pick(sp.id, true));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(sp.id, true); } });
    layer.appendChild(g);

    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = sp.t;
    b.dataset.id = sp.id;
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => pick(sp.id, true));
    li.appendChild(b);
    list.appendChild(li);
  });

  function pick(id, user) {
    const i = SPOTS.findIndex((s) => s.id === id);
    if (i < 0) return;
    const sp = SPOTS[i];
    current = id;
    $$('.hs', layer).forEach((g) => g.classList.toggle('is-on', g.dataset.id === id));
    $$('button', list).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
    $('#fN').textContent = String(i + 1).padStart(2, '0');
    $('#fT').textContent = sp.t;
    $('#fS').textContent = sp.s;
    $('#fW').textContent = sp.w;
    const warn = $('#fWarn');
    warn.hidden = !sp.warn;
    warn.textContent = sp.warn || '';
    if (user) {
      card.classList.remove('swap');
      void card.offsetWidth;
      card.classList.add('swap');
      const btn = $(`button[data-id="${id}"]`, list);
      if (btn && btn.scrollIntoView && innerWidth < 900) btn.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
    }
  }
  pick(current, false);
  $('#fGo').addEventListener('click', () => { setArea(current); });

  /* ---------- Anfrage ---------- */
  const AREAS = [
    ...SPOTS.map((s) => ({ id: s.id, t: s.t })),
    { id: 'sonst', t: 'Etwas anderes' },
  ];
  const chipArea = $('#chipArea');
  const state = { area: null, teil: null, eile: null, zeit: null };
  AREAS.forEach((a) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', 'false');
    b.dataset.g = 'area';
    b.dataset.id = a.id;
    b.textContent = a.t;
    chipArea.appendChild(b);
  });

  const form = $('#form');
  const sumTxt = $('#sumTxt');
  const urgent = $('#urgent');
  const hint = $('#formHint');
  const label = (id) => (AREAS.find((a) => a.id === id) || {}).t;

  const renderSum = () => {
    const parts = [];
    if (state.area) parts.push(label(state.area));
    if (state.teil) parts.push(state.teil);
    if (state.eile) parts.push(state.eile);
    sumTxt.textContent = parts.length ? parts.join(' · ') : 'Noch nichts gewählt.';
    urgent.hidden = state.eile !== 'Es läuft gerade Wasser';
  };

  form.addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    const g = b.dataset.g;
    const val = g === 'area' ? b.dataset.id : b.textContent.trim();
    const same = state[g] === val;
    state[g] = same ? null : val;
    $$(`.chip[data-g="${g}"]`, form).forEach((c) => c.setAttribute('aria-checked', String(!same && c === b)));
    renderSum();
  });

  function setArea(id) {
    state.area = id;
    $$('.chip[data-g="area"]', form).forEach((c) => c.setAttribute('aria-checked', String(c.dataset.id === id)));
    renderSum();
    say(`„${label(id)}“ ist in der Anfrage eingetragen.`);
  }
  $$('[data-pick]').forEach((a) => a.addEventListener('click', () => setArea(a.dataset.pick)));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = form.elements;
    const need = [f.name, f.tel];
    let ok = true;
    need.forEach((inp) => {
      const bad = !inp.value.trim();
      inp.setAttribute('aria-invalid', String(bad));
      if (bad) ok = false;
    });
    if (!ok) {
      hint.textContent = 'Bitte Name und Telefonnummer eintragen, damit wir zurückrufen können.';
      hint.classList.add('is-err');
      (need.find((i) => !i.value.trim())).focus();
      return;
    }
    hint.classList.remove('is-err');
    const lines = [
      'Guten Tag,',
      '',
      'ich habe eine Anfrage an die Dieter Haupt GmbH:',
      '',
      `Bereich: ${state.area ? label(state.area) : '-'}`,
      `Gebäudeteil: ${state.teil || '-'}`,
      `Dringlichkeit: ${state.eile || '-'}`,
      `Adresse des Objekts: ${f.ort.value.trim() || '-'}`,
      '',
      `Beschreibung: ${f.text.value.trim() || '-'}`,
      '',
      `Rückruf bitte ${state.zeit || 'zu einer passenden Zeit'} unter: ${f.tel.value.trim()}`,
      '',
      'Viele Grüße',
      f.name.value.trim(),
    ];
    const subject = `Anfrage: ${state.area ? label(state.area) : 'Klempnerei / Installation'}${f.ort.value.trim() ? ' – ' + f.ort.value.trim() : ''}`;
    const href = `mailto:hauptgmbh@gmx.de?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
    hint.textContent = 'Ihr E-Mail-Programm öffnet sich mit dem fertigen Text. Gesendet wird erst, wenn Sie dort auf Senden klicken.';
    location.href = href;
  });
  renderSum();

  /* ---------- Platzhalter-Links ---------- */
  $$('[data-placeholder]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    say('Platzhalter: Impressum und Datenschutz folgen mit der fertigen Seite.');
  }));

  /* ---------- Privatsphaere-Hinweis ---------- */
  const consent = $('#consent');
  const KEY = 'haupt-consent';
  let seen = false;
  try { seen = localStorage.getItem(KEY) === '1'; } catch (_) { /* privater Modus */ }
  if (!seen) setTimeout(() => { consent.hidden = false; }, 1400);
  $('[data-consent-ok]').addEventListener('click', () => {
    consent.hidden = true;
    try { localStorage.setItem(KEY, '1'); } catch (_) { /* egal */ }
  });
  $$('[data-consent-open]').forEach((b) => b.addEventListener('click', () => { consent.hidden = false; }));
})();

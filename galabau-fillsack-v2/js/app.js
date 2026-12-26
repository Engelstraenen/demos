/* Garten- und Landschaftsbau Rico Fillsack · Demo-Vorschau PROJEKT EX */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = matchMedia('(max-width: 960px)');

  /* ---------- Kopfzeile, Menü, Dock ---------- */
  const hdr = $('.hdr'), burger = $('.burger'), menu = $('#menu'), dock = $('.dock');
  const onScroll = () => {
    const y = scrollY;
    hdr.classList.toggle('is-up', y > 120 && !document.body.classList.contains('menu-open'));
    if (dock) dock.classList.toggle('is-on', y > innerHeight * 0.6);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    document.body.classList.toggle('menu-open', open);
    if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('is-open')); }
    else {
      menu.classList.remove('is-open');
      setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 460);
    }
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });
  mobile.addEventListener('change', () => { if (!mobile.matches) setMenu(false); });

  /* aktive Navigation */
  const navLinks = $$('.nav a');
  const secObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    navLinks.forEach(a => a.classList.toggle('is-cur', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['leistungen', 'einblick', 'unternehmen', 'karriere', 'kontakt'].forEach(id => { const s = document.getElementById(id); if (s) secObs.observe(s); });

  /* ---------- Einblenden ---------- */
  const rvTargets = $$('.sec-head, .svc__filter, .reel__frame, .ledger, .values, .flow, .jobs__i, .perks, .apply, .ct__form, .addr, .co__img');
  if (!reduce && 'IntersectionObserver' in window) {
    rvTargets.forEach(el => el.classList.add('rv'));
    const rvObs = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); rvObs.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    rvTargets.forEach(el => rvObs.observe(el));
  }

  /* Zähler in der Faktenleiste */
  if (!reduce) $$('[data-count]').forEach(el => {
    const to = +el.dataset.count, t0 = performance.now(), d = 1200;
    const tick = t => { const p = Math.min(1, (t - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
    el.textContent = '0'; requestAnimationFrame(tick);
  });

  /* ---------- Leistungen ---------- */
  const items = $$('.svc__item'), panes = $$('.pane');
  items.forEach(it => {
    const pane = document.getElementById(it.dataset.pane);
    const more = $('.svc__more', it);
    if (pane && more) {
      const wrap = document.createElement('div');
      const img = $('img', pane);
      if (img) {
        const m = img.cloneNode(); m.className = 'mimg'; m.loading = 'lazy'; m.alt = '';
        more.appendChild(m);
      } else {
        wrap.className = 'mimg pane--svg';
        wrap.setAttribute('aria-hidden', 'true');
        wrap.appendChild($('svg', pane).cloneNode(true));
        more.appendChild(wrap);
      }
      const inner = document.createElement('div');
      inner.style.overflow = 'hidden';
      while (more.firstChild) inner.appendChild(more.firstChild);
      more.appendChild(inner);
    }
  });
  const activate = (it, toggle) => {
    const wasOn = it.classList.contains('is-active');
    items.forEach(o => { o.classList.remove('is-active'); $('.svc__row', o).setAttribute('aria-expanded', 'false'); });
    if (toggle && wasOn && mobile.matches) return;
    it.classList.add('is-active');
    $('.svc__row', it).setAttribute('aria-expanded', 'true');
    panes.forEach(p => p.classList.toggle('is-on', p.id === it.dataset.pane));
  };
  items.forEach(it => {
    const row = $('.svc__row', it);
    row.addEventListener('click', () => activate(it, true));
    row.addEventListener('mouseenter', () => { if (!mobile.matches && matchMedia('(hover:hover)').matches) activate(it, false); });
    row.addEventListener('focus', () => { if (!mobile.matches) activate(it, false); });
  });
  $$('.chip').forEach(ch => ch.addEventListener('click', () => {
    $$('.chip').forEach(c => { c.classList.toggle('is-on', c === ch); c.setAttribute('aria-pressed', String(c === ch)); });
    const f = ch.dataset.filter;
    items.forEach(it => it.classList.toggle('is-hidden', f !== 'alle' && it.dataset.cat !== f));
    const first = items.find(it => !it.classList.contains('is-hidden'));
    if (first) activate(first, false);
  }));

  /* ---------- Showreel ---------- */
  const v = $('#reel');
  if (v) {
    const play = $('.reel__play'), scrub = $('.reel__scrub'), cur = $('#reel-cur'), dur = $('#reel-dur');
    let userPaused = false, seeking = false;
    const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
    const ui = () => {
      play.classList.toggle('is-playing', !v.paused);
      play.setAttribute('aria-label', v.paused ? 'Abspielen' : 'Pausieren');
    };
    const prog = () => {
      if (!v.duration) return;
      const p = v.currentTime / v.duration;
      if (!seeking) scrub.value = Math.round(p * 1000);
      scrub.style.setProperty('--p', (p * 100).toFixed(2) + '%');
      cur.textContent = fmt(v.currentTime);
    };
    const tryPlay = () => { const r = v.play(); if (r && r.catch) r.catch(() => ui()); };
    v.addEventListener('loadedmetadata', () => { dur.textContent = fmt(v.duration); prog(); });
    v.addEventListener('timeupdate', prog);
    v.addEventListener('play', ui); v.addEventListener('pause', ui);
    play.addEventListener('click', () => { if (v.paused) { userPaused = false; tryPlay(); } else { userPaused = true; v.pause(); } });
    v.addEventListener('click', () => play.click());
    scrub.addEventListener('input', () => {
      seeking = true;
      if (v.duration) { v.currentTime = scrub.value / 1000 * v.duration; prog(); }
    });
    scrub.addEventListener('change', () => { seeking = false; });
    new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && e.intersectionRatio > 0.35) { if (!userPaused && !reduce) tryPlay(); }
      else if (!v.paused) v.pause();
    }), { threshold: [0, 0.35, 0.6] }).observe(v);
  }

  /* ---------- 3D-Einblick: Bildsequenz ---------- */
  const film = $('#einblick'), cv = $('#film-cv');
  if (film && cv) {
    const ctx = cv.getContext('2d');
    const N = 60, frames = new Array(N);
    const nEl = $('#film-n'), bar = $('#film-bar'), sts = $$('.film__st li');
    let cur = -1, target = 0, shown = 0, raf = 0;
    const src = i => 'film/' + String(i + 1).padStart(3, '0') + '.webp';
    const draw = i => {
      const im = frames[i];
      if (!im || !im.complete || !im.naturalWidth) return false;
      const W = cv.width, H = cv.height, iw = im.naturalWidth, ih = im.naturalHeight;
      const sc = Math.max(W / iw, H / ih), dw = iw * sc, dh = ih * sc;
      ctx.drawImage(im, (W - dw) / 2, (H - dh) / 2, dw, dh);
      return true;
    };
    const load = i => new Promise(res => {
      const im = new Image(); im.decoding = 'async'; im.src = src(i);
      im.onload = () => { frames[i] = im; res(); }; im.onerror = () => res();
    });
    // erstes Bild sofort, Rest beim Annähern
    load(0).then(() => draw(0));
    let started = false;
    const loadAll = () => {
      if (started) return; started = true;
      (async () => { for (let i = 1; i < N; i++) { await load(i); if (i === Math.round(shown)) draw(i); } })();
    };
    new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) loadAll(); }, { rootMargin: '150% 0px' }).observe(film);

    const progress = () => {
      const r = film.getBoundingClientRect();
      const len = r.height - innerHeight;
      return Math.min(1, Math.max(0, -r.top / (len || 1)));
    };
    const render = () => {
      raf = 0;
      shown += (target - shown) * (reduce ? 1 : 0.22);
      if (Math.abs(target - shown) < 0.02) shown = target;
      let i = Math.round(shown);
      if (i !== cur) {
        // nächstes geladenes Bild suchen, falls noch nicht da
        let j = i; while (j > 0 && !frames[j]) j--;
        if (draw(j)) cur = i;
        nEl.textContent = String(i + 1).padStart(2, '0');
      }
      if (shown !== target) raf = requestAnimationFrame(render);
    };
    const size = () => {
      const m = mobile.matches;
      const w = m ? 900 : 1280, h = m ? 810 : 720;
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cur = -1; const k = Math.round(shown); let j = k; while (j > 0 && !frames[j]) j--; draw(j); }
    };
    size();
    mobile.addEventListener('change', size);
    const onFilm = () => {
      const p = progress();
      target = p * (N - 1);
      bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      const s = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
      sts.forEach((li, k) => li.classList.toggle('is-on', k === s));
      if (!raf) raf = requestAnimationFrame(render);
    };
    addEventListener('scroll', onFilm, { passive: true });
    addEventListener('resize', onFilm);
    onFilm();
  }

  /* ---------- Ablauf-Linie ---------- */
  const flow = $('.flow');
  if (flow) {
    const steps = $$('.flow__list li', flow);
    const onFlow = () => {
      const r = flow.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.2)));
      flow.style.setProperty('--fp', p.toFixed(3));
      steps.forEach((li, k) => li.classList.toggle('is-on', p >= (k + 0.4) / steps.length || reduce));
    };
    addEventListener('scroll', onFlow, { passive: true });
    onFlow();
  }

  /* ---------- Kurzbewerbung ---------- */
  const ap = $('#apply');
  if (ap) {
    const steps = $$('.ap', ap), back = $('#ap-back'), next = $('#ap-next'), bar = $('#ap-bar'), lab = $('#ap-step');
    let s = 0;
    const show = () => {
      steps.forEach((f, k) => f.classList.toggle('is-on', k === s));
      back.hidden = s === 0;
      $('span', next).textContent = s === steps.length - 1 ? 'Bewerbung abschicken' : 'Weiter';
      bar.style.width = ((s + 1) / steps.length * 100) + '%';
      lab.textContent = 'Schritt ' + (s + 1) + ' von ' + steps.length;
    };
    const check = () => {
      const f = steps[s], err = $('.err', f);
      err.textContent = '';
      $$('input', f).forEach(i => i.classList.remove('bad'));
      if (s < 2) {
        const name = $('input', f).name;
        if (!ap.querySelector('input[name="' + name + '"]:checked')) { err.textContent = 'Bitte eine Option wählen.'; return false; }
        return true;
      }
      const bad = $$('input', f).filter(i => !i.checkValidity());
      if (bad.length) {
        bad.forEach(i => i.type !== 'checkbox' && i.classList.add('bad'));
        const b = bad[0];
        err.textContent = b.type === 'checkbox' ? 'Bitte der Speicherung zustimmen.' : b.name === 'tel' ? 'Bitte eine gültige Telefonnummer angeben.' : 'Bitte Vor- und Nachnamen angeben.';
        b.focus(); return false;
      }
      return true;
    };
    $$('input[type=radio]', ap).forEach(r => r.addEventListener('change', () => { $('.err', steps[s]).textContent = ''; if (s < 2) setTimeout(() => { if (check()) { s++; show(); } }, 220); }));
    back.addEventListener('click', () => { if (s > 0) { s--; show(); } });
    ap.addEventListener('submit', e => {
      e.preventDefault();
      if (!check()) return;
      if (s < steps.length - 1) { s++; show(); return; }
      const done = $('.done', ap);
      $('[data-name]', done).textContent = ap.elements.name.value.trim().split(/\s+/)[0];
      ap.classList.add('is-sent'); done.hidden = false; done.focus();
      lab.textContent = 'Fertig'; bar.style.width = '100%';
    });
    $$('[data-job]').forEach(b => b.addEventListener('click', () => {
      const r = ap.querySelector('input[name=stelle][value="' + b.dataset.job + '"]');
      if (r && !ap.classList.contains('is-sent')) { r.checked = true; s = 1; show(); }
      $('#bewerben').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }));
    show();
  }

  /* ---------- Projektanfrage ---------- */
  const ct = $('#anfrage');
  if (ct) {
    ct.addEventListener('submit', e => {
      e.preventDefault();
      const pickErr = $('.svcpick .err', ct), formErr = $('.err--form', ct);
      pickErr.textContent = formErr.textContent = '';
      $$('.bad', ct).forEach(i => i.classList.remove('bad'));
      let ok = true;
      if (!$$('input[name=lst]:checked', ct).length) { pickErr.textContent = 'Bitte mindestens einen Leistungsbereich wählen.'; ok = false; }
      const bad = $$('input:not([type=checkbox]), textarea', ct).filter(i => !i.checkValidity());
      bad.forEach(i => i.classList.add('bad'));
      if (bad.length) { formErr.textContent = 'Bitte die markierten Felder prüfen.'; ok = false; }
      if (!ct.elements.ds.checked) { formErr.textContent = (formErr.textContent ? formErr.textContent + ' ' : '') + 'Bitte der Datenschutzerklärung zustimmen.'; ok = false; }
      if (!ok) { (bad[0] || ct.elements.ds).focus(); return; }
      const done = $('.done', ct);
      ct.classList.add('is-sent'); done.hidden = false; done.focus();
    });
    $$('input, textarea', ct).forEach(i => i.addEventListener('input', () => i.classList.remove('bad')));
  }

  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();

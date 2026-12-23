/* Metall-Systembau Kohli · Vom Profil zum Bauwerk
   Eine blaue Masslinie führt durch die Seite. GSAP + ScrollTrigger lokal, CSS position: sticky für die Bühnen. */
(() => {
  'use strict';

  const d = document;
  const html = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));
  const mqMobil = window.matchMedia('(max-width: 767px)');
  const mqRuhig = window.matchMedia('(prefers-reduced-motion: reduce)');
  const istMobil = () => mqMobil.matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ruhig = mqRuhig.matches;
  if (ruhig) html.classList.add('rm');

  const gsapDa = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  if (gsapDa) window.gsap.registerPlugin(window.ScrollTrigger);

  const LEISTUNGEN = ['Wintergärten', 'Windschutz/Balkone', 'Überdachungen', 'Fenster/Schaufenster', 'Türen/Tore', 'Treppen', 'Geländer', 'Brandschutz', 'Diverse Arbeiten'];

  /* ---------- Bild-SVGs: eigener Ausschnitt für Handy ---------- */
  function setzeAusschnitte() {
    $$('[data-vb-desktop]').forEach((svg) => {
      svg.setAttribute('viewBox', istMobil() ? svg.dataset.vbMobil : svg.dataset.vbDesktop);
    });
  }
  setzeAusschnitte();

  // Punkt aus SVG-Koordinaten (Slice-Ausschnitt) in Pixel relativ zur Box umrechnen
  function abbilden(svg, x, y) {
    const box = svg.parentElement;
    const W = box.clientWidth;
    const H = box.clientHeight;
    const vb = svg.viewBox.baseVal;
    const s = Math.max(W / vb.width, H / vb.height);
    const ox = (W - vb.width * s) / 2;
    const oy = (H - vb.height * s) / 2;
    return [ox + (x - vb.x) * s, oy + (y - vb.y) * s];
  }

  /* ---------- Hero-Film ---------- */
  const film = $('.k1__film');
  const filmKnopf = $('.filmknopf');
  let filmGewollt = true;

  function zeigeFilmZustand(laeuft) {
    filmKnopf.dataset.zustand = laeuft ? 'laeuft' : 'pause';
    filmKnopf.setAttribute('aria-label', laeuft ? 'Film anhalten' : 'Film abspielen');
  }
  function spiele() {
    const p = film.play();
    if (p && typeof p.then === 'function') {
      p.then(() => zeigeFilmZustand(true)).catch(() => zeigeFilmZustand(false));
    }
  }
  function setzeFilmQuelle() {
    const m = istMobil();
    const src = m ? film.dataset.srcMobil : film.dataset.srcDesktop;
    if (film.dataset.aktiv === src) return;
    film.dataset.aktiv = src;
    film.poster = m ? film.dataset.posterMobil : film.dataset.posterDesktop;
    film.src = src;
    if (filmGewollt) spiele();
  }
  if (film) {
    setzeFilmQuelle();
    film.addEventListener('playing', () => zeigeFilmZustand(true));
    film.addEventListener('pause', () => zeigeFilmZustand(false));
    filmKnopf.addEventListener('click', () => {
      if (film.paused) { filmGewollt = true; spiele(); } else { filmGewollt = false; film.pause(); }
    });
    // Autoplay gesperrt (Stromsparmodus): erste Berührung startet den Film
    const ersteBeruehrung = () => { if (filmGewollt && film.paused) spiele(); };
    d.addEventListener('touchstart', ersteBeruehrung, { once: true, passive: true });
    d.addEventListener('click', ersteBeruehrung, { once: true });
  }

  // Handy-Loop in Kapitel 3 erst kurz vor Sichtbarkeit laden
  const k3Film = $('.k3__film');
  if (k3Film && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((eintraege) => {
      eintraege.forEach((e) => {
        if (!istMobil()) return;
        if (e.isIntersecting) {
          if (!k3Film.src) k3Film.src = k3Film.dataset.src;
          const p = k3Film.play();
          if (p && p.catch) p.catch(() => {});
        } else if (!k3Film.paused) {
          k3Film.pause();
        }
      });
    }, { rootMargin: '300px 0px' });
    io.observe($('#naht'));
  }

  /* ---------- Auswahl (Bauteil-Wähler, Laufband, Hotspots, Formular) ---------- */
  const auswahl = new Set();
  const anliegen = $('#f-anliegen');
  const kette = $('.auswahl-kette');
  const ketteInhalt = $('.auswahl-kette__inhalt');
  const ketteLinie = $('.auswahl-kette__linie i');
  const daumenZahl = $('.daumen__zahl');
  const marke = $('.karten__marke');
  const reihe = $('.karten__reihe');
  let autoText = '';
  let letzteKarte = null;

  function sortiert() {
    return LEISTUNGEN.filter((n) => auswahl.has(n));
  }

  function setzeMarke(karte) {
    if (!marke || !reihe) return;
    if (!karte) {
      if (gsapDa) window.gsap.to(marke, { opacity: 0, duration: 0.25 });
      else marke.style.opacity = '0';
      return;
    }
    const ziel = { x: karte.offsetLeft - 6, y: karte.offsetTop - 6, width: karte.offsetWidth + 12, height: karte.offsetHeight + 12 };
    if (gsapDa && !ruhig) {
      window.gsap.to(marke, { ...ziel, opacity: 1, duration: 0.8, ease: 'elastic.out(1, 0.6)' });
    } else {
      Object.assign(marke.style, { transform: `translate(${ziel.x}px, ${ziel.y}px)`, width: ziel.width + 'px', height: ziel.height + 'px', opacity: '1' });
    }
  }

  function zeichneKarte(karte) {
    if (!gsapDa || ruhig || !karte) return;
    window.gsap.fromTo($$('.z path', karte), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, stagger: 0.09, ease: 'power2.inOut' });
  }

  function anzeigen() {
    const liste = sortiert();
    $$('[data-leistung]').forEach((el) => {
      if (el.tagName === 'BUTTON') el.setAttribute('aria-pressed', String(auswahl.has(el.dataset.leistung)));
    });
    if (liste.length) {
      ketteInhalt.innerHTML = liste.map((n) => `<em>${n}</em>`).join(' · ');
      kette.classList.add('hat-auswahl');
    } else {
      ketteInhalt.textContent = ketteInhalt.dataset.leer;
      kette.classList.remove('hat-auswahl');
    }
    ketteLinie.style.transform = `scaleX(${liste.length / LEISTUNGEN.length})`;
    if (daumenZahl) {
      daumenZahl.hidden = liste.length === 0;
      daumenZahl.textContent = String(liste.length);
    }
    const text = liste.length ? `Anfrage: ${liste.join(', ')}` : '';
    if (anliegen && (anliegen.value.trim() === '' || anliegen.value === autoText)) {
      anliegen.value = text;
      autoText = text;
    }
  }

  function setze(name, an) {
    if (!LEISTUNGEN.includes(name)) return;
    if (an) auswahl.add(name); else auswahl.delete(name);
    const karte = $(`.karte[data-leistung="${name}"]`);
    if (an && karte) {
      letzteKarte = karte;
      setzeMarke(karte);
      zeichneKarte(karte);
    } else if (!an) {
      const rest = sortiert();
      letzteKarte = rest.length ? $(`.karte[data-leistung="${rest[rest.length - 1]}"]`) : null;
      setzeMarke(letzteKarte);
    }
    anzeigen();
  }

  $$('button[data-leistung]').forEach((b) => {
    b.addEventListener('click', () => setze(b.dataset.leistung, !auswahl.has(b.dataset.leistung)));
  });
  const leeren = $('.auswahl-leeren');
  if (leeren) leeren.addEventListener('click', () => { auswahl.clear(); letzteKarte = null; setzeMarke(null); anzeigen(); });
  window.addEventListener('resize', () => { if (letzteKarte) setzeMarke(letzteKarte); });

  // Fuss: Leistung wählen, dann zum Wähler
  $$('[data-waehle]').forEach((a) => a.addEventListener('click', () => setze(a.dataset.waehle, true)));

  /* ---------- Sprünge zum Formular ---------- */
  function springe(ziel) {
    const el = $(ziel);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - (istMobil() ? 10 : 20);
    window.scrollTo({ top: y, behavior: ruhig ? 'auto' : 'smooth' });
  }
  $$('a[data-anliegen]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      setze(a.dataset.anliegen, true);
      springe('#anfrage');
      setTimeout(() => anliegen && anliegen.focus({ preventScroll: true }), ruhig ? 50 : 900);
    });
  });
  $$('a[data-sprung]').forEach((a) => {
    a.addEventListener('click', (e) => { e.preventDefault(); springe(a.getAttribute('href')); });
  });

  /* ---------- Kopf, Masskette, Daumenleiste ---------- */
  const kopf = $('#kopf');
  const fuellung = $('.masskette__fuellung');
  const kapitel = ['regal', 'messen', 'naht', 'auswahl', 'wintergarten', 'halle', 'anfrage'].map((id) => d.getElementById(id));
  const kapitelLinks = $$('.masskette a');
  const daumen = $('.daumen');
  const k1 = $('#regal');
  const k7 = $('#anfrage');
  let tick = false;

  function beimScrollen() {
    tick = false;
    const y = window.scrollY;
    const max = html.scrollHeight - window.innerHeight;
    kopf.classList.toggle('kopf--klein', y > 40);
    if (fuellung) fuellung.style.transform = `scaleX(${max > 0 ? clamp(y / max) : 0})`;
    let aktiv = 0;
    kapitel.forEach((k, i) => { if (k && k.getBoundingClientRect().top <= window.innerHeight * 0.45) aktiv = i; });
    kapitelLinks.forEach((a, i) => {
      a.classList.toggle('ist-aktiv', i === aktiv);
      if (i === aktiv) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
    });
    if (daumen) {
      const nachHero = k1.getBoundingClientRect().bottom < window.innerHeight * 0.55;
      const r = k7.getBoundingClientRect();
      const ueberFormular = r.top < window.innerHeight * 0.9 && r.bottom > 0;
      daumen.classList.toggle('ist-sichtbar', nachHero && !ueberFormular);
    }
  }
  window.addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(beimScrollen); } }, { passive: true });
  beimScrollen();

  /* ---------- Vollbild-Menü ---------- */
  const menue = $('#menue');
  const menueKnoepfe = $$('[aria-controls="menue"]');
  let menueVorher = null;
  function menueAuf() {
    menueVorher = d.activeElement;
    menue.hidden = false;
    d.body.style.overflow = 'hidden';
    menueKnoepfe.forEach((b) => b.setAttribute('aria-expanded', 'true'));
    const erster = $('a', menue);
    if (erster) erster.focus();
  }
  function menueZu() {
    menue.hidden = true;
    d.body.style.overflow = '';
    menueKnoepfe.forEach((b) => b.setAttribute('aria-expanded', 'false'));
    if (menueVorher && menueVorher.focus) menueVorher.focus({ preventScroll: true });
  }
  menueKnoepfe.forEach((b) => b.addEventListener('click', menueAuf));
  $('.menue__zu').addEventListener('click', menueZu);
  $$('a', menue).forEach((a) => a.addEventListener('click', () => { menueZu(); }));
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menue.hidden) menueZu(); });

  /* ---------- Route erst nach Klick ---------- */
  const routeKnopf = $('.route-knopf');
  const routeHinweis = $('#route-hinweis');
  if (routeKnopf) {
    routeKnopf.addEventListener('click', () => {
      const auf = routeHinweis.hidden;
      routeHinweis.hidden = !auf;
      routeKnopf.setAttribute('aria-expanded', String(auf));
    });
  }

  /* ---------- Formular: 4 Felder, mailto-Rückfall ---------- */
  const form = $('#formular');
  const fehler = $('.formular__fehler');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#f-name');
      const tel = $('#f-tel');
      const mail = $('#f-mail');
      const probleme = [];
      $$('.feld', form).forEach((f) => f.classList.remove('ist-fehler'));
      if (!name.value.trim()) { probleme.push('Name'); name.closest('.feld').classList.add('ist-fehler'); }
      if (!tel.value.trim() && !mail.value.trim()) {
        probleme.push('Telefon oder E-Mail');
        tel.closest('.feld').classList.add('ist-fehler');
        mail.closest('.feld').classList.add('ist-fehler');
      } else if (mail.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim())) {
        probleme.push('eine gültige E-Mail-Adresse');
        mail.closest('.feld').classList.add('ist-fehler');
      }
      if (!anliegen.value.trim()) { probleme.push('Anliegen'); anliegen.closest('.feld').classList.add('ist-fehler'); }
      if (probleme.length) {
        fehler.hidden = false;
        fehler.textContent = `Bitte ergänzen: ${probleme.join(', ')}.`;
        const erstes = $('.ist-fehler input, .ist-fehler textarea', form);
        if (erstes) erstes.focus();
        return;
      }
      fehler.hidden = true;
      const betreff = `Anfrage über die Website – ${name.value.trim()}`;
      const text = [
        `Name: ${name.value.trim()}`,
        `Telefon: ${tel.value.trim() || '–'}`,
        `E-Mail: ${mail.value.trim() || '–'}`,
        '',
        anliegen.value.trim()
      ].join('\n');
      const knopf = $('.knopf--senden', form);
      knopf.classList.add('ist-gesendet');
      setTimeout(() => {
        window.location.href = `mailto:kontakt@metall-systembau.ch?subject=${encodeURIComponent(betreff)}&body=${encodeURIComponent(text)}`;
      }, 650);
    });
  }

  /* ---------- Kapitel 5: Wintergarten-Geometrie (am Foto vermessen, 1000 × 750) ---------- */
  const WG = (() => {
    const front = [378, 499.6, 601, 696.7, 779, 858];
    const fOben = (x) => 274 + (313 - 274) * (x - 378) / 500;
    const fGlas = (x) => fOben(x) + 12;
    const fUnten = (x) => 612 - 27 * (x - 378) / 480;
    const seite = [196, 227, 263, 307, 345, 378];
    const sOben = (x) => 330 - 56 * (x - 196) / 182;
    const sUnten = (x) => 573 + 45 * (x - 196) / 182;
    const hinten = (xf) => { const t = (xf - 378) / (858 - 378); return [479 + t * (850 - 479), 252 + t * (302 - 252)]; };
    const linien = [];
    const scheiben = [];
    const f = (n) => n.toFixed(1);
    // Pfosten
    front.forEach((x) => linien.push({ d: `M${f(x)} ${f(fOben(x))} L${f(x)} ${f(fUnten(x))}`, x }));
    seite.slice(0, -1).forEach((x) => linien.push({ d: `M${f(x)} ${f(sOben(x))} L${f(x)} ${f(sUnten(x))}`, x, fein: x !== 196 }));
    // Traufe, Schwelle, Seitenlinien
    linien.push({ d: `M378 ${f(fOben(378))} L878 ${f(fOben(878))}`, x: 380 });
    linien.push({ d: `M378 ${f(fUnten(378))} L858 ${f(fUnten(858))}`, x: 380 });
    linien.push({ d: `M196 ${f(sOben(196))} L378 ${f(sOben(378))}`, x: 200 });
    linien.push({ d: `M196 ${f(sUnten(196))} L378 ${f(sUnten(378))}`, x: 200 });
    // Dach: Hinterkante, Grat, Sparren
    linien.push({ d: 'M196 330 L479 252 L850 302', x: 210 });
    front.forEach((x) => { const [hx, hy] = hinten(x); linien.push({ d: `M${f(x)} ${f(fOben(x))} L${f(hx)} ${f(hy)}`, x, fein: true }); });
    // Glasfelder Front
    for (let i = 0; i < front.length - 1; i++) {
      const a = front[i] + 4; const b = front[i + 1] - 4;
      scheiben.push({ p: `${f(a)},${f(fGlas(a))} ${f(b)},${f(fGlas(b))} ${f(b)},${f(fUnten(b) - 4)} ${f(a)},${f(fUnten(a) - 4)}`, x: a });
    }
    // Glasfelder Seite
    for (let i = 0; i < seite.length - 1; i++) {
      const a = seite[i] + 3; const b = seite[i + 1] - 3;
      scheiben.push({ p: `${f(a)},${f(sOben(a) + 6)} ${f(b)},${f(sOben(b) + 6)} ${f(b)},${f(sUnten(b) - 4)} ${f(a)},${f(sUnten(a) - 4)}`, x: a });
    }
    // Dachfelder
    scheiben.push({ p: `196,330 378,${f(fOben(378))} 479,252`, x: 300 });
    for (let i = 0; i < front.length - 1; i++) {
      const a = front[i]; const b = front[i + 1];
      const [ha, hya] = hinten(a); const [hb, hyb] = hinten(b);
      scheiben.push({ p: `${f(a)},${f(fOben(a))} ${f(b)},${f(fOben(b))} ${f(hb)},${f(hyb)} ${f(ha)},${f(hya)}`, x: a + 1 });
    }
    scheiben.sort((p, q) => p.x - q.x);
    linien.sort((p, q) => p.x - q.x);
    return { linien, scheiben };
  })();

  const NS = 'http://www.w3.org/2000/svg';
  const rahmenG = $('.k5__rahmen');
  const scheibenG = $('.scheiben');
  WG.linien.forEach((l) => {
    const p = d.createElementNS(NS, 'path');
    p.setAttribute('d', l.d);
    p.setAttribute('pathLength', '1');
    if (l.fein) p.setAttribute('class', 'r-fein');
    rahmenG.appendChild(p);
  });
  WG.scheiben.forEach((s) => {
    const p = d.createElementNS(NS, 'polygon');
    p.setAttribute('points', s.p);
    scheibenG.appendChild(p);
  });

  /* ---------- Kapitel 6: Etiketten an den Hotspots ---------- */
  const k6svg = $('.k6__svg');
  function setzeEtiketten() {
    if (!k6svg) return;
    $$('.etikett').forEach((el) => {
      if (istMobil()) { el.style.left = ''; el.style.right = ''; el.style.top = ''; return; }
      const [x, y] = abbilden(k6svg, +el.dataset.x, +el.dataset.y);
      const W = k6svg.parentElement.clientWidth;
      const links = x > W * 0.68;
      el.classList.toggle('etikett--links', links);
      el.style.left = links ? 'auto' : `${x + 14}px`;
      el.style.right = links ? `${W - x + 14}px` : 'auto';
      el.style.top = `${y}px`;
    });
  }
  setzeEtiketten();

  /* ---------- Kapitel 3: Funken (Desktop, Tempo koppelt an Scroll) ---------- */
  const funken = $('.k3__funken');
  const funkenFoto = $('.k3__foto img');
  if (funken && !ruhig) {
    const ctx = funken.getContext('2d');
    const teile = [];
    let sichtbar = false;
    let letztesY = window.scrollY;
    let dpr = 1;
    let quelle = [0, 0];
    const groesse = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = funken.clientWidth; const h = funken.clientHeight;
      funken.width = Math.round(w * dpr); funken.height = Math.round(h * dpr);
      const s = Math.max(w / 1000, h / 750);
      quelle = [(w - 1000 * s) / 2 + 650 * s, (h - 750 * s) / 2 + 448 * s];
    };
    const schritt = () => {
      if (!sichtbar) return;
      const v = Math.abs(window.scrollY - letztesY);
      letztesY = window.scrollY;
      const anzahl = Math.min(12, 2 + v / 10);
      for (let i = 0; i < anzahl && teile.length < 520; i++) {
        const w = -Math.PI / 2 + (Math.random() - 0.45) * 2.6;
        const g = 2 + Math.random() * 7 + Math.min(6, v / 20);
        teile.push({ x: quelle[0], y: quelle[1], vx: Math.cos(w) * g, vy: Math.sin(w) * g, l: 0, max: 26 + Math.random() * 46 });
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, funken.width, funken.height);
      ctx.globalCompositeOperation = 'lighter';
      const glanz = ctx.createRadialGradient(quelle[0], quelle[1], 0, quelle[0], quelle[1], 70 + Math.random() * 20);
      glanz.addColorStop(0, 'rgba(255,244,224,0.55)');
      glanz.addColorStop(1, 'rgba(120,140,255,0)');
      ctx.fillStyle = glanz;
      ctx.fillRect(quelle[0] - 100, quelle[1] - 100, 200, 200);
      ctx.lineCap = 'round';
      for (let i = teile.length - 1; i >= 0; i--) {
        const t = teile[i];
        t.l++; t.vy += 0.2; t.vx *= 0.985; t.x += t.vx; t.y += t.vy;
        const a = 1 - t.l / t.max;
        if (a <= 0) { teile.splice(i, 1); continue; }
        ctx.strokeStyle = `rgba(255,${Math.round(200 + 44 * a)},${Math.round(150 + 74 * a)},${a.toFixed(3)})`;
        ctx.lineWidth = 1.1 + a;
        ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(t.x - t.vx * 2.2, t.y - t.vy * 2.2); ctx.stroke();
      }
      requestAnimationFrame(schritt);
    };
    groesse();
    window.addEventListener('resize', groesse);
    if (funkenFoto && !funkenFoto.complete) funkenFoto.addEventListener('load', groesse, { once: true });
    new IntersectionObserver((e) => {
      const war = sichtbar;
      sichtbar = e[0].isIntersecting && !istMobil();
      if (sichtbar && !war) { groesse(); requestAnimationFrame(schritt); }
    }).observe($('#naht'));
  }

  /* ---------- Scroll-Choreografie ---------- */
  if (!gsapDa) return;
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;

  // Werkstatt-Licht pulsiert leicht (unabhängig vom Scroll)
  if (!ruhig) {
    gsap.to('.k6__licht', { opacity: 0.2, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }

  // Formularrahmen und Fuss (einmalig, auch für alle Geräte)
  if (!ruhig) {
    gsap.timeline({ scrollTrigger: { trigger: '.formular-rahmen', start: 'top 78%', once: true } })
      .to('.formular-rahmen__linie rect', { strokeDashoffset: 0, duration: 1.3, ease: 'expo.inOut' })
      .to('.formular-rahmen__ende', { opacity: 1, duration: 0.25 }, '-=0.15');

    gsap.fromTo('.k7__fall', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.k7', start: 'bottom 95%', end: 'bottom 45%', scrub: 0.6 } });

    gsap.set('.fuss__kohli-buchstaben path', { strokeDashoffset: 1, fillOpacity: 0 });
    gsap.set('.fuss__abschluss', { scaleX: 0 });
    gsap.timeline({ scrollTrigger: { trigger: '.fuss', start: 'top 80%', once: true } })
      .to('.fuss__kohli-buchstaben path', { strokeDashoffset: 0, duration: 0.9, stagger: 0.05, ease: 'power2.inOut' })
      .to('.fuss__kohli-buchstaben path', { fillOpacity: 1, duration: 0.5, stagger: 0.03 }, '-=0.35')
      .to('.fuss__abschluss', { scaleX: 1, duration: 0.6, ease: 'expo.out' }, '-=0.3');
  }

  const mm = gsap.matchMedia();
  mm.add({ desk: '(min-width: 768px)', mob: '(max-width: 767px)', ruhe: '(prefers-reduced-motion: reduce)' }, (kontext) => {
    const { desk, ruhe } = kontext.conditions;
    setzeAusschnitte();
    setzeEtiketten();
    if (ruhe) return undefined;

    /* K1 – Rohr-Ende wird zum Portal auf den Messtisch */
    const buehne1 = $('.k1__buehne');
    const rohr = $('.k1__rohr');
    const portal = $('.k1__portal');
    const rahmen = $('.k1__rahmen');
    const text1 = $('.k1__text');
    let rr = null;
    const messeRohr = () => {
      const b = buehne1.getBoundingClientRect();
      const r = rohr.getBoundingClientRect();
      rr = { l: r.left - b.left, t: r.top - b.top, w: Math.max(r.width, 18), h: Math.max(r.height, 18), W: b.width, H: b.height };
    };
    const zeichneK1 = (p) => {
      if (!rr) messeRohr();
      const a = clamp(p / 0.16);
      rohr.style.strokeDashoffset = String(1 - a);
      const roh = clamp((p - 0.16) / 0.7);
      const b = roh < 0.5 ? 4 * roh * roh * roh : 1 - Math.pow(-2 * roh + 2, 3) / 2;
      const L = rr.l * (1 - b); const T = rr.t * (1 - b);
      const R = (rr.W - rr.l - rr.w) * (1 - b); const B = (rr.H - rr.t - rr.h) * (1 - b);
      const offen = a >= 1 && p > 0.17;
      portal.style.visibility = offen ? 'visible' : 'hidden';
      portal.style.clipPath = `inset(${T}px ${R}px ${B}px ${L}px)`;
      rahmen.style.visibility = a > 0.98 ? 'visible' : 'hidden';
      rahmen.style.transform = `translate(${L}px, ${T}px)`;
      rahmen.style.width = `${Math.max(0, rr.W - L - R)}px`;
      rahmen.style.height = `${Math.max(0, rr.H - T - B)}px`;
      rahmen.style.opacity = String(1 - clamp((b - 0.8) / 0.2));
      const t = clamp((p - 0.12) / 0.3);
      text1.style.opacity = String(1 - t);
      text1.style.transform = `translateY(${-40 * t}px)`;
      text1.style.visibility = t >= 1 ? 'hidden' : 'visible';
    };
    const k1Wert = { p: 0 };
    gsap.timeline({
      scrollTrigger: {
        trigger: '#regal', start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true,
        onRefresh: () => { messeRohr(); zeichneK1(k1Wert.p); },
        // Übergabe: Ist das Portal offen und die Bühne gibt frei, liegt derselbe Messtisch deckungsgleich darunter
        onUpdate: (self) => { buehne1.style.opacity = self.progress >= 0.995 ? '0' : ''; }
      }
    }).to(k1Wert, { p: 1, ease: 'none', onUpdate: () => zeichneK1(k1Wert.p) });

    /* K2 – Bemassung in drei Schritten, dann Glut */
    const t2 = gsap.timeline({ scrollTrigger: { trigger: '#messen', start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
    if (desk) {
      t2.fromTo('.k2__bild', { left: '0vw' }, { left: '34vw', duration: 0.12, ease: 'power3.inOut' }, 0)
        .fromTo('.k2__text', { xPercent: -100 }, { xPercent: 0, duration: 0.12, ease: 'power3.inOut' }, 0);
    } else {
      t2.fromTo('.k2__bild', { bottom: '0%' }, { bottom: '46%', duration: 0.12, ease: 'power3.inOut' }, 0)
        .fromTo('.k2__text', { yPercent: 100 }, { yPercent: 0, duration: 0.12, ease: 'power3.inOut' }, 0);
    }
    t2.fromTo('.k2__bild svg', { scale: 1 }, { scale: 1.12, duration: 1, ease: 'none' }, 0)
      .to('[data-schritt="1"]', { opacity: 1, x: 0, duration: 0.1 }, 0.12)
      .to('#mass-profil .mass-linie', { strokeDashoffset: 0, duration: 0.16, stagger: 0.04 }, 0.14)
      .to('#mass-profil .mass-tick', { strokeDashoffset: 0, duration: 0.05 }, 0.3)
      .to('#mass-profil .mass-text', { opacity: 1, duration: 0.05 }, 0.3)
      .to('[data-schritt="2"]', { opacity: 1, x: 0, duration: 0.1 }, 0.36)
      .to('#mass-winkel .mass-linie', { strokeDashoffset: 0, duration: 0.12 }, 0.37)
      .to('#mass-winkel .mass-tick', { strokeDashoffset: 0, duration: 0.05 }, 0.47)
      .to('#mass-winkel .mass-text', { opacity: 1, duration: 0.05 }, 0.47)
      .to('[data-schritt="3"]', { opacity: 1, x: 0, duration: 0.1 }, 0.54)
      .to('#mass-blech .mass-linie', { strokeDashoffset: 0, duration: 0.12 }, 0.55)
      .to('#mass-blech .mass-tick', { strokeDashoffset: 0, duration: 0.05 }, 0.65)
      .to('#mass-blech .mass-text', { opacity: 1, duration: 0.05 }, 0.65)
      .fromTo('.k2__glut', { opacity: 0, scale: 0.3, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1.8, duration: 0.14 }, 0.76)
      .to('.k2__dunkel', { opacity: 0.78, duration: 0.18 }, 0.78)
      .to('.bemassung', { opacity: 0.15, duration: 0.12 }, 0.84);

    /* K3 – aus dem Dunkel, Laufband, dann Strichzeichnung auf Kalkweiss */
    const t3 = gsap.timeline({ scrollTrigger: { trigger: '#naht', start: 'top -100%', end: 'bottom bottom', scrub: 0.6 } });
    t3.fromTo('.k3__bild', { yPercent: -3 }, { yPercent: 3, duration: 1, ease: 'none' }, 0)
      .fromTo('.k3__text', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.04)
      .fromTo('.laufband__reihe', { x: 0 }, { x: () => -($('.laufband__reihe').scrollWidth - window.innerWidth * 0.25), duration: 0.8, ease: 'none' }, 0)
      .to('.k3__strich .strich', { strokeDashoffset: 0, duration: 0.14, stagger: 0.03 }, 0.7)
      .to(['.k3__text', '.laufband'], { autoAlpha: 0, duration: 0.08 }, 0.8)
      .to('.k3__schleier', { opacity: 0, duration: 0.1 }, 0.82)
      .to('.k3__bild > :not(.k3__strich)', { opacity: 0, duration: 0.12 }, 0.84)
      .to('.k3__buehne', { backgroundColor: '#F2F3F1', duration: 0.12 }, 0.84);

    /* K4 – Karten gleiten seitlich (Desktop) */
    if (desk) {
      gsap.fromTo('.karten__reihe', { x: 0 }, {
        x: () => -Math.max(0, $('.karten__reihe').scrollWidth - window.innerWidth),
        ease: 'none',
        scrollTrigger: { trigger: '#auswahl', start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true }
      });
      // Tastatur: fokussierte Karte in den sichtbaren Bereich scrollen
      $$('.karte').forEach((k, i, alle) => k.addEventListener('focus', () => {
        const st = ST.getAll().find((s) => s.trigger === $('#auswahl'));
        if (!st) return;
        const y = st.start + (st.end - st.start) * (i / (alle.length - 1));
        if (Math.abs(window.scrollY - y) > 40) window.scrollTo({ top: y, behavior: 'auto' });
      }));
    }

    /* K5 – WOW: Zeichnung wird Bauwerk */
    const phasen = $$('.k5__phasen li');
    const t5 = gsap.timeline({
      scrollTrigger: {
        trigger: '#wintergarten', start: 'top top', end: 'bottom bottom', scrub: 0.8,
        onUpdate: (s) => {
          const p = s.progress;
          const ph = p < 0.3 ? 0 : p < 0.66 ? 1 : 2;
          phasen.forEach((li, i) => li.classList.toggle('ist-aktiv', i === ph));
        }
      }
    });
    t5.fromTo('.k5__push', { scale: 1, svgOrigin: '560 440' }, { scale: 1.08, svgOrigin: '560 440', duration: 1, ease: 'none' }, 0)
      .to('.k5__rahmen path', { strokeDashoffset: 0, duration: 0.05, stagger: { amount: 0.24 } }, 0.02)
      .to('.scheiben polygon', { opacity: 1, duration: 0.05, stagger: { amount: 0.32 } }, 0.3)
      .to('.k5__umgebung', { opacity: 1, duration: 0.12 }, 0.67)
      .to('.k5__rahmen', { opacity: 0.32, duration: 0.12 }, 0.7)
      .to('.k5__text', { autoAlpha: 0, duration: 0.06 }, 0.84)
      .to('.k5__phasen', { autoAlpha: 0, duration: 0.06 }, 0.84)
      .to('.k5__nacht', { opacity: 0.72, duration: 0.12 }, 0.85)
      .to('.k5__traufe path', { strokeDashoffset: 0, duration: 0.12, ease: 'power2.inOut' }, 0.86);

    /* K6 – Handlauf hakt an vier Hotspots ein, dann fährt das Rolltor hoch */
    const t6 = gsap.timeline({ scrollTrigger: { trigger: '#halle', start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
    const tor = $('.k6__rolltor');
    const torWert = { p: 0 };
    t6.fromTo('.k6__text', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.06 }, 0.02)
      .to('.k6__handlauf', { strokeDashoffset: 0, duration: 0.44, ease: 'none' }, 0.04)
      .to('.k6__lampe', { opacity: 0.7, duration: 0.1 }, 0.12);
    if (desk) {
      t6.fromTo('.k6__truck', { xPercent: 0, scale: 1.06 }, { xPercent: -3.5, scale: 1.06, duration: 0.7, ease: 'none' }, 0);
    }
    [0.1, 0.22, 0.32, 0.46].forEach((zeit, i) => {
      t6.to(`.hp-punkt[data-hp="${i + 1}"]`, { opacity: 1, duration: 0.03 }, zeit);
      if (desk) t6.to(`.etikett[data-hp="${i + 1}"]`, { opacity: 1, clipPath: 'inset(0 0% 0 0)', duration: 0.05 }, zeit + 0.01);
    });
    t6.to(torWert, {
      p: 1, duration: 0.26, ease: 'power2.inOut',
      onUpdate: () => {
        const x = torWert.p * 100;
        $('.k6__buehne').style.clipPath = `inset(0 0 ${x}% 0)`;
        tor.style.top = `calc(${100 - x}% - 16px)`;
      }
    }, 0.72);

    return () => {
      // Aufräumen bei Wechsel Desktop/Handy
      [portal, rahmen, text1, buehne1].forEach((el) => el.removeAttribute('style'));
      rohr.style.strokeDashoffset = '';
      $('.k6__buehne').style.clipPath = '';
      tor.style.top = '';
    };
  });

  mqMobil.addEventListener('change', () => { setzeFilmQuelle(); setzeAusschnitte(); setzeEtiketten(); ST.refresh(); });
  window.addEventListener('resize', setzeEtiketten);
  window.addEventListener('load', () => ST.refresh());
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => ST.refresh());
})();

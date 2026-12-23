/* =========================================================
   Portner Bau AG – Demo-Entwurf · main.js
   Richtschnur von der Bodenplatte bis zur Telefonnummer.
   ========================================================= */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduziert = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mqMobil = window.matchMedia('(max-width: 767px)');
  var hatGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var bewegt = hatGsap && !reduziert;

  if (hatGsap) { gsap.registerPlugin(ScrollTrigger); }
  if (bewegt) { root.classList.add('bewegt'); }

  /* ---------------------------------------------------------
     Daten: Fotogalerie der alten Seite (wörtlich, 53 Einträge)
     --------------------------------------------------------- */
  var MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  var KURZ = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
  var RUBRIKEN = [
    { key: 'umbau', name: 'Umbau / Anbau' },
    { key: 'neubau', name: 'Neubau' },
    { key: 'umgebung', name: 'Umgebung' },
    { key: 'kanal', name: 'Kanalisation' },
    { key: 'denkmal', name: 'Denkmalpflege' },
    { key: 'kunden', name: 'Kundenarbeiten' },
    { key: 'waerme', name: 'Wärmedämmung' }
  ];
  // [Bezeichnung, Monat (1-12), Jahr, Rubrik]
  var GALERIE = [
    ['Kellerausbau', 6, 2023, 'umbau'], ['Umbau Stöckli', 8, 2023, 'umbau'], ['Stützmauer', 11, 2023, 'umbau'],
    ['Heizungssanierung', 4, 2024, 'umbau'], ['Küchenumbau', 4, 2024, 'umbau'], ['Wohnungsumbau', 1, 2025, 'umbau'],
    ['Wohnungsumbau', 2, 2025, 'umbau'], ['Anbau', 3, 2025, 'umbau'], ['Eingang und Treppe', 12, 2025, 'umbau'],
    ['Neubau', 12, 2022, 'neubau'], ['Neubau', 2, 2023, 'neubau'], ['Neubau', 3, 2023, 'neubau'], ['Neubau', 4, 2023, 'neubau'],
    ['Bodenplatte', 10, 2023, 'neubau'], ['Carport', 1, 2024, 'neubau'], ['Carport', 2, 2024, 'neubau'], ['Carport', 6, 2024, 'neubau'],
    ['Laufhof', 8, 2025, 'neubau'],
    ['Inground Trampolin', 4, 2024, 'umgebung'], ['Umgebung', 4, 2024, 'umgebung'], ['Sitzplatz', 5, 2024, 'umgebung'],
    ['Vorplatz', 9, 2024, 'umgebung'], ['Sitzplatz', 3, 2025, 'umgebung'], ['Umgebung', 3, 2025, 'umgebung'],
    ['Vorplatz', 3, 2025, 'umgebung'], ['Umgebung', 5, 2025, 'umgebung'], ['Hauszugang', 6, 2025, 'umgebung'],
    ['Hauseinfahrt', 10, 2025, 'umgebung'],
    ['Schachtsanierung', 11, 2022, 'kanal'], ['Regenretention', 6, 2023, 'kanal'], ['Schachtsanierung', 7, 2025, 'kanal'],
    ['Schachtsanierung', 9, 2025, 'kanal'], ['Abwasserrohrbruch', 12, 2025, 'kanal'],
    ['Sanierung Waschraum', 9, 2024, 'denkmal'], ['Kaminhut', 11, 2024, 'denkmal'], ['Mauersanierung', 7, 2025, 'denkmal'],
    ['Stützmauer', 7, 2023, 'kunden'], ['Treppenanpassung', 7, 2023, 'kunden'], ['Hauseingang', 2, 2024, 'kunden'],
    ['Sanierung Plattenbelag', 6, 2024, 'kunden'], ['Rinne mit Belag', 10, 2024, 'kunden'], ['Sanierung Kellerputz', 1, 2025, 'kunden'],
    ['Hochwasserschutz', 4, 2025, 'kunden'], ['Sanierung Eingang und Mauersockel', 5, 2025, 'kunden'], ['Sanierung Riegmauer', 6, 2025, 'kunden'],
    ['Treppenreparatur', 7, 2025, 'kunden'], ['Heizungssanierung', 9, 2025, 'kunden'], ['Randabschluss', 9, 2025, 'kunden'],
    ['Mauerreparatur', 10, 2025, 'kunden'], ['Hochwasserschutz', 11, 2025, 'kunden'], ['Mauerreparatur', 12, 2025, 'kunden'],
    ['Innendämmung', 9, 2023, 'waerme'], ['Aussendämmung', 10, 2023, 'waerme']
  ];
  var RUBRIK_NAME = {};
  RUBRIKEN.forEach(function (r) { RUBRIK_NAME[r.key] = r.name; });

  /* ---------------------------------------------------------
     Hero-Film: Datei je Gerät einmal setzen, Autoplay absichern
     --------------------------------------------------------- */
  var film = $('#heroFilm');
  var filmKnopf = $('#filmknopf');
  function filmZustand(laeuft) {
    filmKnopf.setAttribute('data-zustand', laeuft ? 'laeuft' : 'pause');
    filmKnopf.setAttribute('aria-label', laeuft ? 'Film pausieren' : 'Film abspielen');
  }
  if (film) {
    film.muted = true;
    film.src = film.getAttribute(mqMobil.matches ? 'data-mobil' : 'data-desktop');
    film.addEventListener('playing', function () { film.classList.add('laeuft'); filmZustand(true); });
    film.addEventListener('pause', function () { filmZustand(false); });
    var p = film.play();
    if (p && p.catch) { p.catch(function () { filmZustand(false); }); }
    filmKnopf.addEventListener('click', function () {
      if (film.paused) { var q = film.play(); if (q && q.catch) { q.catch(function () {}); } }
      else { film.pause(); }
    });
    // Stromsparmodus: erstes Antippen startet den gesperrten Film
    document.addEventListener('touchstart', function einmal() {
      if (film.paused && filmKnopf.getAttribute('data-zustand') !== 'pause-nutzer') {
        var q = film.play(); if (q && q.catch) { q.catch(function () {}); }
      }
      document.removeEventListener('touchstart', einmal);
    }, { passive: true });
  }

  /* ---------------------------------------------------------
     Kopfzeile: schrumpft, Richtschnur + Libelle zeigt Fortschritt
     --------------------------------------------------------- */
  var kopf = $('#kopf');
  var libelleNav = $('.schnur__libelle');
  var rufleiste = $('#rufleiste');
  var anfrageSichtbar = false;
  var tick = false;
  function aufScroll() {
    tick = false;
    var y = window.scrollY || window.pageYOffset;
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    kopf.classList.toggle('ist-unterwegs', y > window.innerHeight * 0.6);
    libelleNav.style.setProperty('--fortschritt', Math.min(1, Math.max(0, y / max)).toFixed(4));
    var zeigen = y > window.innerHeight * 0.9 && !anfrageSichtbar;
    rufleiste.classList.toggle('ist-sichtbar', zeigen);
    rufleiste.setAttribute('aria-hidden', zeigen ? 'false' : 'true');
    $$('a', rufleiste).forEach(function (a) { a.tabIndex = zeigen ? 0 : -1; });
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(aufScroll); } }, { passive: true });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { anfrageSichtbar = e[0].isIntersecting; aufScroll(); }, { threshold: 0.12 }).observe($('#formular'));
  }
  aufScroll();

  /* ---------------------------------------------------------
     Vollbild-Menü
     --------------------------------------------------------- */
  var menue = $('#menue');
  var menueKnopf = $('#menueknopf');
  function menueSetzen(offen) {
    menueKnopf.setAttribute('aria-expanded', offen ? 'true' : 'false');
    $('.menueknopf__text', menueKnopf).textContent = offen ? 'Schliessen' : 'Menü';
    if (offen) {
      menue.hidden = false;
      requestAnimationFrame(function () { menue.classList.add('ist-offen'); });
      document.body.style.overflow = 'hidden';
      var erster = $('a', menue); if (erster) { setTimeout(function () { erster.focus({ preventScroll: true }); }, 300); }
    } else {
      menue.classList.remove('ist-offen');
      document.body.style.overflow = '';
      setTimeout(function () { if (!menue.classList.contains('ist-offen')) { menue.hidden = true; } }, 700);
    }
  }
  menueKnopf.addEventListener('click', function () { menueSetzen(menueKnopf.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menue).forEach(function (a) { a.addEventListener('click', function () { menueSetzen(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menueKnopf.getAttribute('aria-expanded') === 'true') { menueSetzen(false); menueKnopf.focus(); }
  });

  /* ---------------------------------------------------------
     Anliegen vorbelegen (+ URL zum Weitergeben)
     --------------------------------------------------------- */
  var anliegenFeld = $('#f-anliegen');
  function anliegenSetzen(text, params) {
    if (!text) { return; }
    if (!anliegenFeld.value.trim() || anliegenFeld.dataset.auto === '1') {
      anliegenFeld.value = text + ': ';
      anliegenFeld.dataset.auto = '1';
    }
    if (params && window.history && history.replaceState) {
      var url = new URL(window.location.href);
      url.search = '';
      Object.keys(params).forEach(function (k) { if (params[k]) { url.searchParams.set(k, params[k]); } });
      url.hash = 'anfrage';
      history.replaceState(null, '', url.toString());
    }
  }
  anliegenFeld.addEventListener('input', function () { anliegenFeld.dataset.auto = '0'; });
  $$('[data-anliegen]').forEach(function (a) {
    a.addEventListener('click', function () { anliegenSetzen(a.getAttribute('data-anliegen')); });
  });

  /* ---------------------------------------------------------
     K3 Spezialgebiet-Wähler
     --------------------------------------------------------- */
  var zeilen = $$('.waehler__zeile');
  var eigen = $('#eigenleistung');
  var gewaehlt = null;
  var maskenText = $('.wm-text');
  function waehlen(btn, scrollen) {
    var schon = btn && btn.getAttribute('aria-pressed') === 'true';
    zeilen.forEach(function (z) {
      var an = z === btn && !schon;
      z.setAttribute('aria-pressed', an ? 'true' : 'false');
      z.setAttribute('aria-expanded', an && z.parentNode.querySelector('.waehler__satz') ? 'true' : 'false');
      z.parentNode.classList.toggle('ist-offen', an);
    });
    gewaehlt = schon ? null : btn;
    if (maskenText) { maskenText.textContent = (gewaehlt ? gewaehlt.getAttribute('data-wort') : 'Umbau'); maskeAnpassen(); }
  }
  zeilen.forEach(function (z) {
    z.setAttribute('aria-pressed', 'false');
    z.addEventListener('click', function () { waehlen(z); });
  });
  function auswahlText() {
    var t = gewaehlt ? gewaehlt.getAttribute('data-label') : 'Bauvorhaben';
    if (eigen.checked) { t += ' – Eigenleistung gewünscht'; }
    return t;
  }
  $('#auswahlKnopf').addEventListener('click', function () {
    anliegenSetzen(auswahlText(), { vorhaben: gewaehlt ? gewaehlt.getAttribute('data-key') : '', eigen: eigen.checked ? '1' : '' });
  });

  // Vorbelegung aus der URL (?vorhaben=umbau-anbau&eigen=1)
  (function () {
    var q = new URLSearchParams(window.location.search);
    var v = q.get('vorhaben');
    var treffer = v && zeilen.filter(function (z) { return z.getAttribute('data-key') === v; })[0];
    if (q.get('eigen') === '1') { eigen.checked = true; }
    if (treffer) { waehlen(treffer); anliegenSetzen(auswahlText()); }
    var r = q.get('rubrik');
    if (r && RUBRIK_NAME[r]) { window.__startRubrik = r; anliegenSetzen('Ähnliches Vorhaben: ' + RUBRIK_NAME[r]); }
  })();

  /* SVG-Wortmaske (Übergang K3 → K4) passend skalieren */
  var maskeSvg = $('.k4__maske');
  function maskeAnpassen() {
    if (!maskeSvg || !maskenText || !bewegt) { return; }
    var b = $('.k4__buehne').getBoundingClientRect();
    if (!b.width) { return; }
    // Wort mittig über dem Foto (auf dem Handy nur obere Bildhälfte)
    var bild = $('.k4__bild').getBoundingClientRect();
    var mitte = Math.max(0, Math.min(b.height, bild.top - b.top + bild.height / 2));
    maskenText.setAttribute('y', mitte.toFixed(1));
    maskenText.setAttribute('font-size', '100');
    var w = 1;
    try { w = maskenText.getComputedTextLength() || 1; } catch (e) { w = 300; }
    var fs = Math.min(100 * (b.width * 0.86) / w, bild.height * 0.46);
    maskenText.setAttribute('font-size', fs.toFixed(1));
    gsap.set(maskeSvg, { transformOrigin: '50% ' + (mitte / b.height * 100).toFixed(2) + '%' });
  }

  /* ---------------------------------------------------------
     K5 Bautagebuch: Balken, Filter, Zeitachse
     --------------------------------------------------------- */
  var balkenListe = $('#balken');
  var filterBox = $('#filter');
  var filterMarke = $('.filter__marke');
  var schiene = $('#schiene');
  var aktiveRubrik = 'alle';

  var anzahl = {};
  GALERIE.forEach(function (g) { anzahl[g[3]] = (anzahl[g[3]] || 0) + 1; });
  var maxAnzahl = Math.max.apply(null, RUBRIKEN.map(function (r) { return anzahl[r.key]; }));

  RUBRIKEN.forEach(function (r) {
    var li = document.createElement('li');
    li.innerHTML = '<button type="button" class="balken__zeile" data-rubrik="' + r.key + '">' +
      '<span class="balken__name">' + r.name + '</span>' +
      '<span class="balken__bahn"><span class="balken__fuell" style="width:' + (anzahl[r.key] / maxAnzahl * 100).toFixed(2) + '%"></span></span>' +
      '<span class="balken__wert" data-wert="' + anzahl[r.key] + '">' + anzahl[r.key] + '</span></button>';
    balkenListe.appendChild(li);
  });

  var alleKnopf = document.createElement('button');
  alleKnopf.type = 'button'; alleKnopf.className = 'filter__knopf'; alleKnopf.dataset.rubrik = 'alle';
  alleKnopf.innerHTML = 'Alle<small>' + GALERIE.length + '</small>';
  filterBox.appendChild(alleKnopf);
  RUBRIKEN.forEach(function (r) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'filter__knopf'; b.dataset.rubrik = r.key;
    b.innerHTML = r.name + '<small>' + anzahl[r.key] + '</small>';
    filterBox.appendChild(b);
  });

  // Monate Nov 2022 – Dez 2025
  var nachMonat = {};
  GALERIE.forEach(function (g, i) {
    var k = g[2] * 12 + (g[1] - 1);
    (nachMonat[k] = nachMonat[k] || []).push({ name: g[0], m: g[1], j: g[2], r: g[3], id: i });
  });
  var start = 2022 * 12 + 10, ende = 2025 * 12 + 11, gefuellt = 0;
  for (var k = start; k <= ende; k++) {
    var jahr = Math.floor(k / 12), mon = k % 12, liste = nachMonat[k];
    var col = document.createElement('div');
    col.className = 'monat' + (liste ? ' monat--voll ' + (gefuellt++ % 2 ? 'monat--unten' : 'monat--oben') : '') + (mon === 0 || k === start ? ' monat--jahr' : '');
    var label = liste ? MONATE[mon] + ' ' + jahr : (mon === 0 ? String(jahr) : '');
    var html = '<div class="monat__tick"><span class="monat__label">' + (liste ? KURZ[mon] + ' ' + String(jahr).slice(2) : label) + '</span></div>';
    if (liste) {
      html += '<div class="monat__tafeln">' + liste.map(function (e) {
        return '<p class="tafel-eintrag" data-rubrik="' + e.r + '" data-id="' + e.id + '"><b>' + e.name + '</b><span>' + MONATE[e.m - 1] + ' ' + e.j + '</span></p>';
      }).join('') + '</div>';
    }
    col.innerHTML = html;
    if (liste) { col.setAttribute('aria-label', label); }
    schiene.appendChild(col);
  }

  function markeSetzen(btn, sofort) {
    if (!btn) { return; }
    var bb = btn.getBoundingClientRect(), fb = filterBox.getBoundingClientRect();
    if (sofort) { filterMarke.style.transition = 'none'; }
    filterMarke.style.width = bb.width + 'px';
    filterMarke.style.transform = 'translate(' + (bb.left - fb.left + filterBox.scrollLeft) + 'px,' + (bb.top - fb.top) + 'px)';
    if (sofort) { filterMarke.offsetWidth; filterMarke.style.transition = ''; }
  }

  function filtern(rubrik) {
    aktiveRubrik = rubrik;
    var tafeln = $$('.tafel-eintrag', schiene);
    var vorher = new Map();
    tafeln.forEach(function (t) { vorher.set(t, t.getBoundingClientRect()); });
    $$('.monat__tafeln', schiene).forEach(function (box) {
      var kinder = $$('.tafel-eintrag', box);
      kinder.sort(function (a, b) {
        var ta = rubrik === 'alle' || a.dataset.rubrik === rubrik ? 0 : 1;
        var tb = rubrik === 'alle' || b.dataset.rubrik === rubrik ? 0 : 1;
        return ta - tb || a.dataset.id - b.dataset.id;
      });
      if (box.parentNode.classList.contains('monat--oben')) { kinder.reverse(); }
      kinder.forEach(function (c) { box.appendChild(c); });
    });
    tafeln.forEach(function (t) {
      var trifft = rubrik !== 'alle' && t.dataset.rubrik === rubrik;
      t.classList.toggle('ist-treffer', trifft);
      t.classList.toggle('ist-aus', rubrik !== 'alle' && !trifft);
      var a = vorher.get(t), b = t.getBoundingClientRect();
      var dx = a.left - b.left, dy = a.top - b.top;
      if ((dx || dy) && !reduziert && t.animate) {
        t.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)' });
      }
    });
    $$('.filter__knopf', filterBox).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.rubrik === rubrik ? 'true' : 'false'); });
    $$('.balken__zeile', balkenListe).forEach(function (b) { b.classList.toggle('ist-aktiv', b.dataset.rubrik === rubrik); });
    markeSetzen($('.filter__knopf[data-rubrik="' + rubrik + '"]', filterBox));
  }
  filterBox.addEventListener('click', function (e) {
    var b = e.target.closest('.filter__knopf'); if (b) { filtern(b.dataset.rubrik); }
  });
  balkenListe.addEventListener('click', function (e) {
    var b = e.target.closest('.balken__zeile'); if (!b) { return; }
    filtern(aktiveRubrik === b.dataset.rubrik ? 'alle' : b.dataset.rubrik);
  });
  $('#aehnlichKnopf').addEventListener('click', function () {
    var t = aktiveRubrik === 'alle' ? 'Ähnliches Vorhaben wie im Bautagebuch' : 'Ähnliches Vorhaben: ' + RUBRIK_NAME[aktiveRubrik];
    anliegenSetzen(t, aktiveRubrik === 'alle' ? null : { rubrik: aktiveRubrik });
  });
  filtern(window.__startRubrik || 'alle');
  window.addEventListener('load', function () { markeSetzen($('.filter__knopf[aria-pressed="true"]', filterBox), true); });
  window.addEventListener('resize', function () { markeSetzen($('.filter__knopf[aria-pressed="true"]', filterBox), true); maskeAnpassen(); });

  /* ---------------------------------------------------------
     Formular: mailto-Rückfall, Knopf morpht zu „✓ Gesendet"
     --------------------------------------------------------- */
  var form = $('#formular');
  var sende = $('#sendeknopf');
  var hinweis = $('#formHinweis');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fehler = [];
    var name = $('#f-name'), mail = $('#f-mail'), tel = $('#f-tel');
    [name, mail, anliegenFeld].forEach(function (f) { f.parentNode.classList.remove('ist-fehler'); });
    if (!name.value.trim()) { fehler.push(name); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim())) { fehler.push(mail); }
    if (!anliegenFeld.value.trim()) { fehler.push(anliegenFeld); }
    if (fehler.length) {
      fehler.forEach(function (f) { f.parentNode.classList.add('ist-fehler'); });
      hinweis.textContent = 'Bitte Name, gültige E-Mail und Ihr Anliegen ausfüllen.';
      fehler[0].focus();
      return;
    }
    hinweis.textContent = '';
    var body = 'Name: ' + name.value.trim() + '\nTelefon: ' + (tel.value.trim() || '–') + '\nE-Mail: ' + mail.value.trim() + '\n\nAnliegen:\n' + anliegenFeld.value.trim();
    var href = 'mailto:info@portner-bau.ch?subject=' + encodeURIComponent('Anfrage über die Website – ' + name.value.trim()) + '&body=' + encodeURIComponent(body);
    sende.classList.add('ist-gesendet');
    sende.setAttribute('aria-label', 'Gesendet');
    hinweis.textContent = 'Danke! Ihr E-Mail-Programm öffnet sich mit der fertigen Nachricht.';
    setTimeout(function () { window.location.href = href; }, 650);
  });

  /* ---------------------------------------------------------
     Zeichen zerlegen (Letter roll)
     --------------------------------------------------------- */
  function zerlegen(el, mitFenster) {
    var t = el.textContent;
    el.setAttribute('aria-label', t);
    el.textContent = '';
    t.split('').forEach(function (c) {
      var s = document.createElement('span');
      s.className = 'zeichen'; s.textContent = c; s.setAttribute('aria-hidden', 'true');
      if (mitFenster) { var f = document.createElement('span'); f.className = 'fenster'; f.appendChild(s); el.appendChild(f); }
      else { el.appendChild(s); }
    });
    return $$('.zeichen', el);
  }

  /* ---------------------------------------------------------
     Bewegung (GSAP + ScrollTrigger)
     --------------------------------------------------------- */
  if (!bewegt) { return; }

  var mm = gsap.matchMedia();
  var vw = function () { return window.innerWidth; };

  /* K1 Rohbau: Film wird Passepartout, Richtschnur kippt zum Lot */
  (function () {
    var tl = gsap.timeline({ scrollTrigger: { trigger: '.k1__spur', start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
    tl.to('.k1__text', { y: -60, opacity: 0, ease: 'none', duration: 0.3 }, 0)
      .to('.k1__scroll, .filmknopf', { opacity: 0, duration: 0.15 }, 0)
      .to('.k1__film', { scale: 0.82, ease: 'power2.inOut', duration: 0.5 }, 0)
      .to('.k1__ecke', { opacity: 1, duration: 0.2 }, 0.2)
      .to('.k1__richtschnur', { scaleX: 1, ease: 'power2.out', duration: 0.42 }, 0.05)
      .set('.k1__richtschnur', { transformOrigin: '50% 50%' }, 0.55)
      .to('.k1__film', { yPercent: -125, ease: 'power2.in', duration: 0.42 }, 0.56)
      .to('.k1__buehne', { backgroundColor: '#E8E6E1', duration: 0.3 }, 0.68)
      .to('.k1__richtschnur', { top: '50%', rotation: 90, boxShadow: '0 0 0 rgba(0,0,0,0)', ease: 'power2.inOut', duration: 0.36 }, 0.62);
  })();

  /* K2 Der Plan: Zoom in die Wasserwaage, Blase rastet ein, Gelb füllt alles */
  (function () {
    var bild = $('.k2__bild'), box = $('.k2__box');
    function ziel() {
      var bb = bild.getBoundingClientRect(), xb = box.getBoundingClientRect();
      return { x: bb.width / 2 - (xb.left - bb.left + 0.558 * xb.width), y: bb.height / 2 - (xb.top - bb.top + 0.176 * xb.height) };
    }
    var stufe = function () { return mqMobil.matches ? 3.1 : 3.4; };
    var text = $('.k2__text');
    var tl = gsap.timeline({ scrollTrigger: { trigger: '.k2__spur', start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true,
      onLeave: function () { kopf.classList.add('hat-libelle'); } } });
    tl.fromTo('.k2__bild', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut', duration: 0.12 }, 0)
      .fromTo('.k2__lot', { scaleY: 1 }, { scaleY: 0, transformOrigin: 'bottom', duration: 0.08 }, 0.1)
      .fromTo(text, { autoAlpha: 0, x: function () { return mqMobil.matches ? 0 : -60; }, y: function () { return mqMobil.matches ? 60 : 0; } },
        { autoAlpha: 1, x: 0, y: 0, ease: 'power3.out', duration: 0.1 }, 0.08)
      .to(text, { autoAlpha: 0, x: function () { return mqMobil.matches ? 0 : -80; }, y: function () { return mqMobil.matches ? 80 : 0; }, ease: 'power2.in', duration: 0.08 }, 0.38)
      .fromTo('.k2__zoom', { x: 0, y: 0, scale: 1 }, { x: function () { return ziel().x; }, y: function () { return ziel().y; }, scale: stufe, ease: 'power2.inOut', duration: 0.42 }, 0.34)
      .to('.libelle__blase', { keyframes: [{ x: -26, duration: 0.3 }, { x: 20, duration: 0.3 }, { x: -10, duration: 0.2 }, { x: 4, duration: 0.12 }, { x: 0, duration: 0.08 }], ease: 'sine.inOut', duration: 0.32 }, 0.42)
      .fromTo('.k2__kreuz', { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, ease: 'back.out(1.6)', duration: 0.06 }, 0.75)
      .to('.k2__kreuz', { autoAlpha: 0, duration: 0.04 }, 0.86)
      .fromTo('.k2__gelb', { clipPath: 'circle(0% at 62% 50%)' }, { clipPath: 'circle(150% at 62% 50%)', ease: 'expo.in', duration: 0.16 }, 0.84);
  })();

  /* K3: Zeilen fahren aus der Maske, Abstand einer Mörtelfuge */
  gsap.from('.waehler li', { yPercent: 60, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06,
    scrollTrigger: { trigger: '.waehler', start: 'top 82%', once: true } });
  gsap.from('.k3__kopf > *', { y: 40, autoAlpha: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08,
    scrollTrigger: { trigger: '.k3', start: 'top 70%', once: true } });

  /* K4 Handwerk: Wort-Maske öffnet, Zoom-out von der Kelle, Steinreihen */
  (function () {
    var jahr = $('#jahrZahl'), zahl = { v: 2000 };
    var tl = gsap.timeline({ scrollTrigger: { trigger: '.k4__spur', start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true,
      onRefresh: maskeAnpassen } });
    tl.fromTo('.k4__maske', { scale: 1, autoAlpha: 1 }, { scale: 26, ease: 'power3.in', duration: 0.22 }, 0)
      .to('.k4__maske', { autoAlpha: 0, duration: 0.06 }, 0.17)
      .fromTo('.k4__foto', { scale: 1.6 }, { scale: 1, ease: 'power2.out', duration: 0.66 }, 0.04)
      .fromTo('.k4__text .kicker', { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: 'power3.out', duration: 0.08 }, 0.2)
      .fromTo('.k4__text .titel', { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: 'power3.out', duration: 0.08 }, 0.23)
      .from('.k4__mass', { autoAlpha: 0, x: 30, duration: 0.08 }, 0.26)
      .to(zahl, { v: 2015, roundProps: 'v', ease: 'power1.out', duration: 0.16, onUpdate: function () { jahr.textContent = zahl.v; } }, 0.28);
    $$('.stein').forEach(function (s, i) {
      var t0 = 0.32 + i * 0.12;
      tl.from(s, { y: 46, autoAlpha: 0, ease: 'power3.out', duration: 0.08 }, t0)
        .from($('.stein__fuge', s), { scaleX: 0, ease: 'power2.inOut', duration: 0.08 }, t0 + 0.02);
    });
    tl.from('.k4__text .knopf', { autoAlpha: 0, y: 20, duration: 0.06 }, 0.66)
      .to('.k4__fugelinie', { scaleX: 1, ease: 'power2.inOut', duration: 0.1 }, 0.8)
      .to('.k4__text, .k4__mass, .k4 .zaehler', { autoAlpha: 0, duration: 0.06 }, 0.88)
      .to('.k4__kalk', { opacity: 1, duration: 0.08 }, 0.9)
      .to('.k4__fugelinie', { backgroundColor: '#FFE100', duration: 0.02 }, 0.98);
    maskeAnpassen();
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(function () { maskeAnpassen(); ScrollTrigger.refresh(); }); }
  })();

  /* K5 Bautagebuch: Zähler, Balken, horizontale Fahrt (ab Tablet) */
  (function () {
    var z = $('.k5__zahl'), n = { v: 0 };
    gsap.to(n, { v: 53, roundProps: 'v', duration: 1.6, ease: 'power2.out', onUpdate: function () { z.textContent = n.v; },
      scrollTrigger: { trigger: '.k5__intro', start: 'top 75%', once: true } });
    gsap.from('.balken__fuell', { scaleX: 0, duration: 1.1, ease: 'expo.out', stagger: 0.07,
      scrollTrigger: { trigger: '.balken', start: 'top 85%', once: true } });
    $$('.balken__wert').forEach(function (w) {
      var o = { v: 0 }, ziel = +w.dataset.wert;
      gsap.to(o, { v: ziel, roundProps: 'v', duration: 1.1, ease: 'expo.out', onUpdate: function () { w.textContent = o.v; },
        scrollTrigger: { trigger: '.balken', start: 'top 85%', once: true } });
    });

    mm.add('(min-width: 768px)', function () {
      var spur = $('#tbSpur');
      var weite = function () { return Math.max(0, schiene.scrollWidth - vw()); };
      var hoehe = function () { spur.style.height = (window.innerHeight + weite()) + 'px'; };
      hoehe();
      ScrollTrigger.addEventListener('refreshInit', hoehe);
      var tw = gsap.to(schiene, { x: function () { return -weite(); }, ease: 'none',
        scrollTrigger: { trigger: spur, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true } });
      return function () { ScrollTrigger.removeEventListener('refreshInit', hoehe); spur.style.height = ''; tw.kill(); gsap.set(schiene, { x: 0 }); };
    });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('ist-da'); io.unobserve(e.target); } });
      }, { rootMargin: '0px -4% -6% 0px' });
      $$('.monat--voll').forEach(function (m) {
        $$('.tafel-eintrag', m).forEach(function (t, i) { t.style.transitionDelay = (i * 70) + 'ms'; });
        m.classList.add('wartet'); io.observe(m);
      });
    }
  })();

  /* K6 Ergebnis: Dachkante deckt auf, Schwenk, Etiketten, Dämmerung */
  (function () {
    var tl = gsap.timeline({ scrollTrigger: { trigger: '.k6__spur', start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
    tl.fromTo('.k6__bild', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut', duration: 0.16 }, 0)
      .fromTo('.k6__dachkante', { top: '0%' }, { top: '100%', ease: 'power2.inOut', duration: 0.16 }, 0)
      .to('.k6__dachkante', { autoAlpha: 0, duration: 0.03 }, 0.16)
      .fromTo('.k6__schwenk', { scale: 1.16, yPercent: 6 }, { scale: 1.16, yPercent: -6, ease: 'none', duration: 0.54 }, 0.1)
      .fromTo('.k6__text', { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: 'power3.out', duration: 0.1 }, 0.18)
      .to('.k6__text', { y: -30, autoAlpha: 0, ease: 'power2.in', duration: 0.07 }, 0.66)
      .to('.k6__daemmerung', { opacity: 1, ease: 'none', duration: 0.18 }, 0.68)
      .to('.k6__ort', { opacity: 1, ease: 'none', duration: 0.14 }, 0.84)
      .to('.k6 .zaehler', { color: 'rgba(255,255,255,.72)', duration: 0.1 }, 0.7);
  })();

  /* Etiketten im Haus-Foto: Linie zeichnet sich, Schild erscheint */
  (function () {
    var st = ScrollTrigger.getAll().filter(function (t) { return t.trigger && t.trigger.classList && t.trigger.classList.contains('k6__spur'); })[0];
    var tl = st && st.animation;
    if (!tl) { return; }
    $$('.etikett').forEach(function (e, i) {
      var t0 = 0.24 + i * 0.08;
      tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.03 }, t0)
        .fromTo($('i', e), { scaleY: 0 }, { scaleY: 1, ease: 'power2.out', duration: 0.06 }, t0)
        .fromTo($('span', e), { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.05 }, t0 + 0.04);
    });
  })();

  /* K7 Werkhof: Parallax, Route, Teamtafel, Hoflampe wird zur gelben Fläche */
  (function () {
    gsap.fromTo('.k7__parallax', { yPercent: -2 }, { yPercent: 3, ease: 'none',
      scrollTrigger: { trigger: '.k7', start: 'top top', end: 'bottom bottom', scrub: true } });
    $$('.tafel').forEach(function (t) {
      gsap.from(t, { y: 60, autoAlpha: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: t, start: 'top 85%', once: true } });
    });
    $$('.route__weg').forEach(function (p, i) {
      var l = p.getTotalLength();
      gsap.fromTo(p, { strokeDasharray: l, strokeDashoffset: l }, { strokeDashoffset: 0, duration: 1.2, delay: 0.3 + i * 0.25, ease: 'power2.inOut',
        scrollTrigger: { trigger: '.route', start: 'top 85%', once: true },
        onComplete: function () { p.style.strokeDasharray = '6 6'; p.style.strokeDashoffset = '0'; } });
    });
    gsap.from('.route__punkt', { scale: 0, transformOrigin: '50% 50%', duration: 0.5, ease: 'back.out(1.8)', stagger: 0.25,
      scrollTrigger: { trigger: '.route', start: 'top 85%', once: true } });
    $$('#team .team__name').forEach(function (n, i) {
      var z = zerlegen(n);
      gsap.from(z, { yPercent: 110, duration: 0.55, ease: 'back.out(1.4)', stagger: 0.025, delay: i * 0.08,
        scrollTrigger: { trigger: '#team', start: 'top 85%', once: true } });
    });
    var licht = $('.k7__licht');
    gsap.fromTo(licht, { scale: 1.2, opacity: 0.85 }, {
      scale: function () { return Math.hypot(vw(), window.innerHeight) / 6; }, opacity: 1, ease: 'power2.in',
      scrollTrigger: { trigger: '.k7__lampe', start: 'top 85%', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true } });
    gsap.fromTo('.k7__vorne', { autoAlpha: 1 }, { autoAlpha: 0, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: '.k7__lampe', start: 'top 60%', end: 'top 25%', scrub: true } });
    gsap.fromTo('.k7__zaehler', { autoAlpha: 1 }, { autoAlpha: 0, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: '.k7__lampe', start: 'top 60%', end: 'top 25%', scrub: true } });
  })();

  /* K8 Anfrage: Telefonnummer setzt sich Ziffer für Ziffer, Felder fahren ein */
  (function () {
    var z = zerlegen($('#ziffern'), true);
    gsap.from(z, { yPercent: 115, duration: 0.7, ease: 'back.out(1.5)', stagger: { each: 0.045, from: 'start' },
      scrollTrigger: { trigger: '.k8__nummer', start: 'top 88%', once: true } });
    gsap.from('.k8__strich path', { strokeDashoffset: 640, duration: 1.1, delay: 0.5, ease: 'power2.inOut',
      scrollTrigger: { trigger: '.k8__nummer', start: 'top 88%', once: true } });
    gsap.from('.formular .feld, .sendeknopf', { y: 24, autoAlpha: 0, duration: 0.6, ease: 'power3.out', stagger: 0.06,
      scrollTrigger: { trigger: '.formular', start: 'top 85%', once: true } });
    gsap.from('.fuss__schnur', { scaleX: 0, duration: 1.2, ease: 'power3.inOut',
      scrollTrigger: { trigger: '.fuss', start: 'top 90%', once: true } });
  })();

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();

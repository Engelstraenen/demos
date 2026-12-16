/* Zünd Kachelöfen & Cheminée – ruhige Interaktionen, kein Tracking */
(function () {
  'use strict';

  document.documentElement.classList.add('js'); /* falls Inline-Skript fehlt */

  var reduziert = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Wow-Moment: Hero setzt sich, Zeilen steigen gestaffelt auf */
  var hero = document.querySelector('.hero');
  if (hero) {
    var zeilen = hero.querySelectorAll('.hero__zeile');
    for (var i = 0; i < zeilen.length; i++) {
      zeilen[i].style.setProperty('--d', (120 + i * 80) + 'ms');
    }
    var start = function () {
      requestAnimationFrame(function () { hero.classList.add('ist-bereit'); });
    };
    var heroImg = hero.querySelector('img');
    if (heroImg && !heroImg.complete) {
      heroImg.addEventListener('load', start, { once: true });
      heroImg.addEventListener('error', start, { once: true });
      setTimeout(start, 1200); /* Sicherheitsnetz bei langsamem Netz */
    } else {
      start();
    }
  }

  /* Einblenden beim Scrollen, Stagger 60 ms unter Geschwistern */
  var elemente = document.querySelectorAll('.zeigen');
  var gruppen = new Map();
  elemente.forEach(function (el) {
    var p = el.parentElement;
    var n = gruppen.get(p) || 0;
    el.style.setProperty('--d', Math.min(n, 5) * 60 + 'ms');
    gruppen.set(p, n + 1);
  });

  if ('IntersectionObserver' in window && !reduziert) {
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('ist-sichtbar');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px 15% 0px', threshold: 0 });
    elemente.forEach(function (el) { io.observe(el); });
    /* Sicherheitsnetz: nach 1,5 s ist alles sichtbar – nie leere Flächen */
    var alleZeigen = function () {
      io.disconnect();
      elemente.forEach(function (el) { el.classList.add('ist-sichtbar'); });
    };
    if (document.readyState === 'complete') {
      setTimeout(alleZeigen, 1500);
    } else {
      window.addEventListener('load', function () { setTimeout(alleZeigen, 1500); }, { once: true });
    }
  } else {
    elemente.forEach(function (el) { el.classList.add('ist-sichtbar'); });
  }

  /* Kopfzeile: feine Linie nach dem Scrollen */
  var kopf = document.getElementById('kopf');
  if (kopf) {
    var tick = false;
    var pruefen = function () {
      kopf.classList.toggle('ist-gescrollt', window.scrollY > 8);
      tick = false;
    };
    window.addEventListener('scroll', function () {
      if (!tick) { tick = true; requestAnimationFrame(pruefen); }
    }, { passive: true });
    pruefen();
  }

  /* Kurz-Anfrage: bereitet nur eine E-Mail vor, sendet nichts */
  var form = document.getElementById('anfrage');
  if (form) {
    var fehler = document.getElementById('f-fehler');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var fName = document.getElementById('f-name');
      var fKontakt = document.getElementById('f-kontakt');
      var fAnliegen = document.getElementById('f-anliegen');
      var name = fName.value.trim();
      var kontakt = fKontakt.value.trim();
      var anliegen = fAnliegen.value.trim();
      var rueckruf = document.getElementById('f-rueckruf').checked;

      if (!name || !kontakt || !anliegen) {
        fehler.hidden = false;
        var leer = !name ? fName : (!kontakt ? fKontakt : fAnliegen);
        leer.focus();
        return;
      }
      fehler.hidden = true;

      var betreff = 'Anfrage über die Website' + (rueckruf ? ' – Bitte um Rückruf' : '');
      var text = 'Guten Tag Herr Zünd\n\n' + anliegen +
        '\n\nName: ' + name +
        '\nErreichbar unter: ' + kontakt +
        (rueckruf ? '\n\nBitte rufen Sie mich zurück, um einen Termin zu vereinbaren.' : '') +
        '\n\nFreundliche Grüsse\n' + name;

      window.location.href = 'mailto:info@zuend-cheminee.ch' +
        '?subject=' + encodeURIComponent(betreff) +
        '&body=' + encodeURIComponent(text);
    });
  }
})();

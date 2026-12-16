/* Glaserei Haselsteiner – Demo. Vanilla JS, kein Tracking. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduziert = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Kopfzeile: feine Glaskante nach dem Scrollen */
  var kopf = document.getElementById('kopf');
  if (kopf) {
    var setzeKopf = function () {
      kopf.classList.toggle('ist-gescrollt', window.scrollY > 8);
    };
    setzeKopf();
    window.addEventListener('scroll', setzeKopf, { passive: true });
  }

  /* Einblenden: Fade-up, Stagger 60 ms je Gruppe (max. 8 gestaffelt) */
  var elemente = Array.prototype.slice.call(document.querySelectorAll('.r'));

  var zeige = function (el) {
    el.classList.add('ist-sichtbar');
  };

  // Stagger-Verzögerung je Elterncontainer berechnen
  var zaehler = new Map();
  elemente.forEach(function (el) {
    var eltern = el.parentElement;
    var n = zaehler.get(eltern) || 0;
    zaehler.set(eltern, n + 1);
    if (!reduziert) {
      el.style.setProperty('--d', Math.min(n, 8) * 60 + 'ms');
    }
  });

  // Hero sofort zeigen (nicht vom Scrollen abhängig)
  var heroElemente = document.querySelectorAll('.hero .r');
  window.requestAnimationFrame(function () {
    Array.prototype.forEach.call(heroElemente, zeige);
  });

  if (!('IntersectionObserver' in window)) {
    elemente.forEach(zeige);
  } else {
    var beobachter = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (eintrag) {
        if (eintrag.isIntersecting) {
          zeige(eintrag.target);
          beobachter.unobserve(eintrag.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    elemente.forEach(function (el) {
      if (!el.closest('.hero')) {
        beobachter.observe(el);
      }
    });
  }

  /* Anfrageformular: bereitet nur eine E-Mail vor (mailto), sendet nichts */
  var formular = document.getElementById('anfrage');
  if (formular) {
    formular.addEventListener('submit', function (ereignis) {
      ereignis.preventDefault();

      var name = formular.elements.name;
      var kontakt = formular.elements.kontakt;
      var anliegen = formular.elements.anliegen;
      var rueckruf = formular.elements.rueckruf;
      var hinweis = document.getElementById('f-hinweis');
      var felder = [name, kontakt, anliegen];
      var erstesLeeres = null;

      felder.forEach(function (feld) {
        var leer = !feld.value.trim();
        feld.classList.toggle('fehler', leer);
        feld.setAttribute('aria-invalid', leer ? 'true' : 'false');
        if (leer && !erstesLeeres) {
          erstesLeeres = feld;
        }
      });

      if (erstesLeeres) {
        if (hinweis) {
          hinweis.textContent = 'Bitte füllen Sie alle drei Felder aus.';
        }
        erstesLeeres.focus();
        return;
      }

      var betreff = 'Anfrage über die Website' + (rueckruf && rueckruf.checked ? ' – Bitte um Rückruf' : '');
      var text =
        'Name: ' + name.value.trim() + '\n' +
        'Telefon oder E-Mail: ' + kontakt.value.trim() + '\n' +
        'Rückruf gewünscht: ' + (rueckruf && rueckruf.checked ? 'ja' : 'nein') + '\n\n' +
        'Anliegen:\n' + anliegen.value.trim() + '\n';

      if (hinweis) {
        hinweis.textContent = 'Ihr E-Mail-Programm öffnet sich. Bitte senden Sie die Nachricht dort ab.';
      }

      window.location.href =
        'mailto:office@glas-haselsteiner.at' +
        '?subject=' + encodeURIComponent(betreff) +
        '&body=' + encodeURIComponent(text);
    });
  }

  doc.classList.add('ist-bereit');
})();

/* Nuredini Maler – Demo-Entwurf. Vanilla JS, kein Tracking, keine Cookies. */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;

  /* Jahr in der Fusszeile */
  var jahr = doc.querySelector('[data-jahr]');
  if (jahr) { jahr.textContent = String(new Date().getFullYear()); }

  /* Kopfzeile: feine Linie nach dem ersten Scrollen */
  var kopf = doc.getElementById('kopf');
  if (kopf) {
    var setzeKopf = function () {
      kopf.classList.toggle('ist-gescrollt', window.scrollY > 8);
    };
    setzeKopf();
    window.addEventListener('scroll', setzeKopf, { passive: true });
  }

  /* Scroll-Einblendung: einmalig, nur opacity/transform (CSS) */
  var reveals = doc.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('ist-sichtbar');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0.01 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('ist-sichtbar'); });
  }

  /* Kurz-Anfrage: bereitet nur eine E-Mail vor (mailto), sendet nichts */
  var form = doc.getElementById('anfrage');
  if (form) {
    var fehler = doc.getElementById('anfrage-fehler');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = form.elements.namedItem('name');
      var kontakt = form.elements.namedItem('kontakt');
      var anliegen = form.elements.namedItem('anliegen');
      var felder = [name, kontakt, anliegen];
      var erstesLeeres = null;

      felder.forEach(function (f) {
        var leer = !f.value.trim();
        f.setAttribute('aria-invalid', leer ? 'true' : 'false');
        if (leer && !erstesLeeres) { erstesLeeres = f; }
      });

      if (erstesLeeres) {
        if (fehler) { fehler.hidden = false; }
        erstesLeeres.focus();
        return;
      }
      if (fehler) { fehler.hidden = true; }

      var wunschFeld = form.querySelector('input[name="wunsch"]:checked');
      var wunsch = wunschFeld ? wunschFeld.value : '';
      var betreff = 'Anfrage über die Website – ' + name.value.trim();
      var text =
        'Name: ' + name.value.trim() + '\n' +
        'Telefon oder E-Mail: ' + kontakt.value.trim() + '\n' +
        'Wunsch: ' + wunsch + '\n\n' +
        'Anliegen:\n' + anliegen.value.trim() + '\n';

      window.location.href = 'mailto:info@nuredinimaler.ch' +
        '?subject=' + encodeURIComponent(betreff) +
        '&body=' + encodeURIComponent(text);
    });
  }

  root.classList.add('js-bereit');
})();

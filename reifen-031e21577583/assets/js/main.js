/* Reifen Hagemann – ruhige Einblendungen + Kurz-Anfrage (mailto). Kein Tracking. */
(function () {
  'use strict';

  var ZIEL = 'webmaster@reifen-hagemann.de';

  /* Hero: Wow-Moment nach dem ersten Frame */
  var hero = document.querySelector('.hero');
  if (hero) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { hero.classList.add('ist-da'); });
    });
  }

  /* Einblenden beim Scrollen (einmalig) */
  var elemente = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('ist-da');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    elemente.forEach(function (el) { io.observe(el); });
  } else {
    elemente.forEach(function (el) { el.classList.add('ist-da'); });
  }

  /* Kurz-Anfrage: bereitet nur eine E-Mail vor, sendet nichts */
  var form = document.getElementById('anfrage');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = document.getElementById('f-name');
      var kontakt = document.getElementById('f-kontakt');
      var anliegen = document.getElementById('f-anliegen');
      var hinweis = document.getElementById('f-hinweis');
      var fehlt = null;

      [name, kontakt, anliegen].forEach(function (feld) {
        var leer = !feld.value.trim();
        feld.setAttribute('aria-invalid', leer ? 'true' : 'false');
        if (leer && !fehlt) { fehlt = feld; }
      });

      if (fehlt) {
        hinweis.textContent = 'Bitte füllen Sie Name, Telefon oder E-Mail und Ihr Anliegen aus.';
        fehlt.focus();
        return;
      }

      var wunschFeld = form.querySelector('input[name="wunsch"]:checked');
      var wunsch = wunschFeld ? wunschFeld.value : 'Rückruf';
      var betreff = 'Anfrage über die Website: ' + wunsch;
      var text =
        'Name: ' + name.value.trim() + '\n' +
        'Telefon oder E-Mail: ' + kontakt.value.trim() + '\n' +
        'Wunsch: ' + wunsch + '\n\n' +
        'Anliegen:\n' + anliegen.value.trim() + '\n';

      hinweis.textContent = 'Ihr E-Mail-Programm öffnet sich. Bitte prüfen und dort absenden.';
      window.location.href = 'mailto:' + ZIEL +
        '?subject=' + encodeURIComponent(betreff) +
        '&body=' + encodeURIComponent(text);
    });
  }
})();

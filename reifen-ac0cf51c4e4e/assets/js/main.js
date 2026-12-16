/* Reifen Köhrich – Demo. Kein Tracking, keine Cookies. data-conversion-Attribute sind nur vorbereitet. */
(function () {
  'use strict';

  var ZIEL_MAIL = 'reifen@koehrich.com';
  var STAGGER_MS = 60;

  /* Einblenden beim Scrollen (Stagger unter Geschwistern) */
  var elemente = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  function zeigeAlle() {
    elemente.forEach(function (el) { el.classList.add('ist-sichtbar'); });
  }

  if (!('IntersectionObserver' in window)) {
    zeigeAlle();
  } else {
    elemente.forEach(function (el) {
      var eltern = el.parentElement;
      if (!eltern) { return; }
      var geschwister = Array.prototype.filter.call(eltern.children, function (k) {
        return k.classList.contains('reveal');
      });
      var index = geschwister.indexOf(el);
      if (index > 0) {
        el.style.setProperty('--verz', Math.min(index, 5) * STAGGER_MS + 'ms');
      }
    });

    var beobachter = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (eintrag) {
        if (eintrag.isIntersecting) {
          eintrag.target.classList.add('ist-sichtbar');
          beobachter.unobserve(eintrag.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    elemente.forEach(function (el) { beobachter.observe(el); });
  }

  /* Kurzanfrage: bereitet nur eine E-Mail vor, sendet nichts */
  var formular = document.getElementById('anfrage');
  if (formular) {
    var fehler = document.getElementById('f-fehler');

    formular.addEventListener('submit', function (ereignis) {
      ereignis.preventDefault();

      var feldName = document.getElementById('f-name');
      var feldKontakt = document.getElementById('f-kontakt');
      var feldAnliegen = document.getElementById('f-anliegen');
      var name = feldName.value.trim();
      var kontakt = feldKontakt.value.trim();
      var anliegen = feldAnliegen.value.trim();
      var wunschFeld = formular.querySelector('input[name="wunsch"]:checked');
      var wunsch = wunschFeld ? wunschFeld.value : 'Rückruf';

      if (!name || !kontakt || !anliegen) {
        fehler.hidden = false;
        var leer = !name ? feldName : (!kontakt ? feldKontakt : feldAnliegen);
        leer.focus();
        return;
      }
      fehler.hidden = true;

      var betreff = 'Anfrage über die Website: ' + wunsch;
      var text = [
        'Guten Tag,',
        '',
        'mein Anliegen:',
        anliegen,
        '',
        'Gewünscht: ' + wunsch,
        'Name: ' + name,
        'Erreichbar unter: ' + kontakt,
        '',
        'Vielen Dank!'
      ].join('\n');

      window.location.href = 'mailto:' + ZIEL_MAIL +
        '?subject=' + encodeURIComponent(betreff) +
        '&body=' + encodeURIComponent(text);
    });
  }
})();

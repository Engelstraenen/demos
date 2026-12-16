/* Ritsch Möbelhandwerk – Demo-Entwurf PROJEKT EX
   Vanilla JS: Scroll-Einblendung, Kurzanfrage als mailto. Kein Tracking. */
(function () {
  'use strict';

  var STAGGER_MS = 60;

  /* Stagger: Geschwister in [data-stagger] bekommen versetzte Verzögerung */
  var gruppen = document.querySelectorAll('[data-stagger]');
  Array.prototype.forEach.call(gruppen, function (gruppe) {
    var kinder = gruppe.querySelectorAll('.r');
    Array.prototype.forEach.call(kinder, function (el, i) {
      el.style.transitionDelay = (i * STAGGER_MS) + 'ms';
    });
  });

  /* Einblenden beim Scrollen (einmalig) */
  var elemente = document.querySelectorAll('.r');
  if (!('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(elemente, function (el) { el.classList.add('sichtbar'); });
  } else {
    var beobachter = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (eintrag) {
        if (eintrag.isIntersecting) {
          eintrag.target.classList.add('sichtbar');
          beobachter.unobserve(eintrag.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    Array.prototype.forEach.call(elemente, function (el) { beobachter.observe(el); });
  }

  /* Kurzanfrage: bereitet nur eine E-Mail vor, sendet nichts */
  var formular = document.getElementById('anfrage');
  if (formular) {
    var fehler = document.getElementById('f-fehler');
    var feldName = document.getElementById('f-name');
    var feldKontakt = document.getElementById('f-kontakt');
    var feldAnliegen = document.getElementById('f-anliegen');
    formular.addEventListener('submit', function (ereignis) {
      ereignis.preventDefault();
      var name = feldName.value.trim();
      var kontakt = feldKontakt.value.trim();
      var anliegen = feldAnliegen.value.trim();
      var wunschFeld = formular.querySelector('input[name="wunsch"]:checked');
      var wunsch = wunschFeld ? wunschFeld.value : 'Bitte um Rückruf';

      if (!name || !kontakt || !anliegen) {
        fehler.hidden = false;
        var leer = !name ? feldName : (!kontakt ? feldKontakt : feldAnliegen);
        leer.focus();
        return;
      }
      fehler.hidden = true;

      var betreff = 'Anfrage über die Website: ' + wunsch;
      var text = 'Guten Tag,\n\n' + anliegen +
        '\n\n' + wunsch + '.' +
        '\n\nName: ' + name +
        '\nErreichbar unter: ' + kontakt +
        '\n\nVielen Dank!';
      window.location.href = 'mailto:office@ritschmoebel.at' +
        '?subject=' + encodeURIComponent(betreff) +
        '&body=' + encodeURIComponent(text);
    });
  }
})();

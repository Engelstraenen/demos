/* AFZ Berlin – ruhige Einblendungen, Kopfzeile, Kurz-Anfrage per mailto. Kein Tracking. */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  // Hero: Wow-Moment nach dem ersten Frame starten
  var hero = document.querySelector('.hero');
  if (hero) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { hero.classList.add('ist-da'); });
    });
  }

  // Kopfzeile bekommt Hintergrund nach dem Hero-Anfang
  var kopf = document.getElementById('kopf');
  function kopfPruefen() {
    if (!kopf) return;
    kopf.classList.toggle('ist-fest', window.scrollY > 40);
  }
  kopfPruefen();
  window.addEventListener('scroll', kopfPruefen, { passive: true });

  // Einblenden beim Scrollen, Stagger 60 ms je Geschwistergruppe
  var elemente = Array.prototype.slice.call(document.querySelectorAll('.zeige'));
  elemente.forEach(function (el) {
    var geschwister = el.parentElement ? el.parentElement.querySelectorAll(':scope > .zeige') : [];
    var index = Array.prototype.indexOf.call(geschwister, el);
    if (index > 0) el.style.setProperty('--verz', Math.min(index, 6) * 60 + 'ms');
  });

  if ('IntersectionObserver' in window) {
    var beobachter = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('ist-da');
          beobachter.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    elemente.forEach(function (el) { beobachter.observe(el); });
  } else {
    elemente.forEach(function (el) { el.classList.add('ist-da'); });
  }

  // Kurz-Anfrage: bereitet nur eine E-Mail vor, sendet nichts
  var form = document.getElementById('anfrage');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var fName = document.getElementById('f-name');
      var fKontakt = document.getElementById('f-kontakt');
      var fAnliegen = document.getElementById('f-anliegen');
      var name = fName.value.trim();
      var kontakt = fKontakt.value.trim();
      var anliegen = fAnliegen.value.trim();
      var wunschFeld = form.querySelector('input[name="wunsch"]:checked');
      var wunsch = wunschFeld ? wunschFeld.value : 'Rückruf';
      var fehler = document.getElementById('f-fehler');

      if (!name || !kontakt || !anliegen) {
        if (fehler) fehler.hidden = false;
        var leer = !name ? fName : (!kontakt ? fKontakt : fAnliegen);
        leer.focus();
        return;
      }
      if (fehler) fehler.hidden = true;

      var betreff = 'Anfrage über die Website: ' + wunsch;
      var text = 'Name: ' + name + '\n' +
        'Telefon/E-Mail: ' + kontakt + '\n' +
        'Wunsch: ' + wunsch + '\n\n' +
        'Anliegen:\n' + anliegen + '\n';
      window.location.href = 'mailto:info@afz-berlin.de?subject=' +
        encodeURIComponent(betreff) + '&body=' + encodeURIComponent(text);
    });
  }
})();

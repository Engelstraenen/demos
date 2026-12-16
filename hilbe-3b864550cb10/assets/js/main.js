/* Hilbe Installationen – Demo. Vanilla JS, kein Tracking. */
(function () {
  'use strict';

  var EMPFAENGER = 'stefan@hilbe-installationen.at';

  /* Wow-Moment: Hero einblenden, sobald das Hero-Bild da ist (spätestens nach 1,2 s). */
  var hero = document.querySelector('.hero');
  var heroImg = hero ? hero.querySelector('img') : null;
  var gestartet = false;
  function heroStart() {
    if (gestartet || !hero) return;
    gestartet = true;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { hero.classList.add('geladen'); });
    });
  }
  if (heroImg && !heroImg.complete) {
    heroImg.addEventListener('load', heroStart, { once: true });
    heroImg.addEventListener('error', heroStart, { once: true });
    setTimeout(heroStart, 1200);
  } else {
    heroStart();
  }

  /* Ruhiges Einblenden beim Scrollen, Stagger 60 ms je Gruppe. */
  var elemente = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var gruppen = new Map();
  elemente.forEach(function (el) {
    var eltern = el.parentElement;
    var liste = gruppen.get(eltern) || [];
    liste.push(el);
    gruppen.set(eltern, liste);
    el.style.setProperty('--verz', (liste.length - 1) * 60 + 'ms');
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('ist-sichtbar');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    elemente.forEach(function (el) { io.observe(el); });
  } else {
    elemente.forEach(function (el) { el.classList.add('ist-sichtbar'); });
  }

  /* Kurz-Anfrage: bereitet nur eine E-Mail vor (mailto), sendet nichts. */
  var form = document.getElementById('formular');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var feldName = document.getElementById('f-name');
      var feldKontakt = document.getElementById('f-kontakt');
      var feldAnliegen = document.getElementById('f-anliegen');
      var name = feldName.value.trim();
      var kontakt = feldKontakt.value.trim();
      var anliegen = feldAnliegen.value.trim();
      var rueckruf = document.getElementById('f-rueckruf').checked;
      var fehler = document.getElementById('f-fehler');

      if (!name || !kontakt || !anliegen) {
        fehler.hidden = false;
        var leer = !name ? feldName : (!kontakt ? feldKontakt : feldAnliegen);
        leer.focus();
        return;
      }
      fehler.hidden = true;

      var betreff = 'Anfrage über die Website' + (rueckruf ? ' – Bitte um Rückruf' : '');
      var text = 'Name: ' + name + '\n' +
        'Telefon oder E-Mail: ' + kontakt + '\n\n' +
        'Anliegen:\n' + anliegen + '\n\n' +
        (rueckruf ? 'Ich bitte um einen Rückruf zur Terminabstimmung.\n' : '');

      window.location.href = 'mailto:' + EMPFAENGER +
        '?subject=' + encodeURIComponent(betreff) +
        '&body=' + encodeURIComponent(text);
    });
  }
})();

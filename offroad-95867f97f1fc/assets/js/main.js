/* Offroad Manufaktur Hamburg – Demo-Entwurf PROJEKT EX. Kein Tracking, keine Cookies. */
(function () {
  'use strict';

  var doc = document;

  /* Wow-Moment: Hero einmalig einblenden */
  var hero = doc.querySelector('.hero');
  if (hero) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        hero.classList.add('is-in');
      });
    });
  }

  /* Aufsteigen beim Scrollen, Stagger 60 ms unter Geschwistern */
  var items = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));
  var groups = new Map();
  items.forEach(function (el) {
    var parent = el.parentElement;
    var idx = groups.get(parent) || 0;
    el.style.setProperty('--d', Math.min(idx, 4) * 60 + 'ms');
    groups.set(parent, idx + 1);
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Kurz-Anfrage: bereitet nur eine E-Mail vor, sendet nichts */
  var form = doc.getElementById('formular');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = doc.getElementById('f-name').value.trim();
      var kontakt = doc.getElementById('f-kontakt').value.trim();
      var anliegen = doc.getElementById('f-anliegen').value.trim();
      var rueckruf = doc.getElementById('f-rueckruf').checked;
      var fehler = doc.getElementById('f-fehler');

      if (!name || !kontakt || !anliegen) {
        fehler.hidden = false;
        var erstes = !name ? 'f-name' : (!kontakt ? 'f-kontakt' : 'f-anliegen');
        doc.getElementById(erstes).focus();
        return;
      }
      fehler.hidden = true;

      var betreff = 'Anfrage über die Website' + (rueckruf ? ' – Bitte um Rückruf' : '');
      var text = 'Name: ' + name + '\n' +
        'Telefon / E-Mail: ' + kontakt + '\n' +
        (rueckruf ? 'Bitte um Rückruf: ja\n' : '') +
        '\nAnliegen:\n' + anliegen + '\n';

      window.location.href = 'mailto:mail@offroad-manufaktur.com' +
        '?subject=' + encodeURIComponent(betreff) +
        '&body=' + encodeURIComponent(text);
    });
  }
})();

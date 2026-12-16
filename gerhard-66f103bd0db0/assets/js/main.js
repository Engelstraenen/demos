/* Kagerah Fahrzeugtechnik – Demo-Entwurf. Vanilla JS, kein Tracking. */
(function () {
  'use strict';

  /* 1) Scroll-Einblenden mit 60-ms-Staffel je Gruppe */
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  var groups = new Map();
  items.forEach(function (el) {
    var parent = el.parentElement;
    var n = groups.get(parent) || 0;
    el.style.setProperty('--i', String(Math.min(n, 5)));
    groups.set(parent, n + 1);
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('ist-da');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('ist-da'); });
  }

  /* 2) Feiertagsband nach dem 30.12.2026 ausblenden */
  var band = document.getElementById('feiertage');
  if (band && new Date() > new Date(2026, 11, 30, 23, 59, 59)) {
    band.hidden = true;
  }

  /* 3) Kurz-Anfrage: bereitet nur eine E-Mail vor (mailto:), sendet nichts */
  var form = document.getElementById('anfrage');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = form.elements.name.value.trim();
      var kontakt = form.elements.kontakt.value.trim();
      var anliegen = form.elements.anliegen.value.trim();
      var artFeld = form.querySelector('input[name="art"]:checked');
      var art = artFeld ? artFeld.value : 'Anfrage';
      var fehler = document.getElementById('f-fehler');

      if (!name || !kontakt || !anliegen) {
        fehler.hidden = false;
        var erstes = !name ? form.elements.name : (!kontakt ? form.elements.kontakt : form.elements.anliegen);
        erstes.focus();
        return;
      }
      fehler.hidden = true;

      var betreff = art + ' über die Website – ' + name;
      var text = 'Guten Tag,\n\n' +
        'ich wünsche: ' + art + '\n\n' +
        'Anliegen:\n' + anliegen + '\n\n' +
        'Name: ' + name + '\n' +
        'Erreichbar unter: ' + kontakt + '\n';

      window.location.href = 'mailto:info@kagerah.de' +
        '?subject=' + encodeURIComponent(betreff) +
        '&body=' + encodeURIComponent(text);
    });
  }
})();

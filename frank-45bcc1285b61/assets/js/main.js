/* Frank Wenzel Sanitärtechnik – Demo-Entwurf
   Vanilla JS: Scroll-Einblendung + mailto-Kurzanfrage. Kein Tracking, keine Cookies. */
(function () {
  'use strict';

  /* ---------- Scroll-Reveal (Stagger 60 ms je Gruppe) ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  function zeigen(el) { el.classList.add('ist-da'); }

  if (!('IntersectionObserver' in window)) {
    items.forEach(zeigen);
  } else {
    // Geschwister innerhalb desselben Elternelements leicht versetzt einblenden
    var gruppen = new Map();
    items.forEach(function (el) {
      var p = el.parentElement;
      var i = gruppen.get(p) || 0;
      el.style.setProperty('--d', Math.min(i, 4) * 60 + 'ms');
      gruppen.set(p, i + 1);
    });

    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) {
          zeigen(e.target);
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Kurz-Anfrage: bereitet nur eine E-Mail vor ---------- */
  var form = document.getElementById('anfrage');
  if (!form) return;

  var ZIEL = 'mail@frank-wenzel-gmbh.de';
  var hinweis = document.getElementById('f-hinweis');

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();

    var felder = ['f-name', 'f-kontakt', 'f-anliegen'].map(function (id) {
      return document.getElementById(id);
    });
    var erstesLeeres = null;

    felder.forEach(function (f) {
      var leer = !f.value.trim();
      f.setAttribute('aria-invalid', leer ? 'true' : 'false');
      if (leer && !erstesLeeres) erstesLeeres = f;
    });

    if (erstesLeeres) {
      hinweis.textContent = 'Bitte füllen Sie Name, Telefon oder E-Mail und Ihr Anliegen aus.';
      erstesLeeres.focus();
      return;
    }

    var name = felder[0].value.trim();
    var kontakt = felder[1].value.trim();
    var anliegen = felder[2].value.trim();
    var rueckruf = document.getElementById('f-rueckruf').checked;

    var betreff = 'Anfrage über die Website – ' + name;
    var text =
      'Name: ' + name + '\n' +
      'Telefon / E-Mail: ' + kontakt + '\n' +
      (rueckruf ? 'Bitte um Rückruf: ja\n' : '') +
      '\nAnliegen:\n' + anliegen + '\n';

    var url = 'mailto:' + ZIEL +
      '?subject=' + encodeURIComponent(betreff) +
      '&body=' + encodeURIComponent(text);

    hinweis.textContent = 'Ihr E-Mail-Programm öffnet sich mit der vorbereiteten Nachricht. Bitte dort auf „Senden“ klicken.';
    window.location.href = url;
  });
})();

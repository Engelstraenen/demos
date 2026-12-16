/* Carpoint – Demo. Vanilla JS, kein Tracking. */
(function () {
  'use strict';

  /* Ruhige Einblendung: Stagger 60 ms innerhalb einer Gruppe */
  var items = document.querySelectorAll('.reveal');
  var groups = new Map();
  items.forEach(function (el) {
    var parent = el.parentElement;
    var i = groups.get(parent) || 0;
    el.style.setProperty('--d', Math.min(i, 5) * 60 + 'ms');
    groups.set(parent, i + 1);
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Kurz-Anfrage: bereitet nur eine E-Mail vor (mailto), sendet nichts */
  var form = document.getElementById('anfrage');
  if (!form) return;
  var error = document.getElementById('f-error');
  var fields = ['f-name', 'f-kontakt', 'f-anliegen'].map(function (id) {
    return document.getElementById(id);
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var missing = false;
    fields.forEach(function (f) {
      var empty = !f.value.trim();
      f.setAttribute('aria-invalid', empty ? 'true' : 'false');
      if (empty) missing = true;
    });
    if (missing) {
      error.hidden = false;
      var first = fields.filter(function (f) { return !f.value.trim(); })[0];
      if (first) first.focus();
      return;
    }
    error.hidden = true;

    var rueckruf = document.getElementById('f-rueckruf').checked;
    var subject = 'Anfrage über die Website' + (rueckruf ? ' – Bitte um Rückruf' : '');
    var body =
      'Name: ' + fields[0].value.trim() + '\n' +
      'Telefon/E-Mail: ' + fields[1].value.trim() + '\n' +
      'Rückruf gewünscht: ' + (rueckruf ? 'ja' : 'nein') + '\n\n' +
      'Anliegen:\n' + fields[2].value.trim() + '\n';

    window.location.href = 'mailto:info@carpoint.co.at' +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);
  });
})();

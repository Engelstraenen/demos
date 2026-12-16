/* DALTEX Demo – ruhige Einblendungen + Anfrage per mailto. Kein Tracking, keine Cookies. */
(function () {
  'use strict';

  // Hero-Einblendung läuft rein per CSS (style.css, @keyframes rise).

  // Einblenden beim Scrollen (einmalig)
  var items = document.querySelectorAll('.reveal');
  var groups = ['.cards', '.facts', '.steps'];
  groups.forEach(function (sel) {
    var group = document.querySelector(sel);
    if (!group) return;
    var kids = group.querySelectorAll('.reveal');
    for (var k = 0; k < kids.length; k++) {
      kids[k].style.setProperty('--i', String(k));
    }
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
    for (var r = 0; r < items.length; r++) io.observe(items[r]);
  } else {
    for (var n = 0; n < items.length; n++) items[n].classList.add('is-in');
  }

  // Kurz-Anfrage: bereitet nur eine E-Mail vor, sendet nichts
  var form = document.getElementById('anfrage-form');
  if (form) {
    var errorBox = document.getElementById('form-error');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var fName = document.getElementById('f-name');
      var fKontakt = document.getElementById('f-kontakt');
      var fAnliegen = document.getElementById('f-anliegen');
      var name = fName.value.trim();
      var kontakt = fKontakt.value.trim();
      var anliegen = fAnliegen.value.trim();
      var rueckruf = document.getElementById('f-rueckruf').checked;

      if (!name || !kontakt || !anliegen) {
        errorBox.hidden = false;
        var firstEmpty = !name ? fName : (!kontakt ? fKontakt : fAnliegen);
        firstEmpty.focus();
        return;
      }
      errorBox.hidden = true;

      var subject = 'Anfrage über die Website' + (rueckruf ? ' – Bitte um Rückruf' : '');
      var body = 'Name: ' + name + '\n' +
        'Telefon/E-Mail: ' + kontakt + '\n' +
        (rueckruf ? 'Wunsch: Rückruf bzw. Abholtermin\n' : '') +
        '\nAnliegen:\n' + anliegen + '\n';

      window.location.href = 'mailto:info@daltex.de' +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);
    });
  }
})();

(function () {
  var bar = document.querySelector('.mobile-bar');
  var ziel = document.querySelector('.hero .cta-row');
  if (!bar || !ziel) return;
  function setzen() {
    var r = ziel.getBoundingClientRect();
    var mobil = window.matchMedia('(max-width: 959px)').matches;
    bar.classList.toggle('leiste-warten', mobil && r.bottom > 0);
  }
  setzen();
  window.addEventListener('scroll', setzen, { passive: true });
  window.addEventListener('resize', setzen);
})();

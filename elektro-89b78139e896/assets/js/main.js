/* Elektro Kirchmann – Demo-Entwurf PROJEKT EX
   Ruhige Einblendungen, Hero-Moment, Kurzanfrage per mailto.
   Kein Tracking, keine Cookies, nichts wird gesendet. */
(function () {
  'use strict';

  window.__ek = true;
  var root = document.documentElement;

  /* Hero: einmaliger Wow-Moment nach dem ersten Frame */
  var hero = document.querySelector('.hero');
  if (hero) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { hero.classList.add('ist-da'); });
    });
  }

  /* Einblenden beim Scrollen, einmalig */
  var items = document.querySelectorAll('[data-reveal]');
  function zeigeAlle() {
    for (var i = 0; i < items.length; i++) { items[i].classList.add('ist-da'); }
  }
  if (!('IntersectionObserver' in window)) {
    zeigeAlle();
  } else {
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('ist-da');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    for (var j = 0; j < items.length; j++) { io.observe(items[j]); }
  }
  /* Sicherheitsnetz: nichts bleibt unsichtbar */
  window.addEventListener('load', function () {
    setTimeout(function () {
      if (!root.classList.contains('js')) { return; }
      var rest = document.querySelectorAll('[data-reveal]:not(.ist-da)');
      for (var k = 0; k < rest.length; k++) {
        var r = rest[k].getBoundingClientRect();
        if (r.top < window.innerHeight) { rest[k].classList.add('ist-da'); }
      }
    }, 1200);
  });

  /* Kurzanfrage: bereitet nur eine E-Mail vor */
  var form = document.getElementById('anfrage');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var felder = ['f-name', 'f-kontakt', 'f-anliegen'];
      var erstesLeeres = null;
      felder.forEach(function (id) {
        var el = document.getElementById(id);
        var leer = !el.value.trim();
        el.setAttribute('aria-invalid', leer ? 'true' : 'false');
        if (leer && !erstesLeeres) { erstesLeeres = el; }
      });
      var hinweis = document.getElementById('f-hinweis');
      if (erstesLeeres) {
        hinweis.textContent = 'Bitte füllen Sie Name, Telefon oder E‑Mail und Ihr Anliegen aus.';
        erstesLeeres.focus();
        return;
      }
      var name = document.getElementById('f-name').value.trim();
      var kontakt = document.getElementById('f-kontakt').value.trim();
      var anliegen = document.getElementById('f-anliegen').value.trim();
      var rueckruf = document.getElementById('f-rueckruf').checked;

      var betreff = 'Anfrage über die Website' + (rueckruf ? ' – Bitte um Rückruf' : '');
      var text = 'Name: ' + name + '\n' +
        'Telefon oder E-Mail: ' + kontakt + '\n' +
        (rueckruf ? 'Bitte um Rückruf für einen Termin.\n' : '') +
        '\nAnliegen:\n' + anliegen + '\n';

      hinweis.textContent = 'Ihr E‑Mail‑Programm öffnet sich. Bitte senden Sie die Nachricht dort ab.';
      window.location.href = 'mailto:elektro@kirchmann.at' +
        '?subject=' + encodeURIComponent(betreff) +
        '&body=' + encodeURIComponent(text);
    });
  }
})();

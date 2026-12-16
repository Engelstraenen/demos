/* Lenkgeometrie-Center – ruhige Einblendungen, Achs-Grafik, Kurz-Anfrage (mailto). Kein Tracking. */
(function () {
  'use strict';

  var reduziert = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hatIO = 'IntersectionObserver' in window;

  /* Hero: einmalige Einblendung mit Stagger */
  var hero = document.querySelector('.hero');
  if (hero) {
    var teile = hero.querySelectorAll('.hero__teil');
    for (var h = 0; h < teile.length; h++) {
      teile[h].style.setProperty('--i', String(h + 1));
    }
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { hero.classList.add('ist-da'); });
    });
  }

  /* Stagger-Index je Geschwistergruppe (max. 5 Stufen) */
  var rv = document.querySelectorAll('.rv');
  for (var r = 0; r < rv.length; r++) {
    var el = rv[r];
    var idx = 0;
    var vor = el.previousElementSibling;
    while (vor) {
      if (vor.classList.contains('rv')) { idx++; }
      vor = vor.previousElementSibling;
    }
    el.style.setProperty('--i', String(Math.min(idx, 5)));
  }

  function zeigeAlles() {
    for (var i = 0; i < rv.length; i++) { rv[i].classList.add('ist-da'); }
  }

  if (!hatIO) {
    zeigeAlles();
  } else {
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('ist-da');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0 });
    for (var j = 0; j < rv.length; j++) { io.observe(rv[j]); }
  }

  /* Wow-Moment: Räder richten sich aus (einmalig) */
  var grafik = document.querySelector('.geo__grafik');
  if (grafik) {
    if (reduziert || !hatIO) {
      grafik.classList.add('ist-aus');
    } else {
      var ioAchse = new IntersectionObserver(function (eintraege) {
        eintraege.forEach(function (e) {
          if (e.isIntersecting) {
            grafik.classList.add('ist-aus');
            ioAchse.disconnect();
          }
        });
      }, { threshold: 0.6 });
      ioAchse.observe(grafik);
    }
  }

  /* Kurz-Anfrage: bereitet nur eine E-Mail vor, sendet nichts */
  var form = document.getElementById('anfrage');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var felder = ['f-name', 'f-kontakt', 'f-anliegen'];
      var erstesLeeres = null;
      felder.forEach(function (id) {
        var f = document.getElementById(id);
        var leer = !f.value.trim();
        f.setAttribute('aria-invalid', leer ? 'true' : 'false');
        if (leer && !erstesLeeres) { erstesLeeres = f; }
      });
      var hinweis = document.getElementById('formular-hinweis');
      if (erstesLeeres) {
        hinweis.textContent = 'Bitte füllen Sie Name, Telefon oder E-Mail und Ihr Anliegen aus.';
        erstesLeeres.focus();
        return;
      }
      var wunschFeld = form.querySelector('input[name="wunsch"]:checked');
      var wunsch = wunschFeld ? wunschFeld.value : 'Termin';
      var name = document.getElementById('f-name').value.trim();
      var kontakt = document.getElementById('f-kontakt').value.trim();
      var anliegen = document.getElementById('f-anliegen').value.trim();
      var betreff = 'Anfrage (' + wunsch + ') – ' + name;
      var text = 'Guten Tag\n\n' + anliegen +
        '\n\nIch wünsche: ' + wunsch +
        '\nName: ' + name +
        '\nErreichbar unter: ' + kontakt +
        '\n\nFreundliche Grüsse\n' + name;
      hinweis.textContent = 'Ihr E-Mail-Programm öffnet sich. Bitte senden Sie die vorbereitete Nachricht dort ab.';
      window.location.href = 'mailto:info@lenkgeometrie-center.ch?subject=' +
        encodeURIComponent(betreff) + '&body=' + encodeURIComponent(text);
    });
  }
})();

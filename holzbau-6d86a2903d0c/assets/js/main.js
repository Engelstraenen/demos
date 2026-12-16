/* Fetz Holzbau – Demo-Entwurf PROJEKT EX. Vanilla JS, kein Tracking. */
(function () {
  'use strict';

  var root = document.documentElement;
  var STAGGER = 60;

  /* 1) Wow-Moment: Hero-Ankunft (gestaffelte Zeilen) */
  var hero = document.querySelector('.hero');
  if (hero) {
    var lines = hero.querySelectorAll('.hero-line');
    for (var i = 0; i < lines.length; i++) {
      lines[i].style.transitionDelay = (120 + i * STAGGER) + 'ms';
    }
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { hero.classList.add('is-in'); });
    });
  }

  /* 2) Ruhiges Einblenden beim Scrollen, Stagger je Gruppe */
  var reveals = document.querySelectorAll('.reveal');
  var groups = new Map();
  for (var r = 0; r < reveals.length; r++) {
    var el = reveals[r];
    var parent = el.parentElement;
    var idx = groups.get(parent) || 0;
    el.style.setProperty('--d', Math.min(idx, 5) * STAGGER + 'ms');
    groups.set(parent, idx + 1);
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    for (var k = 0; k < reveals.length; k++) io.observe(reveals[k]);
  } else {
    for (var m = 0; m < reveals.length; m++) reveals[m].classList.add('is-in');
  }

  /* Sicherheitsnetz: nach 3 s alles sichtbar, falls etwas nicht ausgelöst hat */
  window.addEventListener('load', function () {
    window.setTimeout(function () {
      if (hero) hero.classList.add('is-in');
    }, 3000);
  });

  /* 3) Kurz-Anfrage: bereitet nur eine E-Mail vor (mailto), sendet nichts */
  var form = document.getElementById('anfrage');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = form.elements.name;
      var kontakt = form.elements.kontakt;
      var anliegen = form.elements.anliegen;
      var hint = document.getElementById('form-hint');
      var fields = [name, kontakt, anliegen];
      var firstInvalid = null;

      fields.forEach(function (f) {
        var ok = f.value.trim().length > 0;
        f.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok && !firstInvalid) firstInvalid = f;
      });

      if (firstInvalid) {
        if (hint) hint.textContent = 'Bitte füllen Sie Name, Telefon oder E-Mail und Ihr Anliegen aus.';
        firstInvalid.focus();
        return;
      }

      var wunschEl = form.querySelector('input[name="wunsch"]:checked');
      var wunsch = wunschEl ? wunschEl.value : 'Rückruf';
      var subject = 'Anfrage über die Website – ' + wunsch;
      var body =
        'Name: ' + name.value.trim() + '\n' +
        'Telefon oder E-Mail: ' + kontakt.value.trim() + '\n' +
        'Wunsch: ' + wunsch + '\n\n' +
        'Anliegen:\n' + anliegen.value.trim() + '\n';

      if (hint) hint.textContent = 'Ihr E-Mail-Programm öffnet sich. Bitte prüfen und selbst absenden.';
      window.location.href = 'mailto:info@fetz-holzbau.at?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }

  root.classList.add('js-ready');

  // Kontaktleiste mobil erst zeigen, wenn der Hero aus dem Blick ist.
  (function () {
    var bar = document.querySelector('.mobile-bar');
    var hero = document.querySelector('.hero');
    if (!bar || !hero) return;
    function update() {
      var sichtbar = hero.getBoundingClientRect().bottom <= window.innerHeight * 0.5;
      bar.classList.toggle('is-visible', sichtbar);
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  })();
})();

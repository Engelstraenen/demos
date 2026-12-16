/* AOR Hamburg – Demo. Vanilla JS, kein Tracking, keine Cookies. */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1) Ruhiges Einblenden mit 60 ms Stagger je Gruppe */
  var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var groups = new Map();
  items.forEach(function (el) {
    var parent = el.parentElement;
    var i = groups.get(parent) || 0;
    if (!reduce) { el.style.setProperty('--d', Math.min(i, 6) * 60 + 'ms'); }
    groups.set(parent, i + 1);
  });

  function show(el) { el.classList.add('is-in'); }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          show(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(show);
  }

  /* 1b) Mobile Schnellkontakt-Leiste erst zeigen, wenn der Hero (mit eigenen Knöpfen) verlassen ist */
  var mbar = document.querySelector('.mbar');
  var hero = document.querySelector('.hero');
  if (mbar && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      mbar.classList.toggle('is-on', !entries[0].isIntersecting);
    }, { threshold: 0 }).observe(hero);
  } else if (mbar) {
    mbar.classList.add('is-on');
  }

  /* 2) Wow-Moment: der Kratzer über „Reparieren“ verschwindet */
  var scratch = document.querySelector('.scratch');
  if (scratch && !reduce) {
    window.setTimeout(function () { scratch.classList.add('healed'); }, 1100);
  }

  /* 3) Kurz-Anfrage: bereitet nur eine E-Mail vor (mailto), sendet nichts */
  var form = document.getElementById('anfrage');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name.value.trim();
      var kontakt = form.elements.kontakt.value.trim();
      var anliegen = form.elements.anliegen.value.trim();
      var wunschEl = form.querySelector('input[name="wunsch"]:checked');
      var wunsch = wunschEl ? wunschEl.value : '';
      var err = document.getElementById('f-error');

      if (!name || !kontakt || !anliegen) {
        if (err) { err.hidden = false; }
        var first = !name ? form.elements.name : (!kontakt ? form.elements.kontakt : form.elements.anliegen);
        first.focus();
        return;
      }
      if (err) { err.hidden = true; }

      var subject = 'Anfrage über die Website – ' + name;
      var body = 'Name / Firma: ' + name + '\n' +
        'Telefon oder E-Mail: ' + kontakt + '\n' +
        'Wunsch: ' + wunsch + '\n\n' +
        'Anliegen:\n' + anliegen + '\n\n' +
        '(Fotos vom Schaden gern anhängen.)';

      window.location.href = 'mailto:info@aor-hamburg.de?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }
})();

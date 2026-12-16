/* Glaserei Mayrhofer – Demo. Vanilla JS, kein Tracking, keine Cookies. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- Stagger-Index je Geschwistergruppe (max. 5 Stufen) --- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  reveals.forEach(function (el) {
    var parent = el.parentElement;
    if (!parent) return;
    var siblings = Array.prototype.filter.call(parent.children, function (c) {
      return c.classList.contains('reveal');
    });
    var i = siblings.indexOf(el);
    el.style.setProperty('--i', String(Math.min(i, 5)));
  });

  /* --- Einblenden beim Scrollen --- */
  function showAll() {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  if (!('IntersectionObserver' in window)) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* --- Wow-Moment: Hero-Foto setzt sich, Lichtreflex zieht einmal durch --- */
  var hero = document.querySelector('.hero');
  if (hero) {
    var start = function () {
      window.requestAnimationFrame(function () { hero.classList.add('is-ready'); });
    };
    var heroImg = hero.querySelector('.hero-img');
    if (reduce || !heroImg || heroImg.complete) {
      start();
    } else {
      heroImg.addEventListener('load', start, { once: true });
      heroImg.addEventListener('error', start, { once: true });
    }
  }

  /* --- Kurz-Anfrage: bereitet nur eine E-Mail vor, sendet nichts --- */
  var form = document.getElementById('anfrage');
  if (form) {
    var errorBox = document.getElementById('f-error');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = form.elements.namedItem('name').value.trim();
      var kontakt = form.elements.namedItem('kontakt').value.trim();
      var anliegen = form.elements.namedItem('anliegen').value.trim();
      var rueckruf = form.elements.namedItem('rueckruf').checked;

      if (!name || !kontakt || !anliegen) {
        errorBox.hidden = false;
        var firstEmpty = !name ? 'f-name' : (!kontakt ? 'f-kontakt' : 'f-anliegen');
        document.getElementById(firstEmpty).focus();
        return;
      }
      errorBox.hidden = true;

      var subject = 'Anfrage über die Website' + (rueckruf ? ' – Bitte um Rückruf' : '');
      var body = [
        'Name: ' + name,
        'Telefon / E-Mail: ' + kontakt,
        'Rückruf / Termin gewünscht: ' + (rueckruf ? 'ja' : 'nein'),
        '',
        'Anliegen:',
        anliegen
      ].join('\r\n');

      window.location.href = 'mailto:office@glaserei-mayrhofer.at' +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);
    });
  }

  /* Messpunkte sind nur als data-conversion vorbereitet – bewusst kein Tracking-Code. */
  doc.setAttribute('data-ready', '');
})();

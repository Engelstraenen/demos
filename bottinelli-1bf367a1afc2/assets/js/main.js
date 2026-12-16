/* Bottinelli Sculpt – Demo-Entwurf PROJEKT EX. Kein Tracking, keine Cookies. */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  /* Wow-Moment: Hero setzt sich (einmalig) */
  var hero = document.querySelector('.hero');
  if (hero) {
    var heroImg = hero.querySelector('img');
    var start = function () {
      window.requestAnimationFrame(function () { hero.classList.add('is-ready'); });
    };
    if (heroImg && !heroImg.complete) {
      heroImg.addEventListener('load', start, { once: true });
      heroImg.addEventListener('error', start, { once: true });
      window.setTimeout(start, 1200); /* Sicherheitsnetz bei langsamem Netz */
    } else {
      start();
    }
  }

  /* Einblenden beim Scrollen, Stagger 60 ms unter Geschwistern */
  var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var STAGGER = 60;

  items.forEach(function (el) {
    var parent = el.parentElement;
    var siblings = Array.prototype.filter.call(parent.children, function (c) {
      return c.classList.contains('reveal');
    });
    var index = siblings.indexOf(el);
    el.style.setProperty('--d', Math.min(index, 6) * STAGGER + 'ms');
  });

  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* Kurzanfrage: bereitet nur eine E-Mail vor, sendet nichts */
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
      var antwortEl = form.querySelector('input[name="antwort"]:checked');
      var antwort = antwortEl ? antwortEl.value : 'Rückruf';

      if (!name || !kontakt || !anliegen) {
        errorBox.hidden = false;
        var firstEmpty = !name ? fName : (!kontakt ? fKontakt : fAnliegen);
        firstEmpty.focus();
        return;
      }
      errorBox.hidden = true;

      var subject = 'Anfrage über die Website – ' + name;
      var body = 'Name: ' + name + '\n' +
        'Telefon oder E-Mail: ' + kontakt + '\n' +
        'Gewünschte Antwort: ' + antwort + '\n\n' +
        'Anliegen:\n' + anliegen + '\n';
      window.location.href = 'mailto:info@bottinellisculpt.ch' +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);
    });
  }
})();

/* Kontaktleiste mobil erst zeigen, wenn der Hero aus dem Blick ist. */
(function () {
  var bar = document.querySelector('.mobilebar');
  var hero = document.querySelector('.hero');
  if (!bar || !hero) return;
  function update() {
    var vorbei = hero.getBoundingClientRect().bottom <= window.innerHeight * 0.5;
    bar.classList.toggle('leiste-warten', !vorbei);
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

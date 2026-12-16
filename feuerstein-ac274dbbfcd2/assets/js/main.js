/* Feuerstein Innenausbau – Demo. Kein Tracking, keine Cookies. */
(function () {
  'use strict';

  var root = document.documentElement;
  var STAGGER = 60; // ms

  // 1) Einblenden beim Scrollen (opacity + translateY, einmalig)
  var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && items.length) {
    root.classList.add('js');

    // Stagger innerhalb gleicher Gruppen (Geschwister mit .reveal)
    items.forEach(function (el) {
      var geschwister = Array.prototype.filter.call(el.parentNode.children, function (k) {
        return k.classList.contains('reveal');
      });
      var index = geschwister.indexOf(el);
      if (index > 0) {
        el.style.setProperty('--verz', Math.min(index, 5) * STAGGER + 'ms');
      }
    });

    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('sichtbar');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    items.forEach(function (el) { io.observe(el); });
  }

  // 2) Mobile Leiste erst einblenden, wenn der Hero (mit eigenem Anruf-Knopf) verlassen ist.
  //    Ohne JS/IntersectionObserver bleibt die Leiste einfach immer sichtbar.
  var leiste = document.getElementById('leiste');
  var hero = document.querySelector('.hero');
  if (leiste && hero && 'IntersectionObserver' in window) {
    leiste.classList.add('wartet');
    new IntersectionObserver(function (eintraege) {
      var imHero = eintraege[0].isIntersecting;
      leiste.classList.toggle('wartet', imHero);
    }, { rootMargin: '0px 0px -35% 0px', threshold: 0 }).observe(hero);
  }

  // 3) Kurz-Anfrage: bereitet nur eine E-Mail vor (mailto), sendet nichts
  var form = document.getElementById('formular');
  if (form) {
    var fehler = document.getElementById('f-fehler');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = form.elements['Name'].value.trim();
      var kontakt = form.elements['Kontakt'].value.trim();
      var anliegen = form.elements['Anliegen'].value.trim();
      var wahl = form.querySelector('input[name="Rueckmeldung"]:checked');
      var rueck = wahl ? wahl.value : '';

      if (!name || !kontakt || !anliegen) {
        fehler.hidden = false;
        var leer = !name ? 'f-name' : (!kontakt ? 'f-kontakt' : 'f-anliegen');
        document.getElementById(leer).focus();
        return;
      }
      fehler.hidden = true;

      var betreff = 'Anfrage über die Website – ' + name;
      var text = [
        'Guten Tag,',
        '',
        anliegen,
        '',
        'Gewünschte Rückmeldung: ' + rueck,
        'Name: ' + name,
        'Erreichbar unter: ' + kontakt,
        '',
        'Vielen Dank.'
      ].join('\n');

      window.location.href = 'mailto:info@feuerstein-innenausbau.at' +
        '?subject=' + encodeURIComponent(betreff) +
        '&body=' + encodeURIComponent(text);
    });
  }
})();

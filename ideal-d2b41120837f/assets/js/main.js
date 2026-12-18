/* Idéal Pneu Saint-Égrève – Bewegung & Formular */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduziert = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Jahr im Fuß */
  var jahr = document.getElementById('jahr');
  if (jahr) jahr.textContent = String(new Date().getFullYear());

  /* Öffnungsstatus (Heure de Paris) */
  var status = document.getElementById('status');
  var statusText = document.getElementById('status-text');
  if (status && statusText) {
    try {
      var teile = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      }).formatToParts(new Date());
      var wert = function (typ) { for (var k = 0; k < teile.length; k++) if (teile[k].type === typ) return teile[k].value; return ''; };
      var tage = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 0 };
      var tag = tage[wert('weekday')];
      var min = parseInt(wert('hour'), 10) * 60 + parseInt(wert('minute'), 10);
      var plan = function (t) {
        if (t >= 1 && t <= 5) return [[510, 750], [810, 1110]];
        if (t === 6) return [[510, 750]];
        return [];
      };
      var zeit = function (m) { var h = Math.floor(m / 60), r = m % 60; return h + 'h' + (r ? (r < 10 ? '0' : '') + r : ''); };
      var heute = plan(tag), text = '', offen = false;
      for (var j = 0; j < heute.length; j++) {
        if (min >= heute[j][0] && min < heute[j][1]) { offen = true; text = 'Ouvert · jusqu’à ' + zeit(heute[j][1]); break; }
        if (min < heute[j][0]) { text = 'Fermé · ouvre à ' + zeit(heute[j][0]); break; }
      }
      if (!text) {
        var namen = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
        for (var d = 1; d <= 7; d++) {
          var t2 = (tag + d) % 7, p = plan(t2);
          if (p.length) { text = 'Fermé · ouvre ' + (d === 1 ? 'demain' : namen[t2]) + ' ' + zeit(p[0][0]); break; }
        }
      }
      statusText.textContent = text;
      if (offen) status.classList.add('offen');
    } catch (e) { /* Rückfall: statische Zeiten bleiben stehen */ }
  }

  /* Kopf: Nummernknopf erst nach dem Hero (im ersten Bildschirm steht die Nummer nur einmal) */
  var kopf = document.getElementById('kopf');
  var hero = document.querySelector('.hero');
  if (kopf && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) {
      kopf.classList.toggle('nach-hero', !e[0].isIntersecting);
    }, { rootMargin: '-120px 0px 0px 0px', threshold: 0 }).observe(hero);
  } else if (kopf) {
    kopf.classList.add('nach-hero');
  }

  /* Menü (Tablet/Handy), nur auf Knopfdruck */
  var menuKnopf = document.querySelector('.kopf__menu');
  if (kopf && menuKnopf) {
    var setzen = function (auf) {
      kopf.classList.toggle('offen', auf);
      menuKnopf.setAttribute('aria-expanded', auf ? 'true' : 'false');
      menuKnopf.textContent = auf ? 'Fermer' : 'Menu';
    };
    menuKnopf.addEventListener('click', function () { setzen(!kopf.classList.contains('offen')); });
    Array.prototype.forEach.call(document.querySelectorAll('.kopf__nav a'), function (a) {
      a.addEventListener('click', function () { setzen(false); });
    });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') setzen(false); });
  }

  /* Dezente Einblendung beim Scrollen */
  var elemente = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (reduziert || !('IntersectionObserver' in window)) {
    elemente.forEach(function (el) { el.classList.add('sichtbar'); });
  } else {
    var beobachter = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('sichtbar');
          beobachter.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    elemente.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 60 + 'ms';
      beobachter.observe(el);
    });
  }

  /* Rückfall für Faden + Felgendrehung ohne animation-timeline */
  var hatTimeline = window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()');
  if (!hatTimeline && !reduziert) {
    var spur = document.querySelector('.faden__linie');
    var felge = document.querySelector('.felge');
    var wartet = false;
    var aktualisieren = function () {
      wartet = false;
      var max = root.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (spur) spur.style.setProperty('--fortschritt', p.toFixed(4));
      if (felge) {
        var r = felge.getBoundingClientRect();
        var t = (window.innerHeight - r.top) / (window.innerHeight + r.height);
        t = Math.min(1, Math.max(0, t));
        felge.style.setProperty('--dreh', (-90 + t * 270).toFixed(1) + 'deg');
      }
    };
    window.addEventListener('scroll', function () {
      if (!wartet) { wartet = true; requestAnimationFrame(aktualisieren); }
    }, { passive: true });
    window.addEventListener('resize', aktualisieren);
    aktualisieren();
  }

  /* Formular: öffnet E-Mail-Programm mit vorbereitetem Text */
  var form = document.getElementById('formular');
  var hinweis = document.getElementById('formular-hinweis');
  if (form) {
    form.addEventListener('submit', function (ev) {
      if (!form.checkValidity()) return;
      ev.preventDefault();
      var d = new FormData(form);
      var text =
        'Nom : ' + (d.get('nom') || '') + '\n' +
        'Téléphone : ' + (d.get('telephone') || '') + '\n' +
        'E-mail : ' + (d.get('email') || '') + '\n\n' +
        (d.get('demande') || '');
      var ziel = 'mailto:contact@idealpneu.fr' +
        '?subject=' + encodeURIComponent('Demande – Idéal Pneu Saint-Égrève') +
        '&body=' + encodeURIComponent(text);
      window.location.href = ziel;
      if (hinweis) {
        hinweis.textContent = 'Votre messagerie s’ouvre. Rien ne se passe ? Appelez-nous au 04 38 75 00 88.';
      }
    });
  }
})();

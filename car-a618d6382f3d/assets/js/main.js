/* Car Service Zehlendorf – Demo. Vanilla JS, kein Tracking. */
(function () {
  'use strict';

  var EMAIL = 'info@car-service-zehlendorf.de';
  var doc = document;

  /* Jahr in der Fußzeile */
  var jahr = doc.getElementById('jahr');
  if (jahr) { jahr.textContent = String(new Date().getFullYear()); }

  /* Hero: Wow-Moment beim Laden */
  var hero = doc.querySelector('.hero');
  if (hero) {
    var start = function () {
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () { hero.classList.add('ist-bereit'); });
      });
    };
    var heroImg = hero.querySelector('img');
    if (heroImg && !heroImg.complete) {
      heroImg.addEventListener('load', start, { once: true });
      heroImg.addEventListener('error', start, { once: true });
      window.setTimeout(start, 900);
    } else {
      start();
    }
  }

  var hatIO = 'IntersectionObserver' in window;

  /* Header-Linie nach dem Scrollen – per Beobachter statt scrollY (kein erzwungenes Layout) */
  var kopf = doc.getElementById('kopf');
  var marke = doc.getElementById('oben-marke');
  if (kopf && marke && hatIO) {
    new IntersectionObserver(function (e) {
      kopf.classList.toggle('ist-gescrollt', !e[0].isIntersecting);
    }).observe(marke);
  }

  /* Mobile Leiste: erst zeigen, wenn die Hero-Knöpfe nach oben aus dem Bild sind */
  var leiste = doc.querySelector('.leiste');
  var heroAktion = doc.querySelector('.hero__aktion');
  if (leiste) {
    if (heroAktion && hatIO) {
      new IntersectionObserver(function (e) {
        var vorbei = !e[0].isIntersecting && e[0].boundingClientRect.top < 0;
        leiste.classList.toggle('ist-aktiv', vorbei);
      }, { rootMargin: '-68px 0px 0px 0px' }).observe(heroAktion);
    } else {
      leiste.classList.add('ist-aktiv');
    }
  }

  /* Einblenden beim Scrollen (Stagger per CSS) */
  var reveals = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));

  if (hatIO) {
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('ist-sichtbar');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('ist-sichtbar'); });
  }

  /* Formular: Schnellauswahl + mailto vorbereiten (sendet nichts) */
  var form = doc.getElementById('anfrage');
  if (!form) { return; }
  var feldName = doc.getElementById('f-name');
  var feldKontakt = doc.getElementById('f-kontakt');
  var feldAnliegen = doc.getElementById('f-anliegen');
  var fehler = doc.getElementById('f-fehler');
  var chips = Array.prototype.slice.call(form.querySelectorAll('.chip'));

  var setzeChip = function (wert) {
    chips.forEach(function (c) {
      c.setAttribute('aria-pressed', c.getAttribute('data-chip') === wert ? 'true' : 'false');
    });
  };
  chips.forEach(function (c) {
    c.setAttribute('aria-pressed', 'false');
    c.addEventListener('click', function () {
      var wert = c.getAttribute('data-chip');
      var aktiv = c.getAttribute('aria-pressed') === 'true';
      setzeChip(aktiv ? '' : wert);
      if (!aktiv && feldAnliegen.value.indexOf(wert) === -1) {
        feldAnliegen.value = feldAnliegen.value.trim() ? wert + ': ' + feldAnliegen.value.trim() : wert + ': ';
      }
      feldAnliegen.focus();
    });
  });

  /* Links mit data-anliegen (z. B. „Termin anfragen“ im Hero) wählen den Chip vor */
  Array.prototype.forEach.call(doc.querySelectorAll('a[data-anliegen]'), function (a) {
    a.addEventListener('click', function () {
      var wert = a.getAttribute('data-anliegen');
      setzeChip(wert);
      if (!feldAnliegen.value.trim()) { feldAnliegen.value = wert + ': '; }
    });
  });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var felder = [feldName, feldKontakt, feldAnliegen];
    var ok = true;
    felder.forEach(function (f) {
      var leer = !f.value.trim();
      f.setAttribute('aria-invalid', leer ? 'true' : 'false');
      if (leer) { ok = false; }
    });
    fehler.hidden = ok;
    if (!ok) {
      for (var i = 0; i < felder.length; i++) {
        if (!felder[i].value.trim()) { felder[i].focus(); break; }
      }
      return;
    }
    var betreff = 'Anfrage über die Website – ' + feldName.value.trim();
    var text = 'Name: ' + feldName.value.trim() + '\n' +
      'Telefon oder E-Mail: ' + feldKontakt.value.trim() + '\n\n' +
      'Anliegen:\n' + feldAnliegen.value.trim() + '\n';
    window.location.href = 'mailto:' + EMAIL +
      '?subject=' + encodeURIComponent(betreff) +
      '&body=' + encodeURIComponent(text);
  });
})();

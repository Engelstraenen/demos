/* WePeK CNC-Technik – Demo-Entwurf PROJEKT EX. Vanilla JS, kein Tracking. */
(function () {
  'use strict';

  var doc = document;
  var reduziert = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Kopfzeile: über dem Hero transparent, danach fest und hell */
  var kopf = doc.querySelector('[data-kopf]');
  var hero = doc.querySelector('.hero');
  if (kopf && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) {
      kopf.classList.toggle('ist-fest', !e[0].isIntersecting);
    }, { rootMargin: '-72px 0px 0px 0px' }).observe(hero);
  } else if (kopf) {
    kopf.classList.add('ist-fest');
  }

  /* Menü (Handy/Tablet) */
  var burger = doc.querySelector('[data-burger]');
  var nav = doc.getElementById('nav');
  function menu(offen) {
    if (!burger || !nav) return;
    burger.setAttribute('aria-expanded', offen ? 'true' : 'false');
    nav.classList.toggle('ist-offen', offen);
    doc.body.classList.toggle('nav-offen', offen);
  }
  if (burger && nav) {
    burger.addEventListener('click', function () {
      menu(burger.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (ev) {
      if (ev.target.closest('a')) menu(false);
    });
    doc.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && nav.classList.contains('ist-offen')) { menu(false); burger.focus(); }
    });
    window.matchMedia('(min-width: 1120px)').addEventListener('change', function (m) { if (m.matches) menu(false); });
  }

  /* Alles Weitere erst, wenn der Browser Luft hat (kurze Haupt-Thread-Aufgaben) */
  var spaeter = window.requestIdleCallback
    ? function (f) { window.requestIdleCallback(f, { timeout: 1200 }); }
    : function (f) { setTimeout(f, 200); };
  spaeter(rest);

  function rest() {
  /* Einblenden mit Stagger je Gruppe */
  doc.querySelectorAll('[data-gruppe]').forEach(function (g) {
    g.querySelectorAll('[data-reveal]').forEach(function (el, i) { el.style.setProperty('--i', i); });
  });
  var reveals = doc.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('ist-da'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('ist-da'); });
  }

  /* Maschinenpark: Verfahrwege zeichnen + Maschine hervorheben */
  var plan = doc.querySelector('[data-plan]');
  if (plan) {
    if ('IntersectionObserver' in window && !reduziert) {
      var po = new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) { plan.classList.add('ist-sichtbar'); po.disconnect(); }
      }, { threshold: 0.35 });
      po.observe(plan);
    } else {
      plan.classList.add('ist-sichtbar');
    }

    var knoepfe = plan.querySelectorAll('.m');
    var markiert = plan.querySelectorAll('rect[data-m], text[data-m]');
    var STANDARD = 'dmf200';
    var gewaehlt = STANDARD;
    function zeige(key) {
      knoepfe.forEach(function (k) {
        var an = k.getAttribute('data-m') === key;
        k.classList.toggle('ist-aktiv', an);
        k.setAttribute('aria-pressed', an ? 'true' : 'false');
      });
      markiert.forEach(function (r) { r.classList.toggle('ist-aktiv', r.getAttribute('data-m') === key); });
      var aktiv = plan.querySelector('[data-plan-aktiv]');
      var quelle = plan.querySelector('text[data-m="' + key + '"]');
      if (aktiv && quelle) aktiv.textContent = quelle.textContent;
    }
    knoepfe.forEach(function (k) {
      var key = k.getAttribute('data-m');
      k.addEventListener('click', function () { gewaehlt = key; zeige(key); });
      k.addEventListener('focus', function () { zeige(key); });
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        k.addEventListener('mouseenter', function () { zeige(key); });
      }
    });
    plan.querySelector('.plan__liste').addEventListener('mouseleave', function () {
      if (!plan.contains(doc.activeElement)) zeige(gewaehlt);
    });
    zeige(STANDARD);
  }

  /* HyperFrames-Schleife: erst kurz vor Sichtbarkeit laden, bei reduzierter Bewegung nur Poster */
  doc.querySelectorAll('[data-lazy-video]').forEach(function (v) {
    if (reduziert || !('IntersectionObserver' in window)) return;
    var geladen = false;
    var vo = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) {
        if (!geladen) {
          v.querySelectorAll('source[data-src]').forEach(function (s) { s.src = s.getAttribute('data-src'); });
          v.load();
          geladen = true;
        }
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      } else if (geladen) {
        v.pause();
      }
    }, { rootMargin: '200px 0px', threshold: 0 });
    vo.observe(v);
  });

  /* Kurz-Anfrage: bereitet nur eine E-Mail vor, sendet nichts */
  var form = doc.querySelector('[data-formular]');
  if (form) {
    var info = form.querySelector('[data-formular-info]');
    var infoText = info ? info.textContent : '';
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = form.elements['Name'];
      var kontakt = form.elements['Kontakt'];
      var anliegen = form.elements['Anliegen'];
      var fehlt = [name, kontakt, anliegen].filter(function (f) {
        var leer = !f.value.trim();
        f.setAttribute('aria-invalid', leer ? 'true' : 'false');
        return leer;
      });
      if (fehlt.length) {
        if (info) { info.textContent = 'Bitte füllen Sie alle drei Felder aus.'; info.classList.add('ist-fehler'); }
        fehlt[0].focus();
        return;
      }
      if (info) { info.textContent = infoText; info.classList.remove('ist-fehler'); }
      var rueckruf = form.querySelector('[data-rueckruf]').checked;
      var betreff = 'Anfrage über die Website' + (rueckruf ? ' – Rückruf erbeten' : '');
      var text = 'Name: ' + name.value.trim() + '\n' +
        'Telefon/E-Mail: ' + kontakt.value.trim() + '\n' +
        (rueckruf ? 'Bitte um Rückruf.\n' : '') +
        '\n' + anliegen.value.trim() + '\n';
      window.location.href = 'mailto:info@wepek.de?subject=' + encodeURIComponent(betreff) + '&body=' + encodeURIComponent(text);
    });
  }
  }
})();

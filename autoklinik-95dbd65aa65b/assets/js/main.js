/* Autoklinik Lichtenberg – kleine, ruhige Interaktionen. Kein Tracking. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* Kopfzeile: über dem Hero transparent, danach hell */
  var head = document.getElementById('kopf');
  var hero = document.getElementById('top');
  if (head && hero && hasIO) {
    new IntersectionObserver(function (entries) {
      head.classList.toggle('is-solid', !entries[0].isIntersecting);
    }, { rootMargin: '-72px 0px 0px 0px' }).observe(hero);
  } else if (head) {
    head.classList.add('is-solid');
  }

  /* Menü (mobil) */
  var menu = document.getElementById('menu');
  var openBtn = document.querySelector('.burger');
  var closeBtn = document.querySelector('.menu-close');
  function setMenu(open) {
    if (!menu || !openBtn) return;
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(function () { menu.classList.add('is-open'); });
      document.body.style.overflow = 'hidden';
      openBtn.setAttribute('aria-expanded', 'true');
      if (closeBtn) closeBtn.focus();
    } else {
      menu.classList.remove('is-open');
      document.body.style.overflow = '';
      openBtn.setAttribute('aria-expanded', 'false');
      window.setTimeout(function () { menu.hidden = true; }, reduce ? 0 : 300);
    }
  }
  if (openBtn) openBtn.addEventListener('click', function () { setMenu(true); });
  if (closeBtn) closeBtn.addEventListener('click', function () { setMenu(false); openBtn.focus(); });
  if (menu) {
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu && !menu.hidden) { setMenu(false); openBtn.focus(); }
  });

  /* Einblenden beim Scrollen, Stagger 60 ms je Gruppe */
  var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (!hasIO) {
    items.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (en) { return en.isIntersecting; });
      batch.forEach(function (en, i) {
        var el = en.target;
        el.style.transitionDelay = reduce ? '0ms' : Math.min(i * 60, 240) + 'ms';
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px 15% 0px', threshold: 0 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* Lackfächer: der eine Wow-Moment, fächert einmal auf */
  var fan = document.getElementById('fan');
  if (fan) {
    if (reduce || !hasIO) {
      fan.classList.add('is-open');
    } else {
      var fo = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          fan.classList.add('is-open');
          fo.disconnect();
        }
      }, { threshold: 0.45 });
      fo.observe(fan.parentNode);
    }
  }

  /* Standort-Video: erst kurz vor Sichtbarkeit laden, bei reduzierter Bewegung nur Poster */
  var vids = document.querySelectorAll('video.lazy-video');
  Array.prototype.forEach.call(vids, function (v) {
    if (reduce || !hasIO) return;
    var loaded = false;
    new IntersectionObserver(function (entries) {
      var en = entries[0];
      if (en.isIntersecting) {
        if (!loaded) { v.src = v.getAttribute('data-src'); loaded = true; }
        var p = v.play();
        if (p && p.catch) p.catch(function () { /* Autoplay blockiert: Poster bleibt stehen */ });
      } else if (loaded) {
        v.pause();
      }
    }, { rootMargin: '200px 0px' }).observe(v);
  });

  /* Kurz-Anfrage: bereitet nur eine E-Mail vor, sendet nichts */
  var form = document.getElementById('anfrage');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.querySelector('#f-name');
      var kontakt = form.querySelector('#f-kontakt');
      var anliegen = form.querySelector('#f-anliegen');
      var rueckruf = form.querySelector('#f-rueckruf');
      var hint = document.getElementById('form-hinweis');
      var missing = [name, kontakt, anliegen].filter(function (f) { return !f.value.trim(); });
      [name, kontakt, anliegen].forEach(function (f) { f.setAttribute('aria-invalid', f.value.trim() ? 'false' : 'true'); });
      if (missing.length) {
        if (hint) hint.textContent = 'Bitte füllen Sie Name, Telefon oder E-Mail und Ihr Anliegen aus.';
        missing[0].focus();
        return;
      }
      var subject = (rueckruf && rueckruf.checked ? 'Rückrufbitte: ' : 'Anfrage: ') + name.value.trim();
      var body = 'Name: ' + name.value.trim() + '\n' +
        'Telefon oder E-Mail: ' + kontakt.value.trim() + '\n' +
        'Rückruf gewünscht: ' + (rueckruf && rueckruf.checked ? 'ja' : 'nein') + '\n\n' +
        'Anliegen:\n' + anliegen.value.trim() + '\n';
      if (hint) hint.textContent = 'Ihr E-Mail-Programm öffnet sich mit der fertigen Nachricht. Bitte dort auf Senden tippen.';
      window.location.href = 'mailto:service@autoklinik-lichtenberg.de?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }
})();

(function () {
  'use strict';

  var root = document.documentElement;
  var reduziert = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Menü (Handy) */
  var knopf = document.querySelector('.kopf__menu');
  var menu = document.getElementById('menu');
  if (knopf && menu) {
    var setze = function (offen) {
      knopf.setAttribute('aria-expanded', String(offen));
      menu.classList.toggle('ist-offen', offen);
    };
    knopf.addEventListener('click', function () {
      setze(knopf.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setze(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setze(false);
    });
  }

  /* Kopf-Linie beim Scrollen + Faden-Rückfall */
  var kopf = document.querySelector('.kopf');
  var faden = document.querySelector('.hilo span');
  var cssTimeline = window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()');
  var tick = false;
  function aufScroll() {
    tick = false;
    var y = window.scrollY || window.pageYOffset;
    if (kopf) kopf.classList.toggle('ist-gescrollt', y > 8);
    if (faden && !cssTimeline && !reduziert) {
      var max = root.scrollHeight - window.innerHeight;
      faden.style.setProperty('--p', max > 0 ? Math.min(1, y / max).toFixed(4) : '0');
    }
  }
  window.addEventListener('scroll', function () {
    if (!tick) { tick = true; window.requestAnimationFrame(aufScroll); }
  }, { passive: true });
  aufScroll();

  /* Einblenden beim Scrollen */
  var ziele = document.querySelectorAll('.zeig, .schiebe, .linie');
  if (reduziert || !('IntersectionObserver' in window)) {
    ziele.forEach(function (el) { el.classList.add('ist-da'); });
  } else {
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('ist-da');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    ziele.forEach(function (el, i) {
      var geschwister = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      if (el.matches('li')) el.style.transitionDelay = (geschwister * 60) + 'ms';
      io.observe(el);
    });
  }

  /* Formular: als E-Mail öffnen */
  var form = document.querySelector('.formular');
  if (form) {
    form.addEventListener('submit', function (e) {
      if (!form.checkValidity()) return;
      e.preventDefault();
      var d = new FormData(form);
      var text = [
        'Nombre: ' + (d.get('Nombre') || ''),
        'Teléfono: ' + (d.get('Teléfono') || ''),
        'Correo: ' + (d.get('Correo') || ''),
        '',
        d.get('Consulta') || ''
      ].join('\n');
      window.location.href = 'mailto:' + form.dataset.mail +
        '?subject=' + encodeURIComponent('Consulta desde la web') +
        '&body=' + encodeURIComponent(text);
    });
  }
})();

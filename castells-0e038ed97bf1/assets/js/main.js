(function () {
  'use strict';
  var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var elemente = document.querySelectorAll('.zeigen');

  // Scroll-Einblendung
  if (ruhig || !('IntersectionObserver' in window)) {
    elemente.forEach(function (el) { el.classList.add('ist-da'); });
  } else {
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('ist-da'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    elemente.forEach(function (el) { io.observe(el); });
  }

  // Faden (Ánima): Rückfall ohne animation-timeline
  var anima = document.querySelector('.viga__anima');
  var nativ = window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()');
  if (anima && !nativ && !ruhig) {
    var tick = false;
    var setzen = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1;
      anima.style.setProperty('--p', p.toFixed(4));
      tick = false;
    };
    window.addEventListener('scroll', function () {
      if (!tick) { tick = true; requestAnimationFrame(setzen); }
    }, { passive: true });
    setzen();
  }

  // Formular: öffnet E-Mail-Programm mit vorbereiteter Nachricht
  var form = document.querySelector('[data-formular]');
  if (form) {
    form.addEventListener('submit', function (ev) {
      if (!form.checkValidity()) return;
      ev.preventDefault();
      var d = new FormData(form);
      var text = [
        'Nombre: ' + (d.get('Nombre') || ''),
        'Teléfono: ' + (d.get('Teléfono') || ''),
        'Correo electrónico: ' + (d.get('Correo electrónico') || ''),
        '',
        d.get('Consulta') || ''
      ].join('\n');
      window.location.href = 'mailto:info@castellsvilaseca.cat?subject=' +
        encodeURIComponent('Pedido / presupuesto – ' + (d.get('Nombre') || '')) +
        '&body=' + encodeURIComponent(text);
    });
  }
})();

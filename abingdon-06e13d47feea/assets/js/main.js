(function () {
  'use strict';

  var root = document.documentElement;
  var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Kopf: fest beim Scrollen */
  var kopf = document.getElementById('kopf');
  function kopfStatus() {
    if (kopf) kopf.classList.toggle('ist-fest', window.scrollY > 24);
  }
  kopfStatus();
  window.addEventListener('scroll', kopfStatus, { passive: true });

  /* Anruf-Leiste (Handy): erst nach dem ersten Bildschirm einblenden */
  var leiste = document.getElementById('rufleiste');
  var hero = document.getElementById('hero');
  if (leiste) {
    if (hero && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        leiste.classList.toggle('zeigt', !e[0].isIntersecting);
      }, { threshold: 0.15 }).observe(hero);
    } else {
      leiste.classList.add('zeigt');
    }
  }

  /* Menü (Handy) */
  var menue = document.getElementById('menue');
  var nav = document.getElementById('nav');
  function menueZu() {
    if (!menue || !nav) return;
    menue.setAttribute('aria-expanded', 'false');
    nav.classList.remove('offen');
    kopf.classList.remove('menue-offen');
  }
  if (menue && nav) {
    menue.addEventListener('click', function () {
      var offen = menue.getAttribute('aria-expanded') === 'true';
      menue.setAttribute('aria-expanded', String(!offen));
      nav.classList.toggle('offen', !offen);
      kopf.classList.toggle('menue-offen', !offen);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) menueZu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') menueZu();
    });
  }

  /* Einblenden beim Scrollen */
  var ziele = document.querySelectorAll('.zeigen');
  if (ruhig || !('IntersectionObserver' in window)) {
    ziele.forEach(function (el) { el.classList.add('sichtbar'); });
  } else {
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('sichtbar');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    ziele.forEach(function (el) { io.observe(el); });
  }

  /* Faden: Rückfall ohne scroll-timeline */
  var strich = document.querySelector('.faden__strich');
  var scrollTimeline = window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()');
  if (strich && !scrollTimeline) {
    if (ruhig) {
      strich.style.setProperty('--p', '1');
    } else {
      var geplant = false;
      var zeichnen = function () {
        geplant = false;
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1;
        strich.style.setProperty('--p', p.toFixed(4));
      };
      zeichnen();
      window.addEventListener('scroll', function () {
        if (!geplant) { geplant = true; requestAnimationFrame(zeichnen); }
      }, { passive: true });
      window.addEventListener('resize', zeichnen);
    }
  }

  /* Formular: als E-Mail öffnen */
  var form = document.getElementById('formular');
  if (form) {
    form.addEventListener('submit', function (e) {
      if (!form.checkValidity()) return;
      e.preventDefault();
      var d = new FormData(form);
      var name = (d.get('Name') || '').toString().trim();
      var body = [
        'Name: ' + name,
        'Phone: ' + (d.get('Phone') || ''),
        'Email: ' + (d.get('Email') || ''),
        '',
        (d.get('Enquiry') || '').toString()
      ].join('\n');
      var subject = 'Quote enquiry' + (name ? ' – ' + name : '');
      window.location.href = 'mailto:mharris@abingdon-stone.co.uk?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }

  root.classList.add('bereit');
})();

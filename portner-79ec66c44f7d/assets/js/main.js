/* Portner Bau AG – Demo-Entwurf. Kein Tracking, keine Cookies, keine Netzaufrufe. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Wow-Moment: Winkel im Hero aufbauen (nach dem ersten Frame) */
  function ready() {
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        root.classList.add('is-ready');
      });
    });
  }

  /* Fade-up beim Scrollen, Stagger 60 ms innerhalb gleicher Gruppe */
  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || reduce) {
      for (var i = 0; i < items.length; i++) { items[i].classList.add('is-in'); }
      return;
    }
    var groups = new Map();
    for (var j = 0; j < items.length; j++) {
      var el = items[j];
      var parent = el.parentElement;
      var idx = groups.get(parent) || 0;
      el.style.setProperty('--d', Math.min(idx, 6) * 60 + 'ms');
      groups.set(parent, idx + 1);
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (item) { io.observe(item); });
  }

  /* Lazy-Video (HyperFrames), falls später ergänzt: <video data-lazy-video data-src="assets/anim/x.mp4" poster="…"> */
  function initVideos() {
    var vids = document.querySelectorAll('video[data-lazy-video]');
    if (!vids.length || reduce || !('IntersectionObserver' in window)) { return; }
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var v = entry.target;
        if (entry.isIntersecting) {
          if (!v.src && v.dataset.src) { v.src = v.dataset.src; }
          var p = v.play();
          if (p && typeof p.catch === 'function') { p.catch(function () {}); }
        } else if (!v.paused) {
          v.pause();
        }
      });
    }, { threshold: 0.25 });
    vids.forEach(function (v) { vio.observe(v); });
  }

  /* Kurz-Anfrage: bereitet nur eine E-Mail vor, sendet nichts */
  function initForm() {
    var form = document.getElementById('anfrage');
    if (!form) { return; }
    var err = document.getElementById('form-error');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fName = document.getElementById('f-name');
      var fKontakt = document.getElementById('f-kontakt');
      var fAnliegen = document.getElementById('f-anliegen');
      var name = fName.value.trim();
      var kontakt = fKontakt.value.trim();
      var anliegen = fAnliegen.value.trim();
      var checked = form.querySelector('input[name="wunsch"]:checked');
      var wunsch = checked ? checked.value : 'Rückruf';
      if (!name || !kontakt || !anliegen) {
        err.hidden = false;
        var first = !name ? fName : (!kontakt ? fKontakt : fAnliegen);
        first.focus();
        return;
      }
      err.hidden = true;
      var subject = 'Anfrage über Website: ' + wunsch;
      var body = 'Guten Tag\n\n' +
        'Anliegen:\n' + anliegen + '\n\n' +
        'Gewünscht: ' + wunsch + '\n' +
        'Name: ' + name + '\n' +
        'Erreichbar unter: ' + kontakt + '\n\n' +
        'Freundliche Grüsse\n' + name;
      window.location.href = 'mailto:info@portner-bau.ch?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }

  function init() {
    initReveal();
    initVideos();
    initForm();
    ready();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

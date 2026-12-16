(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');

  // Hero-Eintritt (einziger Wow-Moment)
  var hero = document.querySelector('.hero');
  if (hero) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { hero.classList.add('is-in'); });
    });
  }

  // Scroll-Einblenden mit Stagger je Gruppe
  var items = document.querySelectorAll('.reveal');
  var groups = new Map();
  items.forEach(function (el) {
    var parent = el.parentElement;
    var n = groups.get(parent) || 0;
    el.style.setProperty('--d', String(Math.min(n, 5)));
    groups.set(parent, n + 1);
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  // Kurz-Anfrage: bereitet nur ein mailto vor, sendet nichts
  var form = document.getElementById('anfrage');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = form.elements.name;
      var contact = form.elements.contact;
      var msg = form.elements.message;
      var rappel = form.elements.rappel;
      var first = null;
      [name, contact, msg].forEach(function (f) {
        var bad = !f.value.trim();
        f.setAttribute('aria-invalid', bad ? 'true' : 'false');
        if (bad && !first) first = f;
      });
      var note = document.getElementById('form-note');
      if (first) {
        if (note) note.textContent = 'Merci de remplir les trois champs.';
        first.focus();
        return;
      }
      var subject = 'Demande via le site – ' + name.value.trim();
      var body = 'Nom : ' + name.value.trim() + '\n' +
        'Téléphone / e-mail : ' + contact.value.trim() + '\n' +
        (rappel && rappel.checked ? 'Je souhaite être rappelé(e) pour fixer un rendez-vous.\n' : '') +
        '\n' + msg.value.trim() + '\n';
      if (note) note.textContent = 'Votre messagerie s’ouvre avec l’e-mail prêt à envoyer.';
      window.location.href = 'mailto:celine@pneusclaude.ch?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }
})();

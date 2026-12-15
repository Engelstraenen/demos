/* Dirk Flenker Sanitärtechnik – Demo v2 · Vanilla JS, keine externen Requests */
(function () {
  'use strict';

  var doc = document.documentElement;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var clamp = function (v, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, v)); };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Wörter für Überschriften-Reveal aufteilen ---------- */
  $$('.split').forEach(function (el) {
    var words = el.textContent.trim().split(/ +/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.textContent = '';
    words.forEach(function (w, i) {
      var outer = document.createElement('span');
      outer.className = 'w';
      outer.setAttribute('aria-hidden', 'true');
      var inner = document.createElement('span');
      inner.textContent = w;
      inner.style.setProperty('--i', i);
      outer.appendChild(inner);
      el.appendChild(outer);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  });

  /* ---------- Einblenden beim Scrollen ---------- */
  var revealEls = $$('.split, .reveal');
  if ('IntersectionObserver' in window && !RM) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el, i) {
      if (el.classList.contains('reveal')) el.style.transitionDelay = (i % 3) * 70 + 'ms';
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Kopfzeile, Menü ---------- */
  var head = $('#kopf');
  var burger = $('.burger');
  var menu = $('#menu');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(function () { menu.classList.add('is-open'); });
      head.classList.add('is-solid');
      document.body.style.overflow = 'hidden';
    } else {
      menu.classList.remove('is-open');
      menu.hidden = true;
      document.body.style.overflow = '';
      onScroll();
    }
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); }
  });

  /* ---------- Hero-Video ---------- */
  var video = $('.hero__video');
  var pauseBtn = $('.hero__pause');
  var userPaused = false;
  function markPlaying() { video.classList.add('is-playing'); }
  function tryPlay() {
    if (!video || userPaused) return;
    var p = video.play();
    if (p && p.catch) p.catch(function () {
      pauseBtn.setAttribute('aria-pressed', 'true');
      pauseBtn.setAttribute('aria-label', 'Hintergrundvideo abspielen');
    });
  }
  if (video) {
    video.addEventListener('playing', function () {
      markPlaying();
      pauseBtn.setAttribute('aria-pressed', 'false');
      pauseBtn.setAttribute('aria-label', 'Hintergrundvideo anhalten');
    });
    video.addEventListener('error', function () { video.remove(); }, true);
    tryPlay();
    pauseBtn.addEventListener('click', function () {
      if (video.paused) {
        userPaused = false;
        tryPlay();
      } else {
        userPaused = true;
        video.pause();
        pauseBtn.setAttribute('aria-pressed', 'true');
        pauseBtn.setAttribute('aria-label', 'Hintergrundvideo abspielen');
      }
    });
    /* erstes Antippen startet ein vom Stromsparmodus gesperrtes Video */
    document.addEventListener('touchstart', function once() {
      if (video.paused && !userPaused) tryPlay();
      document.removeEventListener('touchstart', once);
    }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) tryPlay(); else video.pause();
      }).observe($('.hero'));
    }
  }

  /* ---------- Soforthilfe-Tabs ---------- */
  var tabs = $$('.sos__tabs [role="tab"]');
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
    if (window.innerWidth <= 900 && tab.scrollIntoView) {
      tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: RM ? 'auto' : 'smooth' });
    }
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t, false); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, n = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (k === 'ArrowUp' || k === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (k === 'Home') n = tabs[0];
      if (k === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });

  /* ---------- Anfrage: Thema vorbelegen ---------- */
  var form = $('#anfrage');
  var msg = form.elements.msg;
  function setTopic(topic) {
    var radios = $$('input[name="topic"]', form);
    var hit = radios.filter(function (r) { return r.value === topic; })[0];
    if (!hit) {
      hit = radios.filter(function (r) { return r.value === 'Allgemeine Anfrage'; })[0];
      if (msg.value.indexOf('Thema:') !== 0) msg.value = 'Thema: ' + topic + '\n' + msg.value;
    }
    hit.checked = true;
    var chip = hit.nextElementSibling;
    chip.classList.remove('pulse');
    void chip.offsetWidth;
    chip.classList.add('pulse');
  }
  $$('[data-topic]').forEach(function (a) {
    a.addEventListener('click', function () { setTopic(a.getAttribute('data-topic')); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.elements.name;
    var note = $('#form-note');
    if (!name.value.trim()) {
      name.setAttribute('aria-invalid', 'true');
      note.textContent = 'Bitte tragen Sie Ihren Namen ein.';
      name.focus();
      return;
    }
    name.removeAttribute('aria-invalid');
    var topic = (form.querySelector('input[name="topic"]:checked') || {}).value || 'Anfrage';
    var val = function (n) { return form.elements[n].value.trim(); };
    var lines = ['Guten Tag Herr Flenker,', '', 'Anliegen: ' + topic];
    if (val('msg')) lines.push('', val('msg'));
    lines.push('', 'Name: ' + val('name'));
    if (val('tel')) lines.push('Telefon für Rückruf: ' + val('tel'));
    if (val('ort')) lines.push('Straße / Stadtteil: ' + val('ort'));
    lines.push('Gut erreichbar: ' + form.elements.zeit.value, '', 'Viele Grüße');
    var href = 'mailto:info@flenker-sanitaer.de' +
      '?subject=' + encodeURIComponent('Anfrage: ' + topic) +
      '&body=' + encodeURIComponent(lines.join('\n'));
    note.textContent = 'Ihr Mailprogramm öffnet sich mit der fertigen Nachricht. Gesendet wird erst, wenn Sie dort auf „Senden“ tippen.';
    window.location.href = href;
  });
  form.elements.name.addEventListener('input', function () { this.removeAttribute('aria-invalid'); });

  /* ---------- Scroll-Szenen ---------- */
  var hero = $('.hero');
  var haus = $('.haus');
  var layers = $$('.haus .layer');
  var stations = $$('.haus .station');
  var riserItems = $$('.riser li');
  var riser = $('.riser');
  var city = $('.city');
  var cityMedia = $('.city__media');
  var bar = $('.progress');
  var dock = $('.dock');
  var contact = $('#kontakt');
  var N = stations.length;
  var lastY = window.scrollY;
  var current = -1;
  var ticking = false;

  function sceneProgress(sec) {
    var r = sec.getBoundingClientRect();
    var len = sec.offsetHeight - window.innerHeight;
    return len > 0 ? clamp(-r.top / len) : (r.top <= 0 ? 1 : 0);
  }

  function setStation(i) {
    if (i === current) return;
    current = i;
    stations.forEach(function (s, k) { s.classList.toggle('is-now', k === i); });
    riserItems.forEach(function (li) {
      var s = +li.getAttribute('data-s');
      li.classList.toggle('is-on', s <= i);
      li.classList.toggle('is-now', s === i);
    });
  }

  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    var vh = window.innerHeight;
    var max = doc.scrollHeight - vh;
    bar.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);

    /* Hero: Bild zieht sich zum Rahmen zusammen */
    var hp = RM ? 0 : sceneProgress(hero);
    hero.style.setProperty('--hp', hp.toFixed(4));

    /* Kopfzeile */
    var heroEnd = hero.offsetTop + hero.offsetHeight - vh;
    var solid = y > heroEnd + vh * 0.2 || (hp > 0.55 && !RM) || y > hero.offsetHeight - 80;
    if (menu.hidden) head.classList.toggle('is-solid', solid);
    var down = y > lastY + 4, up = y < lastY - 4;
    if (menu.hidden && y > hero.offsetHeight) {
      if (down) head.classList.add('is-hidden');
      if (up) head.classList.remove('is-hidden');
    } else {
      head.classList.remove('is-hidden');
    }
    lastY = y;

    /* Durchs Haus: Wasser steigt vom Keller bis ins Bad */
    var p = sceneProgress(haus);
    var f = p * N;
    layers.forEach(function (el, k) {
      if (k === 0) {
        el.style.setProperty('--l', clamp(f / 1.2).toFixed(3));
        return;
      }
      var r = clamp((f - (k - 0.35)) / 0.7);
      el.style.setProperty('--c', ((1 - r) * 100).toFixed(2) + '%');
      el.style.setProperty('--edge', r > 0.01 && r < 0.99 ? 1 : 0);
      el.style.setProperty('--l', clamp((f - k + 0.35) / 1.3).toFixed(3));
    });
    setStation(Math.min(N - 1, Math.floor(f)));
    riser.style.setProperty('--hw', p.toFixed(4));
    riser.querySelector('.riser__water').style.height = (p * 100).toFixed(2) + '%';

    /* Hamburg: leichter Parallax */
    if (!RM) {
      var cr = city.getBoundingClientRect();
      if (cr.top < vh && cr.bottom > 0) {
        var t = (cr.top + cr.height / 2 - vh / 2) / vh;
        cityMedia.style.setProperty('--py', (t * 70).toFixed(1));
      }
    }

    /* Handy-Leiste weg, wenn das Formular im Bild ist */
    if (dock) {
      var kr = contact.getBoundingClientRect();
      dock.classList.toggle('is-away', kr.top < vh * 0.6 && kr.bottom > vh * 0.3);
    }
  }

  function requestTick() {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }
  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', requestTick);
  onScroll();

  /* ---------- Aktiver Navigationspunkt ---------- */
  var navLinks = $$('.nav a');
  if ('IntersectionObserver' in window) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) {
      var t = document.querySelector(a.getAttribute('href'));
      if (t) navIO.observe(t);
    });
  }

  /* ---------- Magnetische Knöpfe (nur Maus) ---------- */
  if (FINE && !RM) {
    $$('.magnetic').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.22;
        var y = (e.clientY - r.top - r.height / 2) * 0.32;
        b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* ---------- Privatsphäre-Hinweis ---------- */
  var priv = $('.privacy');
  var KEY = 'flenker-privacy';
  var stored = null;
  try { stored = window.localStorage.getItem(KEY); } catch (err) { stored = null; }
  if (!stored) setTimeout(function () { priv.hidden = false; }, 1200);
  $('[data-privacy-ok]').addEventListener('click', function () {
    priv.hidden = true;
    try { window.localStorage.setItem(KEY, 'ok'); } catch (err) { /* privater Modus */ }
  });
  $$('[data-privacy-open]').forEach(function (b) {
    b.addEventListener('click', function () { priv.hidden = false; $('[data-privacy-ok]').focus(); });
  });

  /* Platzhalter-Links */
  $$('a.ph').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      window.alert(a.getAttribute('title'));
    });
  });
})();

(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasTimeline = !!(window.CSS && CSS.supports('animation-timeline: view()'));

  /* Menü (Handy) */
  const burger = document.querySelector('.head__burger');
  const menu = document.getElementById('menu');
  if (burger && menu) {
    const setOpen = (open) => {
      burger.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('is-open', open);
    };
    burger.addEventListener('click', () => setOpen(burger.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  }

  /* Messschieber-Skala: Ziffern 0–45 alle 80 px (Teilung 0,01 mm) */
  const tracks = document.querySelectorAll('.scale__track');
  tracks.forEach((track) => {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 60; i++) {
      const s = document.createElement('span');
      s.textContent = String((i % 10) * 5);
      frag.appendChild(s);
    }
    track.appendChild(frag);
  });

  /* Rückfall ohne animation-timeline: Skala läuft mit dem Scrollen */
  if (!reduce && !hasTimeline && tracks.length) {
    let ticking = false;
    const update = () => {
      const vh = window.innerHeight;
      tracks.forEach((t) => {
        const r = t.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
        t.style.setProperty('--p', p.toFixed(4));
      });
      ticking = false;
    };
    update();
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
  }

  /* Scroll-Einblendung */
  const items = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    items.forEach((el) => io.observe(el));
  }

  /* Feste Anruf-Leiste (Handy): erst, wenn der Hero-Knopf aus dem Bild ist */
  const bar = document.querySelector('.callbar');
  const heroCta = document.querySelector('.hero__cta');
  if (bar && heroCta) {
    const links = bar.querySelectorAll('a');
    const setBar = (on) => {
      bar.classList.toggle('is-on', on);
      bar.setAttribute('aria-hidden', String(!on));
      links.forEach((a) => (on ? a.removeAttribute('tabindex') : a.setAttribute('tabindex', '-1')));
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        const e = entries[0];
        setBar(!e.isIntersecting && e.boundingClientRect.top < 0);
      }).observe(heroCta);
    } else {
      setBar(true);
    }
  }

  /* Formular: als E-Mail öffnen (mailto-Rückfall) */
  const form = document.querySelector('.form');
  if (form) {
    form.addEventListener('submit', (e) => {
      if (!form.checkValidity()) return;
      e.preventDefault();
      const d = new FormData(form);
      const body = [
        'Nombre: ' + (d.get('nombre') || ''),
        'Teléfono: ' + (d.get('telefono') || ''),
        'E-mail: ' + (d.get('email') || ''),
        '',
        d.get('consulta') || ''
      ].join('\n');
      const subject = 'Consulta web – ' + (d.get('nombre') || '');
      window.location.href = 'mailto:info@vascomotor.com?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }
})();

(() => {
  const burger = document.querySelector('.burger');
  const nav = document.querySelector('.nav');
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    }));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        burger.focus();
      }
    });
  }

  document.querySelectorAll('[data-turntable]').forEach((turn) => {
    const img = turn.querySelector('img');
    const total = 16;
    const frames = [];
    for (let i = 0; i < total; i++) {
      const im = new Image();
      im.src = 'assets/3d/frame_' + String(i).padStart(2, '0') + '.webp';
      frames.push(im);
    }
    const range = turn.parentElement.querySelector('input[type=range]');
    const out = turn.parentElement.querySelector('output');
    let idx = parseInt(img.dataset.start || '0', 10);
    let dragging = false;
    let lastX = 0;
    const show = (n) => {
      idx = (n % total + total) % total;
      img.src = frames[idx].src;
      if (range) range.value = String(idx);
      if (out) out.value = (idx + 1) + ' / ' + total;
    };
    show(idx);
    turn.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; turn.setPointerCapture(e.pointerId); });
    turn.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      if (Math.abs(dx) > 6) {
        show(idx + (dx > 0 ? 1 : -1));
        lastX = e.clientX;
      }
    });
    const end = () => { dragging = false; };
    turn.addEventListener('pointerup', end);
    turn.addEventListener('pointercancel', end);
    turn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { show(idx + 1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { show(idx - 1); e.preventDefault(); }
    });
    if (range) range.addEventListener('input', () => show(parseInt(range.value, 10)));
  });

  document.querySelectorAll('form[data-demo-form]').forEach((form) => {
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = form.querySelector('.form-msg');
      const required = [...form.querySelectorAll('[required]')];
      const missing = required.find((el) => !String(el.value || '').trim());
      if (missing) {
        if (msg) msg.textContent = 'Bitte füllen Sie die markierten Pflichtfelder aus.';
        missing.focus();
        return;
      }
      const email = form.querySelector('input[type="email"]');
      if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
        if (msg) msg.textContent = 'Bitte prüfen Sie die E-Mail-Adresse.';
        email.focus();
        return;
      }
      if (msg) msg.textContent = 'Danke. In dieser Demo wird nichts versendet. Für eine echte Anfrage: 07304 / 96 18 - 0 oder info@rang-fussboden.com.';
      form.reset();
    });
  });

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }
})();

(() => {
  const burger = document.querySelector('.burger');
  const nav = document.querySelector('.nav');
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    }));
  }

  const turn = document.querySelector('[data-turntable]');
  if (turn) {
    const img = turn.querySelector('img');
    const total = 24;
    const frames = [];
    for (let i = 0; i < total; i++) {
      const im = new Image();
      im.src = 'assets/3d/frame_' + String(i).padStart(2, '0') + '.webp';
      frames.push(im);
    }
    let idx = 0;
    let dragging = false;
    let lastX = 0;
    const show = (n) => {
      idx = (n % total + total) % total;
      img.src = frames[idx].src;
    };
    const start = (x) => { dragging = true; lastX = x; };
    const move = (x) => {
      if (!dragging) return;
      const dx = x - lastX;
      if (Math.abs(dx) > 6) {
        show(idx + (dx > 0 ? 1 : -1));
        lastX = x;
      }
    };
    const end = () => { dragging = false; };
    turn.addEventListener('pointerdown', (e) => { start(e.clientX); turn.setPointerCapture(e.pointerId); });
    turn.addEventListener('pointermove', (e) => move(e.clientX));
    turn.addEventListener('pointerup', end);
    turn.addEventListener('pointercancel', end);
    turn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { show(idx + 1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { show(idx - 1); e.preventDefault(); }
    });
  }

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
      if (msg) msg.textContent = 'Danke. In dieser Demo wird nichts versendet. Für eine echte Anfrage: 030 435 791 0 oder info@gebauer-steinmetz.de.';
      form.reset();
    });
  });
})();

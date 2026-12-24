(() => {
  const header = document.getElementById('siteHeader');
  const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 36);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const cats = document.querySelectorAll('.choice-btn');
  const days = document.querySelectorAll('.day-btn');
  const sum = document.getElementById('plannerSummary');
  const msg = document.getElementById('message');
  let curCat = cats[0] ? cats[0].dataset.cat : '';
  let curDay = days[0] ? days[0].dataset.day : '';

  const update = () => {
    if (sum) sum.textContent = 'Gekozen: ' + curCat + ' · ' + curDay;
  };
  cats.forEach(c => c.addEventListener('click', () => {
    cats.forEach(x => x.classList.remove('is-active'));
    c.classList.add('is-active');
    curCat = c.dataset.cat || '';
    update();
  }));
  days.forEach(d => d.addEventListener('click', () => {
    days.forEach(x => x.classList.remove('is-active'));
    d.classList.add('is-active');
    curDay = d.dataset.day || '';
    update();
  }));

  const apply = document.getElementById('applyPlanner');
  if (apply && msg) {
    apply.addEventListener('click', () => {
      msg.value = curCat + ' — voorkeursdag: ' + curDay;
    });
  }
  document.querySelectorAll('[data-reserve]').forEach(el => {
    el.addEventListener('click', () => {
      if (msg) msg.value = el.dataset.reserve || '';
    });
  });

  const form = document.getElementById('bookingForm');
  const fb = document.getElementById('formFeedback');
  if (form && fb) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name = form.name.value.trim();
      const phone = form.phone.value.trim();
      const email = form.email.value.trim();
      const details = form.message.value.trim();
      if (!name || !phone || !email || !details) {
        fb.textContent = 'Vul alstublieft alle vier de velden in.';
        return;
      }
      const subject = encodeURIComponent('Afspraakaanvraag — ' + name);
      const body = encodeURIComponent('Naam: ' + name + '\nTelefoon: ' + phone + '\nE-mail: ' + email + '\n\nAanvraag:\n' + details);
      fb.textContent = 'Je e-mailprogramma wordt geopend om direct naar info@kapsalonaj.nl te sturen...';
      window.location.href = 'mailto:info@kapsalonaj.nl?subject=' + subject + '&body=' + body;
    });
  }

  if (window.gsap && window.ScrollTrigger && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.utils.toArray('.reveal').forEach(el => {
      gsap.from(el, {
        y: 24,
        opacity: 0,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
  }
})();

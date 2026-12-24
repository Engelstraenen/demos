(() => {
  const header = document.getElementById('siteHeader');
  const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 36);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const opts = document.querySelectorAll('.fault-opt');
  const out = document.getElementById('selectorText');
  const msg = document.getElementById('message');
  let currentSummary = opts[0] ? opts[0].dataset.summary : '';

  opts.forEach(btn => {
    btn.addEventListener('click', () => {
      opts.forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      currentSummary = btn.dataset.summary || '';
      if (out) out.textContent = 'Selected: ' + currentSummary;
    });
  });

  const applyBtn = document.getElementById('applySelection');
  if (applyBtn && msg) {
    applyBtn.addEventListener('click', () => {
      if (!msg.value.trim()) msg.value = currentSummary;
    });
  }

  document.querySelectorAll('[data-prefill]').forEach(link => {
    link.addEventListener('click', () => {
      if (msg) msg.value = link.dataset.prefill || '';
    });
  });

  const form = document.getElementById('inquiryForm');
  const feedback = document.getElementById('formFeedback');
  if (form && feedback) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name = form.name.value.trim();
      const phone = form.phone.value.trim();
      const email = form.email.value.trim();
      const body = form.message.value.trim();
      if (!name || !phone || !email || !body) {
        feedback.textContent = 'Please complete all four fields before sending.';
        return;
      }
      const subject = encodeURIComponent('Workshop Inquiry — ' + name);
      const text = encodeURIComponent('Name: ' + name + '\nPhone: ' + phone + '\nEmail: ' + email + '\n\nDetails:\n' + body);
      feedback.textContent = 'Opening your email client to send directly to info@logicautomotive.ie...';
      window.location.href = 'mailto:info@logicautomotive.ie?subject=' + subject + '&body=' + text;
    });
  }

  if (window.gsap && window.ScrollTrigger && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.utils.toArray('.reveal').forEach((el, i) => {
      gsap.from(el, {
        y: 26,
        opacity: 0,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
  }
})();

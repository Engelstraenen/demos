(() => {
  const header = document.getElementById('siteHeader');
  const line = document.getElementById('scrollLine');
  const onScroll = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 40);
    if (line) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      line.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const btns = document.querySelectorAll('.scope-btn');
  const summary = document.getElementById('scopeSummary');
  const msg = document.getElementById('message');
  let selected = btns[0] ? btns[0].dataset.scope : '';

  btns.forEach(b => {
    b.addEventListener('click', () => {
      btns.forEach(x => x.classList.remove('is-active'));
      b.classList.add('is-active');
      selected = b.dataset.scope || '';
      if (summary) summary.textContent = 'Selected: ' + selected;
    });
  });

  const apply = document.getElementById('applyScope');
  if (apply && msg) {
    apply.addEventListener('click', () => {
      if (!msg.value.trim()) msg.value = selected;
    });
  }

  const form = document.getElementById('estimateForm');
  const feedback = document.getElementById('formFeedback');
  if (form && feedback) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name = form.name.value.trim();
      const phone = form.phone.value.trim();
      const email = form.email.value.trim();
      const details = form.message.value.trim();
      if (!name || !phone || !email || !details) {
        feedback.textContent = 'Please fill in all four fields so we can prepare your estimate.';
        return;
      }
      const subject = encodeURIComponent('Estimate Request — ' + name);
      const body = encodeURIComponent('Name: ' + name + '\nPhone: ' + phone + '\nEmail: ' + email + '\n\nProject Details:\n' + details);
      feedback.textContent = 'Opening your email client to send directly to admin@mulberry-builders.com...';
      window.location.href = 'mailto:admin@mulberry-builders.com?subject=' + subject + '&body=' + body;
    });
  }

  if (window.gsap && window.ScrollTrigger && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.utils.toArray('.reveal').forEach(el => {
      gsap.from(el, {
        y: 28,
        opacity: 0,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
  }
})();

(() => {
  const header = document.getElementById('siteHeader');
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 36);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Interactive Project Planner
  const state = { topic: 'Dachsanierung / Neueindeckung', time: 'Zeitnah / dringend' };
  const titleEl = document.getElementById('plannerTitle');
  const descEl = document.getElementById('plannerDesc');
  const topicSelect = document.getElementById('fTopic');
  const msgEl = document.getElementById('fMsg');

  document.querySelectorAll('.chip-row').forEach((row) => {
    const group = row.dataset.group;
    row.querySelectorAll('.choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        row.querySelectorAll('.choice-btn').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        state[group] = btn.dataset.val;
        if (titleEl) titleEl.textContent = state.topic;
        if (descEl) descEl.textContent = 'Zeitrahmen: ' + state.time + '. Wir melden uns telefonisch oder per E-Mail für ein unverbindliches Erstgespräch vor Ort in Köln.';
      });
    });
  });

  const applyBtn = document.getElementById('plannerApply');
  if (applyBtn) {
    applyBtn.addEventListener('click', () => {
      if (topicSelect) {
        const match = Array.from(topicSelect.options).find((o) => o.value === state.topic);
        if (match) topicSelect.value = state.topic;
      }
      if (msgEl) msgEl.value = 'Projekt: ' + state.topic + ' · Gewünschter Zeitrahmen: ' + state.time + '.';
      document.getElementById('kontakt')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  document.querySelectorAll('[data-prefill]').forEach((a) => {
    a.addEventListener('click', () => {
      const val = a.getAttribute('data-prefill');
      if (topicSelect && val) {
        const match = Array.from(topicSelect.options).find((o) => o.value === val);
        if (match) topicSelect.value = val;
      }
    });
  });

  // Form mailto fallback
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  if (form && status) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('fName').value.trim();
      const contact = document.getElementById('fContact').value.trim();
      const topic = topicSelect ? topicSelect.value : '';
      const msg = msgEl ? msgEl.value.trim() : '';
      if (!name || !contact) {
        status.textContent = 'Bitte geben Sie Ihren Namen sowie Telefonnummer oder E-Mail an.';
        return;
      }
      const subject = encodeURIComponent('Anfrage über Website-Vorschau: ' + topic);
      const body = encodeURIComponent('Name: ' + name + '\nKontakt: ' + contact + '\nAnliegen: ' + topic + '\n\nNachricht:\n' + msg);
      status.textContent = 'Vielen Dank! Ihr E-Mail-Programm öffnet sich zur direkten Übermittlung an info@bedachungen-hube.de.';
      window.location.href = 'mailto:info@bedachungen-hube.de?subject=' + subject + '&body=' + body;
    });
  }

  // Subtle GSAP ScrollTrigger reveals
  if (window.gsap && window.ScrollTrigger && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.utils.toArray('.reveal').forEach((el) => {
      gsap.from(el, {
        y: 26,
        opacity: 0,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 86%', once: true }
      });
    });
  }
})();

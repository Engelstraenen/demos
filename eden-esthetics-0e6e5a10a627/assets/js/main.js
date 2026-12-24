document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('siteHeader');
  const mobileBar = document.getElementById('mobileBar');
  const menuBtn = document.getElementById('menuBtn');
  const drawer = document.getElementById('mobileDrawer');

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 36);
    if (mobileBar) mobileBar.classList.toggle('is-visible', y > 420);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      drawer.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }));
  }

  const rituals = {
    facials: {
      title: 'Organic, Holistic & Ayurvedic Facials',
      desc: 'Performed by our expertly trained staff and customized for your specific skin type, skincare concerns, and goals. Cleanse, exfoliate, extract, hydrate, and glow with the power of plants.',
      list: [
        'Organic, vegan, holistic, ayurvedic & intuitive skin care',
        'Fully tailored to your skin type, concerns, and long-term goals',
        'Deep cleanse, exfoliation, gentle extraction, hydration & natural glow'
      ],
      img: 'assets/img/facial.webp',
      alt: 'Holistic facial treatment at Eden Esthetics in Detroit',
      preset: 'Holistic Facial'
    },
    waxing: {
      title: 'Kind & Caring Facial and Body Waxing',
      desc: 'Remove unwanted facial and body hair while reducing ingrown hairs and irritation associated with shaving. We focus on a gentle, caring approach using the highest quality products.',
      list: [
        'Facial and full body waxing with a calm, caring technique',
        'Helps reduce ingrown hairs and post-shave irritation',
        'High-quality formulas chosen for sensitive skin'
      ],
      img: 'assets/img/waxing.webp',
      alt: 'Gentle body waxing treatment at Eden Esthetics Detroit',
      preset: 'Facial / Body Waxing'
    },
    tanning: {
      title: 'Custom Hand-Applied Sjolie Spray Tanning',
      desc: 'Achieve a seamless, natural-looking bronze with Sjolie — a vegan, organic-inspired tanning brand made with skin-loving ingredients and personally applied by a trained Eden team member.',
      list: [
        'Vegan, organic-inspired Sjolie formulas with skin-loving ingredients',
        'Customized to your skin tone — from subtle sun-kissed bronze to vacation-ready glow',
        'Personally hand-applied for an even, streak-free finish'
      ],
      img: 'assets/img/glow.webp',
      alt: 'Natural sun-kissed glow with Sjolie spray tanning at Eden Esthetics',
      preset: 'Sjolie Spray Tanning'
    }
  };

  const tabs = document.querySelectorAll('.ritual-tab');
  const rTitle = document.getElementById('ritualTitle');
  const rDesc = document.getElementById('ritualDesc');
  const rList = document.getElementById('ritualList');
  const rImg = document.getElementById('ritualImg');
  const rCta = document.getElementById('ritualCta');
  const svcSelect = document.getElementById('service');

  const setRitual = (k) => {
    const item = rituals[k];
    if (!item) return;
    tabs.forEach(t => t.classList.toggle('is-active', t.dataset.ritual === k));
    rTitle.textContent = item.title;
    rDesc.textContent = item.desc;
    rList.innerHTML = item.list.map(li => '<li>' + li + '</li>').join('');
    rImg.src = item.img;
    rImg.alt = item.alt;
    rCta.dataset.preset = item.preset;
  };
  tabs.forEach(t => t.addEventListener('click', () => setRitual(t.dataset.ritual)));
  if (rCta && svcSelect) {
    rCta.addEventListener('click', () => {
      if (rCta.dataset.preset) svcSelect.value = rCta.dataset.preset;
    });
  }

  const form = document.getElementById('bookingForm');
  const status = document.getElementById('formStatus');
  if (form && status) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('name').value.trim();
      const contact = document.getElementById('contact').value.trim();
      const service = svcSelect ? svcSelect.value : 'Day Spa Experience';
      const note = document.getElementById('note').value.trim();
      status.textContent = 'Thank you ' + (name || '') + ' — your appointment request for ' + service + ' is ready. You can also call (248) 369-5260.';
      window.location.href = 'mailto:alice@edendetroit.com?subject=' + encodeURIComponent('Appointment Request: ' + service) + '&body=' + encodeURIComponent('Name: ' + name + '\nEmail / Phone: ' + contact + '\nService: ' + service + '\n\n' + note);
    });
  }

  if (window.gsap && window.ScrollTrigger && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('.hero-copy > *', { y: 20, opacity: 0, duration: 0.65, stagger: 0.08, ease: 'power2.out' });
    gsap.from('.hero-frame', { y: 24, opacity: 0, duration: 0.75, delay: 0.14, ease: 'power2.out' });
    document.querySelectorAll('.trio-card, .pillar').forEach((el) => {
      gsap.from(el, { y: 20, opacity: 0, duration: 0.55, scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
    });
  }
});

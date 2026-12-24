
document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('masthead');
  const onScroll = () => {
    if (window.scrollY > 36) header.classList.add('is-scrolled');
    else header.classList.remove('is-scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile Drawer
  const burger = document.getElementById('burgerBtn');
  const drawer = document.getElementById('mobileDrawer');
  const closeDrawer = document.getElementById('drawerClose');
  if (burger && drawer) {
    burger.addEventListener('click', () => drawer.classList.add('is-open'));
    closeDrawer?.addEventListener('click', () => drawer.classList.remove('is-open'));
    drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => drawer.classList.remove('is-open')));
  }

  // Service Filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const serviceCards = document.querySelectorAll('.service-card');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const cat = btn.dataset.filter;
      serviceCards.forEach(card => {
        if (cat === 'all' || card.dataset.cat === cat) card.classList.remove('is-hidden');
        else card.classList.add('is-hidden');
      });
    });
  });

  // Archive Lightbox
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbTitle = document.getElementById('lbTitle');
  const lbClose = document.getElementById('lbClose');
  document.querySelectorAll('.plate-card').forEach(card => {
    card.addEventListener('click', () => {
      lbImg.src = card.dataset.src;
      lbImg.alt = card.dataset.title;
      lbTitle.textContent = card.dataset.title;
      lb.classList.add('is-open');
    });
  });
  lbClose?.addEventListener('click', () => lb.classList.remove('is-open'));
  lb?.addEventListener('click', (e) => { if (e.target === lb) lb.classList.remove('is-open'); });

  // Form "To Sent" Micro-Interaction
  const form = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    submitBtn.classList.add('is-sent');
    submitBtn.innerHTML = '<span>✓ Consulta enviada — le responderemos pronto</span>';
    setTimeout(() => {
      form.reset();
      submitBtn.classList.remove('is-sent');
      submitBtn.innerHTML = '<span>Enviar consulta</span><span class="arrow-relay"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span>';
    }, 3600);
  });

  // GSAP ScrollTrigger Reveals
  if (window.gsap && window.ScrollTrigger && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('.hero-reveal', { y: 24, opacity: 0, duration: 0.75, stagger: 0.09, ease: 'power3.out' });
    gsap.utils.toArray('.reveal-card').forEach((el) => {
      gsap.from(el, {
        y: 26, opacity: 0, duration: 0.65, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
  }
});

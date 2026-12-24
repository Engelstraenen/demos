(() => {
  const header = document.getElementById('siteHeader');
  const syncHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', syncHeader, { passive: true });
  syncHeader();

  // Interactive Collections Tabs
  const tabs = {
    cheminees: {
      img: 'assets/img/cheminee-panoramique.jpg',
      kicker: 'SUR MESURE',
      title: 'Cheminées architecturales sur mesure',
      text: "Conçues pour s'intégrer parfaitement dans vos volumes, nos cheminées sur mesure allient design épuré, maîtrise technique des conduits et finitions durables.",
      select: 'Cheminée sur mesure'
    },
    poeles: {
      img: 'assets/img/poele-blanc.jpg',
      kicker: 'CHALEUR & DESIGN',
      title: 'Poêles contemporains & Poêles de masse',
      text: 'Vous pouvez choisir entre différents combustibles, ayant chacun des spécifications différentes — pour une chaleur rayonnante et une esthétique soignée.',
      select: 'Poêle ou Poêle de masse'
    },
    passives: {
      img: 'assets/img/cheminee-bois.jpg',
      kicker: 'NEARLY ZERO ENERGY',
      title: 'Solutions dédiées aux maisons passives',
      text: "Un poêle ou une cheminée dans une maison passive n'est pas une contradiction : nous sélectionnons et installons des appareils spécialement conçus pour l'habitat basse énergie.",
      select: 'Projet Maison passive / NZEB'
    },
    outdoor: {
      img: 'assets/img/foyer-exterieur.jpg',
      kicker: 'EXTÉRIEUR',
      title: 'Barbecues, foyers extérieurs & accessoires',
      text: 'Prolongez le plaisir du feu sur votre terrasse avec nos solutions outdoor, conduits et accessoires de haute qualité.',
      select: 'Barbecue & Outdoor'
    }
  };

  const tabImg = document.getElementById('tabImg');
  const tabKicker = document.getElementById('tabKicker');
  const tabTitle = document.getElementById('tabTitle');
  const tabText = document.getElementById('tabText');
  const typeSelect = document.getElementById('kType');

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const data = tabs[btn.dataset.tab];
      if (!data) return;
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (tabImg) tabImg.src = data.img;
      if (tabKicker) tabKicker.textContent = data.kicker;
      if (tabTitle) tabTitle.textContent = data.title;
      if (tabText) tabText.textContent = data.text;
      if (typeSelect) typeSelect.value = data.select;
    });
  });

  // Form mailto fallback
  const form = document.getElementById('rdvForm');
  const feedback = document.getElementById('formFeedback');
  if (form && feedback) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('kName').value.trim();
      const contact = document.getElementById('kContact').value.trim();
      const type = typeSelect ? typeSelect.value : '';
      const msg = document.getElementById('kMsg').value.trim();
      if (!name || !contact) {
        feedback.textContent = 'Veuillez renseigner votre nom ainsi que votre téléphone ou e-mail.';
        return;
      }
      const subject = encodeURIComponent('Demande de rendez-vous : ' + type);
      const body = encodeURIComponent('Nom / Société : ' + name + '\nContact : ' + contact + '\nProjet : ' + type + '\n\nMessage :\n' + msg);
      feedback.textContent = 'Merci ! Votre messagerie s’ouvre pour envoyer votre demande à info@dekameinbauer.lu.';
      window.location.href = 'mailto:info@dekameinbauer.lu?subject=' + subject + '&body=' + body;
    });
  }

  if (window.gsap && window.ScrollTrigger && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.utils.toArray('.reveal').forEach((el) => {
      gsap.from(el, {
        y: 26,
        opacity: 0,
        duration: 0.72,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 86%', once: true }
      });
    });
  }
})();

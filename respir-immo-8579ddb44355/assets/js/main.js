document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('siteHeader');
  const mobileBar = document.getElementById('mobileBar');
  const menuBtn = document.getElementById('menuToggle');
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

  // Interactive Project Selector
  const modes = {
    vendre: {
      title: 'Vendre ou estimer votre maison ou appartement',
      desc: 'Estimation personnalisée basée sur la connaissance terrain du bassin Belfort – Montbéliard et du secteur d’Altkirch, puis accompagnement jusqu’à la signature chez le notaire.',
      points: [
        'Estimation réaliste du prix de vente ou de la valeur locative',
        'Recherche et vérification de la solvabilité des acquéreurs',
        'Suivi complet des visites jusqu’à l’acte authentique'
      ],
      img: 'assets/img/signature.jpg',
      alt: 'Signature d’un projet immobilier accompagné par Respir’Immo',
      selectVal: 'Transaction / Estimation'
    },
    gestion: {
      title: 'Gestion locative & tranquillité propriétaire',
      desc: 'Nous sélectionnons des locataires solvables, proposons une assurance loyers impayés et gérons le quotidien technique de votre logement avec des artisans qualifiés.',
      points: [
        'Recherche de locataires fiables et dossiers vérifiés',
        'Assurance loyers impayés proposée en option',
        'Suivi technique et coordination d’artisans qualifiés'
      ],
      img: 'assets/img/cles.jpg',
      alt: 'Remise de clés en gestion locative',
      selectVal: 'Gestion locative'
    },
    syndic: {
      title: 'Syndic de copropriété réactif & transparent',
      desc: 'Gestion courante rigoureuse de votre copropriété et pilotage des travaux d’entretien ou d’amélioration des parties communes.',
      points: [
        'Gestion courante claire pour propriétaires et conseils syndicaux',
        'Mise en concurrence de plusieurs devis pour vos travaux',
        'Vérification sur place de la bonne exécution des chantiers'
      ],
      img: 'assets/img/belfort.jpg',
      alt: 'Patrimoine immobilier à Belfort et Altkirch',
      selectVal: 'Syndic de copropriété'
    }
  };

  const tabBtns = document.querySelectorAll('.tab-btn');
  const pTitle = document.getElementById('panelTitle');
  const pDesc = document.getElementById('panelDesc');
  const pPoints = document.getElementById('panelPoints');
  const pImg = document.getElementById('panelImg');
  const pCta = document.getElementById('panelCta');
  const sujetSelect = document.getElementById('sujet');

  const renderMode = (key) => {
    const m = modes[key];
    if (!m) return;
    tabBtns.forEach(b => b.classList.toggle('is-active', b.dataset.mode === key));
    pTitle.textContent = m.title;
    pDesc.textContent = m.desc;
    pPoints.innerHTML = m.points.map(pt => '<li>' + pt + '</li>').join('');
    pImg.src = m.img;
    pImg.alt = m.alt;
    pCta.dataset.preset = m.selectVal;
  };
  tabBtns.forEach(b => b.addEventListener('click', () => renderMode(b.dataset.mode)));
  if (pCta && sujetSelect) {
    pCta.addEventListener('click', () => {
      if (pCta.dataset.preset) sujetSelect.value = pCta.dataset.preset;
    });
  }

  // Form handler (demo-safe)
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  if (form && status) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nom = document.getElementById('nom').value.trim();
      const email = document.getElementById('email').value.trim();
      const sujet = sujetSelect ? sujetSelect.value : 'Projet immobilier';
      const msg = document.getElementById('message').value.trim();
      status.textContent = 'Merci ' + (nom || '') + ' — votre demande (« ' + sujet + ' ») est prête. Vous pouvez aussi nous joindre directement au +33 6 41 92 57 88.';
      const mailto = 'mailto:contact@respir-immo.fr?subject=' + encodeURIComponent('Demande Respir’Immo : ' + sujet) + '&body=' + encodeURIComponent('Nom : ' + nom + '\nE-mail : ' + email + '\nProjet : ' + sujet + '\n\n' + msg);
      window.location.href = mailto;
    });
  }

  // GSAP subtle reveals
  if (window.gsap && window.ScrollTrigger && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('.hero-copy > *', { y: 20, opacity: 0, duration: 0.65, stagger: 0.08, ease: 'power2.out' });
    gsap.from('.hero-frame', { y: 24, opacity: 0, duration: 0.75, delay: 0.15, ease: 'power2.out' });
    document.querySelectorAll('.service-card, .territory-card').forEach((el) => {
      gsap.from(el, {
        y: 22, opacity: 0, duration: 0.6, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 86%', once: true }
      });
    });
  }
});

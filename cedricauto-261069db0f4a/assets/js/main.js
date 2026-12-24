(() => {
  const header = document.getElementById('siteHeader');
  const mobileBar = document.getElementById('mobileBar');
  const toggle = document.getElementById('menuToggle');
  const drawer = document.getElementById('mobileDrawer');
  const bg = document.getElementById('drawerBg');
  const closeBtn = document.getElementById('drawerClose');

  const onScroll = () => {
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 36);
    mobileBar?.classList.toggle('is-visible', y > 480);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setDrawer = (open) => {
    drawer?.classList.toggle('is-open', open);
    bg?.classList.toggle('is-open', open);
    toggle?.setAttribute('aria-expanded', String(open));
  };
  toggle?.addEventListener('click', () => setDrawer(true));
  closeBtn?.addEventListener('click', () => setDrawer(false));
  bg?.addEventListener('click', () => setDrawer(false));
  document.querySelectorAll('.d-link').forEach(a => a.addEventListener('click', () => setDrawer(false)));

  const needs = {
    atelier: {
      img: 'assets/img/atelier-megane.jpg',
      alt: 'Entretien et réparation toutes marques chez Cédric Automobiles',
      title: 'Réparation & entretien toutes marques',
      desc: 'Nos techniciens certifiés interviennent sur toutes les marques et tous les modèles avec des outils de diagnostic précis et des pièces de qualité.',
      list: [
        'Vidanges, filtres, contrôle des pneus et inspections de sécurité',
        'Freins, transmission, moteur, parallélisme et climatisation',
        'Prise en charge rapide à L’Isle-d’Espagnac avec devis sous 72 h'
      ],
      cta: 'Prendre rendez-vous atelier',
      telLabel: 'Atelier : 09 87 16 92 04',
      telHref: 'tel:+33987169204',
      selectVal: 'Entretien / Réparation atelier'
    },
    vente: {
      img: 'assets/img/atelier-arkana.jpg',
      alt: 'Véhicules neufs et occasion contrôlés par Saint Georges Occasions',
      title: 'Véhicules neufs & d’occasion au Gond-Pontouvre',
      desc: 'Citadines, berlines, SUV ou véhicules utilitaires : chaque véhicule est rigoureusement inspecté et entretenu par notre atelier avant la vente.',
      list: [
        'Large sélection pour particuliers et professionnels',
        'Contrôle complet et révision atelier avant remise des clés',
        'Accompagnement personnalisé et démarche carte grise sur place'
      ],
      cta: 'Contacter le service vente',
      telLabel: 'Vente : 06 69 46 46 25',
      telHref: 'tel:+33669464625',
      selectVal: 'Achat véhicule neuf ou occasion'
    },
    depot: {
      img: 'assets/img/hero-camaro.jpg',
      alt: 'Service dépôt-vente clé en main Cédric Automobiles',
      title: 'Dépôt-vente simple et sécurisé',
      desc: 'Confiez-nous la vente de votre véhicule : nous gérons l’estimation, la préparation mécanique, les annonces, les visites et les formalités.',
      list: [
        'Inspection atelier pour rassurer chaque acheteur potentiel',
        'Mise en valeur, diffusion et gestion complète des visites',
        'Zéro tracas administratif ni négociation à gérer seul'
      ],
      cta: 'Vendre mon véhicule',
      telLabel: 'Vente : 06 69 46 46 25',
      telHref: 'tel:+33669464625',
      selectVal: 'Dépôt-vente de mon véhicule'
    },
    cartegrise: {
      img: 'assets/img/carte-grise-ants.jpg',
      alt: 'Service Carte Grise agréé Ministère de l Intérieur ANTS',
      title: 'Vos démarches de Carte Grise sur place',
      desc: 'En tant que professionnel habilité et agréé par le Ministère de l’Intérieur, nous effectuons directement vos demandes de certificat d’immatriculation.',
      list: [
        'Changement de titulaire suite à l’achat d’un véhicule',
        'Demande de duplicata et changement d’adresse',
        'Traitement fiable sans erreur de dossier ANTS'
      ],
      cta: 'Faire ma carte grise',
      telLabel: 'Atelier : 09 87 16 92 04',
      telHref: 'tel:+33987169204',
      selectVal: 'Démarche Carte Grise (ANTS)'
    }
  };

  const nImg = document.getElementById('needImg');
  const nTitle = document.getElementById('needTitle');
  const nDesc = document.getElementById('needDesc');
  const nList = document.getElementById('needList');
  const nCta = document.getElementById('needCta');
  const nTel = document.getElementById('needTel');
  const cTopic = document.getElementById('cTopic');

  document.querySelectorAll('.need-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-need');
      const d = needs[key];
      if (!d) return;
      document.querySelectorAll('.need-tab').forEach(b => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      if (nImg) { nImg.src = d.img; nImg.alt = d.alt; }
      if (nTitle) nTitle.textContent = d.title;
      if (nDesc) nDesc.textContent = d.desc;
      if (nList) nList.innerHTML = d.list.map(i => '<li>' + i + '</li>').join('');
      if (nCta) nCta.innerHTML = d.cta + ' <span class="k-arrow">→</span>';
      if (nTel) { nTel.textContent = d.telLabel; nTel.setAttribute('href', d.telHref); }
      if (cTopic) cTopic.value = d.selectVal;
    });
  });

  const form = document.getElementById('cedricForm');
  const status = document.getElementById('cStatus');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('cName').value.trim();
    const contact = document.getElementById('cContact').value.trim();
    const topic = document.getElementById('cTopic').value;
    const msg = document.getElementById('cMsg').value.trim();
    const subject = encodeURIComponent('Demande : ' + topic + ' (' + name + ')');
    const body = encodeURIComponent('Nom : ' + name + '\nContact : ' + contact + '\nObjet : ' + topic + '\n\nMessage :\n' + msg);
    if (status) status.textContent = 'Merci ! Votre messagerie s’ouvre pour envoyer la demande à garagecedricautomobiles@gmail.com.';
    window.location.href = 'mailto:garagecedricautomobiles@gmail.com?subject=' + subject + '&body=' + body;
  });

  if (window.gsap && window.ScrollTrigger && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.utils.toArray('.reveal').forEach((el) => {
      gsap.from(el, {
        y: 20, opacity: 0, duration: 0.68, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
  }
})();

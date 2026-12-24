(() => {
  const header = document.getElementById('siteHeader');
  const stickyBar = document.getElementById('mobileStickyBar');
  const toggle = document.getElementById('menuToggle');
  const drawer = document.getElementById('mobileDrawer');
  const backdrop = document.getElementById('drawerBackdrop');
  const closeBtn = document.getElementById('drawerClose');

  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 36);
    if (stickyBar) stickyBar.classList.toggle('is-visible', y > 480);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setDrawer = (open) => {
    drawer?.classList.toggle('is-open', open);
    backdrop?.classList.toggle('is-open', open);
    toggle?.setAttribute('aria-expanded', String(open));
  };
  toggle?.addEventListener('click', () => setDrawer(true));
  closeBtn?.addEventListener('click', () => setDrawer(false));
  backdrop?.addEventListener('click', () => setDrawer(false));
  document.querySelectorAll('.drawer-link').forEach(a => a.addEventListener('click', () => setDrawer(false)));

  // Interactive Room Showcase
  const rooms = {
    bad: {
      img: 'assets/img/hero.jpg',
      alt: 'Individuelles Bad mit Großformat-Fliesen',
      title: 'In Ihrem Bad schaffen wir Lebensraum',
      desc: 'Vom ruhigen Rückzugsort mit großformatigen Wandplatten bis zur fein abgestimmten Lichtnische: Wir setzen Ihr Wunschbad sauber und termingerecht um.',
      specs: [
        'Großformatige Wand- und Bodenfliesen mit ruhigem Fugenbild',
        'Saubere Abdichtung nach Norm in Dusche und Nassbereichen',
        'Individuelle Nischen, Ablagen und Waschtisch-Einbindungen'
      ],
      cta: 'Projekt für mein Bad anfragen',
      selectVal: 'Individuelles Bad / Badsanierung'
    },
    naturstein: {
      img: 'assets/img/naturstein-waschtisch.jpg',
      alt: 'Naturstein-Waschtisch und warmtonige Platten',
      title: 'Naturstein & Glasmosaik mit Charakter',
      desc: 'Ob edler Naturstein oder ausdrucksstarkes Glasmosaik – wir verarbeiten anspruchsvolle Materialien mit dem richtigen Blick für Struktur und Licht.',
      specs: [
        'Fachgerechte Verlegung von Naturstein, Platten und Glasmosaik',
        'Abgestimmte Formate und Farben für harmonische Übergänge',
        'Pflege- und Imprägnierhinweise aus Meisterhand'
      ],
      cta: 'Beratung zu Naturstein & Mosaik',
      selectVal: 'Naturstein & Mosaik'
    },
    barrierefrei: {
      img: 'assets/img/bad-mosaik.jpg',
      alt: 'Helles barrierefreies Bad mit ebenem Zugang',
      title: 'Barrierefreies Wohnen ohne Kompromisse',
      desc: 'Komfort, Sicherheit und modernes Design schließen sich nicht aus: bodengleiche Duschen und griffige Beläge für langfristigen Wohnkomfort.',
      specs: [
        'Schwellenlose, bodengleiche Duschbereiche',
        'Rutschhemmende Bodenfliesen in moderner Optik',
        'Durchdachte Planung für alle Lebensphasen'
      ],
      cta: 'Barrierefreien Umbau anfragen',
      selectVal: 'Barrierefreies Wohnen'
    },
    wohnen: {
      img: 'assets/img/bad-klassik.jpg',
      alt: 'Wohnliche Kombination aus Fliesen, Mosaik und Holz',
      title: 'Küche, Wohnbereich, Terrasse & Balkon',
      desc: 'Fliesen und Platten verbinden Innen- und Außenbereiche dauerhaft – pflegeleicht, robust und exakt auf Ihre Architektur abgestimmt.',
      specs: [
        'Belastbare Bodenbeläge für Küche, Flur und Wohnbereich',
        'Frostsichere Verlegung auf Terrasse und Balkon',
        'Saubere Anschlüsse an Holz, Glas und Putzflächen'
      ],
      cta: 'Wohnbereich oder Terrasse anfragen',
      selectVal: 'Küche, Wohnbereich, Terrasse & Balkon'
    }
  };

  const rImg = document.getElementById('roomImg');
  const rTitle = document.getElementById('roomTitle');
  const rDesc = document.getElementById('roomDesc');
  const rSpecs = document.getElementById('roomSpecs');
  const rCta = document.getElementById('roomCta');
  const fArea = document.getElementById('fArea');

  document.querySelectorAll('.room-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-room');
      const data = rooms[key];
      if (!data) return;
      document.querySelectorAll('.room-tab').forEach(b => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      if (rImg) { rImg.src = data.img; rImg.alt = data.alt; }
      if (rTitle) rTitle.textContent = data.title;
      if (rDesc) rDesc.textContent = data.desc;
      if (rSpecs) rSpecs.innerHTML = data.specs.map(s => '<li>' + s + '</li>').join('');
      if (rCta) rCta.innerHTML = data.cta + ' <span class="arrow">→</span>';
      if (fArea) fArea.value = data.selectVal;
    });
  });

  // Contact form
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('fName').value.trim();
    const contact = document.getElementById('fContact').value.trim();
    const area = document.getElementById('fArea').value;
    const msg = document.getElementById('fMsg').value.trim();
    const subject = encodeURIComponent('Projektanfrage: ' + area + ' (' + name + ')');
    const body = encodeURIComponent('Name: ' + name + '\nKontakt: ' + contact + '\nBereich: ' + area + '\n\nNachricht:\n' + msg);
    if (status) status.textContent = 'Vielen Dank! Ihr E-Mail-Programm wird mit Ihrer Anfrage an info@fliesenbaur.de geöffnet.';
    window.location.href = 'mailto:info@fliesenbaur.de?subject=' + subject + '&body=' + body;
  });

  // GSAP subtle entrance
  if (window.gsap && window.ScrollTrigger && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.utils.toArray('.reveal').forEach((el) => {
      gsap.from(el, {
        y: 22,
        opacity: 0,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
  }
})();

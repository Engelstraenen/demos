
const fleetData = {
  b: {
    tag: 'KLASSE B · PKW & CABRIO',
    title: 'Klasse B — Ausbildung im VW T-Roc Cabrio',
    desc: 'Moderne Pkw-Ausbildung mit erfahrenen Fahrlehrern der 3. Generation. Auf Wunsch sogar offen unterwegs im eigenen Fahrschul-Cabrio.',
    points: ['Moderne Schulungsfahrzeuge in Ostheim & Gremberg', 'Ruhiger Einstieg auch im Fahrsimulator möglich', 'Kompetente Begleitung bis zur praktischen Prüfung'],
    img: 'assets/img/original-2.jpg',
    alt: 'VW T-Roc Cabrio der ABC-Fahrschule'
  },
  sim: {
    tag: 'FILIALE KÖLN-OSTHEIM · DEGENER 360°',
    title: 'Stressfrei starten im 360°-Fahrsimulator',
    desc: 'Für deine ersten Fahrstunden steht dir in unserer Filiale in Köln-Ostheim ein moderner Fahrsimulator zur Verfügung — sicher schalten, lenken und Verkehrsregeln trainieren, bevor es in den Kölner Verkehr geht.',
    points: ['Realistisches Cockpit mit Drei-Monitor-Sicht', 'Ideal gegen Nervosität bei den allerersten Stunden', 'Direkt in der Filiale Rösrather Straße 19 in Ostheim'],
    img: 'assets/img/hero.jpg',
    alt: '360-Grad Fahrsimulator der ABC-Fahrschule in Köln-Ostheim'
  },
  a: {
    tag: 'ZWEIRAD · MOFA, AM, A1, A2, A',
    title: 'Motorrad- & Zweirad-Klassen A bis Mofa',
    desc: 'Vom ersten Roller bis zur offenen Klasse A: Wir begleiten dich sicher auf zwei Rädern durch Grundfahraufgaben, Überlandfahrten und Prüfung.',
    points: ['Ausbildung in den Klassen Mofa, AM, A1, A2 und A', 'Handliche, moderne Fahrschul-Motorräder', 'Praxisnahe Sicherheitstipps von erfahrenen Fahrlehrern'],
    img: 'assets/img/original-3.jpg',
    alt: 'Fahrschul-Motorrad der ABC-Fahrschule'
  },
  be: {
    tag: 'KLASSE BE · ANHÄNGER',
    title: 'Klasse BE — Sicher rangieren mit Anhänger',
    desc: 'Für Wohnwagen, Pferdeanhänger oder Transportanhänger: Mit unserem eigenen Fahrschul-Anhänger trainierst du Ankuppeln, Rückwärtsfahren und sicheres Fahren im Gespann.',
    points: ['Praxisnahes Rangier- und Einparktraining', 'Überschaubarer Zeitaufwand auf Basis der Klasse B', 'Auch in Kombination mit Handicap-Ausbildung möglich'],
    img: 'assets/img/original-5.jpg',
    alt: 'Fahrschul-Anhänger der ABC-Fahrschule'
  },
  handicap: {
    tag: 'BARRIEREFREI MOBIL · KLASSE B & BE',
    title: 'Handicap-Ausbildung mit Spezialfahrzeug',
    desc: 'Viele Einschränkungen der unteren oder oberen Extremitäten können im Fahrzeug ausgeglichen werden — für den Erwerb oder Erhalt deiner Fahrerlaubnis.',
    points: ['Speziell angepasstes Fahrzeug mit Zentralcommander', 'Handgas & Gas links fest verbaut', 'Persönliche Beratung zu Ablauf und Möglichkeiten'],
    img: 'assets/img/original-6.jpg',
    alt: 'Handicap-Ausbildung bei der ABC-Fahrschule'
  }
};

const branches = {
  ostheim: {
    name: 'Filiale Köln-Ostheim',
    addr: 'Rösrather Straße 19, 51107 Köln',
    tel: '0221 / 89 61 21',
    telHref: 'tel:+49221896121',
    extra: 'Inkl. 360°-Fahrsimulator direkt vor Ort'
  },
  gremberg: {
    name: 'Filiale Köln-Gremberg',
    addr: 'Esserstr. 77, 51105 Köln',
    tel: '0221 / 83 37 71',
    telHref: 'tel:+49221833771',
    extra: 'Zentrale Anlaufstelle für Gremberg & Umgebung'
  }
};

document.addEventListener('DOMContentLoaded', () => {
  const topbar = document.getElementById('topbarWrap');
  window.addEventListener('scroll', () => {
    topbar.classList.toggle('is-scrolled', window.scrollY > 40);
  }, { passive: true });

  // Mobile drawer
  const toggle = document.getElementById('mobToggle');
  const drawer = document.getElementById('mobDrawer');
  const closeBtn = document.getElementById('mobClose');
  toggle?.addEventListener('click', () => drawer.classList.add('is-open'));
  closeBtn?.addEventListener('click', () => drawer.classList.remove('is-open'));
  drawer?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => drawer.classList.remove('is-open')));

  // Fleet tabs
  const tabs = document.querySelectorAll('.tab-btn');
  const fImg = document.getElementById('fleetImg');
  const fTag = document.getElementById('fleetTag');
  const fTitle = document.getElementById('fleetTitle');
  const fDesc = document.getElementById('fleetDesc');
  const fList = document.getElementById('fleetList');
  tabs.forEach(btn => {
    btn.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('is-active'));
      btn.classList.add('is-active');
      const d = fleetData[btn.dataset.key];
      if (!d) return;
      fImg.src = d.img; fImg.alt = d.alt;
      fTag.textContent = d.tag; fTitle.textContent = d.title; fDesc.textContent = d.desc;
      fList.innerHTML = d.points.map(p => '<li>' + p + '</li>').join('');
    });
  });

  // Branch switcher
  const bBtns = document.querySelectorAll('.branch-btn');
  const bName = document.getElementById('bName');
  const bAddr = document.getElementById('bAddr');
  const bTel = document.getElementById('bTel');
  const bExtra = document.getElementById('bExtra');
  const bCall = document.getElementById('bCall');
  bBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      bBtns.forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const br = branches[btn.dataset.branch];
      bName.textContent = br.name;
      bAddr.textContent = br.addr;
      bTel.textContent = br.tel; bTel.href = br.telHref;
      bExtra.textContent = br.extra;
      bCall.href = br.telHref;
    });
  });

  // Form submit micro-interaction
  const form = document.getElementById('regForm');
  const submit = document.getElementById('regSubmit');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    submit.classList.add('is-sent');
    submit.innerHTML = '<span class="btn-split-text">✓ Anfrage gesendet — wir melden uns kurzfristig</span><span class="btn-split-icon">✓</span>';
    setTimeout(() => {
      form.reset();
      submit.classList.remove('is-sent');
      submit.innerHTML = '<span class="btn-split-text">Unverbindlich anfragen</span><span class="btn-split-icon"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 9h12M10 4l5 5-5 5"/></svg></span>';
    }, 3600);
  });

  if (window.gsap && window.ScrollTrigger && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('.hero-anim', { y: 22, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out' });
    gsap.utils.toArray('.scroll-anim').forEach(el => {
      gsap.from(el, { y: 24, opacity: 0, duration: 0.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
  }
});

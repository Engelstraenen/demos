
const treatments = {
  krullen: {
    tag: 'CC1 KRULLENKAPPER IN VLAARDINGEN',
    title: 'Krullen knippen met de CC1-techniek',
    desc: 'Elke krul valt anders. Met de gespecialiseerde CC1-knipmethode kijken wij naar de natuurlijke valling en veerkracht van jouw haar, zodat jouw krullen luchtig en gedefinieerd vallen — ook weken na je bezoek.',
    points: ['Persoonlijk krullenadvies afgestemd op jouw krultype', 'Speciale verzorging en producten voor veerkrachtige krullen', 'Rustige behandeling met alle aandacht voor jouw wensen'],
    tipTitle: 'WAAROM CC1 BIJ ARACHNE?',
    tipText: 'Wij nemen bewust de tijd voor dames én heren met slag of krullen. Samen kijken we welke knip- en stylingroutine thuis het makkelijkst werkt.'
  },
  olaplex: {
    tag: 'HAARHERSTEL & SCHADEBEPERKING',
    title: 'Haarherstel met Olaplex',
    desc: 'Is je haar verzwakt door kleuren, hitte of invloeden van buitenaf? Met Olaplex herstellen we de interne structuur van het haar en beperken we schade tijdens en na behandelingen.',
    points: ['Gericht herstel van verzwakt of beschadigd haar', 'Te combineren met kleuringen voor extra bescherming', 'Zichtbaar zachter, sterker en glanzender resultaat'],
    tipTitle: 'EXTRA ZORG BIJ KLEUREN',
    tipText: 'Olaplex helpt de haarvezel te beschermen, zodat je haar ook na een kleurbehandeling gezond aanvoelt.'
  },
  hoofdhuid: {
    tag: 'DISCREET & DESKUNDIG ADVIES',
    title: 'Haar- en hoofdhuidproblemen',
    desc: 'Heb je last van haaruitval, een gevoelige hoofdhuid, schilfers, psoriasis, eczeem of vet haar? Wij luisteren rustig en bieden deskundig advies en zachte begeleiding.',
    points: ['Begeleiding bij haaruitval, dunner wordend haar en chemotherapie', 'Milde aanpak bij schilfers, psoriasis, eczeem en vet haar', 'Persoonlijke aandacht in een rustige, vertrouwde salon'],
    tipTitle: 'ALLE AANDACHT IN DE STOEL',
    tipText: 'Tijdens behandelingen nemen we de telefoon niet op, zodat elke klant in alle rust geholpen wordt.'
  },
  kleur: {
    tag: 'DAMES- EN HERENKAPPER SINDS 1974',
    title: 'Haarkleuringen & persoonlijke styling',
    desc: 'Van subtiele nuances en grijsdekking tot een frisse nieuwe tint: wij stemmen de haarkleuring af op jouw huidtint, haarconditie en stijl, altijd met oog voor gezond haar.',
    points: ['Kleuradvies op maat door Esther, Marlies, Ingrid, Nanda en Marja', 'Combinatie met Olaplex schadebeperking mogelijk', 'Gratis parkeren direct bij de salon aan de Voorstraat 57'],
    tipTitle: 'SINDS 1974 IN VLAARDINGEN',
    tipText: 'Ruim 50 jaar vakmanschap en een vast, warm team — zodat jij met een goed gevoel én mooi haar de deur uitgaat.'
  }
};

document.addEventListener('DOMContentLoaded', () => {
  const nav = document.getElementById('salonNav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 36);
  }, { passive: true });

  // Mobile sheet
  const mobBtn = document.getElementById('mobBtn');
  const mobSheet = document.getElementById('mobSheet');
  const mobClose = document.getElementById('mobSheetClose');
  mobBtn?.addEventListener('click', () => mobSheet.classList.add('is-open'));
  mobClose?.addEventListener('click', () => mobSheet.classList.remove('is-open'));
  mobSheet?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobSheet.classList.remove('is-open')));

  // Treatment Switcher
  const tTabs = document.querySelectorAll('.treat-tab');
  const tTag = document.getElementById('tTag');
  const tTitle = document.getElementById('tTitle');
  const tDesc = document.getElementById('tDesc');
  const tPoints = document.getElementById('tPoints');
  const tTipTitle = document.getElementById('tTipTitle');
  const tTipText = document.getElementById('tTipText');
  tTabs.forEach(btn => {
    btn.addEventListener('click', () => {
      tTabs.forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const d = treatments[btn.dataset.treat];
      if (!d) return;
      tTag.textContent = d.tag;
      tTitle.textContent = d.title;
      tDesc.textContent = d.desc;
      tPoints.innerHTML = d.points.map(p => '<li>' + p + '</li>').join('');
      tTipTitle.textContent = d.tipTitle;
      tTipText.textContent = d.tipText;
    });
  });

  // Plus-to-Cross Accordion
  document.querySelectorAll('.acc-trigger').forEach(trig => {
    trig.addEventListener('click', () => {
      const item = trig.closest('.acc-item');
      const wasOpen = item.classList.contains('is-open');
      document.querySelectorAll('.acc-item').forEach(i => i.classList.remove('is-open'));
      if (!wasOpen) item.classList.add('is-open');
    });
  });

  // Appointment Form "To Sent"
  const form = document.getElementById('apptForm');
  const btn = document.getElementById('apptSubmit');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    btn.classList.add('is-sent');
    btn.textContent = '✓ Aanvraag verzonden — we nemen snel contact op';
    setTimeout(() => {
      form.reset();
      btn.classList.remove('is-sent');
      btn.textContent = 'Afspraak of advies aanvragen →';
    }, 3600);
  });

  if (window.gsap && window.ScrollTrigger && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('.hero-in', { y: 20, opacity: 0, duration: 0.72, stagger: 0.08, ease: 'power3.out' });
    gsap.utils.toArray('.scroll-in').forEach(el => {
      gsap.from(el, { y: 22, opacity: 0, duration: 0.62, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
  }
});

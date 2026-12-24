document.addEventListener('DOMContentLoaded', () => {
  const wrap = document.getElementById('headerWrap');
  const mobileBar = document.getElementById('mobileBar');
  const menuBtn = document.getElementById('menuBtn');
  const drawer = document.getElementById('mobileDrawer');

  const onScroll = () => {
    const y = window.scrollY;
    wrap.classList.toggle('is-scrolled', y > 32);
    if (mobileBar) mobileBar.classList.toggle('is-visible', y > 400);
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

  const data = {
    fodpleje: {
      title: 'Klinisk fodpleje — almindelig eller luksus',
      desc: 'Gør noget godt for dine fødder. Du får altid et dejligt fodbad og fjernet hård hud og ligtorne, uanset hvilken behandling du vælger — med eller uden lakering af negle.',
      bullets: [
        'Almindelig fodbehandling eller luksus fodpleje efter dit behov',
        'Behandling af nedgroede negle (ikke bøjlebehandlinger), svamp, fodvorter, hård hud, hælrevner og ligtorne',
        'Mulighed for kurbehandling og semi-permanent lak fra CND'
      ],
      img: 'assets/img/gitte-hero.webp',
      alt: 'Gitte udfører klinisk fodpleje i Nybøl ved Sønderborg',
      preset: 'Klinisk fodpleje'
    },
    manicure: {
      title: 'Manicure & pleje af hænderne',
      desc: 'Hænderne er dit visitkort. Dine negle bliver klippet, filet og formet, og neglebånd skubbes nænsomt og rettes til — med eller uden semi-permanent CND-lak.',
      bullets: [
        'Skånsom klipning, filing og formning af neglene',
        'Pleje og tilretning af neglebånd samt kurbehandling af hænder',
        'Valgfri lakering med holdbar semi-permanent lak fra CND'
      ],
      img: 'assets/img/gitte-hero.webp',
      alt: 'Personlig manicure og neglepleje i Gitte’s klinik',
      preset: 'Manicure / CND lak'
    },
    nada: {
      title: 'NADA øreakupunktur — ro for krop og sind',
      desc: 'Tilbydes som tillæg til din fodbehandling eller manicure. En blid behandlingsform, der afbalancerer og styrker kroppens funktioner både fysisk og psykisk.',
      bullets: [
        'Uddannet NADA akupunktør siden 2020',
        'Ideelt som afslappende tillæg til fodpleje eller manicure',
        'Fokus på indre ro, balance og velvære i trygge rammer'
      ],
      img: 'assets/img/nada.webp',
      alt: 'NADA øreakupunktur hos Gitte’s klinik i Sønderborg',
      preset: 'NADA øreakupunktur (tillæg)'
    }
  };

  const tabs = document.querySelectorAll('.treat-tab');
  const tTitle = document.getElementById('treatTitle');
  const tDesc = document.getElementById('treatDesc');
  const tBullets = document.getElementById('treatBullets');
  const tImg = document.getElementById('treatImg');
  const tCta = document.getElementById('treatCta');
  const selectEl = document.getElementById('behandling');

  const setTab = (k) => {
    const item = data[k];
    if (!item) return;
    tabs.forEach(t => t.classList.toggle('is-active', t.dataset.tab === k));
    tTitle.textContent = item.title;
    tDesc.textContent = item.desc;
    tBullets.innerHTML = item.bullets.map(b => '<li>' + b + '</li>').join('');
    tImg.src = item.img;
    tImg.alt = item.alt;
    tCta.dataset.preset = item.preset;
  };
  tabs.forEach(t => t.addEventListener('click', () => setTab(t.dataset.tab)));
  if (tCta && selectEl) {
    tCta.addEventListener('click', () => {
      if (tCta.dataset.preset) selectEl.value = tCta.dataset.preset;
    });
  }

  const form = document.getElementById('bookingForm');
  const msgEl = document.getElementById('formMsg');
  if (form && msgEl) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const navn = document.getElementById('navn').value.trim();
      const kontakt = document.getElementById('kontakt').value.trim();
      const beh = selectEl ? selectEl.value : 'Behandling';
      const note = document.getElementById('besked').value.trim();
      msgEl.textContent = 'Tak ' + (navn || '') + ' — din forespørgsel om ' + beh + ' er klar. Du kan også ringe direkte på 22 20 13 12.';
      window.location.href = 'mailto:gitte@gittesklinik.dk?subject=' + encodeURIComponent('Tidsbestilling: ' + beh) + '&body=' + encodeURIComponent('Navn: ' + navn + '\nTelefon/E-mail: ' + kontakt + '\nBehandling: ' + beh + '\n\n' + note);
    });
  }

  if (window.gsap && window.ScrollTrigger && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('.hero-copy > *', { y: 18, opacity: 0, duration: 0.65, stagger: 0.08, ease: 'power2.out' });
    gsap.from('.portrait-frame', { y: 22, opacity: 0, duration: 0.75, delay: 0.14, ease: 'power2.out' });
    document.querySelectorAll('.story-card').forEach((el) => {
      gsap.from(el, { y: 18, opacity: 0, duration: 0.55, scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
    });
  }
});

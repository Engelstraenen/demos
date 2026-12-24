(() => {
  const header = document.getElementById('siteHeader');
  const mobileBar = document.getElementById('mobileBar');
  const menuBtn = document.getElementById('menuBtn');
  const mobileNav = document.getElementById('mobileNav');

  const onScroll = () => {
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 36);
    mobileBar?.classList.toggle('is-visible', y > 460);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  menuBtn?.addEventListener('click', () => {
    const open = mobileNav?.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', String(Boolean(open)));
  });
  document.querySelectorAll('.m-link').forEach(a => a.addEventListener('click', () => {
    mobileNav?.classList.remove('is-open');
    menuBtn?.setAttribute('aria-expanded', 'false');
  }));

  const branches = {
    poll: {
      name: 'Büro Köln-Poll',
      note: 'Persönliche Beratung zu Grabmalen, Restauration und Vorsorge in Köln-Poll.',
      addr: 'Allerseelenstr. 23, 51105 Köln-Poll',
      tel: '0221 / 81 11 31',
      href: 'tel:+49221811131',
      selectVal: 'Köln-Poll (Allerseelenstr. 23)'
    },
    rodenkirchen: {
      name: 'Büro Köln-Rodenkirchen',
      note: 'Persönliche Beratung zu Grabmalen, Naturstein-Stelen und Restauration in Köln-Rodenkirchen.',
      addr: 'Sürther Str. 135, 50999 Köln-Rodenkirchen',
      tel: '0221 / 719 65 65',
      href: 'tel:+492217196565',
      selectVal: 'Köln-Rodenkirchen (Sürther Str. 135)'
    }
  };

  const bName = document.getElementById('branchName');
  const bNote = document.getElementById('branchNote');
  const bAddr = document.getElementById('branchAddr');
  const bTel = document.getElementById('branchTel');
  const wBranch = document.getElementById('wBranch');

  document.querySelectorAll('.branch-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.getAttribute('data-branch');
      const d = branches[k];
      if (!d) return;
      document.querySelectorAll('.branch-btn').forEach(b => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      if (bName) bName.textContent = d.name;
      if (bNote) bNote.textContent = d.note;
      if (bAddr) bAddr.textContent = d.addr;
      if (bTel) { bTel.textContent = d.tel; bTel.setAttribute('href', d.href); }
      if (wBranch) wBranch.value = d.selectVal;
    });
  });

  const form = document.getElementById('wimmerForm');
  const status = document.getElementById('wStatus');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('wName').value.trim();
    const contact = document.getElementById('wContact').value.trim();
    const branch = document.getElementById('wBranch').value;
    const msg = document.getElementById('wMsg').value.trim();
    const subject = encodeURIComponent('Beratungsanfrage (' + branch + ') – ' + name);
    const body = encodeURIComponent('Name: ' + name + '\nKontakt: ' + contact + '\nStandort: ' + branch + '\n\nAnliegen:\n' + msg);
    if (status) status.textContent = 'Vielen Dank. Ihr E-Mail-Programm wird für die Nachricht an info@grabmale-wimmer.de geöffnet.';
    window.location.href = 'mailto:info@grabmale-wimmer.de?subject=' + subject + '&body=' + body;
  });

  if (window.gsap && window.ScrollTrigger && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.utils.toArray('.reveal').forEach((el) => {
      gsap.from(el, {
        y: 20, opacity: 0, duration: 0.72, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
  }
})();

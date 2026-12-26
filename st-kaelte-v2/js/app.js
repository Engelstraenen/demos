const hd = document.getElementById('hd');
const onScroll = () => hd.classList.toggle('small', scrollY > 30);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

const burger = document.getElementById('burger');
const drawer = document.getElementById('drawer');
burger?.addEventListener('click', () => {
  const open = !drawer.classList.contains('open');
  drawer.classList.toggle('open', open);
  drawer.hidden = !open;
  burger.setAttribute('aria-expanded', String(open));
});
drawer?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  drawer.classList.remove('open'); drawer.hidden = true; burger.setAttribute('aria-expanded', 'false');
}));

const film = document.getElementById('anlage');
const cv = document.getElementById('film-cv');
if (film && cv) {
  const ctx = cv.getContext('2d');
  const N = 48;
  const imgs = new Array(N);
  const src = i => 'film/' + String(i + 1).padStart(3, '0') + '.webp';
  let loaded = false;
  const loadAll = () => {
    if (loaded) return; loaded = true;
    for (let i = 0; i < N; i++) {
      const im = new Image();
      im.src = src(i);
      im.onload = () => { if (i === 0) draw(0); };
      imgs[i] = im;
    }
  };
  const draw = (i) => {
    const im = imgs[i];
    if (!im || !im.complete || !im.naturalWidth) return;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(im, 0, 0, cv.width, cv.height);
  };
  new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) loadAll(); }, { rootMargin: '140% 0px' }).observe(film);
  const bar = document.getElementById('film-bar');
  const sts = [...document.querySelectorAll('#film-st li')];
  const tick = () => {
    const r = film.getBoundingClientRect();
    const total = film.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
    const idx = Math.round(p * (N - 1));
    draw(idx);
    if (bar) bar.style.width = (p * 100) + '%';
    const s = Math.min(sts.length - 1, Math.floor(p * sts.length));
    sts.forEach((li, i) => li.classList.toggle('on', i === s));
  };
  addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', tick);
  tick();
}

const reel = document.getElementById('reel');
const play = document.getElementById('reelplay');
play?.addEventListener('click', () => {
  reel.play();
  play.classList.add('is-playing');
});
reel?.addEventListener('click', () => { if (!reel.paused) { reel.pause(); play.classList.remove('is-playing'); } });

const form = document.getElementById('form');
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const d = new FormData(form);
  const body = 'Name: ' + (d.get('name')||'') + '\nE-Mail: ' + (d.get('email')||'') + '\nTelefon: ' + (d.get('telefon')||'') + '\n\n' + (d.get('nachricht')||'');
  location.href = 'mailto:info@st-kaeltetechnik.de?subject=' + encodeURIComponent('Anfrage über die Website') + '&body=' + encodeURIComponent(body);
});

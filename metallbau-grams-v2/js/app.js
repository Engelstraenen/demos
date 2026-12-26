(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const hd = $('#hd');
  const onScroll = () => hd.classList.toggle('small', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const menu = $('#menu'), panel = $('#panel');
  const setPanel = open => { menu.setAttribute('aria-expanded', open); panel.hidden = !open; document.body.style.overflow = open ? 'hidden' : ''; };
  menu.addEventListener('click', () => setPanel(panel.hidden));
  $$('a', panel).forEach(a => a.addEventListener('click', () => setPanel(false)));

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(el => io.observe(el));

  // mobile contact bar after hero
  const mbar = $('#mbar'), hero = $('.hero');
  if (mbar && hero) new IntersectionObserver(es => mbar.classList.toggle('show', !es[0].isIntersecting), { threshold: 0.05 }).observe(hero);

  // forms: demo only
  $$('.form').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const req = $$('[required]', f);
    let ok = true;
    req.forEach(i => { const bad = !i.value.trim(); i.style.borderColor = bad ? '#c2410c' : ''; if (bad) ok = false; });
    if (!ok) { req.find(i => !i.value.trim()).focus(); return; }
    const btn = $('button[type=submit]', f); btn.querySelector('span').textContent = '✓ Gesendet';
    $('.done', f).hidden = false;
  }));

  // showreel
  const v = $('#reel');
  if (v) {
    const frame = v.closest('.reel__frame'), play = $('.reel__play'), scrub = $('.reel__scrub'), cur = $('#reel-cur'), dur = $('#reel-dur');
    const fmt = t => { t = Math.max(0, t | 0); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
    const toggle = () => v.paused ? v.play() : v.pause();
    play.addEventListener('click', toggle); v.addEventListener('click', toggle);
    v.addEventListener('play', () => frame.classList.add('playing'));
    v.addEventListener('pause', () => frame.classList.remove('playing'));
    v.addEventListener('loadedmetadata', () => { if (dur) dur.textContent = fmt(v.duration); });
    v.addEventListener('timeupdate', () => { if (cur) cur.textContent = fmt(v.currentTime); if (scrub && v.duration) scrub.value = v.currentTime / v.duration * 100; });
    if (scrub) scrub.addEventListener('input', () => { if (v.duration) v.currentTime = scrub.value / 100 * v.duration; });
    new IntersectionObserver(es => { if (es[0].isIntersecting && !reduce) v.play().catch(() => {}); else if (!es[0].isIntersecting) v.pause(); }, { threshold: 0.5 }).observe(v);
  }

  // 3D scroll sequence
  const film = $('#treppe'), cv = $('#film-cv');
  if (film && cv) {
    const ctx = cv.getContext('2d');
    const N = 60, frames = new Array(N);
    const bar = $('#film-bar'), sts = $$('.film__st li');
    let loaded = false, cur = -1, shown = 0, target = 0;
    const src = i => 'film/' + String(i + 1).padStart(3, '0') + '.webp';
    const draw = i => {
      const im = frames[i]; if (!im) return;
      const W = cv.width, H = cv.height, iw = im.naturalWidth, ih = im.naturalHeight;
      const s = Math.max(W / iw, H / ih), w = iw * s, h = ih * s;
      ctx.clearRect(0, 0, W, H); ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); cur = i;
    };
    const loadAll = () => {
      if (loaded) return; loaded = true;
      for (let i = 0; i < N; i++) { const im = new Image(); im.decoding = 'async'; im.onload = () => { frames[i] = im; if (cur < 0 || i === Math.round(shown)) draw(i === Math.round(shown) ? i : cur); }; im.src = src(i); }
    };
    new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) loadAll(); }, { rootMargin: '150% 0px' }).observe(film);
    const progress = () => {
      const r = film.getBoundingClientRect();
      const total = r.height - innerHeight;
      return Math.min(1, Math.max(0, -r.top / total));
    };
    const resize = () => {
      const w = Math.round(cv.clientWidth * Math.min(devicePixelRatio, 2)), h = Math.round(w * 9 / 16);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; const k = Math.round(shown); let j = k; while (j > 0 && !frames[j]) j--; draw(j); }
    };
    const tick = () => {
      const p = progress();
      target = p * (N - 1);
      shown += (target - shown) * (reduce ? 1 : 0.18);
      if (Math.abs(target - shown) < 0.01) shown = target;
      let k = Math.round(shown); while (k > 0 && !frames[k]) k--;
      if (k !== cur) draw(k);
      if (bar) bar.style.width = (p * 100).toFixed(1) + '%';
      const st = Math.min(4, Math.floor(p * 5));
      sts.forEach((li, i) => li.classList.toggle('on', i <= st));
      requestAnimationFrame(tick);
    };
    addEventListener('resize', resize); resize();
    requestAnimationFrame(tick);
  }
})();

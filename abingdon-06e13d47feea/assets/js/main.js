/* ==========================================================================
   Abingdon Stone & Marble – Demo (Technik-Fassung)
   Eine Ader laeuft vom Hero bis zum Logo durch die Seite.
   ========================================================================== */
(() => {
  "use strict";

  const doc = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const mqRM = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mqMobil = window.matchMedia("(max-width: 767px)");
  const SVGNS = "http://www.w3.org/2000/svg";
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const kopfH = () => ($("#kopf") ? $("#kopf").offsetHeight : 84);

  doc.classList.add("js");
  if (mqRM.matches) doc.classList.add("rm");

  const hatGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  if (hatGsap) gsap.registerPlugin(ScrollTrigger);

  /* ------------------------------------------------------------------
     1. Hero-Film: Datei genau einmal setzen, Autoplay-Ablehnung abfangen
     ------------------------------------------------------------------ */
  const video = $("#heroVideo");
  const filmKnopf = $("#filmKnopf");
  function filmStatus(pausiert) {
    filmKnopf.setAttribute("aria-pressed", pausiert ? "true" : "false");
    filmKnopf.setAttribute("aria-label", pausiert ? "Play background film" : "Pause background film");
  }
  if (video) {
    const datei = mqMobil.matches ? video.dataset.mobil : video.dataset.desktop;
    video.muted = true;
    video.setAttribute("muted", "");
    video.poster = mqMobil.matches ? "assets/img/hero-mobil-poster.jpg" : "assets/img/hero-desktop-poster.jpg";
    video.src = datei;
    const zeigen = () => video.classList.add("is-laeuft");
    video.addEventListener("playing", () => { zeigen(); filmStatus(false); });
    video.addEventListener("pause", () => filmStatus(true));
    const starten = () => {
      const p = video.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          filmStatus(true);
          // Stromsparmodus/Autoplay gesperrt: erstes Antippen startet den Film
          const einmal = () => { video.play().catch(() => {}); window.removeEventListener("pointerdown", einmal); };
          window.addEventListener("pointerdown", einmal, { once: true, passive: true });
        });
      }
    };
    starten();
    filmKnopf.addEventListener("click", () => {
      if (video.paused) video.play().catch(() => {}); else video.pause();
    });
  }

  /* ------------------------------------------------------------------
     2. Kopf, Menue, Stations-Leiste, feste Leiste
     ------------------------------------------------------------------ */
  const kopf = $("#kopf");
  const hero = $(".hero");
  const burger = $(".kopf__burger");
  const menue = $("#menue");
  const leiste = $("#leiste");
  const stationen = $(".stationen");
  let quoteSichtbar = false;

  function menueSetzen(offen) {
    burger.setAttribute("aria-expanded", offen ? "true" : "false");
    burger.setAttribute("aria-label", offen ? "Close menu" : "Open menu");
    menue.hidden = !offen;
    document.body.classList.toggle("menue-offen", offen);
    if (offen) { const erster = $("a", menue); if (erster) erster.focus(); }
    kopfAktualisieren();
  }
  burger.addEventListener("click", () => menueSetzen(burger.getAttribute("aria-expanded") !== "true"));
  $$("a", menue).forEach(a => a.addEventListener("click", () => menueSetzen(false)));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !menue.hidden) { menueSetzen(false); burger.focus(); } });

  function kopfAktualisieren() {
    const y = window.scrollY;
    const vh = window.innerHeight;
    const heroEnde = hero.offsetTop + hero.offsetHeight;
    const schwelle = doc.classList.contains("rm")
      ? heroEnde - kopfH()
      : hero.offsetTop + (hero.offsetHeight - vh) * 0.7;
    const fest = y > schwelle && !document.body.classList.contains("menue-offen");
    kopf.classList.toggle("is-fest", fest);
    const nachHero = y > heroEnde - vh * 0.6;
    stationen.classList.toggle("is-sichtbar", nachHero);
    leiste.classList.toggle("is-sichtbar", nachHero && !quoteSichtbar && !document.body.classList.contains("menue-offen"));
  }

  const quoteBereich = $("#quote");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(eintraege => {
      eintraege.forEach(e => { quoteSichtbar = e.isIntersecting; });
      kopfAktualisieren();
    }, { rootMargin: "0px 0px -20% 0px" }).observe(quoteBereich);

    const stationLinks = $$(".stationen a");
    const stIO = new IntersectionObserver(eintraege => {
      eintraege.forEach(e => {
        if (e.isIntersecting) {
          stationLinks.forEach(a => a.classList.toggle("is-aktiv", a.dataset.station === e.target.id));
        }
      });
    }, { rootMargin: "-50% 0px -49% 0px" });
    ["surfaces", "fireplaces", "workshop", "memorials", "restoration", "quote", "clients"].forEach(id => { const el = document.getElementById(id); if (el) stIO.observe(el); });
  }

  /* ------------------------------------------------------------------
     3. Die Ader – ein Pfad durch das ganze Dokument
     ------------------------------------------------------------------ */
  const aderSvg = $("#ader");
  const aderPfad = $(".ader__pfad", aderSvg);
  const aderKopf = $(".ader__kopf", aderSvg);
  let aderProben = [];
  let aderLaenge = 0;

  function absTop(el) { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; }
  function absLeft(el) { let x = 0; while (el) { x += el.offsetLeft; el = el.offsetParent; } return x; }

  function aderBauen() {
    if (doc.classList.contains("rm")) return;
    const W = doc.clientWidth;
    const vh = window.innerHeight;
    const mobil = mqMobil.matches;
    const randLinks = parseFloat(getComputedStyle($(".hero__text")).left) || 20;
    const gx = mobil ? 10 : Math.max(40, randLinks - 30);
    aderSvg.style.height = "0px";
    aderSvg.setAttribute("height", "0");
    const docH = Math.max(document.body.scrollHeight, doc.scrollHeight);
    aderSvg.setAttribute("height", docH);
    aderSvg.style.height = docH + "px";
    aderSvg.setAttribute("viewBox", `0 0 ${W} ${docH}`);
    aderSvg.setAttribute("width", W);

    const heroEnde = hero.offsetTop + hero.offsetHeight;
    const werk = $("#workshop");
    const band = $(".laufband");
    const grav = $("#memorials");
    const rest = $("#restoration");
    const restRechts = $(".restaurierung__rechts");
    const ang = $("#quote");
    const stim = $("#clients");
    const palm = $("#palmette");

    const P = [];
    P.push([W / 2, heroEnde]);
    P.push([gx, heroEnde + (mobil ? 56 : vh * 0.6)]);
    P.push([gx, absTop(werk) + 140]);
    P.push([gx, absTop(band) - 10]);
    P.push([W * 0.5, absTop(band) + band.offsetHeight * 0.55]);
    P.push([W * 0.5, absTop(grav) + grav.offsetHeight]);
    if (!mobil && window.innerWidth > 900) {
      const rx = absLeft(restRechts) - Math.min(44, parseFloat(getComputedStyle($(".restaurierung__raster")).columnGap) / 2 || 40);
      P.push([rx, absTop(rest) + 120]);
      P.push([rx, absTop(rest) + rest.offsetHeight - 160]);
    } else {
      P.push([gx, absTop(rest) + 80]);
      P.push([gx, absTop(rest) + rest.offsetHeight - 80]);
    }
    P.push([gx, absTop(ang) + 120]);
    P.push([gx, absTop(stim) + 60]);
    const pr = palm.getBoundingClientRect();
    P.push([pr.left + window.scrollX + pr.width / 2, pr.top + window.scrollY + pr.height * 0.08]);

    let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
    for (let i = 1; i < P.length; i++) {
      const [x0, y0] = P[i - 1];
      const [x1, y1] = P[i];
      const dy = (y1 - y0) * 0.5;
      d += ` C${x0.toFixed(1)} ${(y0 + dy).toFixed(1)} ${x1.toFixed(1)} ${(y1 - dy).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
    }
    aderPfad.setAttribute("d", d);
    aderLaenge = aderPfad.getTotalLength();
    aderPfad.style.strokeDasharray = aderLaenge;
    aderProben = [];
    const N = 700;
    for (let i = 0; i <= N; i++) {
      const l = (aderLaenge * i) / N;
      const pt = aderPfad.getPointAtLength(l);
      aderProben.push([l, pt.x, pt.y]);
    }
    aderAktualisieren();
  }

  function aderAktualisieren() {
    if (!aderProben.length) return;
    const zielY = window.scrollY + window.innerHeight * 0.62;
    let l = 0, x = aderProben[0][1], y = aderProben[0][2];
    if (zielY <= aderProben[0][2]) { l = 0; }
    else {
      let i = 1;
      while (i < aderProben.length && aderProben[i][2] < zielY) i++;
      if (i >= aderProben.length) { const e = aderProben[aderProben.length - 1]; l = e[0]; x = e[1]; y = e[2]; }
      else {
        const a = aderProben[i - 1], b = aderProben[i];
        const t = (zielY - a[2]) / Math.max(1e-3, b[2] - a[2]);
        l = lerp(a[0], b[0], t); x = lerp(a[1], b[1], t); y = lerp(a[2], b[2], t);
      }
    }
    aderPfad.style.strokeDashoffset = String(aderLaenge - l);
    aderKopf.setAttribute("cx", x.toFixed(1));
    aderKopf.setAttribute("cy", y.toFixed(1));
    aderKopf.style.opacity = l > 2 && l < aderLaenge - 1 ? "1" : "0";
  }

  let rafWartet = false;
  window.addEventListener("scroll", () => {
    if (rafWartet) return;
    rafWartet = true;
    requestAnimationFrame(() => { rafWartet = false; kopfAktualisieren(); aderAktualisieren(); });
  }, { passive: true });

  /* ------------------------------------------------------------------
     4. Laufband (K4)
     ------------------------------------------------------------------ */
  const VERBEN = ["cutting", "milling", "polishing", "carving", "engraving", "gilding"];
  const laufband = $("#laufband");
  const woerter = [];
  for (let r = 0; r < 3; r++) {
    VERBEN.forEach((v, i) => {
      const w = document.createElement("span");
      w.className = "laufband__wort";
      w.textContent = v;
      if (r === 1 && v === "engraving") w.dataset.ziel = "1";
      laufband.appendChild(w);
      woerter.push(w);
      if (!(r === 2 && i === VERBEN.length - 1)) {
        const s = document.createElement("span");
        s.className = "laufband__strich";
        s.textContent = "—";
        laufband.appendChild(s);
      }
    });
  }
  const zielWort = woerter.find(w => w.dataset.ziel);
  function laufbandSetzen(p) {
    const vw = doc.clientWidth;
    const mitteZiel = zielWort.offsetLeft + zielWort.offsetWidth / 2;
    const xEnde = vw / 2 - mitteZiel;
    const weg = vw * 1.25;
    const t = clamp(p / 0.82, 0, 1);
    const ease = 1 - Math.pow(1 - t, 2.2);
    const x = lerp(xEnde + weg, xEnde, ease);
    laufband.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    // mittleres Wort wird Flaeche
    let best = null, bestD = Infinity;
    woerter.forEach(w => {
      const c = w.offsetLeft + w.offsetWidth / 2 + x;
      const dd = Math.abs(c - vw / 2);
      if (dd < bestD) { bestD = dd; best = w; }
    });
    woerter.forEach(w => w.classList.toggle("is-fuell", w === best));
    const ausblenden = clamp((p - 0.8) / 0.12, 0, 1);
    $$(".laufband__wort, .laufband__strich", laufband).forEach(el => {
      el.style.opacity = el === zielWort ? "1" : String(1 - ausblenden * 0.85);
    });
    zielWort.style.textShadow = ausblenden > 0.5 ? "0 -1px 0 rgba(0,0,0,.55), 0 1px 0 rgba(255,255,255,.18)" : "";
  }

  /* ------------------------------------------------------------------
     5. Gravur (K5): Strich-Alphabet fuer "A LEGACY / TO THEIR MEMORY"
     ------------------------------------------------------------------ */
  const GLYPHEN = {
    A: { w: 110, s: ["M0 140 L55 0", "M55 0 L110 140", "M24 88 L86 88"] },
    L: { w: 80, s: ["M8 0 L8 140", "M8 140 L80 140"] },
    E: { w: 85, s: ["M8 0 L8 140", "M8 0 L82 0", "M8 68 L68 68", "M8 140 L85 140"] },
    G: { w: 110, s: ["M96 28 A52 70 0 1 0 102 110", "M102 110 L102 80 L64 80"] },
    C: { w: 100, s: ["M92 28 A50 70 0 1 0 94 112"] },
    Y: { w: 110, s: ["M0 0 L55 72", "M110 0 L55 72", "M55 72 L55 140"] },
    T: { w: 100, s: ["M0 0 L100 0", "M50 0 L50 140"] },
    O: { w: 120, s: ["M60 0 A60 70 0 1 0 60 140", "M60 140 A60 70 0 1 0 60 0"] },
    H: { w: 100, s: ["M8 0 L8 140", "M92 0 L92 140", "M8 70 L92 70"] },
    I: { w: 20, s: ["M10 0 L10 140"] },
    R: { w: 95, s: ["M8 140 L8 0", "M8 0 L52 0 A36 36 0 0 1 52 72 L8 72", "M44 72 L92 140"] },
    M: { w: 130, s: ["M5 140 L14 0", "M14 0 L65 118", "M65 118 L116 0", "M116 0 L125 140"] }
  };
  const ZEILEN = ["A LEGACY", "TO THEIR MEMORY"];
  const IMG = { mx: 1222, y0: 250 };
  const gravurSvg = $("#gravurSvg");
  const gDunkel = $("#kerbenDunkel"), gHell = $("#kerbenHell"), gKern = $("#kerbenKern"), gGold = $("#kerbenGold"), gStaub = $("#staub");
  const volute = $("#volute");
  let gravurStriche = []; // [{len, els:[d,h,k,g], buchstabe, ende:{x,y}}]
  let buchstabenEnden = []; // Index des letzten Strichs je Buchstabe
  let letzterPunkt = { x: 1222, y: 400 };

  function zeilenBreite(z) {
    let b = 0;
    const woerterZ = z.split(" ");
    woerterZ.forEach((wort, wi) => {
      [...wort].forEach((ch, ci) => { b += GLYPHEN[ch].w + (ci < wort.length - 1 ? 26 : 0); });
      if (wi < woerterZ.length - 1) b += 64;
    });
    return b;
  }

  function gravurBauen(mobil) {
    [gDunkel, gHell, gKern, gGold, gStaub].forEach(g => { while (g.firstChild) g.removeChild(g.firstChild); });
    gravurStriche = [];
    buchstabenEnden = [];
    const zielBreite = mobil ? 560 : 690;
    const maxB = Math.max(...ZEILEN.map(zeilenBreite));
    const s = zielBreite / maxB;
    const capH = 140 * s;
    const zeilenAbstand = capH * 0.72;
    const sw = 12 * s;
    ZEILEN.forEach((z, zi) => {
      const b = zeilenBreite(z) * s;
      let x = IMG.mx - b / 2;
      const y = IMG.y0 + zi * (capH + zeilenAbstand);
      z.split(" ").forEach((wort, wi, arr) => {
        [...wort].forEach((ch, ci) => {
          const gl = GLYPHEN[ch];
          gl.s.forEach(dStr => {
            const tf = `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s.toFixed(4)})`;
            const mk = (g, versatz, breite) => {
              const p = document.createElementNS(SVGNS, "path");
              p.setAttribute("d", dStr);
              p.setAttribute("transform", `translate(${versatz} ${versatz}) ${tf}`);
              p.setAttribute("stroke-width", (breite / s).toFixed(2));
              g.appendChild(p);
              return p;
            };
            const d = mk(gDunkel, 1.8, sw * 1.15);
            const h = mk(gHell, -1.4, sw * 0.7);
            const k = mk(gKern, 0, sw * 0.82);
            const g = mk(gGold, 0, sw * 0.5);
            const len = k.getTotalLength();
            [d, h, k].forEach(p => { p.style.strokeDasharray = len; p.style.strokeDashoffset = len; });
            const ptEnde = k.getPointAtLength(len);
            const ende = { x: x + ptEnde.x * s, y: y + ptEnde.y * s };
            gravurStriche.push({ len, els: [d, h, k], gold: g, ende });
            letzterPunkt = ende;
          });
          buchstabenEnden.push(gravurStriche.length - 1);
          x += gl.w * s + (ci < wort.length - 1 ? 26 * s : 0);
        });
        if (wi < arr.length - 1) x += 64 * s;
      });
    });
    // Volute (Schnecke aus dem Logo) aus dem letzten Strich des Y
    const cx = letzterPunkt.x + 34, cy = letzterPunkt.y - 6;
    let vd = `M${letzterPunkt.x.toFixed(1)} ${letzterPunkt.y.toFixed(1)}`;
    const umdrehungen = 2.4, schritte = 90, r0 = 46;
    for (let i = 0; i <= schritte; i++) {
      const t = i / schritte;
      const a = Math.PI + t * umdrehungen * Math.PI * 2;
      const r = r0 * (1 - t * 0.92);
      vd += ` L${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
    }
    volute.setAttribute("d", vd);
    const vl = volute.getTotalLength();
    volute.style.strokeDasharray = vl;
    volute.style.strokeDashoffset = vl;
    volute.dataset.cx = cx; volute.dataset.cy = cy;
  }

  function staubPuff(x, y) {
    if (doc.classList.contains("rm") || !hatGsap) return;
    for (let i = 0; i < 7; i++) {
      const c = document.createElementNS(SVGNS, "circle");
      c.setAttribute("cx", x); c.setAttribute("cy", y);
      c.setAttribute("r", (2 + Math.random() * 3.5).toFixed(1));
      gStaub.appendChild(c);
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
      const dist = 18 + Math.random() * 34;
      gsap.to(c, {
        attr: { cx: x + Math.cos(a) * dist, cy: y + Math.sin(a) * dist + 26 },
        opacity: 0, duration: 0.9 + Math.random() * 0.5, ease: "power2.out",
        onComplete: () => c.remove()
      });
    }
  }

  function gravurFertig() {
    gravurStriche.forEach(st => st.els.forEach(p => { p.style.strokeDashoffset = "0"; }));
    $("#goldWisch").setAttribute("width", "2592");
  }

  /* ------------------------------------------------------------------
     6. Register (K6) – Akkordeon auf dem Handy
     ------------------------------------------------------------------ */
  const regs = $$(".reg");
  const mqSchmal = window.matchMedia("(max-width: 900px)");
  regs.forEach(reg => {
    const k = $(".reg__kopf", reg);
    k.addEventListener("click", () => {
      if (!mqSchmal.matches) return;
      const offen = !reg.classList.contains("is-offen");
      reg.classList.toggle("is-offen", offen);
      k.setAttribute("aria-expanded", offen ? "true" : "false");
    });
  });
  function registerModus() {
    regs.forEach(reg => {
      const k = $(".reg__kopf", reg);
      if (mqSchmal.matches) {
        k.removeAttribute("tabindex");
        k.setAttribute("aria-expanded", reg.classList.contains("is-offen") ? "true" : "false");
      } else {
        k.setAttribute("aria-expanded", "true");
      }
    });
  }
  registerModus();
  mqSchmal.addEventListener("change", registerModus);

  /* ------------------------------------------------------------------
     7. Stein-Waehler + Formular (K7)
     ------------------------------------------------------------------ */
  const ZWECK = [
    { id: "kitchen", label: "Kitchen worktop", satz: "kitchen worktop" },
    { id: "vanity", label: "Vanity top", satz: "vanity top" },
    { id: "tiles", label: "Stone tiles", satz: "stone tiles" },
    { id: "fireplace", label: "Fireplace", satz: "fireplace" },
    { id: "memorial", label: "Memorial", satz: "memorial" },
    { id: "carving", label: "Carving", satz: "carving" },
    { id: "restoration", label: "Restoration & cleaning", satz: "restoration & cleaning" }
  ];
  const UNSICHER = { id: "unsure", label: "Not sure yet – advise me" };
  const STEIN = {
    granite: "Granite", marble: "Marble", quartz: "Quartz engineered stone",
    limestone: "Limestone", bath: "Bath stone", york: "York stone"
  };
  const STUFE2 = {
    kitchen: ["granite", "quartz", "marble"],
    vanity: ["marble", "granite", "quartz"],
    tiles: ["granite", "marble", "limestone"],
    fireplace: ["limestone", "bath", "marble"],
    carving: ["bath", "limestone", "marble", "york"],
    restoration: ["marble", "limestone", "bath"]
  };
  const MEMORIAL_ART = [
    { id: "headstone", label: "Headstone" }, { id: "plaque", label: "Plaque" }, { id: "vase", label: "Vase" }
  ];
  const FINISH = [
    { id: "lettering", label: "Hand engraved lettering", satz: "with hand engraved lettering" },
    { id: "gilding", label: "Gilding", satz: "with gilding" },
    { id: "carving", label: "Carving", satz: "with carving" }
  ];
  const wahl = { zweck: null, stein: null, finish: null };
  const st1 = $("#stufe1"), st2 = $("#stufe2"), st3 = $("#stufe3");
  const fs2 = $('.stufe[data-stufe="2"]'), fs3 = $('.stufe[data-stufe="3"]');
  const anliegen = $("#f-anliegen");
  const linieSvg = $("#waehlerLinie");
  const linieRect = $("rect", linieSvg);
  let tippTimer = null;
  let nutzerHatGetippt = false;

  function chipsBauen(container, optionen, aktivId, onWahl) {
    container.innerHTML = "";
    optionen.forEach((o, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.setAttribute("role", "radio");
      b.dataset.id = o.id;
      b.textContent = o.label;
      const an = o.id === aktivId;
      b.setAttribute("aria-checked", an ? "true" : "false");
      b.tabIndex = an || (!aktivId && i === 0) ? 0 : -1;
      b.addEventListener("click", () => onWahl(o.id));
      b.addEventListener("keydown", e => {
        const tasten = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
        if (!(e.key in tasten)) return;
        e.preventDefault();
        const alle = $$(".chip", container);
        const n = (alle.indexOf(b) + tasten[e.key] + alle.length) % alle.length;
        alle[n].focus();
        onWahl(alle[n].dataset.id, true);
      });
      container.appendChild(b);
    });
  }

  function linieUm(fieldset) {
    if (!fieldset || fieldset.hidden) return;
    const w = fieldset.offsetWidth, h = fieldset.offsetHeight;
    linieSvg.style.left = fieldset.offsetLeft + "px";
    linieSvg.style.top = fieldset.offsetTop + "px";
    linieSvg.setAttribute("width", w + 2);
    linieSvg.setAttribute("height", h + 2);
    linieSvg.style.width = (w + 2) + "px";
    linieSvg.style.height = (h + 2) + "px";
    linieRect.setAttribute("width", Math.max(0, w - 1));
    linieRect.setAttribute("height", Math.max(0, h - 1));
    const umfang = 2 * (w + h);
    linieRect.style.transition = "none";
    linieRect.style.strokeDasharray = umfang;
    linieRect.style.strokeDashoffset = doc.classList.contains("rm") ? 0 : umfang;
    void linieRect.getBoundingClientRect();
    linieRect.style.transition = "stroke-dashoffset .4s cubic-bezier(.22,.8,.18,1)";
    linieRect.style.strokeDashoffset = 0;
  }

  function satzBauen() {
    const z = ZWECK.find(o => o.id === wahl.zweck);
    if (!z) return "";
    if (z.id === "memorial") {
      const art = MEMORIAL_ART.find(o => o.id === wahl.stein);
      const fin = FINISH.find(o => o.id === wahl.finish);
      if (!art) return "I'd like a quote for a memorial.";
      return `I'd like a quote for a ${art.label.toLowerCase()}${fin ? " " + fin.satz : ""}.`;
    }
    if (!wahl.stein) return `I'd like a quote for a ${z.satz}.`.replace("a stone tiles", "stone tiles").replace("a carving", "carving").replace("a restoration", "restoration");
    if (wahl.stein === "unsure") {
      const basis = z.id === "tiles" ? "stone tiles" : z.id === "carving" ? "carving" : z.id === "restoration" ? "restoration & cleaning" : "a " + z.satz;
      return `I'd like a quote for ${basis} – not sure which stone yet, please advise.`;
    }
    const stein = STEIN[wahl.stein];
    const fin = FINISH.find(o => o.id === wahl.finish);
    let s;
    if (z.id === "tiles") s = `${stein.toLowerCase()} stone tiles`;
    else if (z.id === "carving") s = `carving in ${stein.replace("Quartz engineered stone", "quartz engineered stone")}`;
    else if (z.id === "restoration") s = `restoration & cleaning of ${stein.toLowerCase()}`;
    else {
      const art = stein === "Bath stone" || stein === "York stone" ? stein : stein.toLowerCase();
      s = `a ${art} ${z.satz}`;
    }
    return `I'd like a quote for ${s}${fin ? ", " + fin.satz : ""}.`.replace("for a quartz engineered stone", "for a quartz engineered stone");
  }

  function satzTippen() {
    const text = satzBauen();
    if (!text) return;
    clearInterval(tippTimer);
    nutzerHatGetippt = false;
    if (doc.classList.contains("rm")) { anliegen.value = text; return; }
    anliegen.value = "";
    let i = 0;
    tippTimer = setInterval(() => {
      if (nutzerHatGetippt) { clearInterval(tippTimer); return; }
      i++;
      anliegen.value = text.slice(0, i);
      if (i >= text.length) clearInterval(tippTimer);
    }, 40);
  }
  anliegen.addEventListener("input", e => { if (e.isTrusted) nutzerHatGetippt = true; });

  function stufe3Zeigen(an) {
    fs3.hidden = !an;
    fs3.disabled = !an;
    if (an) chipsBauen(st3, FINISH, wahl.finish, id => { wahl.finish = id; stufe3Zeigen(true); linieUm(fs3); satzTippen(); });
  }

  function zweckWaehlen(id, nurFokus) {
    wahl.zweck = id; wahl.stein = null; wahl.finish = null;
    chipsBauen(st1, ZWECK, id, zweckWaehlen);
    if (nurFokus) { const c = $(`.chip[data-id="${id}"]`, st1); if (c) c.focus(); }
    fs2.disabled = false;
    const titel = $("#stufe2Titel");
    let opts;
    if (id === "memorial") { titel.textContent = "Which kind?"; opts = MEMORIAL_ART; }
    else { titel.textContent = "Which stone?"; opts = STUFE2[id].map(k => ({ id: k, label: STEIN[k] })).concat([UNSICHER]); }
    chipsBauen(st2, opts, null, steinWaehlen);
    stufe3Zeigen(id === "memorial" || id === "carving");
    linieUm(fs2);
    satzTippen();
  }
  function steinWaehlen(id, nurFokus) {
    wahl.stein = id;
    const opts = wahl.zweck === "memorial" ? MEMORIAL_ART : STUFE2[wahl.zweck].map(k => ({ id: k, label: STEIN[k] })).concat([UNSICHER]);
    chipsBauen(st2, opts, id, steinWaehlen);
    if (nurFokus) { const c = $(`.chip[data-id="${id}"]`, st2); if (c) c.focus(); }
    linieUm(fs3.hidden ? fs2 : fs3);
    satzTippen();
  }
  chipsBauen(st1, ZWECK, null, zweckWaehlen);
  requestAnimationFrame(() => linieUm($('.stufe[data-stufe="1"]')));
  window.addEventListener("resize", () => {
    const aktiv = !fs3.hidden && wahl.stein ? fs3 : wahl.zweck ? fs2 : $('.stufe[data-stufe="1"]');
    linieUm(aktiv);
  });

  // CTAs aus den Kapiteln waehlen Schritt 1 vor
  $$("[data-anliegen]").forEach(a => {
    a.addEventListener("click", () => {
      const id = a.dataset.anliegen;
      if (id && ZWECK.some(o => o.id === id)) {
        setTimeout(() => zweckWaehlen(id), 60);
      }
    });
  });

  // Formular: Pruefen + mailto-Rueckfall (nichts wird extern gesendet)
  const formular = $("#formular");
  const meldung = $("#meldung");
  formular.addEventListener("submit", e => {
    e.preventDefault();
    if ($("#f-web").value.trim() !== "") return; // Honeypot
    const name = $("#f-name"), tel = $("#f-tel"), mail = $("#f-mail");
    const fehler = [];
    [name, mail, anliegen, tel].forEach(f => f.removeAttribute("aria-invalid"));
    if (!name.value.trim()) { fehler.push("your name"); name.setAttribute("aria-invalid", "true"); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim())) { fehler.push("a valid email address"); mail.setAttribute("aria-invalid", "true"); }
    if (!anliegen.value.trim()) { fehler.push("your enquiry"); anliegen.setAttribute("aria-invalid", "true"); }
    if (fehler.length) {
      meldung.textContent = "Please add " + fehler.join(", ") + ".";
      const erstes = formular.querySelector('[aria-invalid="true"]');
      if (erstes) erstes.focus();
      return;
    }
    const body = [
      `Name: ${name.value.trim()}`,
      `Phone: ${tel.value.trim() || "–"}`,
      `Email: ${mail.value.trim()}`,
      "",
      anliegen.value.trim()
    ].join("\n");
    const href = "mailto:mharris@abingdon-stone.co.uk"
      + "?subject=" + encodeURIComponent("Quote request – " + name.value.trim())
      + "&body=" + encodeURIComponent(body);
    meldung.textContent = "Your email programme is opening with the enquiry filled in. If nothing happens, call +44 (0)1235 520617.";
    window.location.href = href;
  });

  /* ------------------------------------------------------------------
     8. Kundenstimmen (K8)
     ------------------------------------------------------------------ */
  const zitate = $$(".zitat");
  const zahl = $("#zitatZahl");
  let zitatIdx = 0;
  let zitatTimer = null;
  function zitatZeigen(i) {
    zitatIdx = (i + zitate.length) % zitate.length;
    zitate.forEach((z, k) => {
      z.classList.toggle("is-aktiv", k === zitatIdx);
      z.setAttribute("aria-hidden", k === zitatIdx ? "false" : "true");
    });
    zahl.textContent = `${zitatIdx + 1} / ${zitate.length}`;
  }
  function zitatAuto() {
    clearInterval(zitatTimer);
    if (doc.classList.contains("rm")) return;
    zitatTimer = setInterval(() => zitatZeigen(zitatIdx + 1), 7000);
  }
  $("#zitatWeiter").addEventListener("click", () => { zitatZeigen(zitatIdx + 1); zitatAuto(); });
  $("#zitatZurueck").addEventListener("click", () => { zitatZeigen(zitatIdx - 1); zitatAuto(); });
  const zitBox = $("#zitate");
  zitBox.addEventListener("mouseenter", () => clearInterval(zitatTimer));
  zitBox.addEventListener("mouseleave", zitatAuto);
  zitBox.addEventListener("focusin", () => clearInterval(zitatTimer));
  let wischX = null;
  zitBox.addEventListener("pointerdown", e => { wischX = e.clientX; }, { passive: true });
  zitBox.addEventListener("pointerup", e => {
    if (wischX === null) return;
    const dx = e.clientX - wischX; wischX = null;
    if (Math.abs(dx) > 40) { zitatZeigen(zitatIdx + (dx < 0 ? 1 : -1)); zitatAuto(); }
  }, { passive: true });
  zitatZeigen(0);
  zitatAuto();

  /* ------------------------------------------------------------------
     9. Palmette-Nachzeichnung (K8)
     ------------------------------------------------------------------ */
  const palmette = $("#palmette");
  const palmTeile = [];
  (function palmetteBauen() {
    const bx = 100, by = 126;
    const n = 9;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1) - 0.5;          // -0.5 … 0.5
      const winkel = t * 2.6;               // Rad., Faecher
      const laenge = 96 - Math.abs(t) * 58;
      const breite = 9 - Math.abs(t) * 3;
      const sx = bx + Math.sin(winkel) * 10, sy = by - Math.cos(winkel) * 10;
      const tx = bx + Math.sin(winkel) * laenge, ty = by - Math.cos(winkel) * laenge;
      const nx = Math.cos(winkel) * breite, ny = Math.sin(winkel) * breite;
      const mx = bx + Math.sin(winkel) * laenge * 0.62, my = by - Math.cos(winkel) * laenge * 0.62;
      const d = `M${sx.toFixed(1)} ${sy.toFixed(1)} Q${(mx + nx).toFixed(1)} ${(my + ny).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)} Q${(mx - nx).toFixed(1)} ${(my - ny).toFixed(1)} ${sx.toFixed(1)} ${sy.toFixed(1)}`;
      palmTeile.push(d);
    }
    // zwei Voluten
    [[56, 146, 1], [144, 146, -1]].forEach(([cx, cy, dir]) => {
      let d = "";
      const schritte = 70;
      for (let i = 0; i <= schritte; i++) {
        const t = i / schritte;
        const a = (dir > 0 ? Math.PI * 0.1 : Math.PI * 0.9) + dir * t * Math.PI * 2 * 2.2;
        const r = 24 * (1 - t * 0.88);
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        d += (i ? " L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
      }
      palmTeile.push(d);
    });
    palmTeile.push("M76 132 C 86 140, 114 140, 124 132");
    palmTeile.push("M28 172 H172", "M22 180 H178", "M28 188 H172");
    palmTeile.forEach(d => {
      const p = document.createElementNS(SVGNS, "path");
      p.setAttribute("d", d);
      p.setAttribute("pathLength", "1");
      p.style.strokeDasharray = "1";
      p.style.strokeDashoffset = doc.classList.contains("rm") ? "0" : "1";
      palmette.appendChild(p);
    });
  })();

  /* ------------------------------------------------------------------
     10. Szenen mit GSAP + ScrollTrigger
     ------------------------------------------------------------------ */
  function statischSetzen() {
    gravurBauen(mqMobil.matches);
    gravurFertig();
    $$("path", palmette).forEach(p => { p.style.strokeDashoffset = "0"; });
    $(".stimmen__logo").style.opacity = "1";
    $("#gravurText").style.opacity = "1";
    laufband.style.transform = "translate3d(" + (doc.clientWidth / 2 - (zielWort.offsetLeft + zielWort.offsetWidth / 2)) + "px,0,0)";
    zielWort.classList.add("is-fuell");
    regs.forEach(r => r.classList.add("is-aktiv"));
  }

  if (!hatGsap) {
    doc.classList.add("rm");
    statischSetzen();
    kopfAktualisieren();
    return;
  }

  const mm = gsap.matchMedia();
  mm.add({
    desktop: "(min-width: 768px)",
    mobil: "(max-width: 767px)",
    rm: "(prefers-reduced-motion: reduce)"
  }, (ctx) => {
    const { mobil, rm } = ctx.conditions;
    doc.classList.toggle("rm", !!rm);

    if (rm) {
      statischSetzen();
      requestAnimationFrame(() => { ScrollTrigger.refresh(); kopfAktualisieren(); });
      return () => {};
    }

    gravurBauen(mobil);

    /* ---- K1 Hero: in die Maserung zoomen, Ader zeichnet sich ---- */
    const heroAder = $("#heroAder");
    heroAder.setAttribute("pathLength", "1");
    gsap.set(heroAder, { strokeDasharray: 1, strokeDashoffset: 1 });
    const heroTl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom bottom", scrub: 0.6 }
    });
    heroTl
      .to("#heroFilm", { scale: mobil ? 1.5 : 1.8, duration: 0.6 }, 0)
      .to(".hero__text", { yPercent: -18, opacity: 0, duration: 0.28 }, 0)
      .to(".film-knopf", { opacity: 0, duration: 0.2 }, 0.3)
      .to(heroAder, { strokeDashoffset: 0, duration: 0.42 }, 0.18)
      .to(".hero__verlauf", { opacity: 0, duration: 0.25 }, 0.4)
      .to("#heroFilm", { opacity: 0, duration: 0.25 }, 0.62)
      .to(".hero__buehne", { backgroundColor: "#f8f8f8", duration: 0.25 }, 0.62)
      .to(heroAder, { stroke: "#383848", duration: 0.25 }, 0.62)
      .to({}, { duration: 0.13 });

    /* ---- K2 Flaechen: die Saegefuge legt drei Platten frei ---- */
    const platten = $$(".platte", $("#platten")).filter(p => getComputedStyle(p).display !== "none");
    const fuge = $(".saegefuge i");
    const nr = $("#flaechenNr"), name = $("#flaechenName"), capNr = $("#capNr"), capName = $("#capName");
    const plattenLabel = i => {
      const p = platten[clamp(i, 0, platten.length - 1)];
      const n = String(clamp(i, 0, platten.length - 1) + 1).padStart(2, "0");
      if (nr.textContent !== n) {
        nr.textContent = n; capNr.textContent = n;
        name.textContent = p.dataset.label; capName.textContent = p.dataset.label;
      }
    };
    gsap.set(platten, { clipPath: "inset(0% 100% 0% 0%)", yPercent: 0, scale: 1, opacity: 1 });
    const umriss = $(".sims-umriss");
    const umrissPfad = $("path", umriss);
    const flTl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: mobil
        ? { trigger: "#platten", start: "top 80%", end: () => `+=${$(".flaechen__mobil-spacer").offsetHeight + window.innerHeight * 0.8 - kopfH() - 10}`, scrub: 0.6,
            onUpdate: s => plattenLabel(Math.floor(s.progress * platten.length * 0.999)) }
        : { trigger: ".flaechen__spur", start: "top top", end: "bottom bottom", scrub: 0.6,
            onUpdate: s => plattenLabel(Math.floor(clamp(s.progress / 0.8, 0, 0.999) * platten.length)) }
    });
    platten.forEach((p, i) => {
      const t = i;
      const glanz = $(".platte__glanz", p);
      flTl.fromTo(fuge, { scaleX: 0 }, { scaleX: 1, duration: 0.8, immediateRender: false }, t)
        .to(p, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8 }, t);
      if (glanz) {
        flTl.fromTo(glanz, { left: "0%", opacity: 1 }, { left: "100%", duration: 0.8, immediateRender: false }, t)
          .to(glanz, { opacity: 0, duration: 0.1 }, t + 0.8);
      }
      if (i > 0) flTl.to(platten[i - 1], { yPercent: -8, scale: 0.96, opacity: 0.45, duration: 0.8 }, t);
      if (i > 1) flTl.to(platten[i - 2], { yPercent: -14, scale: 0.92, opacity: 0, duration: 0.8 }, t);
    });
    if (!mobil) {
      const n = platten.length;
      flTl.to(fuge, { opacity: 0, duration: 0.2 }, n)
        .to([".flaechen__text", "#platten"], { opacity: 0, y: -30, duration: 0.45 }, n)
        .to(umriss, { opacity: 1, duration: 0.05 }, n + 0.1)
        .fromTo(umrissPfad, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, immediateRender: false }, n + 0.1)
        .to({}, { duration: 0.15 });
    }

    // Umriss genau dort, wo in K3 die Simsmaske steht
    function umrissPlatzieren() {
      if (mobil) return;
      const sims = $(".kamine__sims");
      const bue = $(".kamine__buehne");
      const sr = sims.getBoundingClientRect(), br = bue.getBoundingClientRect();
      const mask = $(".kamine__maske");
      const mh = mask.offsetHeight;
      umriss.style.left = (sr.left - br.left) + "px";
      umriss.style.top = (sr.top - br.top) + "px";
      umriss.style.bottom = "auto";
      umriss.style.transform = "none";
      umriss.style.width = sr.width + "px";
      umriss.style.height = mh + "px";
      // Pfad in Prozent der Maske (Sims oben breit, Koerper schmaler)
      const w = sr.width, h = mh;
      umriss.setAttribute("viewBox", `0 0 ${w} ${h}`);
      umrissPfad.setAttribute("d",
        `M${(0.06 * w).toFixed(1)} ${h} L${(0.06 * w).toFixed(1)} ${(0.09 * h).toFixed(1)} L0 ${(0.09 * h).toFixed(1)} L0 0 L${w} 0 L${w} ${(0.09 * h).toFixed(1)} L${(0.94 * w).toFixed(1)} ${(0.09 * h).toFixed(1)} L${(0.94 * w).toFixed(1)} ${h}`);
    }
    umrissPlatzieren();
    ScrollTrigger.addEventListener("refreshInit", umrissPlatzieren);

    /* ---- K3 Kamine: Fotos tauschen in der Simsmaske ---- */
    const kamine = $$(".kamin", $("#simsMaske")).filter(k => getComputedStyle(k).display !== "none");
    $("#kaminAnz").textContent = String(kamine.length).padStart(2, "0");
    const kaminNr = $("#kaminNr");
    gsap.set(kamine, { yPercent: i => (i === 0 ? 0 : -100), clipPath: i => (i === 0 ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 0% 0%)") });
    const kmTl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: mobil
        ? { trigger: ".kamine__sims", start: "top 80%", end: () => `+=${$(".kamine__mobil-spacer").offsetHeight + window.innerHeight * 0.8 - kopfH() - 44}`, scrub: 0.6 }
        : { trigger: ".kamine__spur", start: "top top", end: "bottom bottom", scrub: 0.6 }
    });
    kmTl.eventCallback("onUpdate", () => {
      const t = kmTl.time();
      let n = 1;
      kamine.forEach((k, i) => { if (i > 0 && t >= 0.6 + (i - 1) * 1.2 + 0.45) n = i + 1; });
      const s = String(n).padStart(2, "0");
      if (kaminNr.textContent !== s) kaminNr.textContent = s;
    });
    // erstes Foto oeffnet sich schon beim Hereinscrollen aus der Herdplatte nach oben
    gsap.to(kamine[0], {
      clipPath: "inset(0% 0% 0% 0%)", ease: "none",
      scrollTrigger: { trigger: mobil ? ".kamine__sims" : ".kamine", start: "top 85%", end: mobil ? "top 35%" : "top top", scrub: 0.6 }
    });
    kmTl.to({}, { duration: 0.6 }, 0);
    kamine.forEach((k, i) => {
      if (i === 0) return;
      const t = 0.6 + (i - 1) * 1.2;
      kmTl.to(kamine[i - 1], { yPercent: 100, duration: 0.9 }, t)
        .to(k, { yPercent: 0, duration: 0.9 }, t);
    });
    const kEnde = 0.6 + (kamine.length - 1) * 1.2;
    if (!mobil) {
      const buehneB = () => $(".kamine__buehne").offsetWidth;
      const herdB = () => $("#herd").offsetWidth;
      kmTl.to(".kamine__text", { opacity: 0, y: -20, duration: 0.4 }, kEnde + 0.2)
        .to(".kamine__zaehler", { opacity: 0, duration: 0.2 }, kEnde + 0.2)
        .to("#herd", { scaleX: () => (buehneB() / herdB()) * 2.2, duration: 0.6 }, kEnde + 0.3)
        .to("#kaminNacht", { scaleY: 1, duration: 0.8 }, kEnde + 0.8)
        .to({}, { duration: 0.1 });
    } else {
      kmTl.to({}, { duration: 0.3 });
    }

    /* ---- K4 Werkstatt: Parallax + Laufband ---- */
    gsap.fromTo(".werkstatt__bild img", { yPercent: -4 }, {
      yPercent: 4, ease: "none",
      scrollTrigger: { trigger: ".werkstatt", start: "top bottom", end: "bottom top", scrub: true }
    });
    ScrollTrigger.create({
      trigger: ".laufband", start: "top bottom", end: () => mobil ? "bottom 45%" : "bottom 60%",
      onUpdate: s => laufbandSetzen(s.progress), onRefresh: s => laufbandSetzen(s.progress)
    });

    /* ---- K5 Gravur: Zoom, Streiflicht, Meissel, Blattgold ---- */
    const rahmen = $("#gravurRahmen");
    const Z = mobil ? 1.4 : 1.6;
    const ZA = mobil ? 1.12 : 1.15;
    const OX = 1222 / 2592, OY = 330 / 1936;
    gsap.set(rahmen, { transformOrigin: `${(OX * 100).toFixed(2)}% ${(OY * 100).toFixed(2)}%` });
    function versatz(z) {
      const vw = doc.clientWidth, vh = window.innerHeight;
      const W = rahmen.offsetWidth, H = rahmen.offsetHeight;
      const L0 = (vw - W) / 2, T0 = (vh - H) / 2;
      const ox = OX * W, oy = OY * H;
      const sx = L0 + ox, sy = T0 + oy;
      const dxMin = vw - (sx + (W - ox) * z), dxMax = -(sx - ox * z);
      const dyMin = vh - (sy + (H - oy) * z), dyMax = kopfH() - (sy - oy * z);
      return {
        x: clamp(vw / 2 - sx, Math.min(dxMin, dxMax), Math.max(dxMin, dxMax)),
        y: clamp(vh * 0.42 - sy, Math.min(dyMin, dyMax), Math.max(dyMin, dyMax))
      };
    }
    const licht = $("#gravurLicht");
    const gTl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: ".gravur__spur", start: "top top", end: "bottom bottom", scrub: 0.8, invalidateOnRefresh: true }
    });
    gTl.to({}, { duration: 0.8 }, 0)
      .to(rahmen, { scale: Z, x: () => versatz(Z).x, y: () => versatz(Z).y, duration: 1.8, ease: "power1.inOut" }, 0.8)
      .to(".gravur__abdunkeln", { opacity: 1, duration: 1.4 }, 0.9)
      .to(licht, { opacity: 1, duration: 0.6 }, 1.8)
      .fromTo(licht, { "--lx": "-20%" }, { "--lx": "62%", duration: 1.6, immediateRender: false }, 1.8);
    // Meissel: Strich fuer Strich
    const tStart = 2.7, tDauer = 4.2;
    const proStrich = tDauer / gravurStriche.length;
    gravurStriche.forEach((st, i) => {
      const t = tStart + i * proStrich;
      gTl.to(st.els, { strokeDashoffset: 0, duration: proStrich * 0.92 }, t);
      if (buchstabenEnden.includes(i)) {
        gTl.call(() => { if (gTl.scrollTrigger && gTl.scrollTrigger.direction > 0) staubPuff(st.ende.x, st.ende.y); }, null, t + proStrich * 0.9);
      }
    });
    const tGold = tStart + tDauer + 0.2;
    gTl.to(licht, { "--lx": "120%", opacity: 0.35, duration: 1 }, tGold - 0.6)
      .to("#goldWisch", { attr: { width: 2592 }, duration: 1.1 }, tGold)
      .to(rahmen, { scale: ZA, x: () => versatz(ZA).x, y: () => versatz(ZA).y, duration: 1.2, ease: "power1.inOut" }, tGold + 1.3)
      .fromTo("#gravurText", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, immediateRender: false }, tGold + 1.8)
      .to({}, { duration: 0.6 });
    const tVol = tGold + 3.2;
    gTl.call(() => {
      const r = volute.getBoundingClientRect();
      const br = $(".gravur__buehne").getBoundingClientRect();
      const kreis = $("#gravurKreis");
      kreis.style.left = ((r.left + r.width / 2) - br.left) + "px";
      kreis.style.top = ((r.top + r.height / 2) - br.top) + "px";
    }, null, tVol - 0.05)
      .to(volute, { opacity: 1, duration: 0.1 }, tVol)
      .to(volute, { strokeDashoffset: 0, duration: 0.9 }, tVol)
      .to("#gravurKreis", { scale: () => (Math.hypot(window.innerWidth, window.innerHeight) * 2.2) / 12, duration: 1.1, ease: "power2.in" }, tVol + 0.75)
      .to({}, { duration: 0.15 });

    /* ---- K6 Restaurierung: Statue oeffnet sich aus der Volute, Register ---- */
    gsap.fromTo("#statue", { clipPath: "circle(6% at 24% 18%)" }, {
      clipPath: "circle(150% at 24% 18%)", ease: "none",
      scrollTrigger: { trigger: ".restaurierung", start: "top 80%", end: mobil ? "top 10%" : "top top", scrub: 0.6 }
    });
    gsap.fromTo("#statue img", { scale: 1 }, {
      scale: 1.08, ease: "none",
      scrollTrigger: { trigger: ".restaurierung", start: "top top", end: "bottom bottom", scrub: true }
    });
    if (!mqSchmal.matches) {
      regs.forEach(reg => {
        ScrollTrigger.create({
          trigger: reg, start: "top 62%", end: "bottom 62%",
          toggleClass: { targets: reg, className: "is-aktiv" }
        });
      });
    } else {
      regs.forEach(r => r.classList.add("is-aktiv"));
    }
    // Unterstreichung "Cornmarket" zieht sich nach rechts aus dem Bild
    const corn = $(".cornmarket");
    ScrollTrigger.create({
      trigger: ".reg--letzte", start: "top 70%", end: "bottom 25%", scrub: true,
      onUpdate: s => {
        const p = s.progress;
        const rest = Math.max(0, doc.clientWidth - corn.getBoundingClientRect().right);
        corn.style.setProperty("--zug", String(clamp(p / 0.35, 0, 1) + clamp((p - 0.35) / 0.65, 0, 1) * (rest / Math.max(1, corn.offsetWidth))));
      }
    });

    /* ---- K8 Palmette zeichnet sich, danach steht das Originallogo ---- */
    const palmPfade = $$("path", palmette);
    gsap.set(palmPfade, { strokeDashoffset: 1 });
    const pTl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: ".stimmen", start: "top 75%", end: mobil ? "top 5%" : "center 55%", scrub: 0.6 }
    });
    palmPfade.forEach((p, i) => pTl.to(p, { strokeDashoffset: 0, duration: 1 }, i * 0.55));
    pTl.to(".stimmen__logo", { opacity: 1, duration: 1.2 }, ">-0.2");

    requestAnimationFrame(() => { ScrollTrigger.refresh(); });

    return () => {
      ScrollTrigger.removeEventListener("refreshInit", umrissPlatzieren);
      gsap.set([".flaechen__text", "#platten", ".kamine__text", ".kamine__zaehler", "#gravurText"], { clearProps: "all" });
    };
  });

  ScrollTrigger.addEventListener("refresh", () => { aderBauen(); kopfAktualisieren(); });
  window.addEventListener("load", () => ScrollTrigger.refresh());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  kopfAktualisieren();
})();

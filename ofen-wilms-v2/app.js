/* Ofen Wilms GmbH — Architectural Hearth Interactive Controller */
(() => {
  "use strict";

  // 1. Floating Glass Header scroll state
  const header = document.querySelector(".site-header");
  if (header && header.classList.contains("site-header--hero")) {
    const syncHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 36);
    };
    syncHeader();
    window.addEventListener("scroll", syncHeader, { passive: true });
  }

  // 2. Mobile Drawer Navigation
  const navToggle = document.querySelector(".nav-toggle");
  const drawer = document.querySelector(".mobile-drawer");
  if (navToggle && drawer) {
    const setOpen = (open) => {
      navToggle.setAttribute("aria-expanded", String(open));
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      document.body.style.overflow = open ? "hidden" : "";
    };
    navToggle.addEventListener("click", () => {
      const open = navToggle.getAttribute("aria-expanded") !== "true";
      setOpen(open);
    });
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        setOpen(false);
      }
    });
  }

  // 3. Interactive Kamin-Stil-Finder (Startseite)
  const finderData = {
    holzkamin: {
      tag: "01 · Architektur-Holzkamin",
      title: "Großformatiges Feuer als Raumarchitektur",
      desc: "Individuell gemauerte Kaminanlagen in Naturstein, Kalkputz oder geschwärztem Stahl — wahlweise als Eck-, Tunnel- oder Panorama-Feuerstätte nach Maß geplant.",
      image: "assets/hero-kamin.webp",
      alt: "Moderner Architektur-Holzkamin mit Natursteinbank im hellen Wohnraum",
      caption: "Architektur-Holzkamin · Maßanfertigung in Kalkstein & Travertin",
      raum: "Offene Wohn- und Essbereiche, Neubau & hochwertiger Umbau",
      waerme: "Kombinierte Konvektions- und Strahlungswärme",
      situation: "Als architektonischer Mittelpunkt oder Raumteiler",
      besonderheit: "Kostenlose, unverbindliche Entwurfszeichnung vorab",
      query: "Architektur-Holzkamin"
    },
    speicherofen: {
      tag: "02 · Speicher- & Kachelofen",
      title: "Lang anhaltende Strahlungswärme mit Charakter",
      desc: "Handwerklich gesetzte Kachel-, Grund- und Specksteinöfen speichern die Wärme über Stunden und geben sie ruhig und gleichmäßig wie Sonnenstrahlung an den Raum ab.",
      image: "assets/speicherofen.webp",
      alt: "Skulpturaler verputzter Speicherofen mit integrierter Wärmebank",
      caption: "Speicherofen · Handwerklich verputzt mit integrierter Wärmebank",
      raum: "Wohnräume mit Wunsch nach ruhiger, lang anhaltender Grundwärme",
      waerme: "Sanfte, stundenlange Strahlungswärme",
      situation: "Ideal für Familienhäuser und energiesparendes Heizen mit Holz",
      besonderheit: "Sitzbank, Ofenkeramik oder Naturstein frei kombinierbar",
      query: "Speicher- & Kachelofen"
    },
    gaskamin: {
      tag: "03 · Linearer Gaskamin",
      title: "Klares Flammenbild auf Knopfdruck",
      desc: "Breite, ruhige Feuerlinien ohne Holztragen und Asche: Gaskamine fügen sich bündig in moderne Wandscheiben ein und lassen sich präzise regulieren.",
      image: "assets/gaskamin.webp",
      alt: "Linearer Gaskamin bündig in einer Travertin-Wandscheibe",
      caption: "Linearer Gaskamin · Bündig in einer Naturstein-Wandscheibe",
      raum: "Minimalistische Architektur, Wohnungen & Design-Objekte",
      waerme: "Sofort abrufbare, präzise regulierbare Wohlfühlwärme",
      situation: "Perfekt für spontane Abende ohne Brennholzlagerung",
      besonderheit: "Inklusive fachgerechter Abgasführung aus einer Hand",
      query: "Linearer Gaskamin"
    },
    kaminofen: {
      tag: "04 · Freistehender Kaminofen",
      title: "Kompakte Form, klares Feuer, schnelle Montage",
      desc: "Moderne Designer-Kaminöfen aus Stahl, Keramik oder Speckstein verbinden starke Heizleistung mit geringem Platzbedarf — live vergleichbar in unserer Ausstellung.",
      image: "assets/kaminofen-design.webp",
      alt: "Minimalistischer mattschwarzer Designer-Kaminofen mit großem Sichtglas",
      caption: "Freistehender Kaminofen · Klare Linien in Mattschwarz",
      raum: "Bestandsbauten, kleinere Wohnzimmer & Nachrüstungen",
      waerme: "Schnelle Konvektionswärme, optional mit Speicherstein",
      situation: "Unkomplizierte Lösung bei vorhandenem oder neuem Schornstein",
      besonderheit: "Fast 100 Öfen direkt in Gangelt-Hastenrath erlebbar",
      query: "Freistehender Kaminofen"
    }
  };

  const finderTabs = document.querySelectorAll(".finder-tab[data-style]");
  const finderVisual = document.querySelector(".finder-visual");
  const finderImg = document.getElementById("finder-img");
  const finderCaption = document.getElementById("finder-caption");
  const finderTag = document.getElementById("finder-tag");
  const finderTitle = document.getElementById("finder-title");
  const finderDesc = document.getElementById("finder-desc");
  const finderRaum = document.getElementById("finder-raum");
  const finderWaerme = document.getElementById("finder-waerme");
  const finderSituation = document.getElementById("finder-situation");
  const finderBesonderheit = document.getElementById("finder-besonderheit");
  const finderCta = document.getElementById("finder-cta");

  if (finderTabs.length && finderImg && finderTitle) {
    const activateStyle = (key) => {
      const item = finderData[key];
      if (!item) return;

      finderTabs.forEach((btn) => {
        const active = btn.dataset.style === key;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });

      if (finderVisual) finderVisual.classList.add("is-switching");
      window.setTimeout(() => {
        finderImg.src = item.image;
        finderImg.alt = item.alt;
        if (finderCaption) finderCaption.textContent = item.caption;
        if (finderTag) finderTag.textContent = item.tag;
        finderTitle.textContent = item.title;
        if (finderDesc) finderDesc.textContent = item.desc;
        if (finderRaum) finderRaum.textContent = item.raum;
        if (finderWaerme) finderWaerme.textContent = item.waerme;
        if (finderSituation) finderSituation.textContent = item.situation;
        if (finderBesonderheit) finderBesonderheit.textContent = item.besonderheit;
        if (finderCta) {
          finderCta.href = "kontakt.html?typ=" + encodeURIComponent(item.query);
        }
        if (finderVisual) finderVisual.classList.remove("is-switching");
      }, 140);
    };

    finderTabs.forEach((btn) => {
      btn.addEventListener("click", () => activateStyle(btn.dataset.style));
    });
  }

  // 4. Kollektion Filter Tabs
  const filterBtns = document.querySelectorAll(".filter-btn[data-filter]");
  const collectionCards = document.querySelectorAll(".collection-card[data-category]");
  if (filterBtns.length && collectionCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter;
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        collectionCards.forEach((card) => {
          const match = filter === "alle" || card.dataset.category === filter;
          card.classList.toggle("is-hidden", !match);
        });
      });
    });
  }

  // 5. URL Parameter ?typ=... Pre-selection on Kontakt Page
  const typSelect = document.getElementById("kamin-typ");
  if (typSelect) {
    const params = new URLSearchParams(window.location.search);
    const typParam = params.get("typ");
    if (typParam) {
      const normalized = typParam.trim().toLowerCase();
      for (const opt of typSelect.options) {
        if (
          opt.value.toLowerCase() === normalized ||
          opt.textContent.trim().toLowerCase() === normalized ||
          opt.value.toLowerCase().includes(normalized)
        ) {
          typSelect.value = opt.value;
          break;
        }
      }
    }
  }

  // 6. Demo Form Handling (no external submission)
  document.querySelectorAll("form[data-demo-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const feedback = form.querySelector(".form-feedback");
      if (feedback) {
        feedback.classList.add("is-visible");
        feedback.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  });

  // 7. 4-Chapter Scrollytelling Controller (Startseite)
  const scrollySteps = Array.from(document.querySelectorAll(".scrolly-step"));
  const scrollySlides = Array.from(document.querySelectorAll(".scrolly-slide"));
  const scrollyDots = Array.from(document.querySelectorAll(".scrolly-dot-btn"));
  const scrollyFill = document.getElementById("scrolly-progress-fill");
  const scrollyCounter = document.getElementById("scrolly-counter");

  if (scrollySteps.length && scrollySlides.length) {
    let activeChapter = 0;

    const setChapter = (idx) => {
      const clamped = Math.max(0, Math.min(scrollySteps.length - 1, idx));
      activeChapter = clamped;
      scrollySteps.forEach((el, i) => {
        el.classList.toggle("is-active", i === clamped);
        el.setAttribute("aria-current", i === clamped ? "step" : "false");
      });
      scrollySlides.forEach((el, i) => {
        el.classList.toggle("is-active", i === clamped);
      });
      scrollyDots.forEach((el, i) => {
        el.classList.toggle("is-active", i === clamped);
      });
      if (scrollyFill) {
        scrollyFill.style.height = `${((clamped + 1) / scrollySteps.length) * 100}%`;
      }
      if (scrollyCounter) {
        scrollyCounter.textContent = `0${clamped + 1} / 0${scrollySteps.length}`;
      }
    };

    scrollySteps.forEach((step, idx) => {
      step.addEventListener("click", () => setChapter(idx));
    });
    scrollyDots.forEach((dot, idx) => {
      dot.addEventListener("click", () => {
        setChapter(idx);
        scrollySteps[idx]?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });

    const syncScrollyOnScroll = () => {
      const vh = window.innerHeight || 900;
      const targetY = vh * 0.44;
      let bestIdx = activeChapter;
      let bestDist = Infinity;
      scrollySteps.forEach((step, idx) => {
        const rect = step.getBoundingClientRect();
        const mid = rect.top + rect.height * 0.5;
        const dist = Math.abs(mid - targetY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      if (bestIdx !== activeChapter) {
        setChapter(bestIdx);
      }
    };

    window.addEventListener("scroll", syncScrollyOnScroll, { passive: true });
    setChapter(0);
    window.__ofenWilmsScrolly = { setChapter, getActive: () => activeChapter };
  }

})();

/* Malereibetrieb MÖHR – kleine, ruhige Interaktionen. Kein Tracking, keine Cookies. */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.add("js");

  /* Kopfzeile: transparent über dem Hero, danach hell */
  /* Handy-Leiste: erst nach dem Hero (der Hero hat seinen eigenen Anruf-Knopf) */
  var kopf = document.querySelector("[data-kopf]");
  var leiste = document.querySelector("[data-leiste]");
  var hero = document.querySelector(".hero");
  if (hero && "IntersectionObserver" in window) {
    new IntersectionObserver(
      function (eintraege) {
        var drueber = !eintraege[0].isIntersecting;
        if (kopf) kopf.classList.toggle("ist-fest", drueber);
      },
      { rootMargin: "-80px 0px 0px 0px", threshold: 0 }
    ).observe(hero);
    new IntersectionObserver(
      function (eintraege) {
        if (leiste) leiste.classList.toggle("ist-sichtbar", eintraege[0].intersectionRatio < 0.6);
      },
      { threshold: [0, 0.6] }
    ).observe(hero);
  } else {
    if (kopf) kopf.classList.add("ist-fest");
    if (leiste) leiste.classList.add("ist-sichtbar");
  }

  /* Menü (Handy/Tablet) */
  var menueKnopf = document.querySelector("[data-menue]");
  var nav = document.querySelector(".nav");
  function menue(offen) {
    if (!menueKnopf || !nav) return;
    menueKnopf.setAttribute("aria-expanded", String(offen));
    nav.classList.toggle("ist-offen", offen);
    doc.classList.toggle("menue-offen", offen);
  }
  if (menueKnopf && nav) {
    menueKnopf.addEventListener("click", function () {
      menue(menueKnopf.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) menue(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("ist-offen")) {
        menue(false);
        menueKnopf.focus();
      }
    });
    window.matchMedia("(min-width: 1081px)").addEventListener("change", function (m) {
      if (m.matches) menue(false);
    });
  }

  /* Einblenden beim Scrollen, einmalig */
  var ziele = document.querySelectorAll("[data-reveal], [data-stagger]");
  document.querySelectorAll("[data-stagger]").forEach(function (gruppe) {
    Array.prototype.forEach.call(gruppe.children, function (kind, i) {
      kind.style.setProperty("--i", i);
    });
  });
  if ("IntersectionObserver" in window) {
    var beobachter = new IntersectionObserver(
      function (eintraege) {
        eintraege.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("ist-da");
            beobachter.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    ziele.forEach(function (z) { beobachter.observe(z); });
  } else {
    ziele.forEach(function (z) { z.classList.add("ist-da"); });
  }

  /* Kurz-Anfrage: bereitet nur eine E-Mail vor, sendet nichts */
  var formular = document.querySelector("[data-formular]");
  if (formular) {
    var hinweis = formular.querySelector("[data-hinweis]");
    var hinweisText = hinweis ? hinweis.textContent : "";
    formular.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = formular.elements["Name"];
      var kontakt = formular.elements["Kontakt"];
      var anliegen = formular.elements["Anliegen"];
      var fehlt = [];
      [name, kontakt, anliegen].forEach(function (f) {
        var leer = !f.value.trim();
        f.setAttribute("aria-invalid", leer ? "true" : "false");
        if (leer) fehlt.push(f);
      });
      if (fehlt.length) {
        if (hinweis) {
          hinweis.textContent = "Bitte füllen Sie Name, Telefon oder E-Mail und Ihr Anliegen aus.";
          hinweis.classList.add("ist-fehler");
          hinweis.setAttribute("role", "alert");
        }
        fehlt[0].focus();
        return;
      }
      if (hinweis) {
        hinweis.textContent = hinweisText;
        hinweis.classList.remove("ist-fehler");
        hinweis.removeAttribute("role");
      }
      var wunsch = formular.querySelector("input[name='Wunsch']:checked");
      var betreff = "Anfrage über die Website: " + (wunsch ? wunsch.value : "Anfrage");
      var text =
        "Guten Tag,\n\n" +
        anliegen.value.trim() +
        "\n\nWunsch: " + (wunsch ? wunsch.value : "-") +
        "\nName: " + name.value.trim() +
        "\nTelefon / E-Mail: " + kontakt.value.trim() +
        "\n\nViele Grüße";
      window.location.href =
        "mailto:info@malereibetrieb-moehr.de?subject=" + encodeURIComponent(betreff) + "&body=" + encodeURIComponent(text);
    });
  }
})();

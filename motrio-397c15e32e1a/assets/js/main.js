(function () {
  "use strict";

  var root = document.documentElement;
  var ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var io = "IntersectionObserver" in window;

  root.classList.add("js");

  // Jahr im Fuß
  var jahr = document.getElementById("jahr");
  if (jahr) jahr.textContent = String(new Date().getFullYear());

  // Menü (Handy)
  var menuKnopf = document.querySelector(".kopf__menu");
  var nav = document.getElementById("nav");
  if (menuKnopf && nav) {
    var setzen = function (offen) {
      nav.classList.toggle("offen", offen);
      menuKnopf.setAttribute("aria-expanded", offen ? "true" : "false");
      menuKnopf.setAttribute("aria-label", offen ? "Fermer le menu" : "Ouvrir le menu");
    };
    menuKnopf.addEventListener("click", function () {
      setzen(!nav.classList.contains("offen"));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setzen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setzen(false);
    });
  }

  // Einblenden + Faden (Rückfall, wenn animation-timeline fehlt)
  var elemente = document.querySelectorAll(".reveal, .faden, .route__linie");
  if (ruhig || !io) {
    elemente.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var beobachter = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          beobachter.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    elemente.forEach(function (el) { beobachter.observe(el); });
  }

  // Anrufleiste erst zeigen, wenn die Hero-Knöpfe aus dem Bild sind
  var leiste = document.querySelector(".anrufleiste");
  var heroKnoepfe = document.querySelector(".buehne__knoepfe");
  if (leiste && heroKnoepfe) {
    if (io) {
      new IntersectionObserver(function (eintraege) {
        leiste.classList.toggle("versteckt", eintraege[0].isIntersecting);
      }).observe(heroKnoepfe);
    } else {
      leiste.classList.remove("versteckt");
    }
  }

  // Formular: E-Mail-Programm mit vorbereiteter Nachricht öffnen
  var form = document.getElementById("formular");
  if (form) {
    form.addEventListener("submit", function (e) {
      if (!form.checkValidity()) return;
      e.preventDefault();
      var d = new FormData(form);
      var nom = (d.get("nom") || "").toString().trim();
      var corps = [
        "Nom : " + nom,
        "Téléphone : " + (d.get("telephone") || ""),
        "E-mail : " + (d.get("email") || ""),
        "",
        (d.get("demande") || "").toString()
      ].join("\n");
      window.location.href = "mailto:contact@garage-mondon.fr" +
        "?subject=" + encodeURIComponent("Demande de " + nom) +
        "&body=" + encodeURIComponent(corps);
    });
  }
})();

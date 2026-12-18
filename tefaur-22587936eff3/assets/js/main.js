(function () {
  "use strict";

  var root = document.documentElement;
  var ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Scroll-Einblendung: nur aktiv, wenn JS läuft und Bewegung erwünscht ist */
  if (!ruhig && "IntersectionObserver" in window) {
    root.classList.add("js");
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("ist-da");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.1 });
    document.querySelectorAll(".reveal, .foto").forEach(function (el) { io.observe(el); });
  }

  /* Menü (Handy) */
  var kopf = document.getElementById("kopf");
  var btn = document.getElementById("menuBtn");
  var nav = document.getElementById("nav");
  function schliessen() {
    kopf.classList.remove("offen");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Ouvrir le menu");
  }
  btn.addEventListener("click", function () {
    var offen = kopf.classList.toggle("offen");
    btn.setAttribute("aria-expanded", offen ? "true" : "false");
    btn.setAttribute("aria-label", offen ? "Fermer le menu" : "Ouvrir le menu");
  });
  nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", schliessen); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") schliessen(); });

  /* Kopf-Linie nach dem ersten Scrollen */
  function kopfLinie() { kopf.classList.toggle("gescrollt", window.scrollY > 8); }
  kopfLinie();
  window.addEventListener("scroll", kopfLinie, { passive: true });

  /* Formular → E-Mail-Programm */
  var form = document.getElementById("formular");
  form.addEventListener("submit", function (e) {
    if (!form.checkValidity()) return;
    e.preventDefault();
    var d = new FormData(form);
    var body =
      "Nom : " + d.get("Nom") + "\n" +
      "Téléphone : " + d.get("Telephone") + "\n" +
      "E-mail : " + (d.get("Email") || "–") + "\n\n" +
      d.get("Projet");
    window.location.href =
      "mailto:contact@tefaur.fr?subject=" +
      encodeURIComponent("Demande de devis – " + d.get("Nom")) +
      "&body=" + encodeURIComponent(body);
  });

  /* Jahr im Fuß */
  var jahr = document.getElementById("jahr");
  if (jahr) jahr.textContent = String(new Date().getFullYear());
})();

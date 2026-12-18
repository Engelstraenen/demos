(function () {
  "use strict";

  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Menü (Handy) */
  var burger = document.querySelector(".burger");
  var nav = document.getElementById("nav");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = burger.getAttribute("aria-expanded") === "true";
      burger.setAttribute("aria-expanded", String(!open));
      burger.setAttribute("aria-label", open ? "Ouvrir le menu" : "Fermer le menu");
      nav.classList.toggle("is-open", !open);
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        burger.setAttribute("aria-expanded", "false");
        burger.setAttribute("aria-label", "Ouvrir le menu");
        nav.classList.remove("is-open");
      }
    });
  }

  /* Scroll-Einblendung – nur wenn JS + Bewegung erlaubt */
  if (!reduce && "IntersectionObserver" in window) {
    doc.classList.add("js");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  }

  /* Leiter-Faden: Rückfall ohne animation-timeline */
  var rail = document.querySelector(".ladder__rail span");
  var supportsTimeline = window.CSS && CSS.supports && CSS.supports("animation-timeline: view()");
  if (rail && !reduce && !supportsTimeline) {
    var ladder = rail.closest(".ladder");
    var ticking = false;
    var update = function () {
      ticking = false;
      var r = ladder.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh * 0.85 - r.top) / (r.height * 0.85);
      p = Math.max(0, Math.min(1, p));
      rail.style.transform = "scaleY(" + p.toFixed(3) + ")";
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* Formular → E-Mail (mailto als Rückfall, kein Server) */
  var form = document.getElementById("devis");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var nom = form.elements["Nom"];
      var tel = form.elements["Téléphone"];
      if (!nom.value.trim()) { nom.focus(); return; }
      if (!tel.value.trim()) { tel.focus(); return; }
      var body =
        "Nom : " + nom.value.trim() + "\n" +
        "Téléphone : " + tel.value.trim() + "\n" +
        "E-mail : " + form.elements["E-mail"].value.trim() + "\n\n" +
        form.elements["Demande"].value.trim();
      window.location.href = "mailto:contact@rubiere.fr" +
        "?subject=" + encodeURIComponent("Demande de devis – " + nom.value.trim()) +
        "&body=" + encodeURIComponent(body);
    });
  }

  var y = document.querySelector("[data-year]");
  if (y) { y.textContent = String(new Date().getFullYear()); }
})();

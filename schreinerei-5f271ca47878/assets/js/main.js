/* Schreinerei Bigler – Demo PROJEKT EX. Vanilla JS, kein Tracking. */
(function () {
  "use strict";

  var root = document.documentElement;

  /* 1) Wow-Moment: Masslinie im Hero (einmalig) */
  var hero = document.querySelector(".hero");
  if (hero) {
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        hero.classList.add("ist-da");
      });
    });
  }

  /* 2) Einblenden beim Scrollen, Stagger 60 ms innerhalb einer Gruppe */
  var STAGGER = 60;
  var gruppen = document.querySelectorAll(".reveal-gruppe");
  Array.prototype.forEach.call(gruppen, function (gruppe) {
    var kinder = gruppe.querySelectorAll(".reveal");
    Array.prototype.forEach.call(kinder, function (el, i) {
      el.style.setProperty("--verz", Math.min(i * STAGGER, 240) + "ms");
    });
  });

  var elemente = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    Array.prototype.forEach.call(elemente, function (el) { el.classList.add("ist-da"); });
  } else {
    var beobachter = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (eintrag) {
        if (eintrag.isIntersecting) {
          eintrag.target.classList.add("ist-da");
          beobachter.unobserve(eintrag.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    Array.prototype.forEach.call(elemente, function (el) { beobachter.observe(el); });
  }

  /* 3) Kurz-Anfrage: bereitet nur eine E-Mail vor (mailto), sendet nichts */
  var form = document.getElementById("anfrage");
  if (form) {
    var fehler = document.getElementById("f-fehler");
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var name = form.elements.namedItem("name");
      var kontakt = form.elements.namedItem("kontakt");
      var anliegen = form.elements.namedItem("anliegen");
      var felder = [name, kontakt, anliegen];
      var ok = true;
      felder.forEach(function (f) {
        var leer = !f.value.trim();
        f.setAttribute("aria-invalid", leer ? "true" : "false");
        if (leer) { ok = false; }
      });
      if (!ok) {
        fehler.hidden = false;
        for (var i = 0; i < felder.length; i++) {
          if (!felder[i].value.trim()) { felder[i].focus(); break; }
        }
        return;
      }
      fehler.hidden = true;
      var gewaehlt = form.querySelector("input[name='wunsch']:checked");
      var wunsch = gewaehlt ? gewaehlt.value : "Rückruf";
      var betreff = "Anfrage über die Website – " + wunsch;
      var text =
        "Guten Tag\n\n" +
        anliegen.value.trim() + "\n\n" +
        "Ich wünsche: " + wunsch + "\n" +
        "Name: " + name.value.trim() + "\n" +
        "Erreichbar unter: " + kontakt.value.trim() + "\n\n" +
        "Freundliche Grüsse\n" + name.value.trim();
      window.location.href =
        "mailto:info@bigler-schreinerei.ch?subject=" +
        encodeURIComponent(betreff) + "&body=" + encodeURIComponent(text);
    });
  }

  root.classList.add("js-bereit");
})();

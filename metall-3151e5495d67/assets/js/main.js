/* Metall-Systembau Kohli – Demo-Entwurf. Vanilla JS, kein Tracking. */
(function () {
  "use strict";

  /* 1) Ruhiges Einblenden beim Scrollen (opacity/transform, Stagger 60 ms) */
  var elemente = document.querySelectorAll(".zeigen");
  if (document.documentElement.classList.contains("js") && "IntersectionObserver" in window) {
    // Stagger-Index je Geschwistergruppe
    var eltern = new Map();
    elemente.forEach(function (el) {
      var p = el.parentElement;
      var n = eltern.get(p) || 0;
      el.style.setProperty("--i", String(Math.min(n, 5)));
      eltern.set(p, n + 1);
    });

    var beobachter = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("ist-sichtbar");
          beobachter.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

    elemente.forEach(function (el) { beobachter.observe(el); });
  } else {
    elemente.forEach(function (el) { el.classList.add("ist-sichtbar"); });
  }

  /* 2) Kurz-Anfrage: bereitet nur eine E-Mail vor (mailto), sendet nichts */
  var formular = document.getElementById("anfrage");
  if (formular) {
    var fehler = document.getElementById("f-fehler");
    formular.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var feld = function (n) { return formular.elements.namedItem(n); };
      var name = feld("name").value.trim();
      var kontakt = feld("kontakt").value.trim();
      var anliegen = feld("anliegen").value.trim();
      var rueckruf = feld("rueckruf").checked;

      if (!name || !kontakt || !anliegen) {
        fehler.hidden = false;
        var leer = !name ? "name" : (!kontakt ? "kontakt" : "anliegen");
        feld(leer).focus();
        return;
      }
      fehler.hidden = true;

      var betreff = "Anfrage über die Website – " + name;
      var text =
        "Guten Tag\n\n" +
        anliegen + "\n\n" +
        (rueckruf ? "Bitte rufen Sie mich für einen Termin zurück.\n\n" : "") +
        "Name: " + name + "\n" +
        "Telefon oder E-Mail: " + kontakt + "\n\n" +
        "Freundliche Grüsse\n" + name;

      window.location.href =
        "mailto:kontakt@metall-systembau.ch" +
        "?subject=" + encodeURIComponent(betreff) +
        "&body=" + encodeURIComponent(text);
    });
  }
})();

/* Kontaktleiste mobil erst zeigen, wenn der Hero aus dem Blick ist. */
(function () {
  var bar = document.querySelector('.leiste');
  var hero = document.querySelector('.hero');
  if (!bar || !hero) return;
  function update() {
    var vorbei = hero.getBoundingClientRect().bottom <= window.innerHeight * 0.5;
    bar.classList.toggle('leiste-warten', !vorbei);
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

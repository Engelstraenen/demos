/* AutoService Helmer – Demo-Entwurf. Kein Tracking, keine Cookies, nichts wird gesendet. */
(function () {
  "use strict";

  var root = document.documentElement;

  /* 1) Hero-Auftritt (einmaliger Wow-Moment) */
  function heroStart() {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        root.classList.add("ist-da");
      });
    });
  }
  var heroImg = document.querySelector(".hero__bild img");
  if (heroImg && !heroImg.complete) {
    heroImg.addEventListener("load", heroStart, { once: true });
    heroImg.addEventListener("error", heroStart, { once: true });
    setTimeout(heroStart, 1200); /* Sicherheitsnetz bei langsamem Netz */
  } else {
    heroStart();
  }

  /* 2) Ruhige Scroll-Einblendung mit 60-ms-Stagger */
  var items = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (e) { return e.isIntersecting; });
      batch.forEach(function (entry, i) {
        var el = entry.target;
        el.style.transitionDelay = Math.min(i * 60, 300) + "ms";
        el.classList.add("sichtbar");
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("sichtbar"); });
  }

  /* 3) Kurz-Anfrage: bereitet nur eine E-Mail vor (mailto), sendet nichts */
  var form = document.getElementById("formular");
  if (form) {
    var status = document.getElementById("f-status");
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var felder = ["f-name", "f-kontakt", "f-anliegen"].map(function (id) {
        return document.getElementById(id);
      });
      var leer = null;
      felder.forEach(function (f) {
        var fehlt = !f.value.trim();
        f.setAttribute("aria-invalid", fehlt ? "true" : "false");
        if (fehlt && !leer) { leer = f; }
      });
      if (leer) {
        status.textContent = "Bitte füllen Sie alle drei Felder aus.";
        leer.focus();
        return;
      }
      var artFeld = form.querySelector('input[name="art"]:checked');
      var art = artFeld ? artFeld.value : "Anfrage";
      var betreff = art + " über die Website";
      var text =
        "Name: " + felder[0].value.trim() + "\n" +
        "Telefon oder E-Mail: " + felder[1].value.trim() + "\n" +
        "Wunsch: " + art + "\n\n" +
        "Anliegen:\n" + felder[2].value.trim() + "\n";
      var href = "mailto:info@autoservice-helmer.de" +
        "?subject=" + encodeURIComponent(betreff) +
        "&body=" + encodeURIComponent(text);
      status.textContent = "Ihr E-Mail-Programm öffnet sich. Bitte senden Sie die Nachricht dort ab.";
      window.location.href = href;
    });
  }
})();

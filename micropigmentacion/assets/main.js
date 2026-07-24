/* ==========================================================================
   Alejandra Ramos · Micropigmentación — interacciones
   Sin dependencias. Todo degrada bien si algo falla.
   ========================================================================== */
(function () {
  "use strict";

  var sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --- 1. Header: fondo al hacer scroll --------------------------------- */
  var header = document.getElementById("header");

  function actualizarHeader() {
    header.classList.toggle("is-fijo", window.scrollY > 40);
  }
  actualizarHeader();
  window.addEventListener("scroll", actualizarHeader, { passive: true });

  /* --- 2. Menú móvil ---------------------------------------------------- */
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("nav");

  function cerrarMenu() {
    document.body.classList.remove("nav-abierto");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menú");
  }

  toggle.addEventListener("click", function () {
    var abierto = document.body.classList.toggle("nav-abierto");
    toggle.setAttribute("aria-expanded", String(abierto));
    toggle.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
  });

  // Al pulsar un enlace o el CTA, cerrar el panel
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) cerrarMenu();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.body.classList.contains("nav-abierto")) {
      cerrarMenu();
      toggle.focus();
    }
  });

  /* --- 3. Enlace activo según la sección visible ------------------------ */
  var enlaces = Array.prototype.slice.call(document.querySelectorAll(".nav__enlace"));
  var secciones = enlaces
    .map(function (a) { return document.querySelector(a.hash); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && secciones.length) {
    var obsNav = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        enlaces.forEach(function (a) {
          a.classList.toggle("is-activo", a.hash === "#" + entrada.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });

    secciones.forEach(function (s) { obsNav.observe(s); });
  }

  /* --- 4. Aparición suave al hacer scroll ------------------------------- */
  var aRevelar = document.querySelectorAll("[data-reveal], [data-reveal-grupo]");

  if (sinMovimiento || !("IntersectionObserver" in window)) {
    aRevelar.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var obsReveal = new IntersectionObserver(function (entradas, obs) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add("is-visible");
        obs.unobserve(entrada.target); // una sola vez
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    aRevelar.forEach(function (el) { obsReveal.observe(el); });
  }

  /* --- 5. Carrusel de reseñas ------------------------------------------ */
  var pista = document.getElementById("carruselPista");

  if (pista) {
    var tarjetas = Array.prototype.slice.call(pista.children);
    var btnAnt = document.getElementById("carAnt");
    var btnSig = document.getElementById("carSig");
    var puntos = document.getElementById("carPuntos");

    // Puntos de navegación, uno por reseña
    tarjetas.forEach(function (_, i) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.className = "carrusel__punto";
      b.type = "button";
      b.setAttribute("aria-label", "Ir a la reseña " + (i + 1));
      b.addEventListener("click", function () { irA(i); });
      li.appendChild(b);
      puntos.appendChild(li);
    });

    var listaPuntos = Array.prototype.slice.call(puntos.querySelectorAll("button"));

    // Las tarjetas encajan por su borde izquierdo (scroll-snap-align: start).
    // offsetLeft de la primera equivale al padding de la pista, así que
    // restándolo obtenemos el scrollLeft exacto de cada tarjeta.
    function desplazamiento(t) {
      return t.offsetLeft - tarjetas[0].offsetLeft;
    }

    function indiceActual() {
      var x = pista.scrollLeft;
      var mejor = 0;
      var minDist = Infinity;
      tarjetas.forEach(function (t, i) {
        var d = Math.abs(desplazamiento(t) - x);
        if (d < minDist) { minDist = d; mejor = i; }
      });
      return mejor;
    }

    function irA(i) {
      var t = tarjetas[Math.max(0, Math.min(i, tarjetas.length - 1))];
      pista.scrollTo({
        left: desplazamiento(t),
        behavior: sinMovimiento ? "auto" : "smooth"
      });
    }

    function sincronizar() {
      var i = indiceActual();
      listaPuntos.forEach(function (p, j) {
        p.classList.toggle("is-activo", j === i);
        p.setAttribute("aria-current", j === i ? "true" : "false");
      });
      // Tolerancia de 2px por el redondeo de subpíxeles
      btnAnt.disabled = pista.scrollLeft <= 2;
      btnSig.disabled = pista.scrollLeft >= pista.scrollWidth - pista.clientWidth - 2;
    }

    btnAnt.addEventListener("click", function () { irA(indiceActual() - 1); });
    btnSig.addEventListener("click", function () { irA(indiceActual() + 1); });

    // Un rAF por ráfaga de scroll en lugar de un listener pesado
    var pendiente = false;
    pista.addEventListener("scroll", function () {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(function () { sincronizar(); pendiente = false; });
    }, { passive: true });

    window.addEventListener("resize", sincronizar);
    sincronizar();
  }

  /* --- 6. Lightbox de galería ------------------------------------------ */
  var lightbox = document.getElementById("lightbox");
  var lbFigura = document.getElementById("lbFigura");
  var grid = document.getElementById("galeria-grid");
  var piezas = [];
  var indice = 0;
  var ultimoFoco = null;

  function recogerPiezas() {
    piezas = grid
      ? Array.prototype.slice.call(grid.querySelectorAll("[data-src]"))
      : [];
  }
  recogerPiezas();

  function pintar(i) {
    var pieza = piezas[i];
    if (!pieza) return;

    var src = pieza.dataset.src;
    var tipo = pieza.dataset.tipo === "video" ? "video" : "imagen";
    var texto = pieza.dataset.pie || (pieza.querySelector("img") || {}).alt || "";

    lbFigura.textContent = "";

    if (tipo === "video") {
      var video = document.createElement("video");
      video.src = src;
      video.controls = true;
      video.playsInline = true;
      video.autoplay = true;      // solo tras el clic de la usuaria
      video.preload = "metadata";
      lbFigura.appendChild(video);
    } else {
      var img = document.createElement("img");
      img.src = src;
      img.alt = texto;
      lbFigura.appendChild(img);
    }

    if (texto) {
      var pie = document.createElement("figcaption");
      pie.className = "lightbox__pie";
      pie.textContent = texto;
      lbFigura.appendChild(pie);
    }

    indice = i;

    var unaSola = piezas.length < 2;
    document.getElementById("lbAnt").hidden = unaSola;
    document.getElementById("lbSig").hidden = unaSola;
  }

  function abrir(i) {
    ultimoFoco = document.activeElement;
    lightbox.hidden = false;
    pintar(i);
    // Un frame de margen para que la transición de opacidad se vea
    requestAnimationFrame(function () { lightbox.classList.add("is-abierto"); });
    document.body.style.overflow = "hidden";
    document.getElementById("lbCerrar").focus();
  }

  function cerrar() {
    lightbox.classList.remove("is-abierto");
    document.body.style.overflow = "";
    var video = lbFigura.querySelector("video");
    if (video) video.pause();

    window.setTimeout(function () {
      lightbox.hidden = true;
      lbFigura.textContent = "";   // libera el video de memoria
    }, sinMovimiento ? 0 : 300);

    if (ultimoFoco) ultimoFoco.focus();
  }

  function mover(paso) {
    if (!piezas.length) return;
    pintar((indice + paso + piezas.length) % piezas.length);
  }

  if (grid) {
    grid.addEventListener("click", function (e) {
      var pieza = e.target.closest("[data-src]");
      if (!pieza) return;
      recogerPiezas();
      abrir(piezas.indexOf(pieza));
    });
  }

  document.getElementById("lbCerrar").addEventListener("click", cerrar);
  document.getElementById("lbAnt").addEventListener("click", function () { mover(-1); });
  document.getElementById("lbSig").addEventListener("click", function () { mover(1); });

  // Clic en el fondo cierra; sobre la imagen o los botones, no
  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) cerrar();
  });

  document.addEventListener("keydown", function (e) {
    if (lightbox.hidden) return;
    if (e.key === "Escape") cerrar();
    if (e.key === "ArrowLeft") mover(-1);
    if (e.key === "ArrowRight") mover(1);

    // Foco atrapado dentro del diálogo mientras está abierto
    if (e.key === "Tab") {
      var focoables = lightbox.querySelectorAll("button:not([hidden]), video");
      if (!focoables.length) return;
      var primero = focoables[0];
      var ultimo = focoables[focoables.length - 1];
      if (e.shiftKey && document.activeElement === primero) {
        e.preventDefault(); ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault(); primero.focus();
      }
    }
  });

  /* --- 7. Videos de testimonios: cargar solo al pulsar play ----------- */
  var zonaVideos = document.getElementById("videos-testimonios");

  if (zonaVideos) {
    zonaVideos.addEventListener("click", function (e) {
      var boton = e.target.closest(".video-clienta__lanzar");
      if (!boton) return;

      var figura = boton.closest(".video-clienta");
      var src = figura.dataset.video;
      if (!src) return;

      var video = document.createElement("video");
      video.src = src;
      video.controls = true;
      video.playsInline = true;
      video.preload = "none";
      video.setAttribute("aria-label", "Testimonio de clienta");

      // Reemplaza portada y botón: el video ya ocupa su sitio
      var portada = figura.querySelector("img");
      if (portada) portada.remove();
      boton.remove();
      figura.insertBefore(video, figura.firstChild);
      video.play();
    });
  }

  /* --- 8. Año del footer ----------------------------------------------- */
  var anio = document.getElementById("anio");
  if (anio) anio.textContent = String(new Date().getFullYear());

})();

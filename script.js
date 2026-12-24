(function () {
    "use strict";

    var raiz = document.documentElement;
    var CLAVE_TEMA = "jh-tema";

    raiz.classList.add("js");

    /* ---------- Tema adaptable (claro / noche) ---------- */
    var btnTema = document.getElementById("btnTema");
    var iconoTema = btnTema ? btnTema.querySelector("i") : null;
    var etiquetaTema = btnTema ? btnTema.querySelector(".tool-label") : null;
    var metaTema = document.querySelector('meta[name="theme-color"]');

    function esOscuro() {
        return raiz.getAttribute("data-theme") === "oscuro";
    }

    function aplicarTema(oscuro, guardar) {
        if (oscuro) {
            raiz.setAttribute("data-theme", "oscuro");
        } else {
            raiz.removeAttribute("data-theme");
        }
        if (iconoTema) {
            iconoTema.className = oscuro ? "bi bi-sun" : "bi bi-moon-stars";
        }
        if (btnTema) {
            var accion = oscuro ? "Cambiar a tema claro" : "Cambiar a tema noche";
            btnTema.setAttribute("aria-label", accion);
            btnTema.setAttribute("title", accion);
            btnTema.setAttribute("aria-pressed", oscuro ? "true" : "false");
        }
        if (etiquetaTema) {
            etiquetaTema.textContent = oscuro ? "Día" : "Noche";
        }
        if (metaTema) {
            metaTema.setAttribute("content", oscuro ? "#071A36" : "#145FEE");
        }
        if (guardar) {
            try { localStorage.setItem(CLAVE_TEMA, oscuro ? "oscuro" : "claro"); } catch (e) {}
        }
    }

    if (btnTema) {
        aplicarTema(esOscuro(), false);
        btnTema.addEventListener("click", function () {
            aplicarTema(!esOscuro(), true);
        });
        if (window.matchMedia) {
            var consulta = window.matchMedia("(prefers-color-scheme: dark)");
            var alCambiarSistema = function (evento) {
                var guardado = null;
                try { guardado = localStorage.getItem(CLAVE_TEMA); } catch (e) {}
                if (!guardado) aplicarTema(evento.matches, false);
            };
            if (consulta.addEventListener) consulta.addEventListener("change", alCambiarSistema);
            else if (consulta.addListener) consulta.addListener(alCambiarSistema);
        }
    }

    /* ---------- Guardar como PDF / imprimir ---------- */
    var btnImprimir = document.getElementById("btnImprimir");
    if (btnImprimir) {
        btnImprimir.addEventListener("click", function () {
            window.print();
        });
    }

    /* ---------- Barra de progreso de lectura ---------- */
    var barra = document.getElementById("scrollProgress");
    var pendiente = false;

    function actualizarProgreso() {
        pendiente = false;
        if (!barra) return;
        var alto = document.documentElement.scrollHeight - window.innerHeight;
        var avance = alto > 0 ? (window.scrollY / alto) * 100 : 0;
        barra.style.width = Math.max(0, Math.min(100, avance)) + "%";
    }

    function programarProgreso() {
        if (pendiente) return;
        pendiente = true;
        window.requestAnimationFrame(actualizarProgreso);
    }

    window.addEventListener("scroll", programarProgreso, { passive: true });
    window.addEventListener("resize", programarProgreso);
    actualizarProgreso();

    /* ---------- Aparición suave de secciones ---------- */
    var bloques = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
    var movimientoReducido = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!bloques.length) return;

    if (movimientoReducido || !("IntersectionObserver" in window)) {
        bloques.forEach(function (bloque) { bloque.classList.add("visible"); });
        return;
    }

    var observador = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
            if (entrada.isIntersecting) {
                entrada.target.classList.add("visible");
                observador.unobserve(entrada.target);
            }
        });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });

    bloques.forEach(function (bloque) { observador.observe(bloque); });

    window.addEventListener("beforeprint", function () {
        bloques.forEach(function (bloque) { bloque.classList.add("visible"); });
    });
})();

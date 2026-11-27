/**
 * ILUSTRACIONES (Illos.dev, tema Isometric, licencia gratuita)
 * Los SVG viven en assets/ilustraciones/. Se incrustan en línea con fetch para
 * que hereden las variables CSS --illos-ink / --illos-ground / --illos-accent.
 * Si fetch falla (por ejemplo abriendo con file://), se usa <img> como respaldo.
 */
(function () {
  const carpeta = 'assets/ilustraciones/';
  const memoria = new Map();

  const obtenerSvg = (nombre) => {
    if (!memoria.has(nombre)) {
      memoria.set(nombre, fetch(`${carpeta}${nombre}.svg`).then((respuesta) => {
        if (!respuesta.ok) throw new Error(`No se pudo cargar ${nombre}`);
        return respuesta.text();
      }));
    }
    return memoria.get(nombre);
  };

  /** Inserta la ilustración `nombre` dentro de `contenedor`. */
  window.cargarIlustracion = async (contenedor, nombre) => {
    if (!contenedor || !nombre) return;
    try {
      contenedor.innerHTML = await obtenerSvg(nombre);
    } catch (error) {
      const imagen = document.createElement('img');
      imagen.src = `${carpeta}${nombre}.svg`;
      imagen.alt = '';
      imagen.loading = 'lazy';
      contenedor.replaceChildren(imagen);
    }
  };

  /** Aplica el tema de colores (--illos-*) a un elemento. */
  window.aplicarTemaIlustracion = (elemento, tema) => {
    if (!elemento || !tema) return;
    elemento.style.setProperty('--illos-ground', tema.ground);
    elemento.style.setProperty('--illos-ink', tema.ink);
    elemento.style.setProperty('--illos-accent', tema.acento);
    elemento.style.setProperty('--illos-dark', String(tema.oscuro));
  };

  // Ilustraciones declaradas en el HTML con data-ilustracion="nombre"
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-ilustracion]').forEach((contenedor) => window.cargarIlustracion(contenedor, contenedor.dataset.ilustracion));
  });
})();

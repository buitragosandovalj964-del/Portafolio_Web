/**
 * EFECTOS VINCULADOS AL SCROLL
 * - Barra de progreso de lectura
 * - Revelado escalonado de [data-revelar] (línea, giro, lateral, pop, recorte)
 * - Texto que se ilumina palabra por palabra [data-palabras]
 * Se actualiza en un único bucle con requestAnimationFrame.
 */
(function () {
  const limitar = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, valor));

  /* ---------- Revelado con IntersectionObserver ---------- */
  const observadorRevelado = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (!entrada.isIntersecting) return;
      const elemento = entrada.target;
      elemento.classList.add('es-visible');
      observadorRevelado.unobserve(elemento);
      // Terminada la animación se quita el revelado, así no interfiere con los hover
      setTimeout(() => elemento.removeAttribute('data-revelar'), 1800);
    });
  }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });

  const observar = (raiz) => raiz.querySelectorAll('[data-revelar]').forEach((elemento) => observadorRevelado.observe(elemento));
  observar(document);
  // Permite a otros módulos registrar contenido creado dinámicamente
  window.observarRevelado = observar;

  /* ---------- Texto por palabras ---------- */
  const bloquesPalabras = Array.from(document.querySelectorAll('[data-palabras]')).map((bloque) => {
    const palabras = bloque.textContent.trim().split(/\s+/);
    bloque.textContent = '';
    const spans = palabras.map((palabra, indice) => {
      const span = document.createElement('span');
      span.className = 'palabra';
      span.textContent = palabra;
      bloque.appendChild(span);
      if (indice < palabras.length - 1) bloque.appendChild(document.createTextNode(' '));
      return span;
    });
    return { bloque, spans };
  });

  const barra = document.getElementById('barra-progreso');

  let pendiente = false;
  const actualizar = () => {
    pendiente = false;
    const altoVentana = window.innerHeight;
    const recorrido = document.documentElement.scrollHeight - altoVentana;
    if (barra) barra.style.setProperty('--progreso-lectura', recorrido > 0 ? limitar(window.scrollY / recorrido, 0, 1).toFixed(4) : 0);

    bloquesPalabras.forEach(({ bloque, spans }) => {
      const caja = bloque.getBoundingClientRect();
      const progreso = limitar((altoVentana * 0.85 - caja.top) / (caja.height + altoVentana * 0.25), 0, 1);
      const activas = Math.round(progreso * spans.length);
      spans.forEach((span, indice) => span.classList.toggle('activa', indice < activas));
    });
  };

  const programar = () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(actualizar);
  };
  window.addEventListener('scroll', programar, { passive: true });
  window.addEventListener('resize', programar);
  actualizar();
})();

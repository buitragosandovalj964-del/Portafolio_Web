/**
 * INCLINACIÓN 3D
 * Los elementos con [data-inclinar="grados"] giran en perspectiva siguiendo el
 * cursor y proyectan un brillo. Solo con puntero fino y sin movimiento reducido.
 * Expone window.activarInclinacion(raiz) para contenido creado dinámicamente.
 */
(function () {
  const permitido = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const activar = (elemento) => {
    if (elemento.dataset.inclinacionLista) return;
    elemento.dataset.inclinacionLista = '1';
    const maximo = parseFloat(elemento.dataset.inclinar) || 10;

    elemento.addEventListener('pointermove', (evento) => {
      const caja = elemento.getBoundingClientRect();
      const x = (evento.clientX - caja.left) / caja.width;
      const y = (evento.clientY - caja.top) / caja.height;
      elemento.style.setProperty('--ry', `${((x - 0.5) * 2 * maximo).toFixed(2)}deg`);
      elemento.style.setProperty('--rx', `${((0.5 - y) * 2 * maximo).toFixed(2)}deg`);
      elemento.style.setProperty('--brillo-x', `${(x * 100).toFixed(1)}%`);
      elemento.style.setProperty('--brillo-y', `${(y * 100).toFixed(1)}%`);
      elemento.style.transition = 'transform 0.12s linear, box-shadow 0.4s';
    });
    elemento.addEventListener('pointerleave', () => {
      elemento.style.removeProperty('--rx');
      elemento.style.removeProperty('--ry');
      elemento.style.transition = '';
    });
  };

  window.activarInclinacion = (raiz) => {
    if (!permitido) return;
    raiz.querySelectorAll('[data-inclinar]').forEach(activar);
  };

  // Los estilos que consumen --rx/--ry están en hero.css, logro.css y proyectos.css
  window.activarInclinacion(document);
})();

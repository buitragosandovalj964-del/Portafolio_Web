/**
 * EFECTO MAGNÉTICO
 * Los elementos [data-magnetico] se acercan suavemente al cursor.
 * Solo con puntero fino (ratón) y sin preferencia de movimiento reducido.
 */
(function () {
  const permitido = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!permitido) return;

  const fuerza = 0.3;

  document.querySelectorAll('[data-magnetico]').forEach((elemento) => {
    elemento.addEventListener('pointermove', (evento) => {
      const caja = elemento.getBoundingClientRect();
      const desplazamientoX = (evento.clientX - (caja.left + caja.width / 2)) * fuerza;
      const desplazamientoY = (evento.clientY - (caja.top + caja.height / 2)) * fuerza;
      elemento.style.translate = `${desplazamientoX}px ${desplazamientoY}px`;
    });
    elemento.addEventListener('pointerleave', () => { elemento.style.translate = ''; });
  });
})();

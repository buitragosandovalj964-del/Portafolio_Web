/**
 * MENÚ (píldora "Menú" con panel desplegable, escritorio y móvil)
 * Gestiona apertura, foco, tecla Escape, clic fuera y bloqueo de scroll.
 */
(function () {
  const boton = document.getElementById('boton-menu');
  const panel = document.getElementById('menu-panel');
  const fondo = document.getElementById('menu-fondo');
  if (!boton || !panel || !fondo) return;

  const enlaces = panel.querySelectorAll('a');

  const abrirMenu = () => {
    panel.classList.add('esta-abierto');
    fondo.classList.add('esta-abierto');
    boton.setAttribute('aria-expanded', 'true');
    boton.firstElementChild.textContent = 'Cerrar';
    panel.inert = false;
    enlaces[0]?.focus({ preventScroll: true });
  };

  const cerrarMenu = (devolverFoco = true) => {
    panel.classList.remove('esta-abierto');
    fondo.classList.remove('esta-abierto');
    boton.setAttribute('aria-expanded', 'false');
    boton.firstElementChild.textContent = 'Menú';
    panel.inert = true;
    if (devolverFoco) boton.focus({ preventScroll: true });
  };

  panel.inert = true; // cerrado: sus enlaces no reciben foco

  boton.addEventListener('click', () => (panel.classList.contains('esta-abierto') ? cerrarMenu() : abrirMenu()));
  fondo.addEventListener('click', () => cerrarMenu());
  enlaces.forEach((enlace) => enlace.addEventListener('click', () => cerrarMenu(false)));
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && panel.classList.contains('esta-abierto')) cerrarMenu();
  });
})();

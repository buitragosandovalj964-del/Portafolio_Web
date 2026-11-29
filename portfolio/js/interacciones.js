/**
 * INTERACCIONES EXTRA: barra de progreso de lectura, ráfagas de emojis al hacer
 * clic en chips y botones, estela de emojis del cursor y un huevo de pascua
 * (código Konami). Solo se encarga de la diversión; no toca datos ni layout.
 */
(function () {
  const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tieneRaton = window.matchMedia('(hover: hover)').matches;

  /* ---------- Barra de progreso de lectura ---------- */
  const barra = document.createElement('div');
  barra.className = 'progreso-lectura';
  barra.setAttribute('aria-hidden', 'true');
  document.body.appendChild(barra);

  const actualizarProgreso = () => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    barra.style.transform = `scaleX(${total > 0 ? Math.min(window.scrollY / total, 1) : 0})`;
  };
  window.addEventListener('scroll', actualizarProgreso, { passive: true });
  actualizarProgreso();

  /* ---------- Ráfaga de emojis ---------- */
  const EMOJIS_FESTEJO = ['🎉', '✨', '🚀', '💛', '🌈', '⭐', '🔥', '💙'];

  const lanzarRafaga = (x, y, emojis = EMOJIS_FESTEJO, cantidad = 12) => {
    if (reducirMovimiento) return;
    for (let indice = 0; indice < cantidad; indice++) {
      const emoji = document.createElement('span');
      emoji.className = 'emoji-volador';
      emoji.setAttribute('aria-hidden', 'true');
      emoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      const angulo = (Math.PI * 2 * indice) / cantidad + Math.random() * 0.5;
      const distancia = 70 + Math.random() * 90;
      emoji.style.setProperty('--x0', `${x}px`);
      emoji.style.setProperty('--y0', `${y}px`);
      emoji.style.setProperty('--x1', `${x + Math.cos(angulo) * distancia}px`);
      emoji.style.setProperty('--y1', `${y + Math.sin(angulo) * distancia - 30}px`);
      emoji.style.setProperty('--giro', `${Math.round(Math.random() * 120 - 60)}deg`);
      emoji.style.setProperty('--tamano', `${1.1 + Math.random() * 1.1}rem`);
      emoji.style.setProperty('--duracion', `${700 + Math.random() * 500}ms`);
      document.body.appendChild(emoji);
      emoji.addEventListener('animationend', () => emoji.remove());
    }
  };
  window.lanzarRafagaEmojis = lanzarRafaga;

  /* Chips de intereses: lanzan su propio emoji */
  document.addEventListener('click', (evento) => {
    const chip = evento.target.closest('.chip[data-emoji]');
    if (chip) {
      lanzarRafaga(evento.clientX, evento.clientY, [chip.dataset.emoji], 8);
      return;
    }
    /* Botones principales: festejo general */
    const boton = evento.target.closest('.boton, .boton-primario, #boton-copiar-correo');
    if (boton) lanzarRafaga(evento.clientX, evento.clientY);
  });

  /* ---------- Estela de emojis del cursor ---------- */
  if (tieneRaton && !reducirMovimiento) {
    const ESTELA = ['✨', '💫', '⭐'];
    let ultimaEstela = 0;
    window.addEventListener('pointermove', (evento) => {
      const ahora = performance.now();
      if (ahora - ultimaEstela < 90) return;
      ultimaEstela = ahora;
      const particula = document.createElement('span');
      particula.className = 'estela-emoji';
      particula.setAttribute('aria-hidden', 'true');
      particula.textContent = ESTELA[Math.floor(Math.random() * ESTELA.length)];
      particula.style.setProperty('--x0', `${evento.clientX + 8}px`);
      particula.style.setProperty('--y0', `${evento.clientY + 8}px`);
      document.body.appendChild(particula);
      particula.addEventListener('animationend', () => particula.remove());
    }, { passive: true });
  }

  /* ---------- Huevo de pascua: código Konami ---------- */
  const secuencia = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let avance = 0;
  window.addEventListener('keydown', (evento) => {
    const tecla = evento.key.length === 1 ? evento.key.toLowerCase() : evento.key;
    avance = tecla === secuencia[avance] ? avance + 1 : (tecla === secuencia[0] ? 1 : 0);
    if (avance !== secuencia.length) return;
    avance = 0;
    const aviso = document.createElement('div');
    aviso.className = 'aviso-emoji';
    aviso.setAttribute('role', 'status');
    aviso.textContent = '🎮 ¡Código secreto activado! Gracias por explorar 💛';
    document.body.appendChild(aviso);
    requestAnimationFrame(() => aviso.classList.add('es-visible'));
    for (let tanda = 0; tanda < 5; tanda++) {
      setTimeout(() => lanzarRafaga(Math.random() * window.innerWidth, Math.random() * window.innerHeight * 0.7 + 40, EMOJIS_FESTEJO, 14), tanda * 220);
    }
    setTimeout(() => { aviso.classList.remove('es-visible'); setTimeout(() => aviso.remove(), 400); }, 3200);
  });
})();

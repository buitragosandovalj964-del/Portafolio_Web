/**
 * ARRANQUE: aplica la configuración a la página y construye la cinta de
 * tecnologías y el stack agrupado. No contiene efectos ni lógica de proyectos.
 */
document.addEventListener('DOMContentLoaded', () => {
  const configuracion = window.CONFIGURACION_PORTAFOLIO || {};

  /* ---------- Contacto, redes y CV ---------- */
  document.querySelectorAll('[data-correo-texto]').forEach((el) => { el.textContent = configuracion.correo; });
  document.querySelectorAll('[data-correo-enlace]').forEach((el) => { el.href = `mailto:${configuracion.correo}`; });
  document.querySelectorAll('[data-github-enlace]').forEach((el) => { el.href = configuracion.urlGithub; });
  document.querySelectorAll('[data-linkedin-enlace]').forEach((el) => { el.href = configuracion.urlLinkedin; });
  document.querySelectorAll('[data-enlace-cv]').forEach((el) => { el.href = configuracion.rutaCurriculum; });

  const anio = document.getElementById('anio-actual');
  if (anio) anio.textContent = String(new Date().getFullYear());

  /* ---------- Copiar correo ---------- */
  const botonCopiar = document.getElementById('boton-copiar-correo');
  const estadoCopiado = document.getElementById('estado-copiado');
  botonCopiar?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(configuracion.correo);
      estadoCopiado.textContent = '✓ Correo copiado al portapapeles';
    } catch (error) {
      estadoCopiado.textContent = 'No se pudo copiar; usa el enlace de arriba.';
    }
    setTimeout(() => { estadoCopiado.textContent = ''; }, 2600);
  });

  const pila = window.PILA_TECNOLOGICA || [];

  /* ---------- Cinta de tecnologías (se duplica para el bucle continuo) ---------- */
  const pistaCinta = document.querySelector('[data-cinta]');
  if (pistaCinta) {
    const destacadas = ['Java', 'MySQL', 'JavaScript', 'Python', 'n8n', 'Spring Boot', 'HTML5', 'CSS3', 'Git', 'GitHub', 'SQL', 'Web Components', 'APIs REST'];
    const crearGrupo = () => {
      const grupo = document.createElement('div');
      grupo.className = 'cinta__grupo';
      destacadas.forEach((nombre) => {
        const elemento = document.createElement('span');
        elemento.className = 'cinta__elemento';
        elemento.textContent = nombre;
        const chispa = document.createElement('i');
        chispa.className = 'cinta__chispa';
        grupo.append(elemento, chispa);
      });
      return grupo;
    };
    pistaCinta.append(crearGrupo(), crearGrupo());
  }

  /* ---------- Stack agrupado ---------- */
  const rejillaStack = document.getElementById('rejilla-stack');
  pila.forEach((datosGrupo, indice) => {
    const grupo = document.createElement('article');
    grupo.className = `grupo-stack${datosGrupo.estudio ? ' grupo-stack--estudio' : ''}`;
    grupo.style.setProperty('--color-grupo', datosGrupo.color);
    grupo.dataset.revelar = 'giro';
    grupo.style.setProperty('--orden', indice % 2);

    const titulo = document.createElement('h3');
    const marca = document.createElement('i');
    marca.setAttribute('aria-hidden', 'true');
    titulo.append(marca, datosGrupo.grupo);

    const lista = document.createElement('ul');
    lista.className = 'grupo-stack__etiquetas';
    datosGrupo.tecnologias.forEach((nombre) => {
      const item = document.createElement('li');
      item.className = 'etiqueta-tecnologia';
      item.textContent = nombre;
      lista.appendChild(item);
    });

    grupo.append(titulo, lista);
    rejillaStack?.appendChild(grupo);
  });
  if (window.observarRevelado && rejillaStack) window.observarRevelado(rejillaStack);

  /* ---------- Entrada del hero ---------- */
  const entrar = () => requestAnimationFrame(() => document.getElementById('inicio')?.classList.add('esta-listo'));
  if (document.fonts?.ready) document.fonts.ready.then(entrar); else entrar();
  setTimeout(entrar, 1800); // seguro por si las fuentes tardan
});

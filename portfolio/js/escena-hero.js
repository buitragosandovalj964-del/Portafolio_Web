/**
 * ESCENA 3D DEL HERO (Three.js)
 * Geometrías wireframe de colores vivos que giran y reaccionan al cursor,
 * detrás del retrato. Cuida el rendimiento: pausa fuera de pantalla, limita
 * el pixel ratio, reduce partículas en móvil y se apaga si no hay WebGL.
 */
(function () {
  const contenedor = document.getElementById('escena-hero');
  const lienzo = document.getElementById('lienzo-hero');
  if (!contenedor || !lienzo) return;

  const activarRespaldo = () => contenedor.classList.add('sin-webgl');
  if (!window.THREE) { activarRespaldo(); return; }

  const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esMovil = window.matchMedia('(max-width: 62em)').matches || navigator.maxTouchPoints > 0;

  let renderizador;
  try {
    renderizador = new THREE.WebGLRenderer({ canvas: lienzo, antialias: !esMovil, alpha: true, powerPreference: 'high-performance' });
  } catch (error) {
    activarRespaldo();
    return;
  }
  renderizador.setPixelRatio(Math.min(window.devicePixelRatio, esMovil ? 1.5 : 2));
  renderizador.setClearColor(0x000000, 0);

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camara.position.z = 6;

  const grupo = new THREE.Group();
  escena.add(grupo);

  const lineas = (geometria, color, opacidad) => new THREE.LineSegments(
    new THREE.EdgesGeometry(geometria, 1),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity: opacidad })
  );

  const exterior = lineas(new THREE.IcosahedronGeometry(2.1, 1), 0x1f6feb, 0.8);
  const interior = lineas(new THREE.OctahedronGeometry(1.2, 0), 0xff4b2b, 0.95);
  const nucleo = lineas(new THREE.IcosahedronGeometry(0.55, 0), 0xffc93c, 1);
  const anillo = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.012, 8, 180), new THREE.MeshBasicMaterial({ color: 0xff8a3d, transparent: true, opacity: 0.75 }));
  anillo.rotation.x = Math.PI / 2.3;
  const anilloDos = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.008, 8, 180), new THREE.MeshBasicMaterial({ color: 0x4da3ff, transparent: true, opacity: 0.6 }));
  anilloDos.rotation.set(Math.PI / 3, 0.6, 0);
  grupo.add(exterior, interior, nucleo, anillo, anilloDos);

  // Partículas de tres colores en una cáscara esférica
  const cantidad = esMovil ? 200 : 460;
  const posiciones = new Float32Array(cantidad * 3);
  const colores = new Float32Array(cantidad * 3);
  const paleta = [new THREE.Color(0x1f6feb), new THREE.Color(0xff4b2b), new THREE.Color(0xffc93c)];
  for (let indice = 0; indice < cantidad; indice++) {
    const radio = 3.2 + Math.random() * 2.2;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    posiciones[indice * 3] = radio * Math.sin(phi) * Math.cos(theta);
    posiciones[indice * 3 + 1] = radio * Math.sin(phi) * Math.sin(theta);
    posiciones[indice * 3 + 2] = radio * Math.cos(phi);
    const color = paleta[indice % 3];
    colores.set([color.r, color.g, color.b], indice * 3);
  }
  const geometriaParticulas = new THREE.BufferGeometry();
  geometriaParticulas.setAttribute('position', new THREE.BufferAttribute(posiciones, 3));
  geometriaParticulas.setAttribute('color', new THREE.BufferAttribute(colores, 3));
  const particulas = new THREE.Points(geometriaParticulas, new THREE.PointsMaterial({ size: 0.055, vertexColors: true, transparent: true, opacity: 0.9, sizeAttenuation: true }));
  grupo.add(particulas);

  const cursor = { x: 0, y: 0, objetivoX: 0, objetivoY: 0, velocidad: 0 };
  window.addEventListener('pointermove', (evento) => {
    const nuevoX = (evento.clientX / window.innerWidth) * 2 - 1;
    const nuevoY = (evento.clientY / window.innerHeight) * 2 - 1;
    cursor.velocidad = Math.min(1, Math.hypot(nuevoX - cursor.objetivoX, nuevoY - cursor.objetivoY) * 6);
    cursor.objetivoX = nuevoX;
    cursor.objetivoY = nuevoY;
  }, { passive: true });

  const ajustarTamano = () => {
    const ancho = contenedor.clientWidth;
    const alto = contenedor.clientHeight;
    if (!ancho || !alto) return;
    renderizador.setSize(ancho, alto, false);
    camara.aspect = ancho / alto;
    const escritorio = ancho >= 992;
    camara.updateProjectionMatrix();
    // En escritorio la figura queda detrás del retrato (derecha); en móvil se ajusta al ancho visible
    const anchoVisible = 2 * Math.tan(THREE.MathUtils.degToRad(camara.fov / 2)) * camara.position.z * camara.aspect;
    grupo.position.set(escritorio ? 2.6 : 0, escritorio ? 0 : 0.5, 0);
    grupo.scale.setScalar(escritorio ? 1.1 : Math.min(0.6, (anchoVisible * 0.95) / 6.6));
  };
  new ResizeObserver(ajustarTamano).observe(contenedor);
  ajustarTamano();

  let visible = true;
  let animacion = 0;
  const reloj = new THREE.Clock();

  const dibujar = () => {
    const tiempo = reloj.getElapsedTime();
    cursor.x += (cursor.objetivoX - cursor.x) * 0.06;
    cursor.y += (cursor.objetivoY - cursor.y) * 0.06;
    cursor.velocidad *= 0.94;

    const desplazamiento = Math.min(window.scrollY / window.innerHeight, 1.2);
    grupo.rotation.y = tiempo * 0.14 + cursor.x * 0.9;
    grupo.rotation.x = cursor.y * 0.55 + desplazamiento * 0.8;
    interior.rotation.y = -tiempo * 0.4;
    interior.rotation.z = tiempo * 0.2;
    nucleo.rotation.x = tiempo * 0.6;
    anillo.rotation.z = tiempo * 0.12;
    anilloDos.rotation.z = -tiempo * 0.09;
    particulas.rotation.y = tiempo * 0.03;

    const pulso = 1 + Math.sin(tiempo * 1.4) * 0.02 + cursor.velocidad * 0.08;
    exterior.scale.setScalar(pulso);
    interior.scale.setScalar(1 + cursor.velocidad * 0.3);

    contenedor.style.opacity = String(Math.max(0, 1 - desplazamiento * 0.9));
    renderizador.render(escena, camara);
    if (visible && !movimientoReducido) animacion = requestAnimationFrame(dibujar);
  };

  if (movimientoReducido) { dibujar(); return; }

  new IntersectionObserver(([entrada]) => {
    visible = entrada.isIntersecting;
    if (visible) { cancelAnimationFrame(animacion); animacion = requestAnimationFrame(dibujar); }
  }, { threshold: 0 }).observe(contenedor);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(animacion);
    else if (visible) animacion = requestAnimationFrame(dibujar);
  });

  animacion = requestAnimationFrame(dibujar);
  window.escenaHeroLista = true;
})();

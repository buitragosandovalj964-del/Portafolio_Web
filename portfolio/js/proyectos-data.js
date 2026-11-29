/**
 * DATOS DE PROYECTOS Y STACK
 * ---------------------------------------------------------------------------
 * Para vincular repositorios o demos, pega las direcciones en `urlRepo` y
 * `urlDemo` de cada proyecto. Mientras valgan "#", el botón se muestra
 * deshabilitado como "próximamente". No necesitas tocar el HTML ni el CSS.
 *
 * Cada proyecto define también los colores de su tarjeta y de la ilustración
 * (variables --illos-* de la librería Illos.dev).
 */

window.CATEGORIAS_PROYECTOS = [
  { clave: 'todos', etiqueta: 'Todos' },
  { clave: 'fullstack', etiqueta: 'Full Stack' },
  { clave: 'backend', etiqueta: 'Backend / Java' },
  { clave: 'ia', etiqueta: 'IA y visión' },
  { clave: 'automatizacion', etiqueta: 'Automatización' },
  { clave: 'frontend', etiqueta: 'Frontend' }
];

window.PROYECTOS_DATA = [
  {
    id: 'rescatto',
    categoria: 'fullstack',
    etiquetaCategoria: 'Full Stack · Java + React',
    destacado: true,
    titulo: 'RESCATTO',
    resumen: 'Marketplace que conecta negocios con excedentes de alimentos aptos para el consumo con personas y organizaciones que quieren aprovecharlos.',
    impacto: 'Reduce el desperdicio de comida: el negocio publica, el cliente reserva y recoge con un código de 6 caracteres.',
    contexto: 'Proyecto de portafolio full stack. Piloto: Bucaramanga y su área metropolitana. Datos de demostración ficticios.',
    descripcion: 'Plataforma para publicar, descubrir, reservar y recoger excedentes de alimentos con precio rebajado o gratis. Tiene tres roles (cliente, negocio y administrador), mapa con OpenStreetMap y panel de métricas.',
    tituloDestacados: 'Lo más destacado',
    destacados: [
      'Reservas sin sobreventa: un UPDATE atómico condicionado, probado con hilos reales (10 hilos sobre la última unidad, solo 1 gana).',
      'Sesión segura: JWT en memoria y refresh rotativo en cookie HttpOnly con detección de reutilización.',
      'Aislamiento entre usuarios y expiración idempotente de reservas con tareas programadas.',
      'Indicadores honestos de impacto, verificados contra SQL directo.'
    ],
    tituloExtra: 'Calidad y despliegue',
    extra: [
      '212 pruebas en el backend (Testcontainers con PostgreSQL real) y 15 en el frontend.',
      'Una sola imagen Docker sirve API y frontend; despliegue gratuito en Render + Neon.'
    ],
    stack: ['Java 21', 'Spring Boot 3.5', 'Spring Security', 'JPA', 'Flyway', 'PostgreSQL', 'React 18', 'Vite', 'Tailwind 4', 'Leaflet', 'Docker', 'JUnit 5', 'Testcontainers'],
    ilustracion: 'tareas-programadas',
    tema: { fondo: 'linear-gradient(145deg, #0E8F5B 0%, #1FB57A 50%, #7BE0A6 100%)', texto: '#FFFFFF', sombra: 'rgba(14,143,91,0.75)', ground: '#16A06A', ink: '#FFFFFF', acento: '#FFC93C', oscuro: 1 },
    urlRepo: 'https://github.com/buitragosandovalj964-del/RESCATTO',
    urlDemo: 'https://rescatto.onrender.com'
  },
  {
    id: 'pulso',
    categoria: 'fullstack',
    etiquetaCategoria: 'Full Stack · Java + React',
    destacado: true,
    titulo: 'PULSO',
    resumen: 'Plataforma para que tiendas de barrio y pequeños comercios manejen ventas, inventario, clientes, proveedores y gastos en un solo lugar.',
    impacto: 'Convierte cuadernos, Excel y WhatsApp en un dashboard claro para decidir qué reponer y cuánto se vendió.',
    contexto: 'Proyecto de portafolio full stack construido como un producto real. Datos de demostración ficticios.',
    descripcion: 'Aplicación web con punto de venta, inventario con historial de movimientos, gastos con alertas de vencimiento, reportes exportables y un asistente en español (PULSO AI) que responde con los datos reales del negocio.',
    tituloDestacados: 'Módulos',
    destacados: [
      'Autenticación con JWT y refresh rotativo; roles Administrador, Gerente y Cajero.',
      'Punto de venta con carrito, descuentos autorizados por rol y 4 métodos de pago.',
      'Inventario con trazabilidad: cada cambio guarda usuario y motivo.',
      'Dashboard con comparación contra el periodo anterior y reportes en CSV.',
      'PULSO AI: asistente que consulta los datos mediante herramientas controladas.'
    ],
    tituloExtra: 'Decisiones técnicas',
    extra: [
      'Aislamiento entre negocios y bloqueos transaccionales (FOR UPDATE) en el inventario.',
      'Consultas analíticas con SQL explícito (JdbcClient).',
      'Pruebas automatizadas y despliegue con Docker, Render y Neon.'
    ],
    stack: ['Java 21', 'Spring Boot 3.5', 'Spring Security', 'JWT', 'JPA', 'PostgreSQL', 'React 18', 'Vite', 'Tailwind 4', 'Recharts', 'Docker'],
    ilustracion: 'embudo-analitico',
    tema: { fondo: 'linear-gradient(145deg, #5B2BE0 0%, #7A4DFF 50%, #A98BFF 100%)', texto: '#FFFFFF', sombra: 'rgba(91,43,224,0.75)', ground: '#6B3CF0', ink: '#FFFFFF', acento: '#FFC93C', oscuro: 1 },
    urlRepo: 'https://github.com/buitragosandovalj964-del/PULSO-Inteligencia_operativa',
    urlDemo: 'https://pulso-545g.onrender.com/'
  },
  {
    id: 'climalerta',
    categoria: 'fullstack',
    etiquetaCategoria: 'Full Stack · Next.js + 3D',
    titulo: 'ClimaAlerta',
    resumen: 'Monitor global de riesgos naturales en tiempo casi real (sismos, incendios, tormentas y volcanes) sobre un globo 3D.',
    impacto: 'Unifica información dispersa de varias agencias y la traduce en acciones concretas para protegerse.',
    contexto: 'Proyecto de portafolio con datos reales de USGS y NASA EONET.',
    descripcion: 'La información para protegerse de desastres existe, pero está dispersa y en lenguaje técnico. ClimaAlerta la agrega, la visualiza en un globo 3D y explica qué hacer, con resúmenes de IA o una guía de seguridad predefinida.',
    tituloDestacados: 'Funcionalidades',
    destacados: [
      'Globo 3D con textura día/noche, nubes procedurales y atmósfera con shaders GLSL.',
      'API de agregación resiliente: si una fuente falla, las demás siguen funcionando.',
      'Historial en PostgreSQL con estadísticas por día y categoría.',
      'Alertas por zona (ubicación, radio y magnitud mínima) validadas con Zod.',
      'Resumen con IA (Claude) y respaldo sin llave de API.'
    ],
    tituloExtra: 'Despliegue',
    extra: [
      'Versión estática gratuita en GitHub Pages que consulta USGS y NASA desde el navegador.',
      'SEO: metadatos, Open Graph, robots.txt y sitemap.xml.'
    ],
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind v4', 'Three.js', 'Framer Motion', 'Prisma 7', 'PostgreSQL', 'Zod', 'Docker', 'API de Anthropic'],
    ilustracion: 'puerta-de-enlace-api',
    tema: { fondo: 'linear-gradient(145deg, #0A1030 0%, #0F3C7A 50%, #1F8FD6 100%)', texto: '#FFFFFF', sombra: 'rgba(15,60,122,0.8)', ground: '#12408A', ink: '#FFFFFF', acento: '#FF8A3D', oscuro: 1 },
    urlRepo: 'https://github.com/buitragosandovalj964-del/CLIMALERTA',
    urlDemo: 'https://buitragosandovalj964-del.github.io/CLIMALERTA/'
  },
  {
    id: 'campus-guardian',
    categoria: 'ia',
    etiquetaCategoria: 'IA · Visión artificial',
    titulo: 'Campus Guardian Access AI',
    resumen: 'Plataforma de inclusión académica y alerta temprana que usa visión artificial e IA generativa en tiempo real.',
    impacto: 'Rompe barreras de comunicación para estudiantes sordos y ayuda a prevenir la deserción escolar.',
    contexto: 'Proyecto de hackatón de Campuslands 2026, trabajado en equipo.',
    descripcion: 'Transcribe la voz del docente a texto, detecta señas para pedir ayuda y calcula el Índice de Engagement Académico (AEI) midiendo fatiga y uso de celular, con recomendaciones pedagógicas generadas por Gemini. Funciona en computadores escolares de pocos recursos.',
    tituloDestacados: 'Arquitectura',
    destacados: [
      'Productor-consumidor: el módulo de visión escribe el estado de forma atómica y el dashboard lo lee.',
      'YOLOv8n a 320 px y MediaPipe para personas, celulares y fatiga ocular.',
      'Dashboard en Streamlit y curaduría de datos con FiftyOne.',
      'Motor de reglas offline como respaldo si no hay API de Gemini.'
    ],
    tituloExtra: '',
    extra: [],
    stack: ['Python', 'YOLOv8', 'MediaPipe', 'Streamlit', 'Google Gemini', 'FiftyOne', 'OpenCV'],
    ilustracion: 'notificaciones',
    tema: { fondo: 'linear-gradient(145deg, #FF3D1F 0%, #FF4B2B 45%, #FF8A3D 100%)', texto: '#FFFFFF', sombra: 'rgba(255,75,43,0.75)', ground: '#FF5A33', ink: '#FFFFFF', acento: '#10163A', oscuro: 0 },
    urlRepo: 'https://github.com/alejandro-xoxo/HachatonCampuslans2026',
    urlDemo: '#'
  },
  {
    id: 'little-horizons',
    categoria: 'backend',
    etiquetaCategoria: 'Backend · Java',
    destacado: true,
    titulo: 'Little Horizons ERP',
    resumen: 'Sistema de gestión educativa y administrativa: académico, financiero e inventario de un colegio en una base de datos MySQL de 22 tablas.',
    impacto: 'Centraliza en una sola aplicación las matrículas, notas, asistencia, pagos y préstamos de recursos de un colegio.',
    contexto: 'Proyecto de Campuslands (curso C3, skill Java).',
    descripcion: 'Aplicación de consola en Java que centraliza la gestión académica, financiera y de inventario de un colegio en una base de datos relacional MySQL de 22 tablas.',
    tituloDestacados: 'Módulos',
    destacados: [
      'Estudiantes y acudientes, matrículas y asignación docente.',
      'Calificaciones por periodos y asistencia con alertas de ausentismo.',
      'Clubes y eventos.',
      'Pagos y facturación en PDF.',
      'Préstamo de recursos (libros, equipos y dispositivos).',
      'Reportes de morosidad, inasistencias y atrasos.'
    ],
    tituloExtra: 'Arquitectura',
    extra: [
      'Arquitectura en capas: MVC + DAO + capa de servicios.',
      'Validaciones de negocio reutilizables.',
      'Registro de errores.',
      'Credenciales separadas del código.'
    ],
    stack: ['Java 17', 'Maven', 'MySQL 8', 'JDBC (PreparedStatement)', 'OpenPDF', 'ZXing', 'NetBeans'],
    ilustracion: 'base-de-datos',
    tema: { fondo: 'linear-gradient(145deg, #1553C7 0%, #1F6FEB 45%, #4DA3FF 100%)', texto: '#FFFFFF', sombra: 'rgba(31,111,235,0.75)', ground: '#1B62DB', ink: '#FFFFFF', acento: '#FFC93C', oscuro: 1 },
    urlRepo: 'https://github.com/buitragosandovalj964-del/Sistema_Colegio_Little_Horizons',
    urlDemo: '#'
  },
  {
    id: 'agendabot',
    categoria: 'automatizacion',
    etiquetaCategoria: 'Automatización · n8n',
    titulo: 'AgendaBot',
    resumen: 'Bot de Telegram que gestiona citas, tareas, hábitos y listas, con Google Sheets como base de datos.',
    impacto: 'Organizar tu día desde un chat, sin abrir otra aplicación.',
    contexto: 'Proyecto calificado de Campuslands («Proyecto IA1»).',
    descripcion: 'Bot de Telegram que gestiona citas, tareas, hábitos y listas. Usa n8n Community Edition y Google Sheets como base de datos (8 hojas: citas, tareas, hábitos, listas, ítems de lista, usuarios, logs y sesiones).',
    tituloDestacados: 'Arquitectura',
    destacados: [
      'Nodo enrutador que dirige cada mensaje al flujo correcto.',
      'Nodo «cerebro» (Code node) con manejo de estado de sesión por usuario.',
      'Google Sheets como base de datos con 8 hojas.'
    ],
    tituloExtra: 'Retos que resolví',
    extra: [
      'Flujos que fallaban en silencio con 0 filas.',
      'Diferencias de tipo en el ID de usuario de Telegram.',
      'Reconfiguración del webhook cuando cambiaba la URL de ngrok.'
    ],
    stack: ['n8n', 'Telegram Bot API', 'Google Sheets', 'Webhooks', 'ngrok'],
    ilustracion: 'notificaciones',
    tema: { fondo: 'linear-gradient(145deg, #FFB800 0%, #FFC93C 55%, #FFE08A 100%)', texto: '#10163A', sombra: 'rgba(255,184,0,0.8)', ground: '#FFC93C', ink: '#10163A', acento: '#FF4B2B', oscuro: 0 },
    urlRepo: '#',
    urlDemo: '#'
  },
  {
    id: 'nomina-n8n',
    categoria: 'automatizacion',
    etiquetaCategoria: 'Automatización · n8n',
    titulo: 'Automatización de nómina',
    resumen: 'Flujo desde Google Forms hasta Google Sheets que calcula deducciones laborales colombianas y convierte USD a COP.',
    impacto: 'Elimina el cálculo manual de nómina: del formulario al registro, sin intervención.',
    contexto: 'Parte de mis flujos de automatización con n8n.',
    descripcion: 'Flujo que parte de Google Forms, valida duplicados, convierte USD a COP con una API externa de tasas de cambio, calcula las deducciones laborales colombianas y registra el resultado en Google Sheets.',
    tituloDestacados: 'Qué hace el flujo',
    destacados: [
      'Recibe los datos desde Google Forms.',
      'Valida duplicados.',
      'Convierte USD a COP con una API externa de tasas de cambio.',
      'Calcula las deducciones laborales colombianas.',
      'Registra el resultado en Google Sheets.'
    ],
    tituloExtra: 'Otros flujos',
    extra: ['Auditoría de Google Drive.', 'Notificaciones por Discord y Gmail.'],
    stack: ['n8n', 'Google Forms', 'Google Sheets', 'APIs REST', 'Gmail', 'Discord'],
    ilustracion: 'tareas-programadas',
    tema: { fondo: 'linear-gradient(145deg, #FF3D1F 0%, #FF4B2B 45%, #FF8A3D 100%)', texto: '#FFFFFF', sombra: 'rgba(255,75,43,0.75)', ground: '#FF5A33', ink: '#FFFFFF', acento: '#10163A', oscuro: 0 },
    urlRepo: '#',
    urlDemo: '#'
  },
  {
    id: 'sebxz',
    categoria: 'frontend',
    etiquetaCategoria: 'Frontend · E-commerce',
    titulo: 'SEBXZ',
    resumen: 'Tienda online de ropa enfocada en la experiencia de usuario y la presentación de productos.',
    impacto: 'Una tienda de moda construida con componentes reutilizables y diseño responsive.',
    contexto: 'Proyecto de e-commerce de moda.',
    descripcion: 'Tienda online de ropa enfocada en la experiencia de usuario y la presentación de productos.',
    tituloDestacados: 'Lo más destacado',
    destacados: [
      'Arquitectura con Web Components reutilizables.',
      'Diseño responsive.'
    ],
    tituloExtra: '',
    extra: [],
    stack: ['HTML5', 'CSS3', 'JavaScript', 'Web Components'],
    ilustracion: 'embudo-analitico',
    tema: { fondo: 'linear-gradient(145deg, #0A1030 0%, #141E4D 55%, #1F3A9C 100%)', texto: '#FFFFFF', sombra: 'rgba(10,16,48,0.85)', ground: '#101A47', ink: '#FFFFFF', acento: '#4DA3FF', oscuro: 1 },
    urlRepo: '#',
    urlDemo: '#'
  }
];

/* Stack técnico: etiquetas agrupadas (sin barras ni porcentajes) */
window.PILA_TECNOLOGICA = [
  { grupo: 'Lenguajes', color: '#FFC93C', tecnologias: ['Java', 'Python', 'JavaScript', 'TypeScript', 'SQL'] },
  { grupo: 'Backend', color: '#4DA3FF', tecnologias: ['Spring Boot', 'Spring Security + JWT', 'APIs REST', 'JDBC', 'Maven', 'Arquitectura cliente-servidor', 'MVC + DAO'] },
  { grupo: 'Frontend', color: '#FF8A3D', tecnologias: ['React', 'Next.js', 'Tailwind CSS', 'Three.js', 'HTML5', 'CSS3', 'Diseño responsive', 'Web Components'] },
  { grupo: 'Bases de datos', color: '#7BE0A6', tecnologias: ['MySQL', 'PostgreSQL', 'Modelado relacional', 'Consultas SQL', 'DBeaver', 'TiDB Cloud'] },
  { grupo: 'Automatización e integración', color: '#FF6A4D', tecnologias: ['n8n', 'Consumo de APIs', 'Chatbots', 'Webhooks', 'Google Sheets'] },
  { grupo: 'Herramientas', color: '#BFE0FF', tecnologias: ['Git', 'GitHub', 'Docker', 'VS Code', 'NetBeans', 'Linux'] },
  { grupo: 'Metodologías', color: '#FFE08A', tecnologias: ['Scrum', 'Desarrollo iterativo', 'Trabajo colaborativo'] },
  { grupo: 'Fundamentos que estoy estudiando', color: '#FFC93C', estudio: true, tecnologias: ['Principios SOLID', 'Patrones de diseño', 'Big O', 'CI/CD'] }
];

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
  { clave: 'backend', etiqueta: 'Backend / Java' },
  { clave: 'automatizacion', etiqueta: 'Automatización' },
  { clave: 'frontend', etiqueta: 'Frontend' }
];

window.PROYECTOS_DATA = [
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
  { grupo: 'Lenguajes', color: '#FFC93C', tecnologias: ['Java', 'Python', 'JavaScript', 'SQL'] },
  { grupo: 'Backend', color: '#4DA3FF', tecnologias: ['Spring Boot (en formación)', 'APIs REST', 'JDBC', 'Maven', 'Arquitectura cliente-servidor', 'MVC + DAO'] },
  { grupo: 'Frontend', color: '#FF8A3D', tecnologias: ['HTML5', 'CSS3', 'Diseño responsive', 'Web Components'] },
  { grupo: 'Bases de datos', color: '#7BE0A6', tecnologias: ['MySQL', 'Modelado relacional', 'Consultas SQL', 'DBeaver', 'TiDB Cloud'] },
  { grupo: 'Automatización e integración', color: '#FF6A4D', tecnologias: ['n8n', 'Consumo de APIs', 'Chatbots', 'Webhooks', 'Google Sheets'] },
  { grupo: 'Herramientas', color: '#BFE0FF', tecnologias: ['Git', 'GitHub', 'VS Code', 'NetBeans', 'Linux'] },
  { grupo: 'Metodologías', color: '#FFE08A', tecnologias: ['Scrum', 'Desarrollo iterativo', 'Trabajo colaborativo'] },
  { grupo: 'Fundamentos que estoy estudiando', color: '#FFC93C', estudio: true, tecnologias: ['Principios SOLID', 'Patrones de diseño', 'Big O', 'CI/CD', 'Docker'] }
];

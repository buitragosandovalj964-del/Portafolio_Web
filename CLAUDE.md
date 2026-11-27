# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Visión general

`Portafolio_web` **no es un único proyecto**, sino una carpeta contenedora (sin git en la raíz) con el portafolio personal y copias de los proyectos que este presenta:

| Carpeta | Qué es | Stack |
|---|---|---|
| `portfolio/` | El sitio del portafolio (sitio estático) | HTML5 + CSS3 + JS Vanilla, sin build ni dependencias |
| `PROYECTOS/HachatonCampuslans2026/` | Campus Guardian Access AI | Python, Streamlit, YOLOv8, MediaPipe, Gemini, FiftyOne |
| `PROYECTOS/PROYECTO-JAVA.-EXAMEN/Sistema_Colegio_Little_Horizons/` | Little Horizons ERP (repo git propio, rama `main`) | Java 17, Maven, MySQL 8, JDBC |
| `PROYECTOS/Demo_Charcuteria/charcuteria-la-concordia/` | ERP web La Concordia | HTML/CSS/JS Vanilla, Chart.js |
| `FOTO/`, `HOJA_DE_VIDA/` | Carpetas vacías para foto y CV (se copian a `portfolio/assets/`) | — |

Antes de editar, identifica en cuál de estos proyectos estás trabajando; cada uno tiene su propia arquitectura y comandos.

## portfolio/ (sitio del portafolio)

- Sitio estático de una sola página, sin build, linter ni tests. Hay que servirlo por HTTP (`python -m http.server` dentro de `portfolio/`): las ilustraciones Illos se incrustan con `fetch`, que no funciona con `file://` (cae a `<img>`). Three.js r128 por CDN; fuentes Bricolage Grotesque, DM Sans y JetBrains Mono desde Google Fonts.
- Dirección visual: colorida y animada (cielo, coral, amarillo, marino sobre crema), tarjetas redondeadas inclinables en 3D, capítulos apilados con esquinas redondeadas (`capitulo--cielo|marino|crema|coral`). Los títulos son de tamaño moderado a propósito: el usuario rechazó el estilo minimalista de letras gigantes en blanco y negro.
- CSS modular en `css/` (variables, base, cabecera, hero, cinta, sobre-mi, logro, proyectos, trayectoria, stack, contacto, animaciones, adaptable), todos enlazados desde `index.html`.
- JS clásico con `defer` (sin módulos ES). El orden de carga en `index.html` importa: `configuracion.js`, `proyectos-data.js` e `ilustraciones.js` definen globales (`CONFIGURACION_PORTAFOLIO`, `PROYECTOS_DATA`, `PILA_TECNOLOGICA`, `cargarIlustracion`, `aplicarTemaIlustracion`) que consumen `proyectos-interfaz.js` y `principal.js`.
- **Datos editables sin tocar HTML/CSS**: correo, GitHub, LinkedIn y ruta del CV en `js/configuracion.js`; proyectos (texto, stack, colores de tarjeta, `urlRepo`, `urlDemo`) y stack agrupado en `js/proyectos-data.js`. Una URL `"#"` deja el botón deshabilitado como "próximamente". El PDF va en `assets/cv/Hoja_De_Vida_Sebastian_Buitrago.pdf`.
- Ilustraciones: SVG de Illos.dev (tema Isometric, gratuitas) en `assets/ilustraciones/`. En el catálogo el tema Isometric usa rutas `line-iso/<nombre>.svg`. Se tintan con `--illos-ink|ground|accent|dark`, por eso se incrustan en línea.
- Contenido: no mostrar edad ni teléfono; no incluir Kicks3D (repo vacío); no mencionar Spring Boot ni Docker en Little Horizons (el README lo describe como app de consola con JDBC y Maven). Los proyectos "otros" (Golazo Store, Blended Coffee, FinanceX11, DirectoryStaff, inmobiliaria, Strategy) están pendientes de que el usuario los confirme.
- Revelado: `[data-revelar]` (línea, giro, lateral, pop) se quita del elemento a los 1.8 s para no bloquear los hover. Ojo con `IntersectionObserver` y `clip-path`: un elemento recortado al 100 % nunca se marca como visible.
- La escena 3D (`js/escena-hero.js`) se pausa fuera de pantalla y cae a un degradado si no hay WebGL.

## PROYECTOS/HachatonCampuslans2026 (Python)

- Instalar: `python -m venv .venv`, activar (`.venv\Scripts\Activate.ps1` en Windows) y `pip install -r requirements.txt`.
- Ejecutar todo: `python run.py` (lanza Streamlit y el bucle de visión en paralelo; UI en http://localhost:8501; Ctrl+C detiene ambos).
- Solo visión + FiftyOne: `python vision/detection_yolo.py | python fiftyone_app/fiftyone_pipeline.py`. Prueba rápida de FiftyOne: `python test_fiftyone.py`.
- Tests: `tests/test_pipeline.py` (por ejemplo `python -m pytest tests/test_pipeline.py`).
- `GEMINI_API_KEY` va en `.env` (ver `.env.example`); sin ella, `agent/gemini_agent.py` usa un motor de reglas offline de respaldo.
- Arquitectura productor-consumidor: `vision/detection_yolo.py` (YOLOv8n a 320px + MediaPipe) escribe el estado de forma atómica en `live_state.json` (archivo `.tmp` + renombrado); `dashboard/app_streamlit.py` lo lee (con `@st.fragment`), `analytics/aei_engine.py` calcula el Índice de Engagement Académico y `agent/gemini_agent.py` genera recomendaciones. `data/schema.json` define el esquema del estado compartido. Hay un modo manual en la barra lateral para simular comportamientos sin cámara.
- Documentación adicional en el propio proyecto: `technical_spec.md`, `pitch.md`, `hadoff.md`.

## PROYECTOS/PROYECTO-JAVA.-EXAMEN/Sistema_Colegio_Little_Horizons (Java)

- Aplicación de **consola** (clase principal `com.littlehorizons.erp.Main`), Java 17 y Maven; requiere MySQL 8+ (usa restricciones `CHECK`).
- Compilar: `mvn clean compile`. Ejecutar: `mvn exec:java -Dexec.mainClass=com.littlehorizons.erp.Main` (`exec.mainClass` ya está definido en `pom.xml`).
- Base de datos: crear el esquema con `docs/database.sql` y cargar datos de ejemplo con `docs/datos_prueba.sql`.
- Capas bajo `src/main/java/com/littlehorizons/erp/`: `controller` (menús de consola) → `service` (reglas de negocio y validación, p. ej. `FieldValidator`) → `dao` (JDBC) → `model`. Hay un trío controller/service/dao/model por entidad; los módulos son académico, financiero (facturas PDF con OpenPDF y QR con ZXing), asistencia, extracurriculares, recursos/préstamos y reportes.
- Este proyecto tiene su propio `.git` y `README.md` detallado; los commits de ese repo se hacen desde su carpeta.

## PROYECTOS/Demo_Charcuteria/charcuteria-la-concordia (web)

- Sin build: abrir `index.html` o servir la carpeta estáticamente.
- JS modular por dominio en `js/modulos/` (pedidos, inventario por lotes, compras, cuentas, caja, clientes, productos, dashboard, configuración), con `js/aplicacion.js` como punto de entrada y `js/datos/` (`almacen-local.js` para persistencia local y `datos-demostracion.js` para datos semilla). El CSS sigue la misma separación (`css/modulos/`, `variables.css`, `componentes.css`).
- Está pensado para migrar a Spring Boot + MySQL en el futuro; mantener la separación entre datos, módulos y UI.

## Convenciones del usuario (de `~/.claude/CLAUDE.md`)

- Responder, comentar y escribir commits/documentación en **español**; nombres descriptivos en español para variables, funciones, clases y carpetas (palabras reservadas y APIs externas se quedan en su idioma). Nota: el código existente de `portfolio/` y del proyecto Java usa nombres en inglés; no renombrar en masa, aplicar la convención al código nuevo.
- Un archivo = una responsabilidad; separar lógica de negocio, acceso a datos, presentación, configuración y utilidades.
- Commits en Conventional Commits (`tipo(ámbito): descripción` en minúscula, imperativo, sin punto final, ~72 caracteres).

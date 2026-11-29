# ClimaAlerta

Monitor global de riesgos naturales en tiempo casi real: sismos, incendios, tormentas y volcanes sobre un globo 3D realista, con historial, alertas por zona y guías de seguridad explicadas con IA.

**Problema que resuelve:** la información para protegerse de desastres existe, pero está dispersa en distintas agencias, usa lenguaje técnico y no dice qué hacer. ClimaAlerta la unifica, la visualiza y la traduce a acciones concretas.

## Funcionalidades

- **Globo 3D realista** (Three.js / React Three Fiber): textura día/noche con luz solar, brillo en océanos, nubes procedurales y atmósfera con shaders GLSL.
- **API de agregación resiliente**: une USGS (sismos) y NASA EONET (incendios, volcanes, tormentas). Si una fuente falla, las demás siguen funcionando.
- **Historial en PostgreSQL** (Prisma 7) con estadísticas por día y categoría.
- **Alertas por zona**: suscripción con correo, ubicación, radio y magnitud mínima (validada con Zod).
- **Resumen con IA**: Claude explica el evento y propone acciones; sin llave de API usa una guía de seguridad predefinida.
- **Landing con scroll animado** (Framer Motion) y SEO (metadatos, Open Graph, `robots.txt`, `sitemap.xml`).

## Stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Three.js · Framer Motion · Prisma 7 · PostgreSQL 17 · Docker · Zod · API de Anthropic

## Puesta en marcha

```bash
npm install
cp .env.example .env        # en Windows: copy .env.example .env
docker compose up -d        # PostgreSQL en el puerto 5433
npx prisma migrate dev      # crea las tablas y genera el cliente
npm run dev                 # http://localhost:3000
```

Variables de entorno (`.env`):

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `DATABASE_URL` | Sí (historial y alertas) | Conexión a PostgreSQL |
| `ANTHROPIC_API_KEY` | No | Activa los resúmenes con Claude |
| `NEXT_PUBLIC_URL_SITIO` | No | URL pública para SEO (en producción) |

Sin base de datos, el monitor y el globo siguen funcionando; solo se desactivan historial y alertas.

## Estructura

```
src/
  app/               rutas y endpoints (/, /monitor, /api/*)
  componentes/       interfaz (globo, panel, landing)
  configuracion/     URLs, colores, textos y recomendaciones
  datos/             cliente de base de datos
  dominio/           tipos del negocio
  ganchos/           hooks de React (carga de datos en el cliente)
  repositorios/      acceso a datos (Prisma)
  servicios/         lógica de negocio y fuentes externas
  utilidades/        funciones auxiliares
  validaciones/      esquemas Zod
```

## API

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/eventos` | Eventos activos unificados |
| GET | `/api/historial?dias=7` | Estadísticas del historial |
| POST | `/api/suscripciones` | Registra una alerta por zona |
| POST | `/api/resumen` | Explicación y recomendaciones de un evento |

## Pendiente / mejoras futuras

- Envío real de correos a los suscriptores (hoy solo se guardan las suscripciones).
- Límite de peticiones (rate limiting) en `/api/resumen`.
- Pruebas automatizadas.

Datos: USGS y NASA EONET. Proyecto con fines informativos; ante una emergencia, sigue las indicaciones de las autoridades de tu país.

## Versión estática en GitHub Pages (gratis, sin Claude)

El workflow `.github/workflows/pages.yml` publica automáticamente una versión estática en cada `push` a `main`:

- **Sitio:** https://buitragosandovalj964-del.github.io/CLIMALERTA/
- El navegador consulta USGS y NASA directamente (ambas permiten CORS), así que no hay servidor ni base de datos.
- Los resúmenes son siempre la guía de seguridad predefinida: **no se llama a ninguna API de IA ni hay costo**.
- No incluye alertas por correo ni historial (requieren servidor y PostgreSQL); esas pestañas se ocultan.
- El modo se activa con `NEXT_PUBLIC_MODO_ESTATICO=true` y `NEXT_PUBLIC_RUTA_BASE=/CLIMALERTA` solo durante esa compilación; en local y en Vercel el proyecto sigue siendo la versión completa.

Para probar la versión estática en tu equipo: elimina temporalmente `src/app/api`, ejecuta `npm run build` con esas variables y sirve la carpeta `out` dentro de una ruta `/CLIMALERTA/`.

## Despliegue en Vercel (versión completa)

1. **Base de datos en la nube:** crea un proyecto gratuito en [Neon](https://neon.tech) (o Supabase) y copia su cadena de conexión PostgreSQL (con `sslmode=require`).
2. **Crear las tablas** desde tu equipo, apuntando a esa base:
   ```powershell
   $env:DATABASE_URL="<cadena-de-neon>"
   npm run bd:migrar
   ```
3. **Importar el repositorio** en [Vercel](https://vercel.com/new) (framework: Next.js, sin cambiar comandos).
4. **Variables de entorno** en Vercel → Settings → Environment Variables:
   - `DATABASE_URL`: la cadena de Neon.
   - `ANTHROPIC_API_KEY`: opcional, para los resúmenes con Claude.
   - `NEXT_PUBLIC_URL_SITIO`: la URL final (por ejemplo `https://climalerta.vercel.app`).
5. Despliega. `postinstall` genera el cliente de Prisma automáticamente.

> Antes de publicar con `ANTHROPIC_API_KEY`, añade un límite de peticiones a `/api/resumen` para evitar abusos y costos inesperados.

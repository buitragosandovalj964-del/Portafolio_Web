# PULSO · Inteligencia operativa para pequeños negocios

> **Entiende tu negocio. Anticípate a las ventas.**

PULSO es una plataforma web para que tiendas de barrio, minimercados, papelerías o cafeterías manejen **ventas, inventario, clientes, proveedores y gastos** en un solo lugar, y consulten indicadores claros para decidir (dashboard, reportes y un asistente que responde con sus datos reales).

Es un proyecto de portafolio *Full Stack* construido como un producto real: roles y permisos, aislamiento entre negocios, consistencia transaccional en el inventario, pruebas automatizadas y documentación.

> ⚠️ Todos los datos de la demo son **ficticios** y están identificados como tales en la interfaz.

## Problema que resuelve

Muchos pequeños negocios llevan sus cuentas en cuadernos, Excel y WhatsApp: no saben cuánto vendieron realmente, qué productos rinden más, cuándo reponer, ni cuánto deben pagar esta semana. PULSO convierte los registros del día a día en información útil.

## Funcionalidades

| Módulo | Qué incluye |
|---|---|
| **Autenticación** | Registro de negocio, login, JWT + refresh token rotativo, roles (Admin / Gerente / Cajero), perfil, gestión de usuarios |
| **Dashboard** | Ventas, transacciones, ticket promedio, unidades, gastos, ganancia bruta estimada, stock bajo, pagos próximos, tendencia, top productos. Compara con el periodo anterior |
| **Productos y categorías** | CRUD, búsqueda, filtros, orden, paginación, IVA por producto, activar/desactivar |
| **Inventario** | Entradas, salidas autorizadas, ajustes por conteo; **cada cambio deja un movimiento** con usuario y motivo |
| **Punto de venta** | Búsqueda/código de barras, carrito, descuentos autorizados por rol, 4 métodos de pago, anulación controlada |
| **Clientes / Proveedores** | Historial de compras, total comprado, última compra; historial de abastecimiento |
| **Gastos** | Categorías, pagos pendientes con vencimiento y alertas |
| **Reportes** | Ventas por periodo/producto/categoría, métodos de pago, gastos, bajo rendimiento, exportación CSV |
| **PULSO AI** | Asistente en español que consulta tus datos mediante herramientas controladas (sin API key) |

## Solución

Una sola aplicación web donde el negocio:

1. **Registra** sus ventas en un punto de venta rápido (el inventario se descuenta solo).
2. **Controla** el inventario con historial completo de movimientos (quién, cuándo y por qué).
3. **Anota** gastos y pagos pendientes, con alertas de vencimiento.
4. **Entiende** su negocio con un dashboard, reportes exportables y un asistente (PULSO AI) al que puede preguntarle en español.
5. **Delega** con seguridad: administrador, gerente y cajero tienen permisos distintos.

## Tecnologías usadas y por qué

| Capa | Tecnología | Por qué se eligió |
|---|---|---|
| Lenguaje backend | **Java 21 (LTS)** | Estándar empresarial, tipado fuerte y soporte a largo plazo |
| Framework | **Spring Boot 3.5** | Convenciones claras, seguridad y persistencia integradas |
| Seguridad | **Spring Security + JWT (jjwt)** | Autorización por rol en el servidor; tokens sin estado de sesión |
| Persistencia | **Spring Data JPA / Hibernate** | Mapeo objeto-relacional y bloqueos transaccionales (`FOR UPDATE`) |
| Consultas analíticas | **JdbcClient (SQL explícito)** | Las agregaciones del dashboard son más claras y optimizables en SQL |
| Base de datos | **PostgreSQL 16** | Integridad (`CHECK`, `FK`), transacciones robustas y `date_trunc` con zona horaria |
| Migraciones | **Flyway** | El esquema vive en el repositorio, versionado y reproducible |
| Documentación API | **springdoc-openapi (Swagger UI)** | Documentación siempre sincronizada con el código |
| Frontend | **React 18 + Vite** | Interfaz modular y servidor de desarrollo muy rápido |
| Estilos | **Tailwind CSS 4** | Sistema de diseño con *tokens* (colores/tipografía) coherente |
| Navegación / HTTP | **React Router 6, Axios** | Rutas protegidas por rol; interceptor que renueva la sesión |
| Gráficos | **Recharts** | Gráficos declarativos y accesibles |
| Pruebas | **JUnit 5, AssertJ, Spring Test, Testcontainers** | Pruebas contra un PostgreSQL real, no simulado |
| Infra | **Docker + Docker Compose** | Cualquiera levanta la base de datos con un comando |
| Utilidad | **Lombok** (solo `@Getter/@Setter` en entidades) | Reduce código repetitivo sin ocultar lógica |

Se descartó a propósito: microservicios (un monolito modular es más simple y suficiente), TypeScript (decisión del proyecto), y un servicio externo de IA (PULSO AI funciona sin claves ni costos).

📄 Más detalle en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md): modelo de datos, flujo de una venta, endpoints y matriz de permisos.

## Cómo ejecutarlo

### Requisitos
Java 21, Node 20+, Docker Desktop. *(No necesitas instalar Maven: se usa el wrapper `mvnw`.)*

### 1. Base de datos
```bash
docker compose up -d db
```
Puedes inspeccionarla con DBeaver (PostgreSQL · `localhost:5432` · BD `pulso` · usuario `pulso` · clave `pulso_dev`).

### 2. Backend (puerto 8080)
```bash
cd backend
./mvnw spring-boot:run          # en Windows PowerShell: .\mvnw spring-boot:run
```
En el perfil `dev` (por defecto) carga automáticamente el negocio de demostración (~40 s la primera vez).

### 3. Frontend (puerto 5173)
```bash
cd frontend
npm install
npm run dev
```
Abre http://localhost:5173 y entra con una cuenta demo.

### Todo con Docker (web + API + base de datos)
```bash
docker compose up -d --build
```
Abre http://localhost:8080 — una sola imagen sirve el frontend y la API. *(Verificado.)*

### Despliegue público gratuito
Guía paso a paso (Render + Neon) en [docs/DESPLIEGUE.md](docs/DESPLIEGUE.md), con las limitaciones de los planes gratuitos.

### Cuentas de demostración

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@pulso.demo` | `Demo1234` |
| Gerente | `gerente@pulso.demo` | `Demo1234` |
| Cajero | `cajero@pulso.demo` | `Demo1234` |

Solo existen si `PULSO_DEMO_DATA=true`. **Nunca actives los datos demo en producción real.**

### Documentación de la API
Swagger UI: http://localhost:8080/swagger-ui.html

### Pruebas
```bash
cd backend
./mvnw test        # requiere Docker en ejecución (Testcontainers)
```
56 pruebas: cálculos de venta, límites de login, autenticación y rotación de tokens, roles, aislamiento entre negocios, rollback de ventas, **concurrencia** (8 ventas simultáneas sobre 5 unidades de stock: exactamente 5 se confirman), asistente y exportación CSV.

## Arquitectura

```
Navegador (React)  ──/api──▶  Spring Boot (monolito modular)  ──JPA/SQL──▶  PostgreSQL
                                   │
                                   └─ módulos: auth · user · business · category · product · inventory
                                               sale · customer · supplier · expense · analytics · assistant
```

**Monolito modular por dominio.** Cada módulo tiene sus capas (`controller → service → repository → entity`, más `dto`). Los controladores no tienen lógica; los servicios concentran las reglas; las entidades nunca se exponen (se usan DTOs).

### Decisiones técnicas clave

- **El backend calcula todo.** La solicitud de venta solo lleva `productId` y `cantidad`. Precios, IVA, descuentos y totales salen de la base de datos (hay una prueba que lo demuestra).
- **Consistencia del inventario.** Una venta es una única transacción: se bloquean los productos (`SELECT … FOR UPDATE`, ordenados por id para evitar *deadlocks*), se valida el stock, se guarda la venta y se registran los movimientos. Además la BD tiene `CHECK (stock >= 0)` como red de seguridad final. El saldo de cada producto siempre cuadra con la suma de sus movimientos.
- **Multinegocio.** Todas las tablas comerciales llevan `business_id`. Se toma **siempre del JWT**, nunca del cliente, y todas las consultas filtran por él. Un recurso de otro negocio responde `404` (no revela que existe).
- **Precio con IVA incluido** (como se vende en Colombia). El IVA se extrae del precio, no se suma.
- **Snapshots en ventas.** Cada línea guarda nombre, precio y costo del momento: cambiar un precio no altera el historial.
- **Dinero:** `NUMERIC(14,2)` / `BigDecimal`, nunca `double`.
- **Zona horaria:** se guarda en UTC; "hoy" se interpreta en `America/Bogota`.

## Seguridad

| Riesgo | Mitigación |
|---|---|
| Robo de token por XSS | Access token (15 min) **solo en memoria**; refresh token en cookie **HttpOnly**, `SameSite=Strict`, ruta acotada |
| Robo del refresh token | Rotación en cada uso + detección de reutilización (revoca todas las sesiones). En BD solo se guarda su hash SHA-256 |
| Fuerza bruta | Límite de 5 intentos fallidos / 15 min por correo+IP (429) |
| Enumeración de usuarios | Mismo mensaje de error exista o no el correo |
| Acceso entre negocios | `business_id` desde el token + pruebas de aislamiento |
| Escalada de privilegios | `@PreAuthorize` por rol en el backend (el frontend solo oculta botones) |
| SQL injection | JPA/parámetros enlazados; el asistente no genera SQL |
| CSV injection | Se neutralizan celdas que empiezan por `= + - @` |
| Secretos | Solo variables de entorno; `.env` ignorado por Git |
| Contraseñas | BCrypt, política mínima (8+ con letra y número) |

**Límites honestos:** JWT no es "seguro por sí solo"; la seguridad depende del conjunto de medidas anteriores. El limitador de intentos vive en memoria (una sola instancia). Sin HTTPS, la cookie no debe marcarse `secure` (en producción: `PULSO_COOKIE_SECURE=true`).

## PULSO AI

Flujo: *pregunta → clasificador de intención → herramienta de consulta fija → respuesta*.

- Lista **cerrada** de intenciones (ventas de hoy/semana/mes, más vendidos, categoría líder, stock bajo, gastos altos, reabastecimiento).
- **Sin SQL arbitrario**: cada herramienta es un método con parámetros validados y límite de filas.
- Aislamiento: usa el `business_id` del token. Solo lectura. Límite de 20 preguntas / 10 min por usuario.
- **Funciona sin API key** ni servicios externos. El clasificador está aislado en una clase: se puede sustituir por un LLM (que solo elegiría una intención) sin tocar las herramientas.

## Variables de entorno

Ver [.env.example](.env.example). Las principales: `DB_URL`, `DB_USER`, `DB_PASSWORD`, `PULSO_JWT_SECRET` (≥ 32 caracteres), `PULSO_COOKIE_SECURE`, `PULSO_ALLOWED_ORIGINS`, `PULSO_DEMO_DATA`.

## Limitaciones conocidas del MVP

- **No es contabilidad.** La "ganancia bruta estimada" = ventas sin IVA − costo de lo vendido. No es utilidad neta (no resta gastos, nómina ni impuestos).
- Sin facturación electrónica DIAN.
- Stock en unidades enteras (sin fracciones de kg/litro).
- Recuperación de contraseña: sin servicio de correo, el administrador restablece la clave de su equipo.
- Sin apertura/cierre de caja.
- Dependencias: `npm audit` reporta avisos moderados en `react-router` 6 (open redirect con `\` en `<Link>` y SSR); la app no usa SSR ni enlaces dinámicos del usuario. Pendiente migrar a v7.

## Roadmap

- [ ] Automatizaciones con n8n (alerta de stock bajo, reporte diario/semanal por correo)
- [ ] Publicar la demo pública (todo preparado: ver [docs/DESPLIEGUE.md](docs/DESPLIEGUE.md))
- [ ] Recuperación de contraseña por correo
- [ ] PULSO AI con LLM (manteniendo herramientas controladas)
- [ ] Apertura y cierre de caja
- [ ] Pruebas E2E del frontend

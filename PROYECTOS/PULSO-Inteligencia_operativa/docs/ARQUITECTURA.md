# Arquitectura de PULSO

## 1. Vista general

```mermaid
flowchart LR
    N[Navegador<br/>React + Vite] -- "/api (HTTP + JWT)" --> B[Backend<br/>Spring Boot]
    B -- "JPA / SQL" --> D[(PostgreSQL)]
    B --- F[Flyway<br/>migraciones]
    subgraph Backend - monolito modular
      A[auth] --- U[user] --- Bz[business]
      P[product] --- C[category] --- I[inventory]
      S[sale] --- Cu[customer] --- Su[supplier]
      E[expense] --- An[analytics] --- As[assistant]
    end
```

- **Monolito modular por dominio:** cada carpeta (`sale`, `product`, …) agrupa sus capas: `controller → service → repository → entity` + `dto`.
- Los **controladores** solo reciben y responden; las **reglas de negocio** viven en los servicios; los **repositorios** solo acceden a datos; las **entidades nunca salen por la API** (se usan DTOs).
- En desarrollo, Vite hace de proxy de `/api` hacia el backend: el navegador ve un solo origen (sin CORS y con cookie `SameSite=Strict`).

## 2. Modelo de datos

```mermaid
erDiagram
    BUSINESS ||--o{ APP_USER : tiene
    BUSINESS ||--o{ CATEGORY : tiene
    BUSINESS ||--o{ PRODUCT : tiene
    BUSINESS ||--o{ CUSTOMER : tiene
    BUSINESS ||--o{ SUPPLIER : tiene
    BUSINESS ||--o{ SALE : registra
    BUSINESS ||--o{ EXPENSE : registra
    CATEGORY ||--o{ PRODUCT : agrupa
    APP_USER ||--o{ SALE : vende
    CUSTOMER |o--o{ SALE : compra
    SALE ||--|{ SALE_ITEM : contiene
    PRODUCT ||--o{ SALE_ITEM : "se vende en"
    PRODUCT ||--o{ INVENTORY_MOVEMENT : "mueve stock"
    SUPPLIER |o--o{ INVENTORY_MOVEMENT : abastece
    SALE |o--o{ INVENTORY_MOVEMENT : genera
    APP_USER ||--o{ REFRESH_TOKEN : sesiones
    BUSINESS ||--o{ AUDIT_LOG : audita
```

| Tabla | Para qué existe |
|---|---|
| `business` | El negocio. También lleva el consecutivo de ventas (`last_sale_number`) |
| `app_user` | Usuarios con rol `ADMIN`, `MANAGER` o `CASHIER` |
| `refresh_token` | Sesiones renovables (solo se guarda el **hash** del token) |
| `category`, `product` | Catálogo. `product.stock` solo cambia a través de movimientos |
| `inventory_movement` | **Libro de movimientos**: `ENTRY`, `EXIT`, `ADJUSTMENT`, `SALE`, `SALE_CANCEL` |
| `sale`, `sale_item` | Ventas; las líneas guardan *snapshot* de nombre, precio y costo |
| `customer`, `supplier` | Clientes y proveedores (datos mínimos) |
| `expense` | Gastos; con `status` y `due_date` sirven como compromisos de pago |
| `audit_log` | Acciones críticas (anulaciones, ajustes, cambios de usuarios) |

**Reglas de integridad en la propia BD:** `CHECK (stock >= 0)`, `UNIQUE (business_id, sku)`, `UNIQUE (business_id, sale_number)`, tarifas de IVA permitidas (0, 5, 19), enums como `CHECK`. Casi todo lleva `business_id` e índices por `(business_id, fecha)`.

**Decisiones de modelado:** sin tabla de roles (un `CHECK` basta con 3 roles fijos); un usuario pertenece a un solo negocio; categorías de gasto como lista cerrada; sin borrado físico de ventas ni movimientos.

## 3. Flujo de una venta

```mermaid
sequenceDiagram
    participant UI as POS (React)
    participant API as SaleController
    participant S as SaleService
    participant DB as PostgreSQL
    UI->>API: POST /sales {items:[{productId, quantity}], paymentMethod}
    API->>S: crear(usuario del token, solicitud)
    S->>DB: BEGIN
    S->>DB: SELECT productos ... FOR UPDATE (orden por id)
    S->>S: calcular líneas, IVA incluido, descuento y total
    S->>DB: UPDATE business (consecutivo) · INSERT sale + items
    S->>DB: UPDATE product.stock · INSERT inventory_movement (por línea)
    alt stock insuficiente en alguna línea
        S->>DB: ROLLBACK (no queda nada a medias)
        API-->>UI: 422 "Stock insuficiente"
    else todo correcto
        S->>DB: COMMIT
        API-->>UI: 201 venta con totales del servidor
    end
```

El cliente **nunca envía precios ni totales**: se ignoran si llegan.

## 4. Permisos por rol (aplicados en el backend)

| Acción | ADMIN | MANAGER | CASHIER |
|---|:-:|:-:|:-:|
| Registrar ventas | ✅ | ✅ | ✅ |
| Ver ventas | todas | todas | solo las suyas |
| Anular ventas | ✅ | ✅ | ❌ |
| Descuento máximo | sin tope | sin tope | 10 % |
| Consultar productos y clientes | ✅ | ✅ | ✅ |
| Crear/editar productos y categorías | ✅ | ✅ | ❌ |
| Inventario (entradas, salidas, ajustes) | ✅ | ✅ | ❌ |
| Proveedores, gastos | ✅ | ✅ | ❌ |
| Eliminar gastos | ✅ | ❌ | ❌ |
| Dashboard, reportes, PULSO AI | ✅ | ✅ | ❌ |
| Usuarios y configuración | ✅ | ❌ | ❌ |

## 5. Endpoints principales

Base: `/api/v1`. Documentación interactiva completa en `/swagger-ui.html`. Errores en formato RFC 7807 (`ProblemDetail`).

| Módulo | Endpoints |
|---|---|
| Auth | `POST /auth/register-business`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `GET /auth/me` |
| Usuarios | `GET/POST /users`, `PUT /users/{id}`, `PUT /users/{id}/password`, `PATCH /users/me`, `PUT /users/me/password` |
| Negocio | `GET/PUT /business` |
| Categorías | `GET/POST /categories`, `PUT/DELETE /categories/{id}` |
| Productos | `GET /products` (búsqueda, filtros, orden, paginación), `GET /products/low-stock`, `POST`, `PUT /products/{id}`, `PATCH …/activate`, `…/deactivate` |
| Inventario | `GET/POST /inventory/movements` |
| Ventas | `POST /sales`, `GET /sales`, `GET /sales/{id}`, `POST /sales/{id}/cancel` |
| Clientes | `GET/POST /customers`, `PUT /customers/{id}`, `GET /customers/{id}/sales` |
| Proveedores | `GET/POST /suppliers`, `PUT /suppliers/{id}`, `GET /suppliers/{id}/supplies` |
| Gastos | `GET/POST /expenses`, `GET /expenses/upcoming`, `PUT/DELETE /expenses/{id}`, `POST /expenses/{id}/pay` |
| Dashboard | `GET /dashboard?from=&to=` |
| Reportes | `GET /reports/sales-trend`, `sales-by-product`, `sales-by-category`, `payment-methods`, `expenses-by-category`, `low-performers`, y exportación `…/export` (CSV) |
| PULSO AI | `POST /assistant/ask` |

## 6. Estructura del repositorio

```
.
├── backend/                  Spring Boot (Maven wrapper incluido)
│   └── src/main/java/com/pulso/
│       ├── auth · user · business · category · product · inventory
│       ├── sale · customer · supplier · expense · analytics · assistant
│       ├── common/ (excepciones, seguridad, auditoría, utilidades)
│       ├── config/ (seguridad, CORS, OpenAPI, propiedades)
│       └── demo/ (datos de demostración)
│   └── src/main/resources/db/migration/   migraciones Flyway
├── frontend/                 React + Vite
│   └── src/ (paginas · componentes/ui · servicios · hooks · contexto · utilidades)
├── docs/                     Esta documentación
├── Dockerfile                Imagen única (frontend + backend)
├── docker-compose.yml        Base de datos + aplicación
├── render.yaml               Blueprint de despliegue (Render)
└── .env.example              Variables de entorno (plantilla)
```

## 7. Despliegue

En producción, el backend sirve también el frontend compilado (`classpath:/static`), por lo que web y API comparten **un solo origen** (sin CORS, y con la cookie `SameSite=Strict` funcionando). Una única imagen Docker (build de 3 etapas) contiene todo. Guía completa: [DESPLIEGUE.md](DESPLIEGUE.md).

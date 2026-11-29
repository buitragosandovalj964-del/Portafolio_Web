# Guía de despliegue (demo pública gratuita)

**Arquitectura:** un único contenedor (frontend React + API Spring Boot) en **Render**, con base de datos PostgreSQL en **Neon**. La web y la API comparten dominio, así que la cookie de sesión segura funciona sin tocar CORS.

```
Navegador ──HTTPS──▶ Render (contenedor PULSO: web + /api) ──SSL──▶ Neon (PostgreSQL)
```

> ⚠️ Los planes gratuitos cambian. Verificado en noviembre de 2026; confirma en las páginas oficiales antes de desplegar:
> [Render · Deploy for Free](https://render.com/docs/free) · [Neon · Pricing](https://neon.com/pricing)

## Limitaciones del plan gratuito (hay que conocerlas)

- **Render** apaga el servicio tras 15 minutos sin tráfico; la primera visita después tarda **~1 minuto** en responder. Incluye 750 horas al mes.
- **No uses la base gratuita de Render**: expira a los 30 días y se borra. Por eso se usa Neon.
- **Neon** suspende la base cuando está inactiva (el primer acceso es un poco más lento) y tiene límites de almacenamiento y de horas de cómputo.
- Memoria de **512 MB**: la imagen ya usa opciones de JVM ligeras (`SerialGC`, `MaxRAMPercentage=70`).
- La primera arrancada carga los datos de demostración (puede tardar 1–2 minutos más).

## Pasos

### 1. Crear la base de datos en Neon
1. Crea una cuenta en https://neon.com (con GitHub es lo más rápido).
2. Crea un proyecto (región cercana a la de Render, p. ej. *US East*) y una base llamada `pulso`.
3. En **Connection Details** copia: *host*, *usuario*, *contraseña* y el nombre de la base.
4. Arma la URL JDBC con este formato (el `sslmode=require` es obligatorio):
   ```
   jdbc:postgresql://<HOST>/pulso?sslmode=require
   ```

### 2. Crear el servicio en Render
1. Crea una cuenta en https://render.com e inicia sesión con GitHub.
2. **New → Blueprint** y elige el repositorio `PULSO-Inteligencia_operativa` (usa el archivo [render.yaml](../render.yaml)).
3. Render te pedirá tres valores:
   | Variable | Qué poner |
   |---|---|
   | `DB_URL` | La URL JDBC del paso 1 |
   | `DB_USER` | Usuario de Neon |
   | `DB_PASSWORD` | Contraseña de Neon |
   El `PULSO_JWT_SECRET` lo genera Render solo.
4. Pulsa **Apply** y espera el primer despliegue (varios minutos: compila frontend y backend).

### 3. Verificar
- Abre la URL `https://pulso-xxxx.onrender.com` → debe cargar la landing.
- Entra con `admin@pulso.demo` / `Demo1234` (los datos demo se crean en el primer arranque).
- Swagger: `https://pulso-xxxx.onrender.com/swagger-ui.html`

### 4. Poner el enlace en el repositorio
En GitHub: **About → ⚙ → Website** y pega la URL de la demo.

## Si algo falla

| Síntoma | Causa probable |
|---|---|
| Despliegue en rojo, `Connection refused` / timeout | `DB_URL` mal escrita o falta `?sslmode=require` |
| `password authentication failed` | `DB_USER` o `DB_PASSWORD` incorrectos |
| La web carga pero el login falla con 401 en `/refresh` | `PULSO_COOKIE_SECURE=true` requiere abrir el sitio por **https** (Render ya lo hace) |
| Primera visita muy lenta | Es el arranque en frío del plan gratuito |
| Se queda "cargando datos demo" | Espera: la primera carga genera ~900 ventas |

## Ejecutarlo todo localmente con Docker (verificado)

```bash
docker compose up -d --build
# → http://localhost:8080  (web + API + base de datos)
```

## Producción real (más allá de la demo)

Para un cliente real: `PULSO_DEMO_DATA=false`, un plan de pago con la base de datos con copias de seguridad, dominio propio con HTTPS y un `PULSO_JWT_SECRET` rotado y guardado en un gestor de secretos.

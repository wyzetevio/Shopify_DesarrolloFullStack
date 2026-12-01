# Despliegue de ShopCloud

| Pieza | Servicio | Plan |
|---|---|---|
| Base de datos | [Neon](https://neon.tech) (PostgreSQL 17) | Gratis, no caduca |
| Backend (Spring Boot) | [Render](https://render.com), con Docker | Gratis |
| Frontend (Vite + React) | [Vercel](https://vercel.com) | Gratis |

**Orden:** base de datos → backend → frontend → actualizar CORS del backend.

---

## 1. Base de datos en Neon

1. Crea una cuenta en neon.tech y un proyecto nuevo con **PostgreSQL 17**. Elige la región más cercana a la de Render (por ejemplo, `US East (Ohio)` si en Render usas `Ohio`).
2. En **Connection Details** copia los datos de conexión. Neon da algo así:
   ```
   postgresql://usuario:clave@ep-xxxx.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
3. Aplica los scripts desde tu PC (necesitas `psql`, que ya viene con tu PostgreSQL local). Usa la cadena de Neon **tal cual** (formato `postgresql://`):
   ```powershell
   $env:NEON_URL = "postgresql://usuario:clave@ep-xxxx.../neondb?sslmode=require"
   $psql = "C:\Program Files\PostgreSQL\17\bin\psql.exe"
   & $psql $env:NEON_URL -v ON_ERROR_STOP=1 -f database/01_shopcloud_postgresql.sql
   & $psql $env:NEON_URL -v ON_ERROR_STOP=1 -f database/02_suscripciones_prueba_gratuita.sql
   & $psql $env:NEON_URL -v ON_ERROR_STOP=1 -f database/03_datos_iniciales_planes.sql
   ```
   Los scripts 01 y 02 se aplican **una sola vez**. Si falla a mitad, borra las tablas (o crea una rama nueva en Neon) antes de reintentar.

> ¿Por qué no la base de datos de Render? Su PostgreSQL gratuito se borra a los 30 días. Neon no caduca; solo "duerme" tras unos minutos sin uso y despierta en la siguiente consulta.

## 2. Backend en Render

1. Sube los cambios a GitHub (rama `main`).
2. En Render: **New → Blueprint** y elige el repositorio. Render lee `render.yaml` y crea el servicio `shopcloud-backend` con Docker.
   (Alternativa manual: **New → Web Service**, Runtime **Docker**, Root Directory `backend`.)
3. Variables de entorno:

   | Variable | Valor |
   |---|---|
   | `DATABASE_URL_UNPOOLED` | cópiala de `.env.local` tal cual (`postgresql://…`). El backend la traduce a JDBC solo |
   | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION` | de `.env.local`: Neon Object Storage (bucket `uploads`) |
   | `JWT_SECRET` | la genera Render. Si la pones tú: Base64 de al menos 32 bytes (`openssl rand -base64 48`) |
   | `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` | envío del código de verificación por correo (pasos en [correo.md](correo.md)). Sin ellas el código solo aparece en el log |
   | `CORS_ALLOWED_ORIGINS` | de momento `http://localhost:5173`; en el paso 4 pones la URL de Vercel |

4. Espera a que termine el build (la primera vez tarda unos minutos). Tendrás una URL como `https://shopify-desarrollofullstack.onrender.com` (la de este proyecto); es la que va en `frontend/vercel.json`.

> El plan gratuito de Render apaga el servicio tras 15 minutos sin tráfico. La primera petición después tarda ~1 minuto en responder.

## 3. Frontend en Vercel

1. En Vercel: **Add New → Project** e importa el repositorio.
2. **Root Directory:** `frontend`. Vercel detecta Vite solo (build `npm run build`, salida `dist`).
3. **No hace falta ninguna variable de entorno.** Si existe `VITE_API_URL` de un despliegue anterior, bórrala: ya no se usa.

4. **Deploy.** Tendrás una URL como `https://shopcloud.vercel.app`.

`frontend/vercel.json` hace dos cosas:

- Reenvía `/api/*` al backend de Render. El navegador solo habla con Vercel, así que las cookies de
  sesión (HttpOnly) son del propio sitio y funcionan en todos los navegadores, Safari incluido.
  **Si tu servicio de Render tiene otra URL, cámbiala en `vercel.json`** (no admite variables de entorno).
- Redirige el resto de rutas a `index.html`, para que recargar en `/panel` no dé 404.

## 4. CORS

Con el reenvío de Vercel el navegador no hace peticiones a otro dominio, así que CORS ya no interviene.
`CORS_ALLOWED_ORIGINS` puede quedarse como está (sirve si alguien llama a la API de Render directamente,
por ejemplo desde Swagger).

## Comprobar

- Abre la URL de Vercel, regístrate e inicia sesión.
- Si iniciar sesión da *502* o *404* en `/api/...`, revisa que la URL de Render en `frontend/vercel.json` sea la correcta.
- Tras iniciar sesión, en *Application → Cookies* de las herramientas del navegador debe aparecer `sc_propietario` marcada como HttpOnly, y en localStorage no debe haber ningún token.
- Si el backend no arranca, mira **Logs** en Render: `Schema-validation` significa que faltan tablas en Neon (paso 1.3).

## Probar la imagen en local (opcional)

```powershell
docker build -t shopcloud-backend backend
docker run --rm -p 8080:8080 --env-file backend/.env shopcloud-backend
```

Dentro del contenedor, `localhost` no es tu PC: si usas tu PostgreSQL local, pon `DB_URL=jdbc:postgresql://host.docker.internal:5432/shopcloud_test`.

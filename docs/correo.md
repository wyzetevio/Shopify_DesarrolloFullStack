# Envío del código de verificación por correo

Al crear la cuenta y al iniciar sesión, el propietario recibe un código de 6 dígitos en su correo.
El backend lo envía con **EmailJS**, que manda el correo desde tu propia cuenta de Gmail:
no pide dominio propio ni datos de empresa, y el plan gratuito incluye 200 correos al mes.

> ¿Por qué no Gmail por SMTP directamente? Render bloquea los puertos SMTP (25, 465 y 587)
> en el plan gratuito. EmailJS se usa por HTTPS, que sí está permitido.

Sin configurar EmailJS (por ejemplo, en local) el correo no se envía: el código aparece en el log
del backend como `[Correo no enviado] ... Tu código de ShopCloud: 123456`.

## 1. Crear la cuenta y conectar Gmail

1. Regístrate gratis en <https://www.emailjs.com>.
2. **Email Services → Add New Service → Gmail → Connect Account** y autoriza tu cuenta de Gmail
   (conviene una cuenta creada para el proyecto, por ejemplo `shopcloud.notificaciones@gmail.com`).
3. Copia el **Service ID** (por ejemplo `service_abc123`).

## 2. Crear la plantilla

**Email Templates → Create New Template**. Primero aparece una galería de modelos: elige
**One-Time Password** y pulsa **Create Template**. Recién entonces se ve el editor:

| Campo | Valor |
|---|---|
| Subject | `{{asunto}}` |
| To Email (columna derecha) | `{{to_email}}` |
| From Name | `ShopCloud` |
| From Email | dejar marcado *Use Default Email Address* |
| Reply To | vacío (si no, tu correo personal aparece en cada mensaje) |

Contenido: **Edit Content → Code Editor**, borra todo y pega:

```html
<div style="font-family: system-ui, Arial, sans-serif; font-size: 15px; color: #1e293b">
  <p>Hola {{to_name}},</p>
  <p>{{mensaje}}</p>
  <p style="font-size: 30px; font-weight: bold; letter-spacing: 6px; color: #059669">{{codigo}}</p>
  <p style="color: #64748b; font-size: 13px">Si no fuiste tu, ignora este correo.</p>
</div>
```

**Apply Changes → Save**. En la pestaña **Settings** de la plantilla está el **Template ID**
(por ejemplo `template_xyz789`); conviene marcar también *Do not save private data* para que
los códigos no queden guardados en el historial de EmailJS.

## 3. Permitir el envío desde el servidor

1. **Account → Security → API Settings**: elige **Server-side** y pulsa **Save Changes**
   (con *Client-side*, la opción por defecto, EmailJS rechaza las peticiones del backend).
2. **Account → General → API keys**: copia la **Public Key** y la **Private Key**.

## 4. Variables de entorno

En Render (servicio `shopcloud-backend` → *Environment*) y, si quieres probar en local, en tu entorno:

| Variable | Valor |
|---|---|
| `EMAILJS_SERVICE_ID` | Service ID del paso 1 |
| `EMAILJS_TEMPLATE_ID` | Template ID del paso 2 |
| `EMAILJS_PUBLIC_KEY` | Public Key |
| `EMAILJS_PRIVATE_KEY` | Private Key (es secreta: no la subas al repositorio) |
| `VERIFICACION_CORREO` | `true` (por defecto). Con `false` se desactiva el código |

# PeruBasic · Plantillas WhatsApp

App web (HTML, CSS y JavaScript) para personalizar y copiar mensajes de WhatsApp del emprendimiento textil **PeruBasic**. Pensada mobile first, con edición de plantillas guardada en `localStorage`.

## Características

- Flujo por pasos (1 mensaje a la vez)
- Personalización de cliente, asesora, catálogo y enlaces
- Edición de cada plantilla con placeholders (`{{cliente}}`, `{{asesora}}`, etc.)
- Persistencia local en el dispositivo
- Interfaz con Tailwind CDN + estilos propios
- PWA instalable en el celular (acceso desde la pantalla de inicio)
- Deploy automático a GitHub Pages

## Uso rápido

1. Abre la app en el celular o en el navegador
2. Pulsa **Editar datos** y completa al menos el nombre del cliente
3. Revisa los mensajes 1–5
4. Pulsa **Copiar** para cada uno (avanza al siguiente automáticamente)
5. Pega en WhatsApp

Para cambiar un texto base: **Editar texto** → guarda. Queda en este dispositivo. **Restaurar** vuelve al mensaje original.

### Placeholders disponibles

| Placeholder | Uso |
|---|---|
| `{{cliente}}` | Nombre del cliente |
| `{{asesora}}` | Quien atiende |
| `{{catalogo}}` | Nombre del catálogo |
| `{{url_catalogo}}` | Link del catálogo |
| `{{url_tiktok}}` | Link de TikTok |
| `{{saludo}}` | Al copiar: 05:30–11:59 buenos días · 12:00–18:29 buenas tardes · 18:30–05:29 buenas noches |

## Estructura

```
index.html
manifest.webmanifest
sw.js
icons/
css/styles.css
js/
  app.js         # orquestación
  ui.js          # interfaz
  storage.js     # localStorage
  templates.js   # mensajes y variables por defecto
  pwa.js         # service worker + instalar
.github/workflows/deploy.yml
```

## Instalar como app (PWA)

1. Abre la URL en el celular (Chrome/Android o Safari/iPhone)
2. En Android suele aparecer **Instalar**; si no, menú → “Instalar app” / “Añadir a pantalla de inicio”
3. En iPhone: **Compartir** → **Añadir a pantalla de inicio**

Tras la primera visita con red, la app puede abrirse sin recordar la URL.

## Desarrollo local

Los módulos ES no funcionan bien con `file://`. Sirve la carpeta con un servidor estático:

```bash
python3 -m http.server 8080
```

Abre [http://localhost:8080](http://localhost:8080).

En localhost **no se registra** el service worker, para que los cambios de código se vean al recargar sin borrar nada. Tu avance (cliente, textos editados) vive en `localStorage` y **no se pierde** al actualizar la app: no uses “Clear site data”; con una recarga normal basta.

## Deploy (GitHub Pages)

1. Sube el repo a GitHub
2. En el repositorio: **Settings → Pages → Source: GitHub Actions**
3. Cada push a `main` o `master` publica el sitio

También puedes lanzar el workflow a mano desde la pestaña **Actions**.

## Stack

- HTML5 / CSS3 / JavaScript (ES modules)
- Tailwind CSS vía CDN
- Sin frameworks (sin React, Astro, etc.)

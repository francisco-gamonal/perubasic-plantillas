# PeruBasic · Plantillas WhatsApp

App web (HTML, CSS y JavaScript) para personalizar y copiar mensajes de WhatsApp del emprendimiento textil **PeruBasic**. Pensada mobile first, con edición de plantillas guardada en `localStorage`.

## Características

- Flujo por pasos (1 mensaje a la vez)
- Personalización de cliente, asesora, catálogo y enlaces
- Edición de cada plantilla con placeholders (`{{cliente}}`, `{{asesora}}`, etc.)
- Persistencia local en el dispositivo
- Interfaz con Tailwind CDN + estilos propios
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

## Estructura

```
index.html
css/styles.css
js/
  app.js         # orquestación
  ui.js          # interfaz
  storage.js     # localStorage
  templates.js   # mensajes y variables por defecto
.github/workflows/deploy.yml
```

## Desarrollo local

Los módulos ES no funcionan bien con `file://`. Sirve la carpeta con un servidor estático:

```bash
python3 -m http.server 8080
```

Abre [http://localhost:8080](http://localhost:8080).

## Deploy (GitHub Pages)

1. Sube el repo a GitHub
2. En el repositorio: **Settings → Pages → Source: GitHub Actions**
3. Cada push a `main` o `master` publica el sitio

También puedes lanzar el workflow a mano desde la pestaña **Actions**.

## Stack

- HTML5 / CSS3 / JavaScript (ES modules)
- Tailwind CSS vía CDN
- Sin frameworks (sin React, Astro, etc.)

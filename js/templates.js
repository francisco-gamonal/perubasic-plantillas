/**
 * Plantillas por defecto y variables de personalización.
 * Placeholders: {{cliente}}, {{asesora}}, {{catalogo}}, {{url_catalogo}}, {{url_tiktok}}, {{saludo}}
 * {{saludo}} se calcula con la hora local (no se edita en "Datos").
 */

export const STORAGE_KEY = "perubasic.whatsapp.templates.v1";

export const DEFAULT_VARS = {
  cliente: "",
  asesora: "Guadalupe",
  catalogo: "Innova Schools",
  url_catalogo:
    "https://perubasic.my.canva.site/catalogo-innova-schools-2026",
  url_tiktok:
    "https://www.tiktok.com/@perubasic?_r=1&_t=ZS-9BTw0kTQAAj",
};

export const DEFAULT_MESSAGES = [
  {
    id: "m1",
    label: "Saludo",
    body: `Hola 👋🏻 {{saludo}}
Te saluda {{asesora}}
 🙋🏻‍♀️`,
  },
  {
    id: "m2",
    label: "Presentación",
    body: `Me podrías brindar tu nombre para una atención más personalizada?
Mucho gusto {{cliente}} 🙂

Te comparto nuestro catálogo de uniformes {{catalogo}}. Encontrarás las prendas disponibles, sus precios y toda la información para que puedas revisar con tranquilidad.

Cualquier duda que tengas, estoy aquí para ayudarte. 💚`,
  },
  {
    id: "m3",
    label: "Catálogo",
    body: `Mientras tanto...

Te comparto nuestro catálogo de uniformes {{catalogo}}. Encontrarás las prendas disponibles, sus precios y toda la información para que puedas revisar con tranquilidad.

Cualquier duda que tengas, estoy aquí para ayudarte. 💚`,
  },
  {
    id: "m4",
    label: "Link",
    body: `{{url_catalogo}}`,
  },
  {
    id: "m5",
    label: "TikTok",
    body: `¡Y tenemos algo más para ti! 💙

También puedes seguirnos en TikTok. Compartimos consejos, recomendaciones y pequeños trucos para cuidar los uniformes y mantenerlos en buen estado por más tiempo.

¡Nos encantará tenerte por allí! 😊

👉 {{url_tiktok}}`,
  },
];

/**
 * Saludo según hora local del dispositivo.
 * 05:30–11:59 buenos días · 12:00–18:29 buenas tardes · 18:30–05:29 buenas noches
 */
export function greetingForNow(date = new Date()) {
  const minutes = date.getHours() * 60 + date.getMinutes();
  const morningStart = 5 * 60 + 30; // 05:30
  const afternoonStart = 12 * 60; // 12:00
  const nightStart = 18 * 60 + 30; // 18:30

  if (minutes >= morningStart && minutes < afternoonStart) return "buenos días";
  if (minutes >= afternoonStart && minutes < nightStart) return "buenas tardes";
  return "buenas noches";
}

/**
 * Convierte saludos fijos antiguos a {{saludo}} sin tocar el resto del texto.
 */
export function migrateStaticGreeting(text) {
  if (typeof text !== "string" || text.includes("{{saludo}}")) return text;
  return text.replace(
    /\bbuen(?:os)?\s+d[ií]as?\b|\bbuenas\s+tardes\b|\bbuenas\s+noches\b/gi,
    "{{saludo}}"
  );
}

/**
 * Reemplaza {{clave}} con el valor de vars.
 * {{saludo}} solo se resuelve con la hora local cuando resolveSaludo=true
 * (al pulsar Copiar). En vista previa queda como marcador.
 */
export function applyVars(text, vars, { resolveSaludo = false } = {}) {
  const computed = { ...vars };
  if (resolveSaludo) {
    computed.saludo = greetingForNow();
  }

  return text.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (key === "saludo" && !resolveSaludo) {
      return "‹saludo›";
    }
    const value = computed[key];
    if (value == null || String(value).trim() === "") {
      return `‹${key}›`;
    }
    return String(value);
  });
}

export function createDefaultState() {
  return {
    vars: { ...DEFAULT_VARS },
    messages: DEFAULT_MESSAGES.map((m) => ({ ...m })),
  };
}

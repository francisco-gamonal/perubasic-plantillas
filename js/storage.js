import {
  STORAGE_KEY,
  createDefaultState,
  DEFAULT_MESSAGES,
} from "./templates.js?v=7";

/** Migración local: no depende de exports de templates.js (evita caché rota). */
function migrateStaticGreeting(text) {
  if (typeof text !== "string" || text.includes("{{saludo}}")) return text;
  return text.replace(
    /\bbuen(?:os)?\s+d[ií]as?\b|\bbuenas\s+tardes\b|\bbuenas\s+noches\b/gi,
    "{{saludo}}"
  );
}

/**
 * Carga el estado respetando siempre lo guardado en localStorage.
 * Los textos de mensajes ya personalizados no se sobrescriben con defaults
 * al desplegar una nueva versión de la app.
 */
export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();

    const parsed = JSON.parse(raw);
    const defaults = createDefaultState();

    const state = {
      vars: { ...defaults.vars, ...(parsed.vars || {}) },
      messages: mergeMessages(defaults.messages, parsed.messages),
    };

    // Migra "buen dia" / "buenas tardes" fijos a {{saludo}} sin borrar el resto
    let changed = false;
    state.messages = state.messages.map((m) => {
      const body = migrateStaticGreeting(m.body);
      if (body !== m.body) changed = true;
      return body === m.body ? m : { ...m, body };
    });

    if (changed) saveState(state);

    return state;
  } catch (err) {
    console.error("No se pudo cargar el estado guardado", err);
    return createDefaultState();
  }
}

function mergeMessages(defaults, saved) {
  if (!Array.isArray(saved) || saved.length === 0) {
    return defaults.map((m) => ({ ...m }));
  }

  const defaultsById = new Map(defaults.map((m) => [m.id, m]));
  const seen = new Set();

  // Prioridad: lo que el usuario ya tiene guardado
  const fromSaved = saved
    .filter((m) => m && typeof m.id === "string" && typeof m.body === "string")
    .map((m) => {
      seen.add(m.id);
      const fallback = defaultsById.get(m.id);
      return {
        id: m.id,
        label: m.label || fallback?.label || "Mensaje",
        body: m.body,
      };
    });

  // Solo agrega mensajes nuevos del código que aún no existan en storage
  const fromDefaults = defaults
    .filter((m) => !seen.has(m.id))
    .map((m) => ({ ...m }));

  return [...fromSaved, ...fromDefaults];
}

export function saveState(state) {
  const payload = {
    vars: state.vars,
    messages: state.messages.map(({ id, label, body }) => ({ id, label, body })),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function resetMessages(state) {
  state.messages = DEFAULT_MESSAGES.map((m) => ({ ...m }));
  saveState(state);
  return state;
}

export function resetAll() {
  localStorage.removeItem(STORAGE_KEY);
  return createDefaultState();
}

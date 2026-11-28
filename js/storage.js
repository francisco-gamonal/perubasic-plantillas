import { STORAGE_KEY, createDefaultState, DEFAULT_MESSAGES } from "./templates.js";

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();

    const parsed = JSON.parse(raw);
    const defaults = createDefaultState();

    return {
      vars: { ...defaults.vars, ...(parsed.vars || {}) },
      messages: mergeMessages(defaults.messages, parsed.messages),
    };
  } catch {
    return createDefaultState();
  }
}

function mergeMessages(defaults, saved) {
  if (!Array.isArray(saved) || saved.length === 0) {
    return defaults.map((m) => ({ ...m }));
  }

  const byId = new Map(saved.map((m) => [m.id, m]));

  return defaults.map((def) => {
    const existing = byId.get(def.id);
    if (!existing) return { ...def };
    return {
      id: def.id,
      label: existing.label || def.label,
      body: typeof existing.body === "string" ? existing.body : def.body,
    };
  });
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

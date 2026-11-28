import { applyVars, DEFAULT_MESSAGES } from "./templates.js?v=7";
import { loadState, saveState } from "./storage.js?v=7";
import { createUI, copyText } from "./ui.js?v=7";
import { initPwa } from "./pwa.js?v=7";

const root = document.documentElement;
const appRoot = document.getElementById("app");

let state = loadState();
let activeIndex = 0;

const ui = createUI(appRoot, {
  onSelectStep(i) {
    activeIndex = i;
    ui.render(state, activeIndex);
  },
  onPrev() {
    if (activeIndex > 0) {
      activeIndex -= 1;
      ui.render(state, activeIndex);
    }
  },
  onNext() {
    if (activeIndex < state.messages.length - 1) {
      activeIndex += 1;
      ui.render(state, activeIndex);
    }
  },
  onEditVars() {
    ui.openVarsDialog(state.vars);
  },
  onSaveVars(vars) {
    state.vars = { ...state.vars, ...vars };
    saveState(state);
    ui.render(state, activeIndex);
    ui.showToast("Datos guardados");
  },
  onEditMsg() {
    ui.openMsgDialog(state.messages[activeIndex]);
  },
  onSaveMsg(body) {
    state.messages[activeIndex] = {
      ...state.messages[activeIndex],
      body,
    };
    saveState(state);
    ui.render(state, activeIndex);
    ui.showToast("Mensaje guardado");
  },
  onResetMsg() {
    const def = DEFAULT_MESSAGES.find(
      (m) => m.id === state.messages[activeIndex].id
    );
    if (!def) return;
    state.messages[activeIndex] = { ...def };
    saveState(state);
    ui.render(state, activeIndex);
    ui.showToast("Mensaje restaurado");
    // Reabrir con el texto restaurado si el diálogo sigue abierto
    const dialog = document.getElementById("dialog-msg");
    const ta = document.getElementById("msg-body");
    if (dialog?.open && ta) ta.value = def.body;
  },
  async onCopy() {
    const msg = state.messages[activeIndex];
    // Saludo según la hora exacta del momento de copiar
    const text = applyVars(msg.body, state.vars, { resolveSaludo: true });

    if (text.includes("‹cliente›") && !state.vars.cliente.trim()) {
      ui.showToast("Agrega el nombre del cliente");
      ui.openVarsDialog(state.vars);
      return;
    }

    try {
      await copyText(text);
      ui.showToast("Copiado");
      if (activeIndex < state.messages.length - 1) {
        activeIndex += 1;
        ui.render(state, activeIndex);
      }
    } catch {
      ui.showToast("No se pudo copiar");
    }
  },
});

ui.render(state, activeIndex);

initPwa({ onToast: (msg) => ui.showToast(msg) });

// Atajos de teclado útiles en móvil con teclado externo / web
document.addEventListener("keydown", (e) => {
  const tag = e.target?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA") return;
  if (document.querySelector("dialog[open]")) return;

  if (e.key === "ArrowLeft") {
    e.preventDefault();
    if (activeIndex > 0) {
      activeIndex -= 1;
      ui.render(state, activeIndex);
    }
  }
  if (e.key === "ArrowRight") {
    e.preventDefault();
    if (activeIndex < state.messages.length - 1) {
      activeIndex += 1;
      ui.render(state, activeIndex);
    }
  }
});

root.classList.add("js-ready");

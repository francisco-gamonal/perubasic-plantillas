import { applyVars } from "./templates.js?v=7";

/**
 * Capa de UI: render y binding de eventos.
 * No conoce localStorage; recibe callbacks del orquestador.
 */

export function createUI(root, callbacks) {
  const els = {
    steps: root.querySelector("#steps"),
    previewLabel: root.querySelector("#preview-label"),
    previewBody: root.querySelector("#preview-body"),
    progressBar: root.querySelector("#progress-bar"),
    chipCliente: root.querySelector("#chip-cliente"),
    chipAsesora: root.querySelector("#chip-asesora"),
    chipCatalogo: root.querySelector("#chip-catalogo"),
    varsCtaHint: root.querySelector("#vars-cta-hint"),
    btnEditVars: root.querySelector("#btn-edit-vars"),
    btnEditMsg: root.querySelector("#btn-edit-msg"),
    btnCopy: root.querySelector("#btn-copy"),
    btnPrev: root.querySelector("#btn-prev"),
    btnNext: root.querySelector("#btn-next"),
    toast: root.querySelector("#toast"),
    dialogVars: root.querySelector("#dialog-vars"),
    dialogMsg: root.querySelector("#dialog-msg"),
    formVars: root.querySelector("#form-vars"),
    formMsg: root.querySelector("#form-msg"),
    msgTextarea: root.querySelector("#msg-body"),
    btnResetMsg: root.querySelector("#btn-reset-msg"),
  };

  let toastTimer = null;

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 1800);
  }

  function render(state, activeIndex) {
    const messages = Array.isArray(state?.messages) ? state.messages : [];
    const total = messages.length;
    if (!total) {
      els.previewLabel.textContent = "Sin mensajes";
      els.previewBody.textContent =
        "No hay plantillas cargadas. Recarga la página.";
      els.steps.replaceChildren();
      return;
    }

    const safeIndex = Math.min(Math.max(activeIndex, 0), total - 1);
    const msg = messages[safeIndex];
    const rendered = applyVars(msg?.body || "", state.vars || {});

    const vars = state.vars || {};
    const cliente = String(vars.cliente || "").trim();
    const hasCliente = Boolean(cliente);

    els.chipCliente.textContent = cliente || "Sin nombre del cliente";
    els.chipAsesora.textContent = String(vars.asesora || "").trim() || "Sin asesora";
    els.chipCatalogo.textContent =
      String(vars.catalogo || "").trim() || "Sin catálogo";

    els.btnEditVars.classList.toggle("vars-cta--empty", !hasCliente);
    if (els.varsCtaHint) {
      els.varsCtaHint.textContent = hasCliente
        ? "Toca para cambiar los datos"
        : "Toca para completar los datos del cliente";
    }

    els.previewLabel.textContent = `Mensaje ${safeIndex + 1} de ${total} · ${msg.label || "Mensaje"}`;
    els.previewBody.textContent = rendered;

    const pct = ((safeIndex + 1) / total) * 100;
    els.progressBar.style.width = `${pct}%`;

    els.steps.replaceChildren();
    messages.forEach((m, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "step-btn" + (i === safeIndex ? " step-btn--active" : "");
      btn.textContent = String(i + 1);
      btn.setAttribute("aria-label", `Mensaje ${i + 1}: ${m.label || "Mensaje"}`);
      btn.setAttribute("aria-current", i === safeIndex ? "step" : "false");
      btn.addEventListener("click", () => callbacks.onSelectStep(i));
      els.steps.appendChild(btn);
    });

    els.btnPrev.disabled = safeIndex === 0;
    els.btnNext.disabled = safeIndex === total - 1;
  }

  function openVarsDialog(vars) {
    const form = els.formVars;
    form.cliente.value = vars.cliente || "";
    form.asesora.value = vars.asesora || "";
    form.catalogo.value = vars.catalogo || "";
    form.url_catalogo.value = vars.url_catalogo || "";
    form.url_tiktok.value = vars.url_tiktok || "";
    els.dialogVars.showModal();
    form.cliente.focus();
  }

  function openMsgDialog(msg) {
    els.msgTextarea.value = msg.body;
    els.dialogMsg.showModal();
    els.msgTextarea.focus();
  }

  els.btnEditVars.addEventListener("click", () => callbacks.onEditVars());
  els.btnEditMsg.addEventListener("click", () => callbacks.onEditMsg());
  els.btnCopy.addEventListener("click", () => callbacks.onCopy());
  els.btnPrev.addEventListener("click", () => callbacks.onPrev());
  els.btnNext.addEventListener("click", () => callbacks.onNext());
  els.btnResetMsg.addEventListener("click", () => callbacks.onResetMsg());

  els.formVars.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(els.formVars);
    callbacks.onSaveVars({
      cliente: String(data.get("cliente") || "").trim(),
      asesora: String(data.get("asesora") || "").trim(),
      catalogo: String(data.get("catalogo") || "").trim(),
      url_catalogo: String(data.get("url_catalogo") || "").trim(),
      url_tiktok: String(data.get("url_tiktok") || "").trim(),
    });
    els.dialogVars.close();
  });

  els.formMsg.addEventListener("submit", (e) => {
    e.preventDefault();
    callbacks.onSaveMsg(els.msgTextarea.value);
    els.dialogMsg.close();
  });

  root.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-close");
      root.querySelector(`#${id}`)?.close();
    });
  });

  els.dialogVars.addEventListener("click", (e) => {
    if (e.target === els.dialogVars) els.dialogVars.close();
  });
  els.dialogMsg.addEventListener("click", (e) => {
    if (e.target === els.dialogMsg) els.dialogMsg.close();
  });

  return { render, showToast, openVarsDialog, openMsgDialog };
}

export async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.left = "-9999px";
  document.body.appendChild(ta);
  ta.select();
  document.execCommand("copy");
  document.body.removeChild(ta);
}

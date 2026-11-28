/**
 * Registro del service worker + banner de instalación.
 * En localhost no se registra SW para no pelear con la caché en desarrollo.
 * localStorage (avance del usuario) nunca se borra desde aquí.
 */

const DISMISS_KEY = "perubasic.pwa.install.dismissed";

export function initPwa({ onToast } = {}) {
  registerServiceWorker();
  setupInstallBanner(onToast);
}

function isLocalHost() {
  const host = location.hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "::1";
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;

  // Desarrollo local: sin SW. Además limpia uno viejo si quedó registrado.
  if (isLocalHost()) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.getRegistrations().then((regs) => {
        regs.forEach((reg) => reg.unregister());
      });
      if (window.caches?.keys) {
        caches.keys().then((keys) =>
          Promise.all(
            keys
              .filter((k) => k.startsWith("perubasic-plantillas-"))
              .map((k) => caches.delete(k))
          )
        );
      }
    });
    return;
  }

  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js", { scope: "./" })
      .then((reg) => {
        // Si hay SW nuevo esperando, actívalo (no toca localStorage)
        if (reg.waiting) reg.waiting.postMessage({ type: "SKIP_WAITING" });
        reg.addEventListener("updatefound", () => {
          const worker = reg.installing;
          if (!worker) return;
          worker.addEventListener("statechange", () => {
            if (worker.state === "installed" && navigator.serviceWorker.controller) {
              // Nueva versión lista: recarga suave una vez
              // Los datos en localStorage se conservan
              location.reload();
            }
          });
        });
      })
      .catch(() => {
        // Silencioso: la app sigue funcionando sin SW
      });
  });
}

function setupInstallBanner(onToast) {
  const banner = document.getElementById("install-banner");
  const btnInstall = document.getElementById("btn-install");
  const btnDismiss = document.getElementById("btn-install-dismiss");
  const iosHint = document.getElementById("install-ios-hint");

  if (!banner || !btnInstall || !btnDismiss) return;

  if (isStandalone() || localStorage.getItem(DISMISS_KEY) === "1") {
    banner.hidden = true;
    return;
  }

  // En local no insistimos con instalar PWA
  if (isLocalHost()) {
    banner.hidden = true;
    return;
  }

  let deferredPrompt = null;
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isSafari =
    /safari/i.test(navigator.userAgent) &&
    !/crios|fxios|edgios/i.test(navigator.userAgent);

  if (isIos && isSafari) {
    banner.hidden = false;
    btnInstall.hidden = true;
    if (iosHint) iosHint.hidden = false;
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    banner.hidden = false;
    btnInstall.hidden = false;
    if (iosHint) iosHint.hidden = true;
  });

  btnInstall.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    deferredPrompt = null;
    banner.hidden = true;
    if (outcome === "accepted" && onToast) onToast("App instalada");
  });

  btnDismiss.addEventListener("click", () => {
    localStorage.setItem(DISMISS_KEY, "1");
    banner.hidden = true;
  });

  window.addEventListener("appinstalled", () => {
    banner.hidden = true;
    deferredPrompt = null;
  });
}

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true
  );
}

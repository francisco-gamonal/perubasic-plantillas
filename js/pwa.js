/**
 * Registro del service worker + banner de instalación.
 */

const DISMISS_KEY = "perubasic.pwa.install.dismissed";

export function initPwa({ onToast } = {}) {
  registerServiceWorker();
  setupInstallBanner(onToast);
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(() => {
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

if ("serviceWorker" in navigator) {
  // Se já havia uma versão antiga controlando a página, recarrega uma vez quando a nova assume.
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || reloaded) return;
    reloaded = true;
    window.location.reload();
  });
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch((error) => {
      console.warn("ContaCarro: não foi possível ativar o modo offline.", error);
    });
  });
}

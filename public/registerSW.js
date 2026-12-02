if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch((error) => {
      console.warn("ContaCarro: não foi possível ativar o modo offline.", error);
    });
  });
}

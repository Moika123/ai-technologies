(() => {
  const frame = document.querySelector("#godot-village");
  const form = document.querySelector("#village-command");
  const input = document.querySelector("#village-input");
  const log = document.querySelector("#village-reply");
  const fallback = document.querySelector("#village-fallback");
  let ready = false;
  const timer = setInterval(() => {
    try {
      const win = frame.contentWindow;
      if (!win?.villageCommand) return;
      ready = true;
      clearInterval(timer);
      win.villageReply = text => { log.textContent = String(text); };
      log.textContent = "Villa lista.";
    } catch { /* The engine is still starting. */ }
  }, 300);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    if (!ready) { log.textContent = "La villa todavía está cargando."; return; }
    frame.contentWindow.villageCommand(text);
    input.value = "";
  });
  document.querySelector("#village-fullscreen").addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { log.textContent = "La pantalla completa no está disponible."; }
  });
  fallback.hidden = false;
})();

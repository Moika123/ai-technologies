(() => {
  const screen = document.querySelector("#intro-screen");
  if (!screen) return;
  const status = screen.querySelector(".intro-status");
  const steps = ["Preparando tu espacio de ideas…", "Conectando las herramientas…", "Tu asistente está listo."];
  const timers = [];
  let finished = false;
  const later = (delay, action) => timers.push(window.setTimeout(action, delay));
  function finish() {
    if (finished) return;
    finished = true;
    timers.forEach(window.clearTimeout);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      screen.remove();
      document.dispatchEvent(new Event("ai:intro-finished"));
      return;
    }
    screen.classList.add("is-finished");
    window.setTimeout(() => {
      screen.remove();
      document.dispatchEvent(new Event("ai:intro-finished"));
    }, 400);
  }
  screen.querySelector(".intro-skip")?.addEventListener("click", finish, { once: true });
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { finish(); return; }
  if (status) status.textContent = steps[0];
  later(1000, () => { if (status) status.textContent = steps[1]; });
  later(2000, () => { if (status) status.textContent = steps[2]; });
  later(3000, finish);
})();

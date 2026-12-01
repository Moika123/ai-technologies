(() => {
  const screen = document.querySelector("#intro-screen");
  if (!screen) return;
  const duration = screen.dataset.intro === "assistant" ? 5500 : 10000;
  const status = screen.querySelector(".intro-status");
  const homeSteps = ["Preparando un espacio para tus ideas…", "Reuniendo soluciones útiles…", "Todo listo para descubrir."];
  const assistantSteps = ["Preparando tu espacio de ideas…", "Conectando las herramientas…", "Tu asistente está listo."];
  const steps = screen.dataset.intro === "assistant" ? assistantSteps : homeSteps;
  let step = 0;
  const stepTimer = window.setInterval(() => { step = Math.min(step + 1, steps.length - 1); status.textContent = steps[step]; }, duration / steps.length);
  const finish = () => { window.clearInterval(stepTimer); screen.classList.add("is-finished"); window.setTimeout(() => screen.remove(), 700); };
  screen.querySelector(".intro-skip").addEventListener("click", finish);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { finish(); return; }
  window.setTimeout(finish, duration);
})();

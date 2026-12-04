(() => {
  const announceIntroFinished = () => document.dispatchEvent(new Event("ai:intro-finished"));
  const screen = document.querySelector("#intro-screen, #chat-intro");
  if (!screen) return;
  const duration = 3000;
  if (screen.id === "chat-intro") {
    let chatIntroFinished = false;
    const finishChatIntro = () => {
      if (chatIntroFinished) return;
      chatIntroFinished = true;
      screen.classList.add("is-finished");
      window.setTimeout(() => { screen.remove(); announceIntroFinished(); }, 400);
    };
    screen.querySelector(".intro-skip")?.addEventListener("click", finishChatIntro);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) finishChatIntro();
    else window.setTimeout(finishChatIntro, duration);
    return;
  }
  const status = screen.querySelector(".intro-status");
  const homeSteps = ["Preparando un espacio para tus ideas…", "Reuniendo soluciones útiles…", "Todo listo para descubrir."];
  const assistantSteps = ["Preparando tu espacio de ideas…", "Conectando las herramientas…", "Tu asistente está listo."];
  const steps = screen.dataset.intro === "assistant" ? assistantSteps : homeSteps;
  let step = 0;
  let finished = false;
  let finishTimer;
  const stepTimer = window.setInterval(() => {
    if (step >= steps.length - 1) { window.clearInterval(stepTimer); return; }
    step = Math.min(step + 1, steps.length - 1);
    if (!status || status.textContent === steps[step]) return;
    status.classList.remove("is-changing");
    void status.offsetWidth;
    status.classList.add("is-changing");
    status.textContent = steps[step];
    window.setTimeout(() => status.classList.remove("is-changing"), 280);
  }, duration / steps.length);
  const finish = () => {
    if (finished) return;
    finished = true;
    window.clearInterval(stepTimer);
    window.clearTimeout(finishTimer);
    screen.classList.add("is-finished");
    window.setTimeout(() => { screen.remove(); announceIntroFinished(); }, 400);
  };
  screen.querySelector(".intro-skip")?.addEventListener("click", finish);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { finish(); return; }
  finishTimer = window.setTimeout(finish, duration);
})();

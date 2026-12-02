(() => {
  const intro = document.getElementById("chat-intro");
  if (!intro) return;
  let done = false;
  const close = () => {
    if (done) return;
    done = true;
    intro.classList.add("is-finished");
    window.setTimeout(() => intro.remove(), 400);
  };
  intro.querySelector(".intro-skip")?.addEventListener("click", close);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) close();
  else window.setTimeout(close, 3000);
})();

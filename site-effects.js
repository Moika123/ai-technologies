(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.body.classList.add("page-ready");
  document.querySelectorAll("[data-current-year]").forEach((item) => { item.textContent = new Date().getFullYear(); });

  const readingProgress = document.querySelector(".welcome-progress span");
  if (readingProgress) {
    let progressFrame = 0;
    const updateReadingProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)) : 0;
      readingProgress.style.width = `${progress}%`;
      progressFrame = 0;
    };
    const queueProgressUpdate = () => {
      if (progressFrame) return;
      progressFrame = window.requestAnimationFrame(updateReadingProgress);
    };
    window.addEventListener("scroll", queueProgressUpdate, { passive: true });
    window.addEventListener("resize", queueProgressUpdate, { passive: true });
    updateReadingProgress();
  }

  if (!reduced && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".use-card, .tool-card").forEach((item) => {
      item.classList.add("reveal");
      revealObserver.observe(item);
    });
  }

  if (reduced || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  let frame = 0;
  let activeCard = null;
  let point = null;
  document.addEventListener("pointerover", (event) => {
    const card = event.target.closest(".feature-card, .app-card, .tool-card, .use-card");
    if (card) activeCard = card;
  }, { passive: true });
  document.addEventListener("pointerout", (event) => {
    if (activeCard && !activeCard.contains(event.relatedTarget)) activeCard = null;
  }, { passive: true });
  document.addEventListener("pointermove", (event) => {
    if (!activeCard) return;
    point = event;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      const rect = activeCard.getBoundingClientRect();
      activeCard.style.setProperty("--spot-x", `${point.clientX - rect.left}px`);
      activeCard.style.setProperty("--spot-y", `${point.clientY - rect.top}px`);
      frame = 0;
    });
  }, { passive: true });
})();

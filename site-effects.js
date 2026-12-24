(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const deviceQueries = {
    touch: window.matchMedia("(hover: none), (pointer: coarse)"),
    compact: window.matchMedia("(max-width: 600px)"),
    tablet: window.matchMedia("(min-width: 601px) and (max-width: 1024px)"),
    reduced: window.matchMedia("(prefers-reduced-motion: reduce)")
  };
  const platformInfo = navigator.userAgentData?.platform || navigator.platform || "";
  const userAgent = navigator.userAgent || "";
  const isIOS = /iPhone|iPad|iPod/i.test(userAgent) || (/Mac/i.test(platformInfo) && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(userAgent);
  const isWindows = /Windows/i.test(platformInfo) || /Windows NT/i.test(userAgent);
  const updateDeviceProfile = () => {
    document.documentElement.dataset.platform = isIOS ? "ios" : isAndroid ? "android" : isWindows ? "windows" : "other";
    document.documentElement.dataset.input = deviceQueries.touch.matches ? "touch" : "pointer";
    document.documentElement.dataset.layout = deviceQueries.compact.matches ? "compact" : deviceQueries.tablet.matches ? "tablet" : "wide";
    document.documentElement.dataset.motion = deviceQueries.reduced.matches ? "reduced" : "full";
  };
  updateDeviceProfile();
  Object.values(deviceQueries).forEach((query) => query.addEventListener?.("change", updateDeviceProfile));
  if ("serviceWorker" in navigator && window.isSecureContext) {
    navigator.serviceWorker.register("./service-worker.js?v=0.7.76", { scope: "./" }).catch(() => {});
  }
  document.body.classList.add("page-ready");
  document.querySelectorAll("[data-current-year]").forEach((item) => { item.textContent = new Date().getFullYear(); });

  const topbar = document.querySelector(".topbar, .assistant-topbar");
  if (topbar) {
    const controls = document.createElement("div");
    controls.className = "immersive-actions";
    controls.setAttribute("aria-label", "Controles de pantalla");
    controls.innerHTML = '<button class="immersive-button" type="button" data-fullscreen aria-label="Activar pantalla completa" title="Pantalla completa"><span aria-hidden="true">⛶</span><b>Pantalla completa</b></button><button class="immersive-button install-app-button" type="button" data-install aria-label="Instalar AI technologies" title="Instalar como app"><span aria-hidden="true">↓</span><b>Instalar app</b></button>';
    const assistantActions = topbar.querySelector(".topbar-right");
    const primaryAction = topbar.querySelector(":scope > .top-cta");
    if (assistantActions) assistantActions.prepend(controls);
    else if (primaryAction) topbar.insertBefore(controls, primaryAction);
    else topbar.append(controls);

    const fullscreenButton = controls.querySelector("[data-fullscreen]");
    const installButton = controls.querySelector("[data-install]");
    const help = document.createElement("dialog");
    help.className = "immersive-dialog";
    help.setAttribute("aria-labelledby", "immersive-help-title");
    help.innerHTML = '<button class="immersive-dialog-close" type="button" aria-label="Cerrar">×</button><span class="immersive-dialog-icon" aria-hidden="true">⛶</span><h2 id="immersive-help-title">Disfruta la pantalla completa</h2><p class="immersive-help-copy"></p><button class="immersive-dialog-ok" type="button">Entendido</button>';
    document.body.append(help);
    const helpCopy = help.querySelector(".immersive-help-copy");
    const closeHelp = () => help.close();
    help.querySelectorAll(".immersive-dialog-close, .immersive-dialog-ok").forEach((button) => button.addEventListener("click", closeHelp));
    help.addEventListener("click", (event) => { if (event.target === help) closeHelp(); });

    const showHelp = (message) => {
      helpCopy.textContent = message;
      if (!help.open) help.showModal();
    };
    const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || window.matchMedia("(display-mode: fullscreen)").matches || navigator.standalone === true;
    const syncFullscreen = () => {
      const active = Boolean(document.fullscreenElement);
      fullscreenButton.setAttribute("aria-label", active ? "Salir de pantalla completa" : "Activar pantalla completa");
      fullscreenButton.title = active ? "Salir de pantalla completa" : "Pantalla completa";
      fullscreenButton.querySelector("b").textContent = active ? "Salir de pantalla completa" : "Pantalla completa";
    };
    fullscreenButton.addEventListener("click", async () => {
      if (document.fullscreenElement) {
        try { await document.exitFullscreen?.(); }
        catch { showHelp("El navegador no pudo salir de pantalla completa. Prueba con la tecla Esc o desde el menú del navegador."); }
        return;
      }
      if (document.documentElement.requestFullscreen) {
        try {
          await document.documentElement.requestFullscreen({ navigationUI: "hide" });
        } catch {
          showHelp("El navegador no permitió cambiar el modo de pantalla. Puedes usar el menú del navegador para ampliar la página o instalarla como app.");
        }
      } else if (isIOS && !isStandalone()) {
        showHelp("En iPhone y iPad, abre el botón Compartir de Safari y elige “Añadir a pantalla de inicio”. Al abrirla desde ese icono, la página se verá como una app y aprovechará mejor la pantalla.");
      } else {
        showHelp("Este navegador no ofrece el control de pantalla completa para páginas web. Prueba el modo de pantalla completa desde el menú del navegador o instala la página como app.");
      }
    });
    document.addEventListener("fullscreenchange", syncFullscreen);

    let installPrompt = null;
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      installPrompt = event;
      installButton.hidden = false;
    });
    window.addEventListener("appinstalled", () => {
      installPrompt = null;
      installButton.hidden = true;
    });
    installButton.addEventListener("click", async () => {
      if (installPrompt) {
        try {
          installPrompt.prompt();
          await installPrompt.userChoice;
          installPrompt = null;
          installButton.hidden = true;
        } catch {
          installPrompt = null;
          installButton.hidden = true;
          showHelp("No se pudo abrir la instalación. Inténtalo desde el menú del navegador.");
        }
        return;
      }
      if (isIOS && !isStandalone()) {
        showHelp("Para tener AI technologies como app y verla sin la barra del navegador: en Safari toca Compartir y después “Añadir a pantalla de inicio”.");
      } else {
        showHelp("Si tu navegador permite instalar páginas, abre su menú y elige “Instalar app” o “Añadir a pantalla de inicio”. La disponibilidad depende del navegador y de que el sitio esté publicado con HTTPS.");
      }
    });
    // Keep a help entry available when the browser has no install prompt
    // (notably Safari on iPhone and iPad).
    installButton.hidden = isStandalone();
  }

  const readingProgress = document.querySelector(".welcome-progress span");
  if (readingProgress) {
    let progressFrame = 0;
    const updateReadingProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)) : 0;
      readingProgress.style.transform = `scaleX(${progress / 100})`;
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
    document.body.classList.add("motion-ready");
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal, .use-card, .tool-card").forEach((item) => {
      item.classList.add("reveal");
      revealObserver.observe(item);
    });
  }

  if ("IntersectionObserver" in window) {
    const offscreenTargets = document.querySelectorAll(".app-card, .feature-card, .use-card, .step-card, .addon-card, .suggestion-card, .welcome-visual, .apps-intro-visual, .assistant-welcome .welcome-orb-wrap, .release-notes, .featured-app, .feature-section, .use-section, .how-section, .creator-section, .apps-catalog, .catalog-guide, .privacy-main > section, .assistant-welcome");
    const visibilityObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.target.classList.toggle("is-offscreen", !entry.isIntersecting));
    }, { rootMargin: "160px 0px" });
    offscreenTargets.forEach((item) => visibilityObserver.observe(item));
  }

  if (reduced || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  let frame = 0;
  let activeCard = null;
  let activeCardBounds = null;
  let point = null;
  let boundsFrame = 0;
  const refreshActiveCardBounds = () => {
    if (!activeCard || boundsFrame) return;
    boundsFrame = requestAnimationFrame(() => {
      activeCardBounds = activeCard?.isConnected ? activeCard.getBoundingClientRect() : null;
      boundsFrame = 0;
    });
  };
  window.addEventListener("scroll", refreshActiveCardBounds, { passive: true });
  window.addEventListener("resize", refreshActiveCardBounds, { passive: true });
  document.addEventListener("pointerover", (event) => {
    const card = event.target.closest(".feature-card, .app-card, .tool-card, .use-card");
    if (card && card !== activeCard) {
      activeCard = card;
      activeCardBounds = card.getBoundingClientRect();
    }
  }, { passive: true });
  document.addEventListener("pointerout", (event) => {
    if (activeCard && !activeCard.contains(event.relatedTarget)) {
      activeCard = null;
      activeCardBounds = null;
      point = null;
    }
  }, { passive: true });
  document.addEventListener("pointermove", (event) => {
    if (!activeCard) return;
    point = { x: event.clientX, y: event.clientY };
    if (frame) return;
    const card = activeCard;
    frame = requestAnimationFrame(() => {
      if (!card.isConnected || activeCard !== card || !point) { frame = 0; return; }
      const rect = activeCardBounds;
      if (!rect) { frame = 0; return; }
      card.style.setProperty("--spot-x", `${point.x - rect.left}px`);
      card.style.setProperty("--spot-y", `${point.y - rect.top}px`);
      frame = 0;
    });
  }, { passive: true });
})();

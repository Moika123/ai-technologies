(() => {
  const storageKey = "aiTechnologies.displayName";
  const cookieKey = "ai_technologies_name";
  const cookieRead = () => {
    const match = document.cookie.split("; ").find((part) => part.startsWith(`${cookieKey}=`));
    if (!match) return "";
    try { return decodeURIComponent(match.slice(cookieKey.length + 1)); } catch { return ""; }
  };
  const readName = () => {
    try { return localStorage.getItem(storageKey) || cookieRead(); } catch { return cookieRead(); }
  };
  let name = readName().trim().slice(0, 40);
  const dialog = document.createElement("dialog");
  dialog.className = "profile-dialog";
  dialog.setAttribute("aria-labelledby", "profile-title");
  dialog.innerHTML = `<form class="profile-card" id="profile-form"><div class="profile-mark" aria-hidden="true">✳</div><div class="profile-eyebrow">BIENVENIDO A AI TECHNOLOGIES</div><h2 id="profile-title">¿Cómo te llamas<span>?</span></h2><p>Personaliza tu visita. Tu nombre se guarda en este navegador y no se envía a ningún servidor.</p><label for="profile-name-input">Tu nombre</label><input id="profile-name-input" name="name" type="text" maxlength="40" autocomplete="given-name" placeholder="Escribe tu nombre" required /><button class="button button-primary" type="submit">Continuar</button><small>Puedes cambiarlo después desde el botón de tu nombre.</small></form>`;
  document.body.append(dialog);
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "profile-trigger";
  trigger.setAttribute("aria-label", "Cambiar nombre guardado");
  const updateName = (value) => {
    name = value;
    document.querySelectorAll("[data-profile-name]").forEach((el) => { el.textContent = value; });
    trigger.textContent = `Hola, ${value}`;
    trigger.title = "Cambiar nombre";
  };
  const header = document.querySelector(".assistant-topbar, .topbar");
  if (header) {
    const group = header.querySelector(".topbar-right");
    if (group) group.prepend(trigger);
    else header.insertBefore(trigger, header.querySelector(".top-cta") || null);
  }
  trigger.addEventListener("click", () => {
    document.querySelector("#profile-name-input").value = name;
    dialog.showModal();
  });
  dialog.addEventListener("cancel", (event) => { if (!name) event.preventDefault(); });
  dialog.querySelector("#profile-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = dialog.querySelector("#profile-name-input");
    const value = input.value.trim().replace(/\s+/g, " ").slice(0, 40);
    if (!value) { input.focus(); return; }
    try { localStorage.setItem(storageKey, value); } catch { /* Cookie remains as fallback when storage is restricted. */ }
    document.cookie = `${cookieKey}=${encodeURIComponent(value)}; Max-Age=15552000; Path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    updateName(value);
    dialog.close();
  });
  const showNameDialog = () => {
    if (name || dialog.open) return;
    dialog.showModal();
    requestAnimationFrame(() => dialog.querySelector("#profile-name-input").focus());
  };
  if (name) updateName(name);
  else {
    const intro = document.querySelector("#intro-screen, #chat-intro");
    if (intro?.isConnected) {
      let fallbackTimer;
      const onIntroFinished = () => { window.clearTimeout(fallbackTimer); showNameDialog(); };
      document.addEventListener("ai:intro-finished", onIntroFinished, { once: true });
      fallbackTimer = window.setTimeout(() => {
        document.removeEventListener("ai:intro-finished", onIntroFinished);
        showNameDialog();
      }, 3600);
    } else showNameDialog();
  }
})();

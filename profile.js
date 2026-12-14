(() => {
  const storageKey = "aiTechnologies.displayName";
  const assistantNameKey = "aiTechnologies.assistantName";
  const assistantCookieKey = "ai_technologies_assistant";
  const cookieKey = "ai_technologies_name";
  const isAssistantPage = document.body.classList.contains("assistant-body");
  const cookieRead = () => {
    const match = document.cookie.split("; ").find((part) => part.startsWith(`${cookieKey}=`));
    if (!match) return "";
    try { return decodeURIComponent(match.slice(cookieKey.length + 1)); } catch { return ""; }
  };
  const readName = () => {
    try { return localStorage.getItem(storageKey) || cookieRead(); } catch { return cookieRead(); }
  };
  let name = readName().trim().slice(0, 40);
  let assistantName = "";
  try { assistantName = localStorage.getItem(assistantNameKey) || ""; } catch { /* Read the cookie fallback below. */ }
  if (!assistantName) {
    const savedAssistantCookie = document.cookie.split("; ").find((part) => part.startsWith(`${assistantCookieKey}=`));
    try { assistantName = savedAssistantCookie ? decodeURIComponent(savedAssistantCookie.slice(assistantCookieKey.length + 1)) : ""; } catch { assistantName = ""; }
  }
  assistantName = assistantName.trim().slice(0, 32);
  const dialog = document.createElement("dialog");
  dialog.className = "profile-dialog";
  dialog.setAttribute("aria-labelledby", "profile-title");
  const assistantNameField = isAssistantPage ? '<label for="assistant-name-input">Nombre de tu IA<input id="assistant-name-input" name="assistantName" type="text" maxlength="32" autocomplete="off" placeholder="Por ejemplo: Luna" required /></label>' : "";
  const profileDescription = isAssistantPage
    ? "Elige cómo quieres llamar a tu IA. El nombre se guarda solo en este navegador y puedes cambiarlo cuando quieras."
    : "Personaliza tu visita. Tu nombre se guarda en este navegador y no se envía a ningún servidor.";
  const profileTitle = isAssistantPage ? 'Ponle nombre a tu IA<span>.</span>' : '¿Cómo te llamas<span>?</span>';
  dialog.innerHTML = `<form class="profile-card" id="profile-form"><div class="profile-mark" aria-hidden="true">AI</div><div class="profile-eyebrow">${isAssistantPage ? "PERSONALIZA TU ASISTENTE" : "BIENVENIDO A AI TECHNOLOGIES"}</div><h2 id="profile-title">${profileTitle}</h2><p>${profileDescription}</p><label for="profile-name-input">Tu nombre<input id="profile-name-input" name="name" type="text" maxlength="40" autocomplete="given-name" placeholder="Escribe tu nombre" required /></label>${assistantNameField}<button class="button button-primary" type="submit">${isAssistantPage ? "Guardar nombres" : "Continuar"}</button><small>${isAssistantPage ? "Tu IA usará este nombre en el encabezado y al responder." : "Puedes cambiarlo después desde el botón de tu nombre."}</small></form>`;
  document.body.append(dialog);
  dialog.querySelector("#profile-name-input").value = name;
  dialog.querySelector("#assistant-name-input")?.setAttribute("value", assistantName);
  const assistantNameInput = dialog.querySelector("#assistant-name-input");
  if (assistantNameInput) assistantNameInput.value = assistantName;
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
  const updateAssistantName = (value) => {
    assistantName = value;
    document.querySelectorAll("[data-assistant-name]").forEach((el) => { el.textContent = value; });
    const nameTrigger = document.querySelector("#assistant-name-trigger");
    if (nameTrigger) {
      nameTrigger.title = `Cambiar el nombre de ${value}`;
      nameTrigger.setAttribute("aria-label", `Cambiar el nombre de la IA, ahora se llama ${value}`);
    }
    document.dispatchEvent(new CustomEvent("ai:assistant-name-changed", { detail: { name: value } }));
  };
  document.addEventListener("ai:profile-imported", (event) => {
    const importedName = String(event.detail?.preferredName || "").replace(/\s+/g, " ").trim().slice(0, 40);
    const importedAssistant = String(event.detail?.assistantName || "").replace(/[^\p{L}\p{N} .'-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 32);
    if (importedName) {
      name = importedName;
      try { localStorage.setItem(storageKey, name); } catch {}
      document.cookie = `${cookieKey}=${encodeURIComponent(name)}; Max-Age=15552000; Path=/; SameSite=Lax; Secure`;
      updateName(name);
      const nameInput = dialog.querySelector("#profile-name-input");
      if (nameInput) nameInput.value = name;
    }
    if (importedAssistant) {
      assistantName = importedAssistant;
      try { localStorage.setItem(assistantNameKey, assistantName); } catch {}
      document.cookie = `${assistantCookieKey}=${encodeURIComponent(assistantName)}; Max-Age=15552000; Path=/; SameSite=Lax; Secure`;
      updateAssistantName(assistantName);
      if (assistantNameInput) assistantNameInput.value = assistantName;
    }
  });
  const header = document.querySelector(".assistant-topbar, .topbar");
  if (header) {
    const group = header.querySelector(".topbar-right");
    if (group) group.prepend(trigger);
    else header.insertBefore(trigger, header.querySelector(".top-cta") || null);
  }
  trigger.addEventListener("click", () => {
    document.querySelector("#profile-name-input").value = name;
    if (assistantNameInput) assistantNameInput.value = assistantName;
    dialog.showModal();
    requestAnimationFrame(() => dialog.querySelector("#profile-name-input").focus());
  });
  document.querySelector("#assistant-name-trigger")?.addEventListener("click", () => {
    if (assistantNameInput) assistantNameInput.value = assistantName;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector("#profile-name-input").focus();
  });
  dialog.addEventListener("close", () => trigger.isConnected && trigger.focus());
  dialog.addEventListener("cancel", (event) => { if (!name || (isAssistantPage && !assistantName)) event.preventDefault(); });
  dialog.querySelector("#profile-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = dialog.querySelector("#profile-name-input");
    const value = input.value.trim().replace(/\s+/g, " ").slice(0, 40);
    if (!value) { input.focus(); return; }
    let nextAssistantName = assistantName;
    if (assistantNameInput) {
      nextAssistantName = assistantNameInput.value.replace(/[^\p{L}\p{N} .'-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 32);
      if (!nextAssistantName) { assistantNameInput.focus(); return; }
    }
    try { localStorage.setItem(storageKey, value); } catch { /* Cookie remains as fallback when storage is restricted. */ }
    document.cookie = `${cookieKey}=${encodeURIComponent(value)}; Max-Age=15552000; Path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    updateName(value);
    if (assistantNameInput) {
      try { localStorage.setItem(assistantNameKey, nextAssistantName); } catch { /* Keep the selected name for this page session. */ }
      document.cookie = `${assistantCookieKey}=${encodeURIComponent(nextAssistantName)}; Max-Age=15552000; Path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
      updateAssistantName(nextAssistantName);
    }
    dialog.close();
  });
  const showNameDialog = () => {
    if ((name && (!isAssistantPage || assistantName)) || dialog.open) return;
    dialog.showModal();
    requestAnimationFrame(() => dialog.querySelector("#profile-name-input").focus());
  };
  if (name) updateName(name);
  if (isAssistantPage && assistantName) updateAssistantName(assistantName);
  if (!name || (isAssistantPage && !assistantName)) {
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

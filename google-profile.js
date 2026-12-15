(() => {
  const authOrigin = "https://ai-technologies.pages.dev";
  const endpoint = `${authOrigin}/api/google-login`;
  const mount = document.querySelector("#google-profile-button");
  const status = document.querySelector("#google-profile-status");
  const retry = document.querySelector("#google-profile-retry");
  const addonsDialog = document.querySelector("#addons-dialog");
  const details = document.querySelector("#google-profile-details");
  const logout = document.querySelector("#google-profile-logout");
  if (!mount || !status) return;

  // GitHub Pages is a different site from the Cloudflare API. Browsers can
  // block its session cookie as a third-party cookie, so start and keep the
  // profile session on the Cloudflare Pages origin instead.
  if (location.origin !== authOrigin) {
    const link = document.createElement("a");
    link.className = "google-profile-cloudflare-link";
    link.href = `${authOrigin}/asistente.html?open-addons=google`;
    link.textContent = "Continuar en AI technologies";
    mount.replaceWith(link);
    status.textContent = "Google solo mantiene la sesión si el sitio y su conexión segura usan el mismo origen. Se abrirá la versión segura de AI technologies.";
    if (details) details.hidden = true;
    if (logout) logout.hidden = true;
    return;
  }

  function showProfile(profile) {
    if (profile) {
      status.textContent = `Sesión iniciada como ${profile.name || profile.email}. Solo usamos tu nombre, correo y foto de perfil.`;
      if (details) {
        details.hidden = false;
        details.innerHTML = `${profile.picture ? `<img src="${escapeAttr(profile.picture)}" alt="" referrerpolicy="no-referrer">` : ""}<span>${escapeHtml(profile.name || "Cuenta Google")}<small>${escapeHtml(profile.email || "")}</small></span>`;
      }
      mount.hidden = true;
      if (logout) logout.hidden = false;
      document.querySelectorAll("[data-profile-name]").forEach((node) => { node.textContent = (profile.name || "amigo").split(/\s+/)[0]; });
      try { localStorage.setItem("ait-google-profile", JSON.stringify({ name: profile.name || "", email: profile.email || "", picture: profile.picture || "" })); } catch {}
    } else {
      mount.hidden = false;
      if (details) { details.hidden = true; details.replaceChildren(); }
      if (logout) logout.hidden = true;
      try { localStorage.removeItem("ait-google-profile"); } catch {}
      status.textContent = "Al iniciar sesión, el sitio recibe únicamente tu nombre, correo y foto. No accede a Gmail, Drive ni otros servicios.";
    }
    document.dispatchEvent(new CustomEvent("ai:google-profile-changed", { detail: { signedIn: Boolean(profile), profile: profile ? { name: profile.name || "" } : null } }));
  }
  function escapeHtml(value) { const node = document.createElement("span"); node.textContent = value; return node.innerHTML; }
  function escapeAttr(value) { return escapeHtml(value).replace(/"/g, "&quot;"); }

  async function request(action = "session", options = {}) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10_000);
    let response;
    try {
      response = await fetch(`${endpoint}?action=${action}`, { credentials: "include", cache: "no-store", signal: controller.signal, ...options });
    } catch (error) {
      if (error.name === "AbortError") throw new Error("La conexión con Google tardó demasiado. Comprueba internet e inténtalo de nuevo.");
      throw error;
    } finally { window.clearTimeout(timeout); }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "No se pudo completar la solicitud.");
    return data;
  }
  let googleLoadInProgress = false;
  let loginInProgress = false;
  async function loadGoogle() {
    if (googleLoadInProgress) return;
    googleLoadInProgress = true;
    if (retry) retry.hidden = true;
    status.textContent = "Preparando el inicio seguro de Google…";
    try {
      const configController = new AbortController();
      const configTimeout = window.setTimeout(() => configController.abort(), 10_000);
      let configResponse;
      try { configResponse = await fetch("https://ai-technologies.pages.dev/api/google-config", { cache: "no-store", signal: configController.signal }); }
      catch (error) {
        if (error.name === "AbortError") throw new Error("La configuración de Google tardó demasiado. Inténtalo de nuevo.");
        throw error;
      } finally { window.clearTimeout(configTimeout); }
      const config = await configResponse.json();
      if (!configResponse.ok || !config.clientId) throw new Error(config.error || "Falta configurar el cliente de Google en Cloudflare.");
      await new Promise((resolve, reject) => {
        if (window.google?.accounts?.id) return resolve();
        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;
        const scriptTimeout = window.setTimeout(() => { script.remove(); reject(new Error("Google tardó demasiado en cargar. Comprueba la conexión e inténtalo de nuevo.")); }, 12_000);
        script.onload = () => { window.clearTimeout(scriptTimeout); resolve(); };
        script.onerror = () => { window.clearTimeout(scriptTimeout); reject(new Error("No se pudo cargar el inicio de Google.")); };
        document.head.append(script);
      });
      mount.replaceChildren();
      google.accounts.id.initialize({ client_id: config.clientId, callback: async ({ credential } = {}) => {
        if (loginInProgress || !credential) return;
        loginInProgress = true;
        mount.setAttribute("aria-busy", "true");
        status.textContent = "Verificando tu cuenta y guardando una sesión segura…";
        try {
          const data = await request("login", { method: "POST", headers: { "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest" }, body: JSON.stringify({ credential }) });
          showProfile(data.profile);
        } catch (error) { status.textContent = error.message; }
        finally { loginInProgress = false; mount.removeAttribute("aria-busy"); }
      } });
      google.accounts.id.renderButton(mount, { type: "standard", theme: "filled_black", size: "large", text: "signin_with", shape: "pill", logo_alignment: "left", locale: "es" });
      const session = await request();
      showProfile(session.signedIn ? session.profile : null);
    } catch (error) {
      status.textContent = error.message;
      if (retry) retry.hidden = false;
    } finally {
      googleLoadInProgress = false;
    }
  }
  retry?.addEventListener("click", loadGoogle);
  document.querySelector("#open-addons")?.addEventListener("click", loadGoogle, { once: true });
  addonsDialog?.addEventListener("toggle", () => { if (addonsDialog.open) loadGoogle(); });
  logout?.addEventListener("click", async () => {
    logout.disabled = true;
    try { await request("logout", { method: "DELETE", headers: { "X-Requested-With": "XMLHttpRequest" } }); showProfile(null); }
    catch (error) { status.textContent = error.message; }
    finally { logout.disabled = false; }
  });
  if (addonsDialog?.open) loadGoogle();
})();

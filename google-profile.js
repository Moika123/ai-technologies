(() => {
  const endpoint = "https://ai-technologies.pages.dev/api/google-login";
  const mount = document.querySelector("#google-profile-button");
  const status = document.querySelector("#google-profile-status");
  const details = document.querySelector("#google-profile-details");
  const logout = document.querySelector("#google-profile-logout");
  if (!mount || !status) return;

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
  }
  function escapeHtml(value) { const node = document.createElement("span"); node.textContent = value; return node.innerHTML; }
  function escapeAttr(value) { return escapeHtml(value).replace(/"/g, "&quot;"); }

  async function request(action = "session", options = {}) {
    const response = await fetch(`${endpoint}?action=${action}`, { credentials: "include", cache: "no-store", ...options });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "No se pudo completar la solicitud.");
    return data;
  }
  async function loadGoogle() {
    status.textContent = "Preparando el inicio seguro de Google…";
    try {
      const configResponse = await fetch("https://ai-technologies.pages.dev/api/google-config", { cache: "no-store" });
      const config = await configResponse.json();
      if (!configResponse.ok || !config.clientId) throw new Error(config.error || "Falta configurar el cliente de Google en Cloudflare.");
      await new Promise((resolve, reject) => {
        if (window.google?.accounts?.id) return resolve();
        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;
        script.onload = resolve;
        script.onerror = () => reject(new Error("No se pudo cargar el inicio de Google."));
        document.head.append(script);
      });
      google.accounts.id.initialize({ client_id: config.clientId, callback: async ({ credential }) => {
        mount.disabled = true;
        status.textContent = "Verificando tu cuenta y guardando una sesión segura…";
        try {
          const data = await request("login", { method: "POST", headers: { "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest" }, body: JSON.stringify({ credential }) });
          showProfile(data.profile);
        } catch (error) { status.textContent = error.message; }
        finally { mount.disabled = false; }
      } });
      google.accounts.id.renderButton(mount, { type: "standard", theme: "filled_black", size: "large", text: "signin_with", shape: "pill", logo_alignment: "left", locale: "es" });
      const session = await request();
      showProfile(session.signedIn ? session.profile : null);
    } catch (error) {
      status.textContent = `${error.message} Abre la versión de Cloudflare si las cookies entre sitios están bloqueadas.`;
    }
  }
  logout?.addEventListener("click", async () => {
    logout.disabled = true;
    try { await request("logout", { method: "DELETE", headers: { "X-Requested-With": "XMLHttpRequest" } }); showProfile(null); }
    catch (error) { status.textContent = error.message; }
    finally { logout.disabled = false; }
  });
  loadGoogle();
})();

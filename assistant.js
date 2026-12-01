const layout = document.querySelector(".assistant-layout");
const sidebar = document.querySelector("#assistant-sidebar");
const sidebarToggle = document.querySelector("#sidebar-toggle");
const sidebarScrim = document.querySelector("#sidebar-scrim");
const newChatButton = document.querySelector("#new-chat");
const welcome = document.querySelector("#assistant-welcome");
const conversation = document.querySelector("#conversation");
const messageList = document.querySelector("#message-list");
const assistantContent = document.querySelector(".assistant-content");
const composer = document.querySelector("#composer");
const messageInput = document.querySelector("#message-input");
const sendButton = document.querySelector("#send-button");
const charCount = document.querySelector("#char-count");
const composerState = document.querySelector("#composer-state");
const settings = document.querySelector("#assistant-settings");
const settingsForm = document.querySelector("#settings-form");
const endpointInput = document.querySelector("#endpoint-input");
const modelInput = document.querySelector("#model-input");
const keyInput = document.querySelector("#api-key-input");
const stateLabel = document.querySelector("#model-state-label");
const modelState = document.querySelector("#model-state");
const toast = document.querySelector("#demo-toast");
const configKey = "aiTechnologies.assistantConfig";
let toastTimer;
let apiKey = "";
let history = [];
let busy = false;
let config = loadConfig();

function loadConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(configKey) || "{}");
    return { endpoint: typeof saved.endpoint === "string" ? saved.endpoint : "", model: typeof saved.model === "string" ? saved.model : "" };
  } catch { return { endpoint: "", model: "" }; }
}

function updateConnectionState() {
  const configured = Boolean(config.endpoint && config.model);
  stateLabel.textContent = configured ? `Lista · ${config.model}` : "IA por configurar";
  composerState.textContent = configured ? "Conexión configurada en este navegador" : "Configura una IA para empezar";
  modelState.classList.toggle("is-configured", configured);
  document.querySelector(".provider-card small").textContent = configured ? config.model : "Añade tu endpoint";
}

function closeSidebar() {
  layout.classList.remove("sidebar-open");
  sidebarToggle.setAttribute("aria-expanded", "false");
  sidebarToggle.setAttribute("aria-label", "Abrir menú");
  sidebarScrim.hidden = true;
}
function openSidebar() {
  layout.classList.add("sidebar-open");
  sidebarToggle.setAttribute("aria-expanded", "true");
  sidebarToggle.setAttribute("aria-label", "Cerrar menú");
  sidebarScrim.hidden = false;
}
sidebarToggle.addEventListener("click", () => layout.classList.contains("sidebar-open") ? closeSidebar() : openSidebar());
sidebarScrim.addEventListener("click", closeSidebar);
sidebar.addEventListener("click", (event) => { if (event.target.closest("a")) closeSidebar(); });

function updateComposer() {
  const length = messageInput.value.length;
  charCount.textContent = `${length} / 2000`;
  sendButton.disabled = !messageInput.value.trim() || busy;
  messageInput.style.height = "auto";
  messageInput.style.height = `${Math.min(messageInput.scrollHeight, 150)}px`;
}
function showToast(text) {
  toast.textContent = text;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 3000);
}
function addMessage(text, role = "user", options = {}) {
  const message = document.createElement("div");
  message.className = `message ${role}${options.pending ? " is-pending" : ""}`;
  const avatar = document.createElement("span");
  avatar.className = "message-avatar";
  avatar.setAttribute("aria-hidden", "true");
  let displayName = "T";
  try { displayName = localStorage.getItem("aiTechnologies.displayName") || "T"; } catch { /* Name is decorative only. */ }
  avatar.textContent = role === "user" ? displayName.trim().charAt(0).toLocaleUpperCase("es") : "✳";
  const content = document.createElement("div");
  content.className = "message-content";
  content.textContent = text;
  message.append(avatar, content);
  messageList.append(message);
  return { message, content };
}
function addNotice(title, text, isError = false) {
  const note = document.createElement("div");
  note.className = `demo-response${isError ? " is-error" : ""}`;
  const icon = document.createElement("span");
  icon.className = "demo-response-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = isError ? "!" : "✳";
  const copy = document.createElement("p");
  const heading = document.createElement("b");
  heading.textContent = title;
  copy.append(heading, document.createTextNode(` ${text}`));
  note.append(icon, copy);
  messageList.append(note);
  return note;
}
function scrollToLatest() {
  window.requestAnimationFrame(() => { assistantContent.scrollTop = assistantContent.scrollHeight; });
}

document.querySelectorAll("[data-prompt]").forEach((button) => button.addEventListener("click", () => {
  messageInput.value = button.dataset.prompt;
  updateComposer();
  messageInput.focus();
}));
messageInput.addEventListener("input", updateComposer);
messageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); composer.requestSubmit(); }
});

document.querySelector("#open-settings").addEventListener("click", () => {
  endpointInput.value = config.endpoint;
  modelInput.value = config.model;
  keyInput.value = "";
  settings.showModal();
  endpointInput.focus();
});
document.querySelector("#close-settings").addEventListener("click", () => settings.close());
settings.addEventListener("click", (event) => { if (event.target === settings) settings.close(); });
settingsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const rawEndpoint = endpointInput.value.trim();
  if (!modelInput.value.trim()) { showToast("Escribe el identificador del modelo que ofrece tu API"); modelInput.focus(); return; }
  let parsed;
  try { parsed = new URL(rawEndpoint); } catch { showToast("Escribe una dirección válida para la API"); endpointInput.focus(); return; }
  if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password || parsed.hash) {
    showToast("El endpoint debe usar HTTP o HTTPS y no incluir credenciales en la dirección");
    endpointInput.focus();
    return;
  }
  config = { endpoint: parsed.href, model: modelInput.value.trim() };
  apiKey = keyInput.value.trim();
  try { localStorage.setItem(configKey, JSON.stringify(config)); } catch { /* The connection remains active for this page session. */ }
  updateConnectionState();
  settings.close();
  showToast("Configuración guardada en este navegador");
});
document.querySelector("#reset-settings").addEventListener("click", () => {
  config = { endpoint: "", model: "" };
  apiKey = "";
  history = [];
  try { localStorage.removeItem(configKey); } catch { /* No persistent value to remove. */ }
  settings.close();
  updateConnectionState();
  showToast("Conexión desconectada");
});

async function askConfiguredAI(text) {
  const pending = addMessage("Preparando respuesta…", "assistant", { pending: true });
  busy = true;
  updateComposer();
  sendButton.setAttribute("aria-busy", "true");
  let timeout;
  try {
    const controller = new AbortController();
    timeout = window.setTimeout(() => controller.abort(), 60000);
    const response = await fetch(config.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}) },
      body: JSON.stringify({ model: config.model, messages: [...history, { role: "user", content: text }] }),
      signal: controller.signal
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data?.error?.message || data?.message || `El endpoint respondió con estado ${response.status}.`);
    const answer = data?.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) throw new Error("La respuesta no tiene el formato Chat Completions esperado.");
    pending.message.remove();
    addMessage(answer.trim(), "assistant");
    history.push({ role: "user", content: text }, { role: "assistant", content: answer.trim() });
    if (history.length > 20) history = history.slice(-20);
    document.querySelector(".model-indicator").classList.add("is-online");
  } catch (error) {
    pending.message.remove();
    const detail = error.name === "AbortError"
      ? "La solicitud tardó demasiado. Revisa el endpoint y vuelve a intentar."
      : error instanceof TypeError
        ? "No se pudo contactar. Revisa la dirección, CORS y si el navegador permite HTTP desde esta página HTTPS."
        : error.message;
    addNotice("No llegó la respuesta.", detail, true);
  } finally {
    window.clearTimeout(timeout);
    busy = false;
    sendButton.removeAttribute("aria-busy");
    updateComposer();
    messageInput.focus();
    scrollToLatest();
  }
}

composer.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = messageInput.value.trim();
  if (!text || busy) return;
  welcome.hidden = true;
  conversation.hidden = false;
  addMessage(text, "user");
  messageInput.value = "";
  updateComposer();
  if (!config.endpoint || !config.model) {
    addNotice("Conecta tu proveedor para recibir respuestas.", "Abre “Configurar IA” y pega la dirección completa de un endpoint compatible con Chat Completions. Esta pregunta no se ha enviado.");
    scrollToLatest();
    return;
  }
  await askConfiguredAI(text);
});

newChatButton.addEventListener("click", () => {
  history = [];
  messageList.replaceChildren();
  conversation.hidden = true;
  welcome.hidden = false;
  messageInput.value = "";
  updateComposer();
  closeSidebar();
  welcome.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  showToast("Nueva conversación lista");
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeSidebar();
});
updateConnectionState();
updateComposer();

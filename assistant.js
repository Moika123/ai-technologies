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
const toast = document.querySelector("#demo-toast");
let toastTimer;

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

sidebarToggle.addEventListener("click", () => {
  layout.classList.contains("sidebar-open") ? closeSidebar() : openSidebar();
});
sidebarScrim.addEventListener("click", closeSidebar);
sidebar.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeSidebar();
});

function updateComposer() {
  const length = messageInput.value.length;
  charCount.textContent = `${length} / 2000`;
  sendButton.disabled = messageInput.value.trim().length === 0;
  messageInput.style.height = "auto";
  messageInput.style.height = `${Math.min(messageInput.scrollHeight, 130)}px`;
}

function showToast(text) {
  toast.textContent = text;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2500);
}

function addMessage(text) {
  const message = document.createElement("div");
  message.className = "message user";
  const content = document.createElement("div");
  content.className = "message-content";
  content.textContent = text;
  const avatar = document.createElement("span");
  avatar.className = "message-avatar";
  avatar.setAttribute("aria-hidden", "true");
  avatar.textContent = "M";
  message.append(content, avatar);

  const response = document.createElement("div");
  response.className = "demo-response";
  const responseIcon = document.createElement("span");
  responseIcon.className = "demo-response-icon";
  responseIcon.setAttribute("aria-hidden", "true");
  responseIcon.textContent = "✳";
  const responseText = document.createElement("p");
  const responseTitle = document.createElement("b");
  responseTitle.textContent = "Prototipo visual.";
  responseText.append(responseTitle, document.createTextNode(" La IA aún no está conectada. Tu mensaje se muestra solo en esta interfaz y no se envía a un proveedor."));
  response.append(responseIcon, responseText);
  messageList.append(message, response);
}

document.querySelectorAll("[data-prompt]").forEach((button) => {
  button.addEventListener("click", () => {
    messageInput.value = button.dataset.prompt;
    updateComposer();
    messageInput.focus();
  });
});

messageInput.addEventListener("input", updateComposer);
messageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    composer.requestSubmit();
  }
});

composer.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = messageInput.value.trim();
  if (!text) return;
  welcome.hidden = true;
  conversation.hidden = false;
  addMessage(text);
  messageInput.value = "";
  updateComposer();
  messageInput.focus();
  window.requestAnimationFrame(() => { assistantContent.scrollTop = assistantContent.scrollHeight; });
});

newChatButton.addEventListener("click", () => {
  messageList.replaceChildren();
  conversation.hidden = true;
  welcome.hidden = false;
  messageInput.value = "";
  updateComposer();
  closeSidebar();
  welcome.scrollIntoView({ behavior: "smooth", block: "start" });
  showToast("Nueva conversación lista");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeSidebar();
});
updateComposer();

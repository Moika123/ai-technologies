// Edit this list when the app names, descriptions, platforms, or download links are ready.
// Keep downloadUrl empty until a real, trusted download destination is available.
const apps = [
  { id: "assistant", name: "Asistente IA", category: "Utilidades", description: "Pide ayuda, ordena ideas y vuelve a tus conversaciones guardadas en este dispositivo.", symbol: "✳", theme: "purple", platforms: "Web · Cloudflare", status: "Disponible", appUrl: "asistente.html", downloadUrl: "" },
  { id: "chat-search", name: "Buscador de chats", category: "Utilidades", description: "Encuentra mensajes dentro de un chat exportado. La búsqueda normal es local y la IA puede ayudarte a revisar coincidencias.", symbol: "⌕", theme: "blue", platforms: "Web · Local + IA", status: "Disponible", appUrl: "buscar-chat.html", downloadUrl: "" }
];

const grid = document.querySelector("#app-grid");
const searchInput = document.querySelector("#app-search");
const emptyState = document.querySelector("#empty-state");
const resultCount = document.querySelector("#result-count");
const dialog = document.querySelector("#app-dialog");
const dialogContent = document.querySelector("#dialog-content");
const emptyTitle = document.querySelector("#empty-title");
const emptyCopy = document.querySelector("#empty-copy");
const resultLabel = document.querySelector("#result-label");
const favoriteCount = document.querySelector("#favorites-count");
const utilitiesCount = document.querySelector("#utilities-count");
const clearSearchButton = document.querySelector("#clear-search");
const clearFavoritesButton = document.querySelector("#clear-favorites");
let activeFilter = "Todas";
const favoriteKey = "aiTechnologies.favoriteApps";
let favorites = new Set();
try { favorites = new Set(JSON.parse(localStorage.getItem(favoriteKey) || "[]")); } catch { favorites = new Set(); }
favorites = new Set([...favorites].filter((id) => apps.some((app) => app.id === id)));

const iconFor = (app) => `<span class="visual-icon" aria-hidden="true">${app.symbol}</span>`;
const normalizeSearch = (value) => value.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const initialQuery = new URLSearchParams(window.location.search).get("q");
if (initialQuery) searchInput.value = initialQuery.slice(0, 100);

function renderApps() {
  const query = normalizeSearch(searchInput.value);
  const visibleApps = apps.filter((app) => {
    const matchesFilter = activeFilter === "Todas" || (activeFilter === "Favoritas" && favorites.has(app.id));
    const searchable = normalizeSearch(`${app.name} ${app.category} ${app.description}`);
    const queryWords = query.split(/\s+/).filter(Boolean);
    const matchesSearch = !query || queryWords.every((word) => searchable.split(/\s+/).some((part) => part === word || part.startsWith(word) || word.startsWith(part) || (word.length >= 4 && part.length >= 4 && editDistanceAtMostOne(word, part))));
    return matchesFilter && matchesSearch;
  });

  grid.innerHTML = visibleApps.map((app, index) => `
    <article class="app-card" style="animation-delay:${index * 70}ms" data-app-id="${app.id}">
      <div class="card-visual visual-${app.theme}">
        <span class="visual-label">AI TECHNOLOGIES / ${String(index + 1).padStart(2, "0")}</span>
        <button class="favorite-toggle${favorites.has(app.id) ? " is-favorite" : ""}" type="button" data-favorite="${app.id}" aria-label="${favorites.has(app.id) ? "Quitar de" : "Añadir a"} favoritas: ${app.name}" aria-pressed="${favorites.has(app.id)}">${favorites.has(app.id) ? "★" : "☆"}</button>
        <span class="visual-orbit" aria-hidden="true"></span>${iconFor(app)}
      </div>
      <div class="card-body">
        <div class="card-meta"><span class="category-label">${app.category}</span><span class="status-pill ${app.appUrl ? "prototype" : app.downloadUrl ? "" : "soon"}">${app.status}</span></div>
        <h3 class="card-title">${app.name}</h3>
        <p class="card-description">${app.description}</p>
        <div class="card-actions"><span class="platforms">${app.platforms}</span><button class="card-link" type="button" data-app-open="${app.id}">Ver detalles <span aria-hidden="true">↗</span></button></div>
      </div>
    </article>`).join("");

  resultCount.textContent = String(visibleApps.length).padStart(2, "0");
  favoriteCount.textContent = String(favorites.size).padStart(2, "0");
  utilitiesCount.textContent = String(apps.length).padStart(2, "0");
  clearSearchButton.hidden = !searchInput.value;
  clearFavoritesButton.hidden = favorites.size === 0;
  resultLabel.textContent = visibleApps.length === 1 ? "aplicación en el portal" : "aplicaciones en el portal";
  emptyState.hidden = visibleApps.length !== 0;
  grid.hidden = visibleApps.length === 0;
  if (activeFilter === "Favoritas" && favorites.size === 0) {
    emptyTitle.textContent = "Todavía no tienes favoritas";
    emptyCopy.textContent = "Toca la estrella de una app para guardarla aquí.";
  } else if (activeFilter === "Favoritas" && visibleApps.length === 0) {
    emptyTitle.textContent = "No hay favoritas con esta búsqueda";
    emptyCopy.textContent = "Prueba con otra palabra o guarda más apps.";
  } else {
    emptyTitle.textContent = query ? "No encontramos esa app" : "No hay aplicaciones en esta categoría";
    emptyCopy.textContent = query ? "Prueba otra palabra o una búsqueda más corta." : "Elige otra categoría para explorar las apps.";
  }
}

function editDistanceAtMostOne(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else { i++; j++; }
  }
  return edits + (i < a.length || j < b.length ? 1 : 0) <= 1;
}

document.querySelectorAll(".filter-chip").forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll(".filter-chip").forEach((chip) => {
      const selected = chip === button;
      chip.classList.toggle("selected", selected);
      chip.setAttribute("aria-pressed", String(selected));
    });
    renderApps();
  });
  button.setAttribute("aria-pressed", String(button.classList.contains("selected")));
});
grid.addEventListener("click", (event) => {
  const toggle = event.target.closest("[data-favorite]");
  if (!toggle) return;
  const { favorite } = toggle.dataset;
  if (favorites.has(favorite)) favorites.delete(favorite);
  else favorites.add(favorite);
  try { localStorage.setItem(favoriteKey, JSON.stringify([...favorites])); } catch { /* Favorites remain available for this visit. */ }
  renderApps();
});

searchInput.addEventListener("input", renderApps);
clearSearchButton.addEventListener("click", () => { searchInput.value = ""; renderApps(); searchInput.focus(); });
clearFavoritesButton.addEventListener("click", () => {
  favorites.clear();
  try { localStorage.removeItem(favoriteKey); } catch { /* The list is cleared for this visit. */ }
  if (activeFilter === "Favoritas") {
    activeFilter = "Todas";
    document.querySelectorAll(".filter-chip").forEach((chip) => {
      const selected = chip.dataset.filter === "Todas";
      chip.classList.toggle("selected", selected);
      chip.setAttribute("aria-pressed", String(selected));
    });
  }
  renderApps();
});
grid.addEventListener("click", (event) => {
  const card = event.target.closest(".app-card[data-app-id]");
  if (!card || event.target.closest("[data-favorite]")) return;
  const app = apps.find((item) => item.id === card.dataset.appId);
  if (!app) return;
  const icon = document.createElement("div");
  icon.className = `dialog-icon visual-${app.theme}`;
  icon.textContent = app.symbol;
  const title = document.createElement("h2");
  title.id = "dialog-title";
  title.textContent = app.name;
  const description = document.createElement("p");
  description.textContent = app.description;
  const detail = document.createElement("div");
  detail.className = "dialog-detail";
  const status = document.createElement("div");
  status.className = `detail-status ${app.appUrl || app.downloadUrl ? "is-ready" : ""}`;
  const statusDot = document.createElement("i");
  const statusText = document.createElement("span");
  statusText.textContent = app.appUrl ? "Lista para abrir en el sitio" : app.downloadUrl ? "Descarga disponible" : app.status;
  status.append(statusDot, statusText);
  const metaGrid = document.createElement("div");
  metaGrid.className = "detail-meta-grid";
  [
    ["Categoría", app.category],
    ["Plataformas", app.platforms],
    ["Disponibilidad", app.appUrl ? "Disponible en el sitio" : app.downloadUrl ? "Lista para descargar" : "En preparación"]
  ].forEach(([label, value]) => {
    const item = document.createElement("div");
    item.className = "detail-meta-item";
    const itemLabel = document.createElement("span");
    itemLabel.textContent = label;
    const itemValue = document.createElement("b");
    itemValue.textContent = value;
    item.append(itemLabel, itemValue);
    metaGrid.append(item);
  });
  const detailTitle = document.createElement("h3");
  detailTitle.className = "detail-section-title";
  detailTitle.textContent = "Detalles de la aplicación";
  const detailCopy = document.createElement("p");
  detailCopy.className = "detail-copy";
  detailCopy.textContent = app.id === "assistant"
    ? "Abre el asistente y elige el modo disponible: IA compartida del sitio, proveedor propio o Gemma local si tu dispositivo es compatible."
    : app.id === "chat-search"
    ? "Carga un chat exportado como archivo TXT o ZIP. La búsqueda se realiza en tu navegador; si activas la IA, solo se envían algunos mensajes candidatos para analizarlos."
    : app.appUrl
    ? "Abre esta aplicación desde el sitio para conocer sus funciones y empezar a usarla."
    : app.downloadUrl
    ? "Consulta la información de esta app y accede a su descarga."
    : "La ficha está en preparación. Aquí añadiremos sus funciones, requisitos y enlace de descarga cuando esté lista.";
  detail.append(status, metaGrid, detailTitle, detailCopy);
  if (app.appUrl) {
    const link = document.createElement("a");
    link.className = "button button-primary";
    link.href = app.appUrl;
    link.textContent = "Abrir aplicación";
    detail.append(link);
  } else if (app.downloadUrl) {
    const link = document.createElement("a");
    link.className = "button button-primary";
    link.href = app.downloadUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Descargar aplicación ↗";
    detail.append(link);
  } else {
    const note = document.createElement("span");
    note.className = "dialog-ready";
    note.textContent = "La descarga se habilitará aquí cuando la aplicación esté lista.";
    detail.append(note);
  }
  dialogContent.replaceChildren(icon, title, description, detail);
  dialog.showModal();
});

document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
document.addEventListener("keydown", (event) => {
  if (dialog.open) return;
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
});
document.querySelector("#year").textContent = new Date().getFullYear();
document.querySelector("#all-count").textContent = String(apps.length).padStart(2, "0");

// Reveal sections as they enter the viewport, with a graceful no-JS fallback.
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.body.classList.add("motion-ready");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.14 });
  document.querySelectorAll(".reveal").forEach((item) => revealObserver.observe(item));
}

const progressFill = document.querySelector("#scroll-progress-fill");
const backToTop = document.querySelector(".back-to-top");
let scrollQueued = false;
function updateScrollDecorations() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? Math.min(100, (window.scrollY / scrollable) * 100) : 0;
  progressFill.style.width = `${progress}%`;
  backToTop.classList.toggle("visible", window.scrollY > 500);
  scrollQueued = false;
}
window.addEventListener("scroll", () => {
  if (scrollQueued) return;
  scrollQueued = true;
  window.requestAnimationFrame(updateScrollDecorations);
}, { passive: true });
updateScrollDecorations();

renderApps();

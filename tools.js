(() => {
  const noteArea = document.querySelector("#notes-area");
  const noteStatus = document.querySelector("#notes-status");
  const noteCount = document.querySelector("#notes-count");
  const noteKey = "aiTechnologies.quickNotes";
  let noteSaveTimer;

  function saveNote() {
    try {
      localStorage.setItem(noteKey, noteArea.value);
      noteStatus.textContent = "Guardado en este dispositivo.";
    } catch {
      noteStatus.textContent = "No se pudo guardar. Revisa el espacio disponible.";
    }
  }

  try {
    noteArea.value = localStorage.getItem(noteKey) || "";
  } catch {
    noteStatus.textContent = "El navegador no permite guardar esta nota.";
  }
  noteCount.textContent = `${noteArea.value.length} caracteres`;
  noteArea.addEventListener("input", () => {
    noteCount.textContent = `${noteArea.value.length} caracteres`;
    noteStatus.textContent = "Guardando…";
    window.clearTimeout(noteSaveTimer);
    noteSaveTimer = window.setTimeout(saveNote, 250);
  });
  window.addEventListener("pagehide", () => {
    if (!noteSaveTimer) return;
    window.clearTimeout(noteSaveTimer);
    saveNote();
  });
  document.querySelector("#notes-download").addEventListener("click", () => {
    const file = new Blob([noteArea.value], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "mis-notas.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    noteStatus.textContent = "Descarga preparada.";
  });
  document.querySelector("#notes-clear").addEventListener("click", () => {
    if (!noteArea.value) return;
    noteArea.value = "";
    noteCount.textContent = "0 caracteres";
    saveNote();
    noteArea.focus();
  });

  const timerDisplay = document.querySelector("#timer-display");
  const timerStart = document.querySelector("#timer-start");
  const timerStatus = document.querySelector("#timer-status");
  let timerDuration = 25 * 60;
  let timerRemaining = timerDuration;
  let timerInterval = null;
  let timerDeadline = 0;

  function paintTimer() {
    const minutes = String(Math.floor(timerRemaining / 60)).padStart(2, "0");
    const seconds = String(timerRemaining % 60).padStart(2, "0");
    timerDisplay.textContent = `${minutes}:${seconds}`;
    const progress = timerDuration ? (timerRemaining / timerDuration) * 100 : 0;
    timerDisplay.style.setProperty("--timer-progress", `${progress}%`);
  }

  function stopTimer(complete = false) {
    window.clearInterval(timerInterval);
    timerInterval = null;
    timerStart.textContent = complete ? "Empezar de nuevo" : "Comenzar";
    timerStatus.textContent = complete ? "¡Tiempo cumplido! Toma un descanso." : "Listo cuando tú lo estés.";
  }

  function updateTimer() {
    timerRemaining = Math.max(0, Math.ceil((timerDeadline - Date.now()) / 1000));
    paintTimer();
    if (timerRemaining === 0) stopTimer(true);
  }

  document.querySelectorAll("[data-minutes]").forEach((button) => {
    button.setAttribute("aria-pressed", String(Number(button.dataset.minutes) === 25));
    button.addEventListener("click", () => {
      stopTimer();
      timerDuration = Number(button.dataset.minutes) * 60;
      timerRemaining = timerDuration;
      document.querySelectorAll("[data-minutes]").forEach((preset) => preset.setAttribute("aria-pressed", String(preset === button)));
      paintTimer();
      timerStatus.textContent = `${button.dataset.minutes} minutos listos.`;
    });
  });

  timerStart.addEventListener("click", () => {
    if (timerInterval) {
      window.clearInterval(timerInterval);
      timerInterval = null;
      timerRemaining = Math.max(0, Math.ceil((timerDeadline - Date.now()) / 1000));
      paintTimer();
      timerStart.textContent = "Continuar";
      timerStatus.textContent = "Temporizador en pausa.";
      return;
    }
    if (timerRemaining <= 0) timerRemaining = timerDuration;
    timerDeadline = Date.now() + timerRemaining * 1000;
    timerStart.textContent = "Pausar";
    timerStatus.textContent = "Tiempo de enfoque en marcha.";
    timerInterval = window.setInterval(updateTimer, 1000);
  });

  document.querySelector("#timer-reset").addEventListener("click", () => {
    window.clearInterval(timerInterval);
    timerInterval = null;
    timerRemaining = timerDuration;
    paintTimer();
    timerStart.textContent = "Comenzar";
    timerStatus.textContent = "Temporizador reiniciado.";
  });

  document.addEventListener("visibilitychange", () => {
    if (timerInterval && document.visibilityState === "visible") updateTimer();
  });
  paintTimer();

  const reminderKey = "aiTechnologies.reminders";
  const reminderList = document.querySelector("#reminder-list");
  const reminderAlert = document.querySelector("#reminder-alert");
  const reminderForm = document.querySelector("#reminder-form");
  const reminderText = document.querySelector("#reminder-text");
  const reminderTime = document.querySelector("#reminder-time");
  let reminders = [];
  try {
    const stored = JSON.parse(localStorage.getItem(reminderKey) || "[]");
    reminders = Array.isArray(stored) ? stored.filter((item) => item && typeof item.text === "string" && Number.isFinite(Number(item.at))) : [];
  } catch {
    reminders = [];
  }

  function renderReminders() {
    reminderList.replaceChildren();
    reminders.sort((a, b) => Number(a.at) - Number(b.at)).forEach((item) => {
      const row = document.createElement("div");
      row.className = "reminder-item";
      const text = document.createElement("span");
      text.textContent = `${item.text} · ${new Date(Number(item.at)).toLocaleString()}`;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Listo";
      remove.setAttribute("aria-label", `Quitar recordatorio: ${item.text}`);
      remove.addEventListener("click", () => {
        reminders = reminders.filter((entry) => entry.id !== item.id);
        saveReminders();
      });
      row.append(text, remove);
      reminderList.append(row);
    });
  }

  function saveReminders() {
    try {
      localStorage.setItem(reminderKey, JSON.stringify(reminders));
      renderReminders();
    } catch {
      reminderAlert.textContent = "No se pudo guardar. Revisa el espacio del navegador.";
    }
  }

  reminderText.addEventListener("input", () => reminderText.setCustomValidity(""));
  reminderTime.addEventListener("input", () => reminderTime.setCustomValidity(""));
  reminderTime.addEventListener("change", () => reminderTime.setCustomValidity(""));
  reminderForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = reminderText.value.trim();
    const at = new Date(reminderTime.value).getTime();
    if (!text) {
      reminderText.setCustomValidity("Escribe qué quieres recordar.");
      reminderText.reportValidity();
      return;
    }
    if (!Number.isFinite(at) || at <= Date.now()) {
      reminderTime.setCustomValidity("Elige una hora futura.");
      reminderTime.reportValidity();
      return;
    }
    reminderText.setCustomValidity("");
    reminderTime.setCustomValidity("");
    reminders.push({ id: `r-${Date.now()}`, text, at });
    saveReminders();
    reminderText.value = "";
    reminderTime.value = "";
    reminderAlert.textContent = "Recordatorio guardado.";
  });

  window.setInterval(() => {
    const now = Date.now();
    const due = reminders.filter((item) => Number(item.at) <= now);
    if (!due.length) return;
    reminderAlert.textContent = due.map((item) => `Recordatorio: ${item.text}`).join(" · ");
    reminders = reminders.filter((item) => Number(item.at) > now);
    saveReminders();
    document.title = "Recordatorio · AI technologies";
    window.setTimeout(() => { document.title = "Herramientas — AI technologies"; }, 8000);
  }, 15000);
  renderReminders();

  const taskKey = "aiTechnologies.tasks";
  const taskForm = document.querySelector("#task-form");
  const taskInput = document.querySelector("#task-input");
  const taskList = document.querySelector("#task-list");
  const taskCount = document.querySelector("#task-count");
  const taskEmpty = document.querySelector("#task-empty");
  const taskStatus = document.querySelector("#task-storage-status");
  const clearCompleted = document.querySelector("#clear-completed");
  let tasks = [];
  try {
    const stored = JSON.parse(localStorage.getItem(taskKey) || "[]");
    tasks = Array.isArray(stored) ? stored.filter((item) => item && typeof item.text === "string") : [];
  } catch {
    tasks = [];
  }

  function renderTasks() {
    taskList.replaceChildren();
    tasks.forEach((task) => {
      const row = document.createElement("li");
      row.className = `task-item${task.done ? " is-done" : ""}`;
      const label = document.createElement("label");
      label.className = "task-label";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = Boolean(task.done);
      checkbox.dataset.taskToggle = task.id;
      checkbox.setAttribute("aria-label", `Marcar como ${task.done ? "pendiente" : "completada"}: ${task.text}`);
      const text = document.createElement("span");
      text.textContent = task.text;
      label.append(checkbox, text);
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "task-delete";
      remove.dataset.taskDelete = task.id;
      remove.setAttribute("aria-label", `Eliminar tarea: ${task.text}`);
      remove.textContent = "×";
      row.append(label, remove);
      taskList.append(row);
    });
    const pending = tasks.filter((task) => !task.done).length;
    taskCount.textContent = `${pending} ${pending === 1 ? "pendiente" : "pendientes"}`;
    taskEmpty.hidden = tasks.length > 0;
    clearCompleted.hidden = !tasks.some((task) => task.done);
  }

  function saveTasks() {
    try {
      localStorage.setItem(taskKey, JSON.stringify(tasks));
      taskStatus.textContent = "Guardado en este navegador.";
    } catch {
      taskStatus.textContent = "No se pudo guardar. Revisa el espacio del navegador.";
    }
    renderTasks();
  }

  taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = taskInput.value.trim();
    if (!text) {
      taskInput.setCustomValidity("Escribe una tarea.");
      taskInput.reportValidity();
      return;
    }
    taskInput.setCustomValidity("");
    tasks.unshift({ id: `t-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`, text, done: false });
    taskInput.value = "";
    saveTasks();
    taskInput.focus();
  });
  taskInput.addEventListener("input", () => taskInput.setCustomValidity(""));
  taskList.addEventListener("change", (event) => {
    const task = tasks.find((item) => item.id === event.target.dataset.taskToggle);
    if (!task) return;
    task.done = event.target.checked;
    saveTasks();
  });
  taskList.addEventListener("click", (event) => {
    const id = event.target.closest("[data-task-delete]")?.dataset.taskDelete;
    if (!id) return;
    tasks = tasks.filter((task) => task.id !== id);
    saveTasks();
  });
  clearCompleted.addEventListener("click", () => {
    tasks = tasks.filter((task) => !task.done);
    saveTasks();
  });
  renderTasks();
})();

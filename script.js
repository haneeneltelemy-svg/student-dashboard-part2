// Live clock and offline banner events
// URL filter updated with replaceState
// Safe loadJSON and saveJSON helpers
// Tasks feature uses localStorage JSON
// Theme follows device setting on first visit
// Theme and name feature implemented
// Saved user preference in localStorage
const THEME_KEY = "student-dashboard:theme";
const NAME_KEY = "student-dashboard:name";
const TASKS_KEY = "student-dashboard:tasks";

const FILTERS = ["all", "pending", "done"];

// --- Helpers ---
function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    console.warn("Could not save", key);
  }
}

// --- Theme ---
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
let theme = localStorage.getItem(THEME_KEY) ?? (prefersDark ? "dark" : "light");

function applyTheme() {
  document.body.classList.toggle("dark", theme === "dark");
  themeBtn.textContent = theme === "dark" ? "Switch to light" : "Switch to dark";
}

// --- Name ---
let savedName = localStorage.getItem(NAME_KEY) ?? "";

function renderGreeting() {
  greeting.textContent = savedName
    ? `Welcome back, ${savedName}!`
    : "Welcome, student!";
  nameInput.value = savedName;
}

// --- Tasks ---
let tasks = loadJSON(TASKS_KEY, []);

// --- URL Filter ---
let filter = new URLSearchParams(location.search).get("filter") ?? "all";
if (!FILTERS.includes(filter)) filter = "all";

function setFilter(next) {
  filter = next;
  const params = new URLSearchParams(location.search);
  params.set("filter", next);
  history.replaceState(null, "", `?${params}`);
  renderTasks();
}

function renderTasks() {
  taskList.textContent = "";

  const visible = tasks.filter((t) => {
    if (filter === "pending") return !t.done;
    if (filter === "done") return t.done;
    return true;
  });

  if (visible.length === 0) {
    emptyMessage.hidden = false;
    emptyMessage.textContent =
      filter === "all" ? "No tasks yet." : "No tasks in this view.";
  } else {
    emptyMessage.hidden = true;
  }

  visible.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task-item" + (task.done ? " done" : "");

    const span = document.createElement("span");
    span.textContent = task.text; // Safe: no innerHTML

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const toggleBtn = document.createElement("button");
    toggleBtn.textContent = task.done ? "Undo" : "Done";
    toggleBtn.addEventListener("click", () => toggleTask(task.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    actions.append(toggleBtn, deleteBtn);
    li.append(span, actions);
    taskList.append(li);
  });

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === filter);
  });
}

function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;

  tasks = [...tasks, { id: Date.now(), text, done: false }];
  saveJSON(TASKS_KEY, tasks);
  taskInput.value = "";
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
  saveJSON(TASKS_KEY, tasks);
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveJSON(TASKS_KEY, tasks);
  renderTasks();
}

// --- Clock ---
function tick() {
  clock.textContent = new Date().toLocaleTimeString();
}
tick();
const clockId = setInterval(tick, 1000);

// --- Online/Offline ---
function showStatus() {
  offlineBanner.hidden = navigator.onLine;
}
window.addEventListener("online", showStatus);
window.addEventListener("offline", showStatus);
showStatus();

// --- Events ---
themeBtn.addEventListener("click", () => {
  theme = theme === "dark" ? "light" : "dark";
  localStorage.setItem(THEME_KEY, theme);
  applyTheme();
});

saveNameBtn.addEventListener("click", () => {
  const trimmed = nameInput.value.trim();
  if (!trimmed) return;
  savedName = trimmed;
  localStorage.setItem(NAME_KEY, savedName);
  renderGreeting();
});

forgetBtn.addEventListener("click", () => {
  if (confirm("Forget your saved name?")) {
    savedName = "";
    localStorage.removeItem(NAME_KEY);
    renderGreeting();
  }
});

addTaskBtn.addEventListener("click", addTask);
taskInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTask();
});

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => setFilter(btn.dataset.filter));
});

// --- Init ---
applyTheme();
renderGreeting();
renderTasks();
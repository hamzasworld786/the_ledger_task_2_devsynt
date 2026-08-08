/* ==========================================================
   The Ledger — a vanilla JS to-do list
   Data model: array of task objects, persisted to localStorage
   { id, text, completed, createdAt }
   ========================================================== */

const STORAGE_KEY = "ledger.tasks.v1";

/* ---------- State ---------- */
let tasks = loadTasks();
let editingId = null;

/* ---------- DOM references ---------- */
const taskForm    = document.getElementById("taskForm");
const taskInput   = document.getElementById("taskInput");
const taskList    = document.getElementById("taskList");
const emptyState  = document.getElementById("emptyState");
const tallyText   = document.getElementById("tallyText");
const clearDoneBtn= document.getElementById("clearDone");
const nextNumber  = document.getElementById("nextNumber");
const todayDate   = document.getElementById("todayDate");
const ledgerHead  = document.getElementById("ledgerHead");

/* ---------- Persistence ---------- */
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error("Could not read saved tasks:", err);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.error("Could not save tasks:", err);
  }
}

/* ---------- Helpers ---------- */
function makeId() {
  return `t_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function formatToday() {
  const opts = { weekday: "short", month: "short", day: "numeric", year: "numeric" };
  return new Date().toLocaleDateString(undefined, opts);
}

function updateNextNumber() {
  const n = tasks.length + 1;
  nextNumber.textContent = `No. ${String(n).padStart(2, "0")}`;
}

/* ---------- Rendering ---------- */
function render() {
  taskList.innerHTML = "";

  const hasTasks = tasks.length > 0;
  emptyState.classList.toggle("visible", !hasTasks);
  ledgerHead.style.display = hasTasks ? "grid" : "none";

  tasks.forEach((task, index) => {
    taskList.appendChild(renderRow(task, index));
  });

  updateTally();
  updateNextNumber();
}

function renderRow(task, index) {
  const li = document.createElement("li");
  li.className = "task-row" + (task.completed ? " completed" : "") + (editingId === task.id ? " is-editing" : "");
  li.dataset.id = task.id;

  // Status / stamp button
  const stampBtn = document.createElement("button");
  stampBtn.type = "button";
  stampBtn.className = "stamp-btn";
  stampBtn.setAttribute("aria-pressed", String(task.completed));
  stampBtn.setAttribute("aria-label", task.completed ? "Mark as not done" : "Mark as done");
  stampBtn.textContent = task.completed ? "Settled" : "Open";
  stampBtn.addEventListener("click", () => toggleComplete(task.id));

  // Description (view or edit mode)
  let descEl;
  if (editingId === task.id) {
    descEl = document.createElement("input");
    descEl.type = "text";
    descEl.className = "task-edit-input";
    descEl.value = task.text;
    descEl.maxLength = 140;
    descEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter") commitEdit(task.id, descEl.value);
      if (e.key === "Escape") cancelEdit();
    });
    descEl.addEventListener("blur", () => commitEdit(task.id, descEl.value));
  } else {
    descEl = document.createElement("span");
    descEl.className = "task-desc";
    descEl.textContent = task.text;
    descEl.title = "Click to edit";
    descEl.addEventListener("click", () => startEdit(task.id));
  }

  // Actions
  const actions = document.createElement("div");
  actions.className = "task-actions";

  if (editingId === task.id) {
    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "btn-icon";
    saveBtn.textContent = "Save";
    saveBtn.addEventListener("click", () => commitEdit(task.id, descEl.value));

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "btn-icon";
    cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", cancelEdit);

    actions.append(saveBtn, cancelBtn);
  } else {
    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn-icon";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => startEdit(task.id));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn-icon danger";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => deleteTask(task.id));

    actions.append(editBtn, delBtn);
  }

  li.append(stampBtn, descEl, actions);

  // Auto-focus the edit input when entering edit mode
  if (editingId === task.id) {
    requestAnimationFrame(() => {
      descEl.focus();
      descEl.setSelectionRange(descEl.value.length, descEl.value.length);
    });
  }

  return li;
}

function updateTally() {
  const total = tasks.length;
  const done = tasks.filter(t => t.completed).length;
  if (total === 0) {
    tallyText.textContent = "0 items on the books";
  } else {
    tallyText.textContent = `${done} of ${total} settled`;
  }
  clearDoneBtn.style.display = done > 0 ? "inline-block" : "none";
}

/* ---------- Actions ---------- */
function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  tasks.push({
    id: makeId(),
    text: trimmed,
    completed: false,
    createdAt: Date.now(),
  });

  saveTasks();
  render();
}

function toggleComplete(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  render();
}

function startEdit(id) {
  editingId = id;
  render();
}

function cancelEdit() {
  editingId = null;
  render();
}

function commitEdit(id, newText) {
  const trimmed = newText.trim();
  if (trimmed) {
    tasks = tasks.map(t => t.id === id ? { ...t, text: trimmed } : t);
    saveTasks();
  }
  editingId = null;
  render();
}

function clearCompleted() {
  tasks = tasks.filter(t => !t.completed);
  saveTasks();
  render();
}

/* ---------- Events ---------- */
taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  addTask(taskInput.value);
  taskInput.value = "";
  taskInput.focus();
});

clearDoneBtn.addEventListener("click", clearCompleted);

/* ---------- Init ---------- */
todayDate.textContent = formatToday();
render();

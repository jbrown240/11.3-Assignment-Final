// main app state variables
let tasks = [
  { id: 1, title: "Finish lab questions before class", minutes: 30, completed: true },
  { id: 2, title: "Review JavaScript DOM events", minutes: 25, completed: false }
];
let currentFilter = "all";
let totalStudyMinutes = 0;

// grab DOM elements once
const taskForm = document.getElementById("task-form");
const taskList = document.getElementById("task-list");
const filterButtons = document.querySelectorAll(".btn-filter");
const notesArea = document.getElementById("notes-area");
const ajaxStatus = document.getElementById("ajax-status");

// recalculate task counts and total minutes, then update the page
function calculateStats() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;

  totalStudyMinutes = tasks.reduce((sum, task) => sum + task.minutes, 0);

  document.getElementById("total-tasks").textContent = total;
  document.getElementById("completed-tasks").textContent = completed;
  document.getElementById("total-minutes").textContent = totalStudyMinutes;
}

// build the visible task list based on the selected filter
function renderTasks() {
  taskList.innerHTML = "";

  const filteredTasks = tasks.filter(task => {
    if (currentFilter === "pending") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  filteredTasks.forEach(task => {
    const li = document.createElement("li");
    li.className = `task-item ${task.completed ? "done" : ""}`;

    li.innerHTML = `
      <span class="task-text">
        <strong>${task.title}</strong> (${task.minutes} mins)
      </span>
      <div class="task-actions">
        <button type="button" class="btn-small" onclick="toggleTask(${task.id})">
          ${task.completed ? "Undo" : "Done"}
        </button>
        <button type="button" class="btn-small" onclick="deleteTask(${task.id})">Delete</button>
      </div>
    `;
    taskList.appendChild(li);
  });

  calculateStats();
}

function addTask(title, minutes) {
  const newTask = {
    id: Date.now(),
    title: title,
    minutes: Number(minutes),
    completed: false
  };
  tasks.push(newTask);
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map(task =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  renderTasks();
}

// AJAX: read notes.txt using fetch()
async function loadNotesFromFile() {
  try {
    // timestamp prevents the browser from loading a cached copy
    const response = await fetch("notes.txt?t=" + Date.now());
    if (!response.ok) throw new Error("Could not read notes.txt");

    const textData = await response.text();
    notesArea.value = textData;
    ajaxStatus.textContent = "Loaded text from notes.txt via AJAX.";
  } catch (error) {
    ajaxStatus.textContent = "Could not load notes.txt — make sure Live Server is running.";
  }
}

// save current notes in browser storage so edits stay after refresh
function saveNotesLocally() {
  localStorage.setItem("focusflow_notes", notesArea.value);
  ajaxStatus.textContent = "Notes saved (" + new Date().toLocaleTimeString() + ").";
}

// download the current scratchpad text as a .txt file
function downloadNotesFile() {
  const blob = new Blob([notesArea.value], { type: "text/plain" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "notes.txt";
  link.click();
  URL.revokeObjectURL(link.href);
  ajaxStatus.textContent = "Downloaded updated notes.txt.";
}

// form submit event adds a new task
taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const titleInput = document.getElementById("task-title");
  const minsInput = document.getElementById("task-minutes");

  addTask(titleInput.value.trim(), minsInput.value);
  titleInput.value = "";
});

// filter button click events update the active state and list
filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    filterButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

document.getElementById("load-btn").addEventListener("click", loadNotesFromFile);
document.getElementById("save-btn").addEventListener("click", saveNotesLocally);
document.getElementById("download-btn").addEventListener("click", downloadNotesFile);

// initialize page on load
renderTasks();
const savedNotes = localStorage.getItem("focusflow_notes");
if (savedNotes !== null) {
  notesArea.value = savedNotes;
  ajaxStatus.textContent = "Restored saved notes (click 'Load notes.txt' to reload original file).";
} else {
  loadNotesFromFile();
}
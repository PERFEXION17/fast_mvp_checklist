const STORAGE_KEY = "ms4l_fast_mvp_progress_v1";

function updateProgress() {
  const boxes = Array.from(document.querySelectorAll(".task-checkbox"));
  const total = boxes.length;
  const checked = boxes.filter((b) => b.checked).length;
  const pct = total ? Math.round((checked / total) * 100) : 0;
  document.getElementById("progress-pct").textContent = pct + "%";
  document.getElementById("bar-fill").style.width = pct + "%";
}

function saveState() {
  const checks = {};
  document
    .querySelectorAll(".task-checkbox")
    .forEach((cb) => (checks[cb.id] = cb.checked));
  const notes = {};
  document
    .querySelectorAll(".section-notes")
    .forEach((ta) => (notes[ta.id] = ta.value));
  const payload = { checks, notes, updated: new Date().toISOString() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return;
  try {
    const data = JSON.parse(raw);
    if (data.checks) {
      Object.keys(data.checks).forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.checked = !!data.checks[id];
      });
    }
    if (data.notes) {
      Object.keys(data.notes).forEach((id) => {
        const ta = document.getElementById(id);
        if (ta) ta.value = data.notes[id];
      });
    }
  } catch (e) {
    console.warn("Could not load state", e);
  }
  updateProgress();
}

// Save on changes
document.addEventListener("change", (e) => {
  if (e.target.classList && e.target.classList.contains("task-checkbox")) {
    saveState();
    updateProgress();
  }
});
document.addEventListener("input", (e) => {
  if (e.target.classList && e.target.classList.contains("section-notes"))
    saveState();
});

// Toolbar buttons
document.getElementById("check-all").addEventListener("click", () => {
  document
    .querySelectorAll(".task-checkbox")
    .forEach((cb) => (cb.checked = true));
  saveState();
  updateProgress();
});
document.getElementById("uncheck-all").addEventListener("click", () => {
  document
    .querySelectorAll(".task-checkbox")
    .forEach((cb) => (cb.checked = false));
  saveState();
  updateProgress();
});
document.getElementById("reset").addEventListener("click", () => {
  if (!confirm("Reset all progress? This cannot be undone.")) return;
  localStorage.removeItem(STORAGE_KEY);
  document
    .querySelectorAll(".task-checkbox")
    .forEach((cb) => (cb.checked = false));
  document.querySelectorAll(".section-notes").forEach((ta) => (ta.value = ""));
  updateProgress();
});

document.getElementById("export").addEventListener("click", () => {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return alert("No saved progress to export.");
  const blob = new Blob([raw], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "ms4l_fast_mvp_progress.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

// initial load
loadState();

// for accessibility: allow space toggling for focused labels
document.addEventListener("keydown", (e) => {
  if (
    e.key === " " &&
    document.activeElement &&
    document.activeElement.tagName === "LABEL"
  ) {
    const forId = document.activeElement.getAttribute("for");
    if (forId) {
      const cb = document.getElementById(forId);
      cb.checked = !cb.checked;
      saveState();
      updateProgress();
      e.preventDefault();
    }
  }
});
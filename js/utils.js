/* ===== UTILITIES ===== */
function getLS(key, def) {
  try {
    const val = localStorage.getItem(key);
    if (!val) return def;
    return JSON.parse(val);
  } catch { return def; }
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function showToast(text, onUndo) {
  const t = document.createElement("div");
  t.className = "toast";
  t.innerHTML = `${text}<span>Undo</span>`;
  t.querySelector("span").onclick = () => { onUndo(); t.remove(); };
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add("show"));
  setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 300); }, 3000);
}

function bindEnter(id, action) {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); action(); } });
}

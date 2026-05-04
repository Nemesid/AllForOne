/* ===== CARDS: LeetCode + GFG ===== */

const MAX = 10;
let lastCleared = null;

/* --- IndexedDB Backup Layer --- */
const DB_NAME = 'AllForOneDB';
const DB_VERSION = 1;
const DB_STORE = 'cardHistory';

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(DB_STORE)) {
        db.createObjectStore(DB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(key, value) {
  try {
    const db = await openDB();
    const tx = db.transaction(DB_STORE, 'readwrite');
    tx.objectStore(DB_STORE).put(value, key);
  } catch (e) { console.warn('[IDB] Write failed:', e); }
}

async function idbGet(key) {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(DB_STORE, 'readonly');
      const req = tx.objectStore(DB_STORE).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    });
  } catch (e) { return null; }
}

async function idbDelete(key) {
  try {
    const db = await openDB();
    const tx = db.transaction(DB_STORE, 'readwrite');
    tx.objectStore(DB_STORE).delete(key);
  } catch (e) { console.warn('[IDB] Delete failed:', e); }
}

/* --- Card Functions --- */

function openLC() {
  const q = document.getElementById("lcNum").value
    ? `${document.getElementById("lcNum").value} leetcode problem`
    : document.getElementById("lcName").value
      ? `${document.getElementById("lcName").value} leetcode problem`
      : "";
  if (!q) return;

  logStat("lc");
  save("lc", q);
  render("lc", "lcRecent", s => s.replace(" leetcode problem", ""));
  window.open(`https://www.google.com/search?q=${encodeURIComponent(q)}&btnI=1`);
}

function openGFG() {
  const val = document.getElementById("gfgInput").value;
  if (!val) return;

  logStat("gfg");
  save("gfg", val);
  render("gfg", "gfgRecent");
  window.open(`https://www.google.com/search?q=${encodeURIComponent(val + " site:geeksforgeeks.org")}&btnI=1`);
}

function save(k, v) {
  let a = JSON.parse(localStorage.getItem(k) || "[]");
  a = a.filter(x => x !== v);
  a.unshift(v);
  if (a.length > MAX) a.pop();
  localStorage.setItem(k, JSON.stringify(a));
  // Backup to IndexedDB
  idbSet(k, a);
}

function render(k, id, map = x => x) {
  const box = document.getElementById(id);
  if (!box) return;
  box.innerHTML = "";
  const items = JSON.parse(localStorage.getItem(k) || "[]");
  items.forEach(v => {
    const d = document.createElement("div");
    d.className = "recent-item";
    d.textContent = map(v);
    d.onclick = () => window.open(`https://www.google.com/search?q=${encodeURIComponent(v)}&btnI=1`);
    box.appendChild(d);
  });
}

function clearHistory(key, boxId) {
  const data = localStorage.getItem(key);
  if (!data) return;

  lastCleared = { key, data };
  localStorage.removeItem(key);
  idbDelete(key);

  const box = document.getElementById(boxId);
  box.innerHTML = "";
  box.classList.add("shake");

  setTimeout(() => box.classList.remove("shake"), 300);

  showToast("History cleared", () => {
    localStorage.setItem(lastCleared.key, lastCleared.data);
    idbSet(lastCleared.key, JSON.parse(lastCleared.data));
    render(lastCleared.key, boxId,
      lastCleared.key === "lc"
        ? s => s.replace(" leetcode problem", "")
        : undefined
    );
  });
}

/**
 * Recover card history from IndexedDB if localStorage lost it.
 * Called from init.js on page load.
 */
async function initCardHistory() {
  for (const { key, id, map } of [
    { key: 'lc', id: 'lcRecent', map: s => s.replace(' leetcode problem', '') },
    { key: 'gfg', id: 'gfgRecent', map: x => x }
  ]) {
    const lsData = localStorage.getItem(key);
    if (!lsData || lsData === '[]') {
      // Try to recover from IndexedDB
      const idbData = await idbGet(key);
      if (idbData && idbData.length > 0) {
        console.log(`[Recovery] Restored ${key} history from IndexedDB (${idbData.length} items)`);
        localStorage.setItem(key, JSON.stringify(idbData));
      }
    }
    render(key, id, map);
  }
}


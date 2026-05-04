/* ===== POCKET LOGIC (INDEXEDDB) ===== */

const POCKET_DB_NAME = "PocketDB";
const POCKET_DB_VERSION = 1;
const POCKET_STORE_NAME = "documents";

let db;
let currentPocketFile = null;

// Initialize IndexedDB
function initPocketDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(POCKET_DB_NAME, POCKET_DB_VERSION);

    request.onerror = (event) => {
      console.error("IndexedDB error:", event.target.error);
      reject("Error opening DB");
    };

    request.onsuccess = (event) => {
      db = event.target.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      db = event.target.result;
      if (!db.objectStoreNames.contains(POCKET_STORE_NAME)) {
        db.createObjectStore(POCKET_STORE_NAME, { keyPath: "id", autoIncrement: true });
      }
    };
  });
}

// Call init on load
initPocketDB().catch(console.error);

// Handle file selection
function handlePocketFileSelect(event) {
  const file = event.target.files[0];
  if (!file) return;

  document.getElementById("pocketFileName").textContent = file.name;

  const reader = new FileReader();
  reader.onload = (e) => {
    currentPocketFile = {
      data: e.target.result,
      type: file.type,
      originalName: file.name
    };
  };
  reader.readAsDataURL(file);
}

// Save document to Pocket
function saveToPocket() {
  const nameInput = document.getElementById("pocketDocName");
  const catInput = document.getElementById("pocketDocCategory");
  
  const name = nameInput.value.trim();
  const category = catInput.value.trim() || "Uncategorized";

  if (!name) {
    alert("Please provide a document name.");
    return;
  }
  if (!currentPocketFile) {
    alert("Please select a file to upload.");
    return;
  }

  const doc = {
    name,
    category,
    data: currentPocketFile.data,
    type: currentPocketFile.type,
    timestamp: Date.now()
  };

  const transaction = db.transaction([POCKET_STORE_NAME], "readwrite");
  const store = transaction.objectStore(POCKET_STORE_NAME);
  const request = store.add(doc);

  request.onsuccess = () => {
    alert("Document saved to Pocket!");
    // Reset form
    nameInput.value = "";
    catInput.value = "";
    document.getElementById("pocketFileInput").value = "";
    document.getElementById("pocketFileName").textContent = "No file selected";
    currentPocketFile = null;
  };

  request.onerror = () => {
    alert("Error saving document. It might be too large.");
  };
}

// Open Gallery
function openPocketGallery() {
  document.getElementById("pocketGalleryModal").classList.add("show");
  populatePocketCategoryFilter();
  renderPocketGallery();
}

function closePocketGallery() {
  document.getElementById("pocketGalleryModal").classList.remove("show");
}

// Populate Categories in Select
function populatePocketCategoryFilter() {
  const transaction = db.transaction([POCKET_STORE_NAME], "readonly");
  const store = transaction.objectStore(POCKET_STORE_NAME);
  const request = store.getAll();

  request.onsuccess = () => {
    const docs = request.result;
    const categories = new Set(docs.map(d => d.category));
    const select = document.getElementById("pocketCategoryFilter");
    
    select.innerHTML = '<option value="all">All Categories</option>';
    categories.forEach(cat => {
      const option = document.createElement("option");
      option.value = cat;
      option.textContent = cat;
      select.appendChild(option);
    });
  };
}

// Render Gallery
function renderPocketGallery() {
  const searchQuery = document.getElementById("pocketSearch").value.toLowerCase();
  const catFilter = document.getElementById("pocketCategoryFilter").value;
  const grid = document.getElementById("pocketGalleryGrid");

  grid.innerHTML = "";

  const transaction = db.transaction([POCKET_STORE_NAME], "readonly");
  const store = transaction.objectStore(POCKET_STORE_NAME);
  const request = store.getAll();

  request.onsuccess = () => {
    const docs = request.result;

    const filteredDocs = docs.filter(doc => {
      const matchesSearch = doc.name.toLowerCase().includes(searchQuery);
      const matchesCat = catFilter === "all" || doc.category === catFilter;
      return matchesSearch && matchesCat;
    });

    if (filteredDocs.length === 0) {
      grid.innerHTML = "<p style='color: #94a3b8; grid-column: 1/-1; text-align: center;'>No documents found.</p>";
      return;
    }

    filteredDocs.forEach(doc => {
      const item = document.createElement("div");
      item.className = "pocket-item";
      
      const isImage = doc.type.startsWith("image/");
      const icon = isImage ? "🖼️" : "📄";

      item.innerHTML = `
        <div class="pocket-item-icon" onclick="viewPocketDoc(${doc.id})">${icon}</div>
        <div class="pocket-item-name" title="${doc.name}">${doc.name}</div>
        <div class="pocket-item-cat">${doc.category}</div>
        <div class="pocket-item-actions">
          <button class="pocket-btn-sm" onclick="viewPocketDoc(${doc.id})">View</button>
          <button class="pocket-btn-sm delete" onclick="deletePocketDoc(${doc.id}, event)">Delete</button>
        </div>
      `;
      grid.appendChild(item);
    });
  };
}

// View Document
function viewPocketDoc(id) {
  const transaction = db.transaction([POCKET_STORE_NAME], "readonly");
  const store = transaction.objectStore(POCKET_STORE_NAME);
  const request = store.get(id);

  request.onsuccess = () => {
    const doc = request.result;
    if (!doc) return;

    const viewer = document.getElementById("pocketViewerModal");
    const container = document.getElementById("pocketViewerContainer");
    const title = document.getElementById("pocketViewerTitle");

    title.textContent = doc.name;
    container.innerHTML = "";

    if (doc.type.startsWith("image/")) {
      const img = document.createElement("img");
      img.src = doc.data;
      container.appendChild(img);
    } else if (doc.type === "application/pdf") {
      const iframe = document.createElement("iframe");
      iframe.src = doc.data;
      container.appendChild(iframe);
    } else {
      container.innerHTML = "<p style='color: white;'>Preview not supported for this file type.</p>";
    }

    viewer.classList.add("show");
  };
}

function closePocketViewer() {
  document.getElementById("pocketViewerModal").classList.remove("show");
  document.getElementById("pocketViewerContainer").innerHTML = ""; // free memory
}

// Delete Document
function deletePocketDoc(id, event) {
  event.stopPropagation();
  if (!confirm("Are you sure you want to delete this document?")) return;

  const transaction = db.transaction([POCKET_STORE_NAME], "readwrite");
  const store = transaction.objectStore(POCKET_STORE_NAME);
  const request = store.delete(id);

  request.onsuccess = () => {
    renderPocketGallery();
  };
}

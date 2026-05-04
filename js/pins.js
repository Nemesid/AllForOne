/* ===== PINNED BAR ===== */

function addPin() {
  const title = document.getElementById("pinTitle").value.trim() || "Untitled";
  let url = document.getElementById("pinInput").value.trim();
  let category = document.getElementById("pinCategory").value.trim() || "General";
  
  if (!url) return;
  if (!url.startsWith("http")) url = "https://" + url;

  const pins = JSON.parse(localStorage.getItem("pins") || "[]");
  pins.unshift({ title, url, category });
  localStorage.setItem("pins", JSON.stringify(pins));
  
  document.getElementById("pinTitle").value = "";
  document.getElementById("pinInput").value = "";
  document.getElementById("pinCategory").value = "";
  
  populateCategoryFilter();
  renderPins();
}

function detectLinkMeta(url) {
  if (!url) return { type: "Link" };
  const lowerUrl = url.toLowerCase();
  
  if (lowerUrl.includes("youtube.com") || lowerUrl.includes("youtu.be")) {
    return { type: "YouTube" };
  }
  if (lowerUrl.includes("leetcode.com")) {
    return { type: "LeetCode" };
  }
  if (lowerUrl.includes("geeksforgeeks.org")) {
    return { type: "GFG" };
  }
  if (lowerUrl.includes("github.com")) {
    return { type: "GitHub" };
  }
  if (lowerUrl.includes("docs.google.com/document") || lowerUrl.endsWith(".doc") || lowerUrl.endsWith(".docx")) {
    return { type: "Doc" };
  }
  if (lowerUrl.includes("docs.google.com/spreadsheets") || lowerUrl.endsWith(".xls") || lowerUrl.endsWith(".xlsx") || lowerUrl.includes(".csv")) {
    return { type: "Sheet" };
  }
  if (lowerUrl.includes("docs.google.com/presentation") || lowerUrl.endsWith(".ppt") || lowerUrl.endsWith(".pptx")) {
    return { type: "Slide" };
  }
  if (lowerUrl.endsWith(".pdf") || lowerUrl.includes(".pdf?")) {
    return { type: "PDF" };
  }
  if (lowerUrl.match(/\.(jpeg|jpg|gif|png|svg|webp)(\?.*)?$/)) {
    return { type: "Image" };
  }
  if (lowerUrl.includes("medium.com") || lowerUrl.includes("dev.to") || lowerUrl.includes("hashnode.com")) {
    return { type: "Article" };
  }
  if (lowerUrl.includes("wikipedia.org")) {
    return { type: "Wikipedia" };
  }
  
  return { type: "Link" };
}

function getThumbnail(meta, url) {
  if (!url) return "https://images.unsplash.com/photo-1618042164219-62c820f10723?auto=format&fit=crop&w=400&q=80";
  
  if (meta.type === "YouTube") {
    const idMatch =
      url.match(/v=([^&]+)/) ||
      url.match(/youtu\.be\/([^?]+)/);

    if (idMatch) {
      return `https://img.youtube.com/vi/${idMatch[1]}/hqdefault.jpg`;
    }
    // Generic YouTube Logo for channels/playlists
    return "https://upload.wikimedia.org/wikipedia/commons/4/42/YouTube_icon_%282013-2017%29.png";
  }
  if (meta.type === "LeetCode") {
    return "https://leetcode.com/static/images/LeetCode_logo_rvs.png";
  }
  if (meta.type === "GFG") {
    return "https://media.geeksforgeeks.org/gfg-gg-logo.svg";
  }
  if (meta.type === "GitHub") {
    // Attempt to extract username/repo for OpenGraph image
    const parts = url.split("github.com/");
    if (parts.length > 1) {
      const repoPath = parts[1].split("/").slice(0, 2).join("/");
      if (repoPath) return `https://opengraph.githubassets.com/1/${repoPath}`;
    }
    return "https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png";
  }
  if (meta.type === "Doc") {
    return "https://upload.wikimedia.org/wikipedia/commons/0/01/Google_Docs_logo_%282014-2020%29.svg";
  }
  if (meta.type === "Sheet") {
    return "https://upload.wikimedia.org/wikipedia/commons/3/30/Google_Sheets_logo_%282014-2020%29.svg";
  }
  if (meta.type === "Slide") {
    return "https://upload.wikimedia.org/wikipedia/commons/1/16/Google_Slides_logo_%282014-2020%29.svg";
  }
  if (meta.type === "PDF") {
    return "https://upload.wikimedia.org/wikipedia/commons/8/87/PDF_file_icon.svg";
  }
  if (meta.type === "Image") {
    return url;
  }
  if (meta.type === "Article") {
    return "https://cdn-icons-png.flaticon.com/512/330/330731.png"; // generic article icon
  }
  if (meta.type === "Wikipedia") {
    return "https://upload.wikimedia.org/wikipedia/en/8/80/Wikipedia-logo-v2.svg";
  }

  // Cool abstract link default instead of blank
  return "https://images.unsplash.com/photo-1618042164219-62c820f10723?auto=format&fit=crop&w=400&q=80";
}

function populateCategoryFilter() {
  const pins = JSON.parse(localStorage.getItem("pins") || "[]");
  const datalist = document.getElementById("categorySuggestions");
  
  const categories = new Set();
  pins.forEach(p => categories.add(p.category || "General"));
  
  let datalistHtml = "";
  Array.from(categories).sort().forEach(c => {
    datalistHtml += `<option value="${c}"></option>`;
  });
  
  if (datalist) datalist.innerHTML = datalistHtml;
}

function renderPins() {
  const pinList = document.getElementById("pinList");
  pinList.innerHTML = "";
  
  const pins = JSON.parse(localStorage.getItem("pins") || "[]");
  
  pins.forEach((p, i) => {
    const cat = p.category || "General";

    const d = document.createElement("div");
    d.className = "pin";
    const meta = detectLinkMeta(p.url);
    const thumb = getThumbnail(meta, p.url);

    d.innerHTML = `
      <div class="pin-thumb ${thumb ? "" : "no-thumb"}"
          style="${thumb ? `background-image:url('${thumb}')` : ""}">
      </div>

      <div class="pin-body">
        <div class="pin-title">${p.title}</div>
        <div class="pin-type">${meta.type} &bull; ${cat}</div>

        <div class="pin-actions">
          <span class="pin-edit">✏️</span>
          <span class="pin-remove">✕</span>
        </div>

        <div class="pin-url hidden">${p.url}</div>
        <div class="pin-category-edit hidden">${cat}</div>
      </div>
    `;

    const editBtn = d.querySelector(".pin-edit");
    const removeBtn = d.querySelector(".pin-remove");

    if (editBtn) {
      editBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        startEditPin(e, i);
      });
    }

    if (removeBtn) {
      removeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        removePin(i);
      });
    }

    d.onclick = (e) => {
      if (d.classList.contains("editing")) return;
      window.open(p.url);
    };

    pinList.appendChild(d);
  });
}

function removePin(i) {
  const pins = JSON.parse(localStorage.getItem("pins") || "[]");
  pins.splice(i, 1);
  localStorage.setItem("pins", JSON.stringify(pins));
  populateCategoryFilter();
  renderPins();
}

function startEditPin(e, index) {
  e.stopPropagation();

  const pin = e.target.closest(".pin");
  if (!pin) return;

  pin.classList.add("editing");

  const titleEl = pin.querySelector(".pin-title");
  const urlEl = pin.querySelector(".pin-url");
  const catEl = pin.querySelector(".pin-category-edit");
  
  if (urlEl) urlEl.classList.remove("hidden");
  if (catEl) catEl.classList.remove("hidden");

  const oldTitle = titleEl ? titleEl.textContent : "";
  const oldUrl = urlEl ? urlEl.textContent : "";
  const oldCat = catEl ? catEl.textContent : "";

  if (titleEl) titleEl.contentEditable = true;
  if (urlEl) urlEl.contentEditable = true;
  if (catEl) catEl.contentEditable = true;

  if (titleEl) titleEl.focus();

  function savePinEdit() {
    const pins = JSON.parse(localStorage.getItem("pins") || "[]");

    pins[index] = {
      title: (titleEl ? titleEl.textContent.trim() : "") || oldTitle,
      url: (urlEl ? urlEl.textContent.trim() : "") || oldUrl,
      category: (catEl ? catEl.textContent.trim() : "") || oldCat
    };

    localStorage.setItem("pins", JSON.stringify(pins));
    populateCategoryFilter();
    
    // Check if we are searching, if so update search
    const query = document.getElementById("pinSearch").value;
    if (query.trim()) {
      searchPins(query);
    } else {
      renderPins();
    }
    
    cleanup();
  }

  function cancel() {
    if (titleEl) titleEl.textContent = oldTitle;
    if (urlEl) urlEl.textContent = oldUrl;
    if (catEl) catEl.textContent = oldCat;
    cleanup();
  }

  function cleanup() {
    if (titleEl) titleEl.contentEditable = false;
    if (urlEl) urlEl.contentEditable = false;
    if (catEl) catEl.contentEditable = false;
    pin.classList.remove("editing");
    if (urlEl) urlEl.classList.add("hidden");
    if (catEl) catEl.classList.add("hidden");
    document.removeEventListener("keydown", keyHandler);
  }

  function keyHandler(ev) {
    if (ev.key === "Enter") {
      ev.preventDefault();
      savePinEdit();
    }
    if (ev.key === "Escape") {
      ev.preventDefault();
      cancel();
    }
  }

  document.addEventListener("keydown", keyHandler);

  setTimeout(() => {
    document.addEventListener("click", function outsideClick(ev) {
      if (!pin.contains(ev.target)) {
        savePinEdit();
        document.removeEventListener("click", outsideClick);
      }
    });
  }, 0);
}

function searchPins(query) {
  let pins = JSON.parse(localStorage.getItem("pins") || "[]");

  if (!query || !query.trim()) {
    // If no text query, just render the filtered list directly without ranking
    renderPinsFromList(pins, "");
    return;
  }

  const q = query.toLowerCase();

  const ranked = pins
    .map((p, originalIndex) => ({
      ...p,
      originalIndex,
      _score: fuzzyScore(p.title, q)
    }))
    .filter(p => p._score !== Infinity)
    .sort((a, b) => a._score - b._score);

  renderPinsFromList(ranked, q);
}

function fuzzyScore(text, query) {
  text = text.toLowerCase();
  query = query.toLowerCase();

  if (text === query) return 0;
  if (text.startsWith(query)) return 1;
  if (text.includes(query)) return 2;

  let ti = 0;
  let score = 3;

  for (let qi = 0; qi < query.length; qi++) {
    const ch = query[qi];
    const found = text.indexOf(ch, ti);
    if (found === -1) return Infinity;
    score += found - ti;
    ti = found + 1;
  }

  score += text.length * 0.01;

  return score;
}

function renderPinsFromList(list, query = "") {
  const pinList = document.getElementById("pinList");
  pinList.innerHTML = "";

  list.forEach(p => {
    const d = document.createElement("div");
    d.className = "pin";

    const meta = detectLinkMeta(p.url);
    const thumb = getThumbnail(meta, p.url);
    const cat = p.category || "General";

    let titleHTML = p.title;

    if (query) {
      let qi = 0;
      titleHTML = "";

      for (const ch of p.title) {
        if (
          qi < query.length &&
          ch.toLowerCase() === query[qi].toLowerCase()
        ) {
          titleHTML += `<mark>${ch}</mark>`;
          qi++;
        } else {
          titleHTML += ch;
        }
      }
    }

    d.innerHTML = `
      <div class="pin-thumb ${thumb ? "" : "no-thumb"}"
          style="${thumb ? `background-image:url('${thumb}')` : ""}">
      </div>

      <div class="pin-body">
        <div class="pin-title">${titleHTML}</div>
        <div class="pin-type">${meta.type} &bull; ${cat}</div>

        <div class="pin-actions">
          <span class="pin-edit">✏️</span>
          <span class="pin-remove">✕</span>
        </div>

        <div class="pin-url hidden">${p.url}</div>
        <div class="pin-category-edit hidden">${cat}</div>
      </div>
    `;

    const editBtn = d.querySelector(".pin-edit");
    const removeBtn = d.querySelector(".pin-remove");

    if (editBtn) {
      editBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        // Fallback to searching original list if originalIndex is missing
        const idx = p.originalIndex !== undefined ? p.originalIndex : JSON.parse(localStorage.getItem("pins") || "[]").findIndex(x => x.url === p.url);
        if (idx !== -1) startEditPin(e, idx);
      });
    }

    if (removeBtn) {
      removeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const idx = p.originalIndex !== undefined ? p.originalIndex : JSON.parse(localStorage.getItem("pins") || "[]").findIndex(x => x.url === p.url);
        if (idx !== -1) removePin(idx);
      });
    }

    d.onclick = (e) => {
      if (d.classList.contains("editing")) return;
      window.open(p.url);
    };
    pinList.appendChild(d);
  });
}

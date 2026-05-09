/* ===== STUDY TRACKER ===== */

const STUDY_DEFAULT = {
  CPP: ["Pointers", "STL", "OOP"],
  OS: ["Processes", "Threads", "Deadlock"],
  DBMS: ["Indexes", "Joins", "Normalization"],
  LLD: ["SOLID", "Patterns"],
  HLD: ["Scalability", "Caching"]
};

let studyData = getLS("studyData", STUDY_DEFAULT);
let studyProgress = getLS("studyProgress", {});
let studyUIState = getLS("studyUIState", {});

const studyPanel = document.getElementById("studyPanel");
const studySettingsPanel = document.getElementById("studySettingsPanel");
const studySettingsList = document.getElementById("studySettingsList");

function renderStudyPanel() {
  studyPanel.innerHTML = "";

  Object.entries(studyData).forEach(([cat, topics]) => {
    const doneAll = topics.every(t => studyProgress[cat]?.includes(t));
    const open = studyUIState[cat] ?? false;

    const box = document.createElement("div");
    box.className =
      "study-category" +
      (open ? "" : " collapsed") +
      (doneAll ? " done" : "");

    const doneCount = (studyProgress[cat] || []).length;
    const totalCount = topics.length;
    const percent = totalCount
      ? Math.round((doneCount / totalCount) * 100)
      : 0;

    box.innerHTML = `
      <div class="study-cat-header" onclick="toggleCategory(this)">
        <div class="study-cat-left">
          <span class="study-arrow">▶</span>
          <span class="study-cat-title">${cat}</span>
        </div>
      </div>

      <div class="study-progress">
        <div class="study-progress-track">
          <div class="study-progress-fill" style="width:${percent}%"></div>
        </div>
        <div class="study-progress-text">
          <span>${doneCount} / ${totalCount} done</span>
          <span>${percent}%</span>
        </div>
      </div>

      <div class="study-topics"></div>
    `;

    const topicsBox = box.querySelector(".study-topics");

    topics.forEach(t => {
      const done = studyProgress[cat]?.includes(t);
      topicsBox.innerHTML += `
        <div class="study-topic">
          <span>${t}</span>
          <div class="study-radio ${done ? "active" : ""}"
            onclick="toggleStudyTopic('${cat}','${t}')"></div>
        </div>`;
    });

    studyPanel.appendChild(box);
  });
}

function toggleCategory(el) {
  const box = el.parentElement;
  const cat = box.querySelector(".study-cat-title").textContent;
  box.classList.toggle("collapsed");
  studyUIState[cat] = !box.classList.contains("collapsed");
  localStorage.setItem("studyUIState", JSON.stringify(studyUIState));
}

function toggleStudyTopic(cat, topic) {
  studyProgress[cat] ??= [];

  const i = studyProgress[cat].indexOf(topic);
  i >= 0
    ? studyProgress[cat].splice(i, 1)
    : studyProgress[cat].push(topic);

  normalizeStudyState();
  localStorage.setItem("studyProgress", JSON.stringify(studyProgress));
  renderStudyPanel();
}

function normalizeStudyState() {
  Object.keys(studyUIState).forEach(cat => {
    if (!studyData[cat]) delete studyUIState[cat];
  });

  Object.keys(studyProgress).forEach(cat => {
    if (!studyData[cat]) {
      delete studyProgress[cat];
    } else {
      studyProgress[cat] = studyProgress[cat].filter(t =>
        studyData[cat].includes(t)
      );
    }
  });
}

function renderStudySettings() {
  studySettingsList.innerHTML = "";

  Object.entries(studyData).forEach(([cat, topics]) => {
    const box = document.createElement("div");
    box.className = "study-setting-category";

    box.innerHTML = `
      <div class="study-setting-header">
        <span class="study-cat-name" contenteditable
          onblur="renameCategorySafe(event, '${cat}')">${cat}</span>
        <div>
          <span class="add-topic" title="Add topic" onclick="showAddTopicInput('${cat}')">＋</span>
          <span class="study-delete" onclick="deleteCategorySafe(event, '${cat}')">🗑</span>
        </div>
      </div>

      <div class="study-setting-topics">
        ${topics.length === 0
          ? `<div class="study-empty">No topics yet</div>`
          : topics.map(t => `
          <div class="study-setting-topic">
            <span contenteditable
              onblur="renameTopicSafe(event, '${cat}', '${t}')">${t}</span>
            <span class="study-delete"
              onclick="deleteTopicSafe(event, '${cat}', '${t}')">🗑</span>
          </div>
        `).join("")
        }
      </div>
    `;

    studySettingsList.appendChild(box);
  });
}

function saveStudy() {
  normalizeStudyState();

  localStorage.setItem("studyData", JSON.stringify(studyData));
  localStorage.setItem("studyProgress", JSON.stringify(studyProgress));
  localStorage.setItem("studyUIState", JSON.stringify(studyUIState));

  renderStudyPanel();
  renderStudySettings();
}

function addStudyCategory() {
  const input = document.getElementById("newCategoryInput");
  const name = input.value.trim();
  if (!name || studyData[name]) return;

  studyData[name] = [];
  studyUIState[name] = true;
  input.value = "";
  saveStudy();
}

function deleteCategorySafe(e, cat) {
  e.stopPropagation();
  if (!confirm(`Delete category "${cat}"?`)) return;
  delete studyData[cat];
  delete studyProgress[cat];
  delete studyUIState[cat];
  saveStudy();
}

function deleteTopicSafe(e, cat, topic) {
  e.stopPropagation();
  if (!confirm(`Delete topic "${topic}"?`)) return;
  const i = studyData[cat].indexOf(topic);
  if (i >= 0) studyData[cat].splice(i, 1);
  studyProgress[cat] = (studyProgress[cat] || []).filter(t => t !== topic);
  saveStudy();
}

function renameCategorySafe(e, oldName) {
  const newName = e.target.textContent.trim();
  if (!newName || newName === oldName) return;

  studyData[newName] = studyData[oldName];
  delete studyData[oldName];

  if (studyProgress[oldName]) {
    studyProgress[newName] = studyProgress[oldName];
    delete studyProgress[oldName];
  }

  studyUIState[newName] = studyUIState[oldName] ?? true;
  delete studyUIState[oldName];

  saveStudy();
}

function renameTopicSafe(e, cat, oldT) {
  const newT = e.target.textContent.trim();
  if (!newT || newT === oldT) return;

  const i = studyData[cat].indexOf(oldT);
  if (i >= 0) studyData[cat][i] = newT;

  if (studyProgress[cat]) {
    studyProgress[cat] = studyProgress[cat].map(t =>
      t === oldT ? newT : t
    );
  }

  saveStudy();
}

function showAddTopicInput(cat) {
  const wrapper = document.createElement("div");
  wrapper.className = "study-add-topic-row";

  const input = document.createElement("input");
  input.placeholder = "New topic";
  input.className = "study-add-topic-input";

  const plus = document.createElement("span");
  plus.className = "study-add-topic-plus";
  plus.textContent = "＋";

  function commit() {
    if (!input.value.trim()) return;
    studyData[cat].push(input.value.trim());
    saveStudy();
  }

  plus.onclick = commit;

  input.onkeydown = e => {
    if (e.key === "Enter") commit();
    if (e.key === "Escape") wrapper.remove();
  };

  input.onblur = () => {
    setTimeout(() => wrapper.remove(), 150);
  };

  wrapper.appendChild(input);
  wrapper.appendChild(plus);

  const box = [...studySettingsList.children]
    .find(b =>
      b.querySelector(".study-cat-name")?.textContent.trim() === cat
    );

  if (!box) return;

  box.querySelector(".study-setting-topics").appendChild(wrapper);
  input.focus();
}

function toggleStudySettings() {
  const isSettingsHidden = studySettingsPanel.classList.toggle("hidden");
  
  // COMPLETELY CHANGE: Hide studyPanel when settings are shown
  if (!isSettingsHidden) {
    studyPanel.classList.add("hidden");
    renderStudySettings();
  } else {
    studyPanel.classList.remove("hidden");
  }
}

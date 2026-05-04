/* ===== INIT ===== */

// Render all modules immediately (scripts are at the bottom of body)
renderStudyPanel();
renderActivityMeta();
populateCategoryFilter();
renderPins();

// Recover card history from IndexedDB if localStorage lost it, then render
initCardHistory();
updateDashboard();

// Dashboard radio filters
document.querySelectorAll("input[name=dashRange]")
  .forEach(r => r.onchange = updateDashboard);

// Enter key bindings
bindEnter("lcNum", openLC);
bindEnter("lcName", openLC);
bindEnter("gfgInput", openGFG);
bindEnter("pinInput", addPin);
bindEnter("newCategoryInput", addStudyCategory);


// Activity toggle
const activityToggle = document.getElementById("activityToggle");
const activityExpand = document.getElementById("activityExpand");
let activityOpen = false;

if (activityToggle && activityExpand) {
  activityToggle.onclick = () => {
    activityOpen = !activityOpen;
    activityExpand.classList.toggle("hidden", !activityOpen);
    activityToggle.textContent = activityOpen
      ? "▴ Hide trend"
      : "▾ Show trend";

    if (activityOpen) renderActivityChart();
  };
}

// Activity chart tooltip
const activityChart = document.getElementById("activityChart");
if (activityChart) {
  activityChart.addEventListener("mousemove", e => {
    const rect = activityChart.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const idx = Math.round(
      (x / rect.width) * (ACTIVITY_RANGE - 1)
    );

    const data = getDailyTotals(ACTIVITY_RANGE)[idx];
    if (!data) return;

    tooltip.innerHTML = `
      ${data.date}<br>
      Problems: ${data.problems}<br>
      Topics: ${data.topics}
    `;

    tooltip.style.left = e.clientX + 10 + "px";
    tooltip.style.top = e.clientY + 10 + "px";
    tooltip.style.opacity = 1;
  });

  activityChart.addEventListener("mouseleave", () => {
    tooltip.style.opacity = 0;
  });
}

// Pin search escape
const pinSearch = document.getElementById("pinSearch");
if (pinSearch) {
  pinSearch.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      pinSearch.value = "";
      renderPins();
    }
  });
}

// C++ MCQ progress display
updateCppMcqProgress();

function updateCppMcqProgress() {
  try {
    const state = JSON.parse(localStorage.getItem("cpp_mcq_state"));
    if (state && state.answers) {
      const el = document.getElementById("cppMcqProgress");
      if (el) {
        const answered = Object.keys(state.answers).length;
        // Estimate total from last known count (~200)
        const total = state.totalQuestions || 200;
        el.textContent = Math.round((answered / total) * 100) + "%";
      }
    }
  } catch {}
}

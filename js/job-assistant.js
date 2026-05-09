/* ===== JOB ASSISTANT LOGIC ===== */

const API_BASE = "http://127.0.0.1:8000/api";
let currentResumeId = null;
let currentPrefs = null;
let cachedJobs = [];
let savedJobsList = [];

// Initialize
async function checkBackendStatus() {
  const statusDot = document.getElementById("apiStatusDot");
  const statusText = document.getElementById("apiStatusText");
  if (!statusDot) return;
  
  try {
    // Just try to fetch latest resume to check if backend is alive
    const res = await fetch(`${API_BASE}/resume/latest`);
    if (res.ok) {
      statusDot.className = "status-dot online";
      statusText.textContent = "Backend Online";
      
      const data = await res.json();
      if (data.success && data.data) {
        currentResumeId = data.data.id;
        renderParsedResume(data.data);
        await loadPreferences();
      }
    } else {
      throw new Error("Bad status");
    }
  } catch (err) {
    statusDot.className = "status-dot offline";
    statusText.textContent = "Backend Offline (Start Python server)";
    console.warn("Job Assistant Backend not reachable:", err);
  }
}

// Modal Management
function openJobAssistant() {
  document.getElementById("jobAssistantModal").classList.add("show");
  checkBackendStatus();
}

function closeJobAssistant() {
  document.getElementById("jobAssistantModal").classList.remove("show");
}

function switchJobTab(tabId) {
  // Update Tabs
  document.querySelectorAll(".job-tab").forEach(t => t.classList.remove("active"));
  document.querySelector(`[onclick="switchJobTab('${tabId}')"]`).classList.add("active");
  
  // Update Content
  document.querySelectorAll(".job-tab-content").forEach(c => c.classList.remove("active"));
  document.getElementById(tabId).classList.add("active");
  
  // Tab specific actions
  if (tabId === "tabJobs") {
    if (cachedJobs.length === 0 && currentResumeId && currentPrefs) {
      searchJobs();
    } else if (cachedJobs.length > 0) {
      renderJobs(cachedJobs);
    }
  } else if (tabId === "tabSaved") {
    loadSavedJobs();
  }
}

// Show/Hide Loader
function showJobLoader(text = "Processing...") {
  const loader = document.getElementById("jobLoader");
  document.getElementById("jobLoaderText").textContent = text;
  loader.classList.add("active");
}

function hideJobLoader() {
  document.getElementById("jobLoader").classList.remove("active");
}

// 1. Resume Upload
function triggerResumeUpload() {
  document.getElementById("resumeFileInput").click();
}

async function handleResumeFile(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  const ext = file.name.split('.').pop().toLowerCase();
  if (ext !== 'pdf' && ext !== 'docx') {
    showToast("Only PDF and DOCX files are supported.");
    return;
  }
  
  showJobLoader("Parsing Resume...");
  
  const formData = new FormData();
  formData.append("file", file);
  
  try {
    const res = await fetch(`${API_BASE}/resume/upload`, {
      method: "POST",
      body: formData
    });
    
    const data = await res.json();
    if (data.success) {
      currentResumeId = data.data.id;
      showToast("Resume parsed successfully!");
      renderParsedResume(data.data);
      switchJobTab("tabPrefs");
    } else {
      showToast("Error: " + data.message);
    }
  } catch (err) {
    showToast("Failed to connect to backend.");
    console.error(err);
  } finally {
    hideJobLoader();
  }
}

function renderParsedResume(data) {
  const container = document.getElementById("parsedResumeData");
  container.classList.remove("hidden");
  
  // Skills
  const skillsHtml = data.skills.map(s => `<span class="skill-chip">${s}</span>`).join('');
  document.getElementById("parsedSkills").innerHTML = skillsHtml || "None found";
  
  // Experience
  const expHtml = data.experience.map(e => `
    <div class="exp-item">
      <div class="exp-title">${e.title}</div>
      <div class="exp-duration">${e.duration} (${e.years} yrs)</div>
    </div>
  `).join('');
  document.getElementById("parsedExp").innerHTML = expHtml || "None found";
  document.getElementById("totalExpText").textContent = `Total: ~${data.total_years_exp} years`;
  
  // Education
  const eduHtml = data.education.map(e => `
    <div class="exp-item">
      <div class="exp-title">${e.degree}</div>
      <div class="exp-duration">${e.institution}</div>
    </div>
  `).join('');
  document.getElementById("parsedEdu").innerHTML = eduHtml || "None found";
}

// 2. Preferences
function addLocation() {
  const input = document.getElementById("prefNewLoc");
  const val = input.value.trim();
  if (!val) return;
  
  const container = document.getElementById("prefLocationsList");
  const chip = document.createElement("div");
  chip.className = "loc-chip";
  chip.innerHTML = `${val} <span onclick="this.parentElement.remove()">✕</span>`;
  container.appendChild(chip);
  
  input.value = "";
}

async function loadPreferences() {
  if (!currentResumeId) return;
  
  try {
    const res = await fetch(`${API_BASE}/preferences/${currentResumeId}`);
    const data = await res.json();
    
    if (data.success && data.data) {
      currentPrefs = data.data;
      document.getElementById("prefRole").value = currentPrefs.desired_role;
      document.getElementById("prefExp").value = currentPrefs.experience_level;
      document.getElementById("prefSalary").value = currentPrefs.salary_min;
      document.getElementById("prefMode").value = currentPrefs.work_mode;
      
      const locContainer = document.getElementById("prefLocationsList");
      locContainer.innerHTML = "";
      currentPrefs.locations.forEach(loc => {
        const chip = document.createElement("div");
        chip.className = "loc-chip";
        chip.innerHTML = `${loc} <span onclick="this.parentElement.remove()">✕</span>`;
        locContainer.appendChild(chip);
      });
    }
  } catch (err) {
    console.warn("Could not load preferences", err);
  }
}

async function savePreferences() {
  if (!currentResumeId) {
    showToast("Please upload a resume first.");
    switchJobTab("tabResume");
    return;
  }
  
  const role = document.getElementById("prefRole").value.trim();
  if (!role) {
    showToast("Desired Role is required.");
    return;
  }
  
  const locations = Array.from(document.getElementById("prefLocationsList").children)
                        .map(c => c.textContent.replace("✕", "").trim());
                        
  const prefs = {
    resume_id: currentResumeId,
    desired_role: role,
    locations: locations,
    experience_level: document.getElementById("prefExp").value,
    salary_min: parseInt(document.getElementById("prefSalary").value) || 0,
    salary_max: 0,
    work_mode: document.getElementById("prefMode").value
  };
  
  showJobLoader("Saving preferences...");
  
  try {
    const res = await fetch(`${API_BASE}/preferences`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(prefs)
    });
    
    const data = await res.json();
    if (data.success) {
      currentPrefs = prefs;
      showToast("Preferences saved!");
      switchJobTab("tabJobs");
    }
  } catch (err) {
    showToast("Failed to save preferences.");
  } finally {
    hideJobLoader();
  }
}

// 3. Job Search & Matching
async function searchJobs(forceRefresh = false) {
  if (!currentResumeId || !currentPrefs) {
    showToast("Resume and preferences required.");
    return;
  }
  
  showJobLoader(forceRefresh ? "Scraping fresh jobs..." : "Finding matched jobs...");
  
  try {
    const res = await fetch(`${API_BASE}/jobs/search`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resume_id: currentResumeId,
        use_cache: !forceRefresh
      })
    });
    
    const data = await res.json();
    if (data.success) {
      cachedJobs = data.data;
      document.getElementById("jobMatchCount").textContent = cachedJobs.length;
      document.getElementById("tabJobsBadge").textContent = cachedJobs.length;
      renderJobs(cachedJobs);
      showToast(`Found ${cachedJobs.length} matches`);
    } else {
      showToast("Error: " + data.message);
    }
  } catch (err) {
    showToast("Job search failed.");
    console.error(err);
  } finally {
    hideJobLoader();
  }
}

function renderJobs(jobsList) {
  const grid = document.getElementById("jobsGrid");
  grid.innerHTML = "";
  
  if (!jobsList || jobsList.length === 0) {
    grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: #64748b;">
      No jobs found matching your criteria. Try adjusting preferences or click Refresh.
    </div>`;
    return;
  }
  
  jobsList.forEach(job => {
    let scoreClass = "score-low";
    if (job.match_score >= 80) scoreClass = "score-high";
    else if (job.match_score >= 50) scoreClass = "score-med";
    
    const skillsHtml = (job.skill_match_detail || [])
      .slice(0, 6)
      .map(s => `<span class="job-item-skill">${s}</span>`)
      .join('');
      
    const isSaved = savedJobsList.some(sj => sj.job_cache_id === job.id);
    const saveClass = isSaved ? "saved" : "";
    const saveIcon = isSaved ? "♥" : "♡";
    
    const card = document.createElement("div");
    card.className = "job-item";
    card.innerHTML = `
      <div class="job-score-badge ${scoreClass}">${job.match_score}%</div>
      <div class="job-item-header">
        <div class="job-item-title" title="${job.title}">${job.title}</div>
        <div class="job-item-company">
          🏢 ${job.company || "Unknown"}
          <span style="color:#64748b; font-size:0.8rem;">• ${job.source}</span>
        </div>
      </div>
      
      <div class="job-item-meta">
        <span class="job-meta-item">📍 ${job.location || "Remote"}</span>
        ${job.experience_required ? `<span class="job-meta-item">⏱️ ${job.experience_required}</span>` : ''}
        ${job.salary_range ? `<span class="job-meta-item">💰 ${job.salary_range}</span>` : ''}
      </div>
      
      <div class="job-item-skills">
        ${skillsHtml}
        ${(job.skill_match_detail && job.skill_match_detail.length > 6) ? '<span class="job-item-skill">...</span>' : ''}
      </div>
      
      <div class="job-item-actions">
        <a href="${job.url}" target="_blank" class="btn-apply">View & Apply</a>
        <button class="btn-save ${saveClass}" onclick="toggleSaveJob(${job.id}, this, ${job.match_score})">${saveIcon}</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

function filterJobs() {
  const query = document.getElementById("jobSearchInput").value.toLowerCase();
  const source = document.getElementById("filterSource").value;
  
  let filtered = cachedJobs;
  
  if (query) {
    filtered = filtered.filter(j => 
      j.title.toLowerCase().includes(query) || 
      j.company.toLowerCase().includes(query)
    );
  }
  
  if (source !== "all") {
    filtered = filtered.filter(j => j.source.toLowerCase() === source.toLowerCase());
  }
  
  renderJobs(filtered);
}

// 4. Saved Jobs & Export
async function toggleSaveJob(jobId, btnElement, score) {
  if (!currentResumeId) return;
  
  const isSaved = btnElement.classList.contains("saved");
  
  if (isSaved) {
    // Note: for MVP, we rely on the savedJobs tab logic to unsave, or we need to fetch the saved_id.
    // Simplifying: re-fetch saved jobs to get the ID, then delete.
    showToast("Go to Saved Jobs tab to remove.");
  } else {
    try {
      const res = await fetch(`${API_BASE}/jobs/save`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          job_cache_id: jobId,
          resume_id: currentResumeId,
          match_score: score
        })
      });
      const data = await res.json();
      if (data.success) {
        btnElement.classList.add("saved");
        btnElement.textContent = "♥";
        showToast("Job saved!");
        // Update badge
        loadSavedJobs(false); 
      }
    } catch (e) {
      showToast("Failed to save job.");
    }
  }
}

async function loadSavedJobs(render = true) {
  if (!currentResumeId) return;
  
  try {
    const res = await fetch(`${API_BASE}/jobs/saved/${currentResumeId}`);
    const data = await res.json();
    if (data.success) {
      savedJobsList = data.data;
      document.getElementById("tabSavedBadge").textContent = savedJobsList.length;
      if (render) renderSavedJobs();
    }
  } catch (e) {
    console.error(e);
  }
}

function renderSavedJobs() {
  const grid = document.getElementById("savedJobsGrid");
  grid.innerHTML = "";
  
  if (savedJobsList.length === 0) {
    grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: #64748b;">
      No saved jobs yet.
    </div>`;
    return;
  }
  
  savedJobsList.forEach(job => {
    let scoreClass = "score-low";
    if (job.match_score >= 80) scoreClass = "score-high";
    else if (job.match_score >= 50) scoreClass = "score-med";
    
    const card = document.createElement("div");
    card.className = "job-item";
    card.innerHTML = `
      <div class="job-score-badge ${scoreClass}">${job.match_score}%</div>
      <div class="job-item-header">
        <div class="job-item-title" title="${job.title}">${job.title}</div>
        <div class="job-item-company">🏢 ${job.company || "Unknown"}</div>
      </div>
      
      <div class="job-item-meta">
        <span class="job-meta-item">📍 ${job.location || "Remote"}</span>
        <span class="job-meta-item">📅 Saved: ${job.saved_at.split(' ')[0]}</span>
      </div>
      
      <div class="job-item-actions">
        <a href="${job.url}" target="_blank" class="btn-apply">Apply Now</a>
        <button class="btn-save saved" style="width: auto; padding: 0 10px;" onclick="removeSavedJob(${job.id})">🗑️ Remove</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

async function removeSavedJob(savedId) {
  try {
    const res = await fetch(`${API_BASE}/jobs/saved/${savedId}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Removed from saved.");
      loadSavedJobs(true);
      // Re-render main jobs list to update heart icons
      if (cachedJobs.length > 0) renderJobs(cachedJobs);
    }
  } catch(e) {
    showToast("Failed to remove.");
  }
}

function exportJobs() {
  if (!currentResumeId || savedJobsList.length === 0) {
    showToast("No saved jobs to export.");
    return;
  }
  
  // Trigger download via window.location
  window.location.href = `${API_BASE}/export/jobs?resume_id=${currentResumeId}&format=csv`;
  showToast("Export started...");
}

// Bind Enter Key for location
document.addEventListener("DOMContentLoaded", () => {
  const locInput = document.getElementById("prefNewLoc");
  if(locInput) {
    locInput.addEventListener("keydown", (e) => {
      if(e.key === "Enter") {
        e.preventDefault();
        addLocation();
      }
    });
  }
});

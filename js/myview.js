/* ===== MY VIEW CARD LOGIC ===== */

const MY_VIEW_STORAGE = "myViewData";

function loadMyViewData() {
  const data = JSON.parse(localStorage.getItem(MY_VIEW_STORAGE)) || {
    name: "Your Name",
    linkedin: "https://linkedin.com",
    github: "https://github.com",
    overleaf: "", // Overleaf project URL
    resume: null, // base64 string
    pic: null // base64 string
  };
  return data;
}

function saveMyViewData(data) {
  localStorage.setItem(MY_VIEW_STORAGE, JSON.stringify(data));
  renderMyView();
}

function renderMyView() {
  const data = loadMyViewData();
  
  // Render Display Mode
  document.getElementById("myViewName").textContent = data.name || "Your Name";
  
  const avatar = document.getElementById("myViewAvatar");
  if (data.pic) {
    avatar.style.backgroundImage = `url('${data.pic}')`;
    avatar.textContent = "";
  } else {
    avatar.style.backgroundImage = "none";
    avatar.textContent = "👤";
  }

  // Render Links text
  document.getElementById("myViewLinkedInText").textContent = cleanUrl(data.linkedin) || "Add LinkedIn";
  document.getElementById("myViewGitHubText").textContent = cleanUrl(data.github) || "Add GitHub";

  // Render Overleaf row state
  const overleafRow = document.getElementById("overleafRow");
  const overleafLabel = overleafRow.querySelector(".overleaf-label");
  if (data.overleaf && data.overleaf.startsWith("http")) {
    overleafRow.classList.remove("not-configured");
    overleafLabel.textContent = "Overleaf Resume";
  } else {
    overleafRow.classList.add("not-configured");
    overleafLabel.textContent = "Set Overleaf Link";
  }

  // Pre-fill Edit Mode inputs
  document.getElementById("myViewNameInput").value = data.name || "";
  document.getElementById("myViewLinkedInInput").value = data.linkedin || "";
  document.getElementById("myViewGitHubInput").value = data.github || "";
  document.getElementById("myViewOverleafInput").value = data.overleaf || "";
}

function cleanUrl(url) {
  if (!url) return "";
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

function toggleMyViewEdit() {
  const display = document.getElementById("myViewDisplay");
  const edit = document.getElementById("myViewEdit");
  
  if (edit.classList.contains("hidden")) {
    // Show Edit
    display.classList.add("hidden");
    edit.classList.remove("hidden");
  } else {
    // Hide Edit
    display.classList.remove("hidden");
    edit.classList.add("hidden");
    renderMyView(); // Reset any unsaved visual state if cancelled by clicking gear again
  }
}

function saveMyViewEdits() {
  const data = loadMyViewData();
  
  data.name = document.getElementById("myViewNameInput").value.trim();
  data.linkedin = document.getElementById("myViewLinkedInInput").value.trim();
  data.github = document.getElementById("myViewGitHubInput").value.trim();
  data.overleaf = document.getElementById("myViewOverleafInput").value.trim();

  // Handle files
  const picFile = document.getElementById("myViewPicInput").files[0];
  const resumeFile = document.getElementById("myViewResumeInput").files[0];

  let pendingFiles = 0;

  function checkDone() {
    if (pendingFiles === 0) {
      saveMyViewData(data);
      toggleMyViewEdit(); // switch back to display mode
    }
  }

  if (picFile || resumeFile) {
    if (picFile) {
      pendingFiles++;
      const reader = new FileReader();
      reader.onload = () => {
        data.pic = reader.result;
        pendingFiles--;
        checkDone();
      };
      reader.readAsDataURL(picFile);
    }
    
    if (resumeFile) {
      pendingFiles++;
      const reader = new FileReader();
      reader.onload = () => {
        data.resume = reader.result;
        pendingFiles--;
        checkDone();
      };
      reader.readAsDataURL(resumeFile);
    }
  } else {
    checkDone();
  }
}

function openMyViewLinkedIn() {
  const data = loadMyViewData();
  if (data.linkedin && data.linkedin.startsWith("http")) {
    window.open(data.linkedin, "_blank");
  } else {
    alert("Please set a valid LinkedIn URL in settings.");
  }
}

function openMyViewGitHub() {
  const data = loadMyViewData();
  if (data.github && data.github.startsWith("http")) {
    window.open(data.github, "_blank");
  } else {
    alert("Please set a valid GitHub URL in settings.");
  }
}

function openMyViewResume() {
  const data = loadMyViewData();
  if (!data.resume) {
    alert("No resume uploaded. Click the gear icon to upload one.");
    return;
  }

  // Uses existing #resumeModal from index.html
  document.getElementById("resumeFrame").src = data.resume;
  document.getElementById("resumeModal").style.display = "flex";
}

function closeResume() {
  document.getElementById("resumeModal").style.display = "none";
  document.getElementById("resumeFrame").src = "";
}

function copyMyViewLink(type) {
  const data = loadMyViewData();
  const url = type === "linkedin" ? data.linkedin : data.github;
  
  if (url && url.startsWith("http")) {
    navigator.clipboard.writeText(url).then(() => {
      alert("Copied " + type + " link to clipboard!");
    }).catch(err => {
      alert("Failed to copy link: " + err);
    });
  } else {
    alert("Please set a valid URL in settings first.");
  }
}

/* ===== OVERLEAF FUNCTIONS ===== */

function openOverleafProject() {
  const data = loadMyViewData();
  if (data.overleaf && data.overleaf.startsWith("http")) {
    window.open(data.overleaf, "_blank");
  } else {
    // No link set — open edit mode so user can add it
    openOverleafSettings();
  }
}

function openOverleafSettings() {
  // Open the MyView edit panel and focus the Overleaf input
  const edit = document.getElementById("myViewEdit");
  const display = document.getElementById("myViewDisplay");
  
  if (edit.classList.contains("hidden")) {
    display.classList.add("hidden");
    edit.classList.remove("hidden");
  }
  
  setTimeout(() => {
    const input = document.getElementById("myViewOverleafInput");
    input.focus();
    input.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 100);
}

/* ===== ATS FUNCTIONS ===== */

async function generateATSScore() {
  const genBtn = document.querySelector(".ats-gen-btn");
  const resultArea = document.getElementById("atsResult");
  
  // Use the resume_id from the Job Assistant if available, or fetch latest
  let resumeId = typeof currentResumeId !== 'undefined' ? currentResumeId : null;
  
  genBtn.innerHTML = "✨ Analyzing...";
  genBtn.disabled = true;
  
  try {
    // ALWAYS fetch the latest resume ID from the backend to ensure we're analyzing the right file
    const res = await fetch("http://127.0.0.1:8000/api/resume/latest");
    const data = await res.json();
    
    if (data.success && data.data) {
      resumeId = data.data.id;
    }
    
    if (!resumeId) {
      alert("No resume found in backend. Please upload one in the Job Assistant first.");
      genBtn.innerHTML = "✨ Generate ATS Score";
      genBtn.disabled = false;
      return;
    }
    
    // Get Gemini API key from AI Chat settings
    let geminiKey = "";
    const aiKeysStored = localStorage.getItem('ai_keys');
    if (aiKeysStored) {
      const keys = JSON.parse(aiKeysStored);
      geminiKey = keys.gemini || "";
    }
    
    const url = `http://127.0.0.1:8000/api/resume/ats-score/${resumeId}` + (geminiKey ? `?api_key=${geminiKey}` : "");
    const scoreRes = await fetch(url);
    const scoreData = await scoreRes.json();
    
    if (scoreData.success) {
      const result = scoreData.data;
      resultArea.classList.remove("hidden");
      
      // Update score and bar
      document.getElementById("atsScoreValue").textContent = result.score + "%";
      document.getElementById("atsBarFill").style.width = result.score + "%";
      
      // Update feedback
      const feedbackList = result.feedback.map(f => `<span>${f}</span>`).join("");
      document.getElementById("atsFeedback").innerHTML = feedbackList;
      
      genBtn.innerHTML = "✨ Re-generate Score";
    } else {
      alert("Error: " + scoreData.message);
      genBtn.innerHTML = "✨ Generate ATS Score";
    }
  } catch (err) {
    console.error("ATS Error:", err);
    alert("Failed to connect to backend. Make sure the Python server is running.");
    genBtn.innerHTML = "✨ Generate ATS Score";
  } finally {
    genBtn.disabled = false;
  }
}

// Initial render
window.addEventListener("load", renderMyView);

/* ===== DATA CENTER LOGIC ===== */

/**
 * Exports data from localStorage based on the specified section.
 * @param {string} section - 'all', 'pins', 'study', or 'stats'
 */
async function exportDataSection(section) {
  let data = {};
  let filename = `allforone_${section}_backup_${new Date().toISOString().slice(0, 10)}.json`;

  try {
    if (section === 'all') {
      // Get every key in localStorage
      Object.keys(localStorage).forEach(key => {
        data[key] = localStorage.getItem(key);
      });
    } else if (section === 'pins') {
      data['pins'] = localStorage.getItem('pins');
    } else if (section === 'study') {
      data['studyData'] = localStorage.getItem('studyData');
      data['studyProgress'] = localStorage.getItem('studyProgress');
      data['studyUIState'] = localStorage.getItem('studyUIState');
    } else if (section === 'stats') {
      data['stats'] = localStorage.getItem('stats');
    }

    // Convert values to parsed objects if they are JSON strings
    for (let key in data) {
      if (!data[key]) continue;
      try {
        const parsed = JSON.parse(data[key]);
        if (typeof parsed === 'object') data[key] = parsed;
      } catch (e) { /* keep as is */ }
    }

    if (Object.keys(data).length === 0 || (Object.keys(data).length === 1 && data[Object.keys(data)[0]] === null)) {
      alert("No data found to export for this section.");
      return;
    }

    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });

    if ('showSaveFilePicker' in window) {
      const handle = await window.showSaveFilePicker({
        suggestedName: filename,
        types: [{ description: 'JSON Files', accept: { 'application/json': ['.json'] } }],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
    } else {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    }
  } catch (err) {
    if (err.name !== 'AbortError') {
      console.error('Export failed:', err);
      alert('Export failed. Check console for details.');
    }
  }
}

/**
 * Triggers file selection for importing data.
 * @param {string} section - 'all', 'pins', 'study', or 'stats'
 */
function triggerImport(section) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  input.onchange = (e) => handleImport(e, section);
  input.click();
}

/**
 * Handles the imported file and updates localStorage.
 */
function handleImport(event, section) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      
      if (confirm(`This will overwrite your existing ${section === 'all' ? 'data' : section} with the imported data. Continue?`)) {
        for (let key in data) {
          const value = typeof data[key] === 'string' ? data[key] : JSON.stringify(data[key]);
          localStorage.setItem(key, value);
        }
        alert('Data imported successfully! Reloading...');
        window.location.reload();
      }
    } catch (err) {
      console.error('Import error:', err);
      alert('Error parsing JSON file. Please make sure it is a valid AllForOne backup.');
    }
  };
  reader.readAsText(file);
}

/**
 * Toggles the collapsible section of the Data Center.
 */
function toggleDataCenter() {
  const content = document.getElementById('dataCenterContent');
  const toggle = document.getElementById('dataCenterToggle');
  if (!content || !toggle) return;
  
  const isOpen = content.classList.toggle('show');
  toggle.textContent = isOpen ? '▴ Hide ▴' : '▾ View More ▾';
  
  localStorage.setItem('dataCenterOpen', isOpen);
}

// Initialize toggle state immediately to avoid load delays
(function initDataCenter() {
  const isOpen = localStorage.getItem('dataCenterOpen') === 'true';
  // Use a slight delay to ensure DOM is ready but don't block load
  setTimeout(() => {
    const content = document.getElementById('dataCenterContent');
    const toggle = document.getElementById('dataCenterToggle');
    if (content && toggle) {
      if (isOpen) {
        content.classList.add('show');
        toggle.textContent = '▴ Hide ▴';
      } else {
        content.classList.remove('show');
        toggle.textContent = '▾ View More ▾';
      }
    }
  }, 0);
})();

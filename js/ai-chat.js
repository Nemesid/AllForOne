document.addEventListener('DOMContentLoaded', () => {
  const chatCard = document.getElementById('aiChatCard');
  const chatInput = document.getElementById('aiChatInput');

  if (!chatCard || !chatInput) return;

  // Load initial state
  loadAiKeys();
  loadAiHistory();
  if (aiHistory.length > 0) {
    loadAiChat(aiHistory[0].id);
  } else {
    startNewAiChat();
  }

  // Expand when clicking input
  chatInput.addEventListener('focus', () => {
    if (!chatCard.classList.contains('ai-chat-maximized')) {
      chatCard.classList.add('ai-chat-expanded');
    }
  });

  // Expand when clicking anywhere inside the card
  chatCard.addEventListener('click', (e) => {
    if (e.target.closest('.ai-chat-max-btn') || e.target.closest('.ai-icon-btn') || e.target.closest('.ai-history-panel')) return;
    
    if (!chatCard.classList.contains('ai-chat-maximized')) {
      chatCard.classList.add('ai-chat-expanded');
    }
  });

  // Collapse when clicking outside
  document.addEventListener('click', (e) => {
    if (!chatCard.contains(e.target) && !e.target.closest('#aiSettingsModal')) {
      chatCard.classList.remove('ai-chat-expanded');
      
      const historyPanel = document.getElementById('aiHistoryPanel');
      if (historyPanel && historyPanel.classList.contains('open')) {
        historyPanel.classList.remove('open');
      }
    }
    
    // Also close dropdown if clicking outside
    const dropdown = document.getElementById('aiDropdown');
    if (dropdown && !dropdown.contains(e.target)) {
      const options = document.getElementById('aiDropdownOptions');
      if (options) options.classList.remove('show');
    }
  });

  // Allow Enter key to send message
  chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      sendChatMessage();
    }
  });
});

/* =========================================
   UI TOGGLES
========================================= */

let aiChatPlaceholder = null;

function toggleMaximizeAIChat() {
  const chatCard = document.getElementById('aiChatCard');
  if (!chatCard) return;

  if (chatCard.classList.contains('ai-chat-maximized')) {
    chatCard.classList.remove('ai-chat-maximized');
    
    if (aiChatPlaceholder) {
      aiChatPlaceholder.remove();
      aiChatPlaceholder = null;
    }
    const cardsContainer = document.querySelector('.cards');
    if (cardsContainer) cardsContainer.scrollLeft = 0;
  } else {
    chatCard.classList.add('ai-chat-maximized');
    chatCard.classList.remove('ai-chat-expanded'); 
    
    aiChatPlaceholder = document.createElement('div');
    aiChatPlaceholder.className = 'card';
    aiChatPlaceholder.style.visibility = 'hidden';
    chatCard.parentNode.insertBefore(aiChatPlaceholder, chatCard.nextSibling);
  }
}

function toggleAiDropdown() {
  const options = document.getElementById('aiDropdownOptions');
  if (options) options.classList.toggle('show');
}

function selectAiModel(value, name, logoUrl) {
  document.getElementById('aiSelectedName').textContent = name;
  document.getElementById('aiSelectedLogo').src = logoUrl;
  
  const dropdown = document.getElementById('aiDropdown');
  dropdown.dataset.value = value;
  dropdown.dataset.name = name;
  
  document.getElementById('aiDropdownOptions').classList.remove('show');
}

function toggleAiHistory() {
  const panel = document.getElementById('aiHistoryPanel');
  if (panel) panel.classList.toggle('open');
}

function openAiSettings() {
  const modal = document.getElementById('aiSettingsModal');
  if (modal) {
    modal.style.display = 'flex';
    loadAiKeys(); // Ensure UI matches state
  }
}

function closeAiSettings() {
  const modal = document.getElementById('aiSettingsModal');
  if (modal) modal.style.display = 'none';
}

/* =========================================
   STATE MANAGEMENT (KEYS & HISTORY)
========================================= */

let aiKeys = { chatgpt: '', gemini: '' };
let aiHistory = [];
let currentChatId = null;

function loadAiKeys() {
  const stored = localStorage.getItem('ai_keys');
  if (stored) {
    aiKeys = JSON.parse(stored);
    const setVal = (id, val) => { const el = document.getElementById(id); if(el) el.value = val || ''; };
    setVal('key_chatgpt', aiKeys.chatgpt);
    setVal('key_gemini', aiKeys.gemini);
  }
}

function saveAiKeys() {
  aiKeys.chatgpt = document.getElementById('key_chatgpt').value.trim();
  aiKeys.gemini = document.getElementById('key_gemini').value.trim();
  localStorage.setItem('ai_keys', JSON.stringify(aiKeys));
  closeAiSettings();
}

function loadAiHistory() {
  const stored = localStorage.getItem('ai_history');
  if (stored) {
    aiHistory = JSON.parse(stored);
  } else {
    aiHistory = [];
  }
  renderAiHistory();
}

function saveAiHistory() {
  localStorage.setItem('ai_history', JSON.stringify(aiHistory));
  renderAiHistory();
}

function renderAiHistory() {
  const list = document.getElementById('aiHistoryList');
  if (!list) return;
  list.innerHTML = '';
  
  aiHistory.forEach(chat => {
    const item = document.createElement('div');
    item.className = 'ai-history-item';
    if (chat.id === currentChatId) item.classList.add('active');
    item.textContent = chat.title || 'New Chat';
    item.onclick = () => {
      loadAiChat(chat.id);
      toggleAiHistory();
    };
    list.appendChild(item);
  });
}

function startNewAiChat() {
  currentChatId = 'chat_' + Date.now();
  const newChat = {
    id: currentChatId,
    title: 'New Chat',
    messages: []
  };
  aiHistory.unshift(newChat);
  saveAiHistory();
  renderChatMessages();
  const panel = document.getElementById('aiHistoryPanel');
  if (panel && panel.classList.contains('open')) {
    toggleAiHistory();
  }
}

function loadAiChat(id) {
  currentChatId = id;
  renderChatMessages();
  renderAiHistory();
}

function getActiveChat() {
  return aiHistory.find(c => c.id === currentChatId);
}

function clearCurrentAiChat() {
  const chat = getActiveChat();
  if (!chat) return;
  chat.messages = [];
  saveAiHistory();
  renderChatMessages();
}

function renderChatMessages() {
  const container = document.getElementById('aiChatMessages');
  if (!container) return;
  
  container.innerHTML = '';
  const chat = getActiveChat();
  
  if (!chat || chat.messages.length === 0) {
    container.innerHTML = `<div class="ai-welcome">Select a model and ask a question!</div>`;
    return;
  }
  
  chat.messages.forEach(msg => {
    const div = document.createElement('div');
    div.style.padding = '8px 14px';
    div.style.marginBottom = '12px';
    div.style.maxWidth = '85%';
    div.style.wordWrap = 'break-word';
    div.style.boxShadow = '0 2px 5px rgba(0,0,0,0.2)';
    
    if (msg.role === 'user') {
      div.style.alignSelf = 'flex-end';
      div.style.background = 'var(--accent)';
      div.style.color = '#000';
      div.style.borderRadius = '16px 16px 0 16px';
    } else {
      div.style.alignSelf = 'flex-start';
      div.style.background = 'rgba(255, 255, 255, 0.1)';
      div.style.borderRadius = '16px 16px 16px 0';
    }
    
    // Simple markdown to HTML
    let htmlContent = msg.content
      .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
      .replace(/\*(.*?)\*/g, '<i>$1</i>')
      .replace(/`(.*?)`/g, '<code style="background:rgba(0,0,0,0.3);padding:2px 4px;border-radius:4px;">$1</code>')
      .replace(/\n/g, '<br>');
      
    div.innerHTML = htmlContent;
    container.appendChild(div);
  });
  
  container.scrollTop = container.scrollHeight;
}

/* =========================================
   API INTEGRATION
========================================= */

async function sendChatMessage() {
  const input = document.getElementById('aiChatInput');
  const dropdown = document.getElementById('aiDropdown');
  const text = input.value.trim();
  
  if (!text) return;
  if (!currentChatId) startNewAiChat();
  
  const modelValue = dropdown.dataset.value || 'chatgpt';
  const modelName = dropdown.dataset.name || 'ChatGPT';
  
  const apiKey = aiKeys[modelValue];
  if (!apiKey) {
    alert(`Please set your API key for ${modelName} in Settings (⚙️) first.`);
    return;
  }
  
  const chat = getActiveChat();
  
  // Update Title if first message
  if (chat.messages.length === 0) {
    chat.title = text.length > 25 ? text.substring(0, 25) + '...' : text;
  }
  
  // Add user message
  chat.messages.push({ role: 'user', content: text });
  input.value = '';
  saveAiHistory();
  renderChatMessages();
  
  // Show typing indicator
  const container = document.getElementById('aiChatMessages');
  const typingMsg = document.createElement('div');
  typingMsg.style.alignSelf = 'flex-start';
  typingMsg.style.background = 'rgba(255, 255, 255, 0.1)';
  typingMsg.style.padding = '8px 14px';
  typingMsg.style.borderRadius = '16px 16px 16px 0';
  typingMsg.style.marginBottom = '12px';
  typingMsg.innerHTML = `<em style="color: #94a3b8;">${modelName} is typing...</em>`;
  container.appendChild(typingMsg);
  container.scrollTop = container.scrollHeight;
  
  try {
    const responseText = await fetchFromAI(modelValue, apiKey, chat.messages);
    typingMsg.remove();
    chat.messages.push({ role: 'assistant', content: responseText });
    saveAiHistory();
    renderChatMessages();
  } catch (err) {
    console.error(err);
    typingMsg.innerHTML = `<span style="color: #f87171;">Error: ${err.message}</span>`;
    container.scrollTop = container.scrollHeight;
  }
}

async function fetchFromAI(provider, apiKey, messages) {
  // Format history for APIs
  let apiMessages = messages.map(m => ({ role: m.role, content: m.content }));
  
  if (provider === 'chatgpt') {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: apiMessages
      })
    });
    if (!res.ok) throw new Error(await res.text());
    const data = await res.json();
    return data.choices[0].message.content;
  } 
  
  else if (provider === 'gemini') {
    const contents = apiMessages.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));
    
    const geminiModels = ['gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-2.5-flash'];
    
    for (const model of geminiModels) {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents })
      });
      
      if (res.status === 429) {
        console.warn(`Quota exhausted for ${model}, trying next...`);
        continue; // Try next model
      }
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      return data.candidates[0].content.parts[0].text;
    }
    
    throw new Error('All Gemini models have exceeded their free quota. Please wait for the daily reset or enable billing at https://ai.google.dev');
  }
  
  return "Unsupported provider";
}

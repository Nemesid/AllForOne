<p align="center">
  <img src="img/favicon.svg" alt="All For One Logo" width="80" />
</p>

<h1 align="center">All For One</h1>

<p align="center">
  <em>A personal command center for coding interview preparation, productivity, and daily workflow — all in one place.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
</p>

---

## ✨ Features

### 🔍 Quick Search Cards
- **LeetCode** — Search problems by number or name, with history tracking
- **GeeksforGeeks** — Topic-based search with recent history

### 🤖 One Mind — AI Chat
- Integrated AI chat with model selection (ChatGPT, Gemini)
- Conversation history with persistence
- Secure local API key storage

### 📊 Activity Dashboard
- Daily / Weekly / Monthly problem-solving tracker
- Trend charts and hour-based heatmaps
- Consistency metrics

### 📚 Study Tracker
- Customizable study categories
- Progress tracking per topic
- Settings panel for managing categories

### 📌 Pinned Bar
- Save and organize important links by category
- Quick search across all pins
- Category-based autocomplete

### 🗂️ Pocket — Document Storage
- Store documents offline (PDFs, images, text)
- Gallery view with category filters
- Built-in document viewer

### 👤 My View — Profile Card
- Personal profile with avatar
- Quick-access links to LinkedIn, GitHub
- **Overleaf Resume** — One-click access to your resume project on Overleaf
- Local resume PDF viewer

### 🤖 AI Worker
- Quick-launch shortcuts for ChatGPT, Claude, Gemini, Perplexity, and Grok

### 💾 Data Center
- Import / Export all data or individual sections
- Full backup & restore via JSON

### 🎓 C++ Interview MCQ Portal
- 200+ categorized C++ interview MCQs
- Instant answer reveal with progress tracking

### 🌌 Cosmos Background
- Animated star-field with floating planets
- Universe Zen Mode toggle

---

## 🏗️ Project Structure

```
AllForOne/
├── index.html              # Main entry point
├── css/
│   ├── main.css            # Design system & global styles
│   ├── dashboard.css       # Activity dashboard
│   ├── cards.css           # LeetCode & GFG cards
│   ├── pins.css            # Pinned Bar
│   ├── study-panel.css     # Study Tracker
│   ├── pocket.css          # Pocket document storage
│   ├── myview.css          # Profile card & Overleaf
│   ├── ai-worker.css       # AI Worker shortcuts
│   ├── data-center.css     # Data import/export
│   ├── cosmos.css          # Background animation
│   ├── rough-board.css     # Scratch board
│   └── misc.css            # Miscellaneous overrides
├── js/
│   ├── init.js             # App initialization
│   ├── utils.js            # Shared utilities
│   ├── activity.js         # Dashboard & charts
│   ├── cards.js            # LeetCode & GFG logic
│   ├── pins.js             # Pinned Bar CRUD
│   ├── study.js            # Study Tracker logic
│   ├── pocket.js           # Document storage (IndexedDB)
│   ├── myview.js           # Profile & Overleaf integration
│   ├── ai-chat.js          # One Mind AI chat
│   ├── data-center.js      # Import/Export logic
│   └── cosmos.js           # Star-field animation
├── img/                    # Static assets
└── cpp-mcq/                # C++ MCQ sub-application
```

---

## 🚀 Getting Started

1. **Clone the repo**
   ```bash
   git clone https://github.com/Nemesid/AllForOne.git
   ```

2. **Open in browser**
   ```
   Open index.html directly in any modern browser
   ```
   No build step, no dependencies — it's a pure HTML/CSS/JS application.

3. **Set up your profile**
   - Click the ⚙️ on the My View card
   - Add your name, LinkedIn, GitHub, and Overleaf project URL
   - Upload a profile picture and resume PDF

---

## 💡 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Structure** | Semantic HTML5 |
| **Styling** | Vanilla CSS with CSS custom properties |
| **Logic** | Vanilla JavaScript (ES6+) |
| **Storage** | localStorage + IndexedDB |
| **Charts** | Canvas API |
| **Design** | Glassmorphism, dark mode, micro-animations |

---

## 📝 License

This project is for personal use.

---

<p align="center">
  Built with ☕ and determination.
</p>

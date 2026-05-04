// ===== STATE =====
const STORAGE_KEY = 'cpp_mcq_state';
let state = loadState();

function loadState() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? JSON.parse(saved) : { answers: {}, lastQuestion: null, scrollY: 0 };
    } catch { return { answers: {}, lastQuestion: null, scrollY: 0 }; }
}

function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
}

// ===== RENDER =====
function getQuestionId(catIdx, qIdx) { return `${catIdx}-${qIdx}`; }

function escapeHtml(s) {
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function renderAll() {
    const container = document.getElementById('questions-container');
    const nav = document.getElementById('nav-scroll');
    container.innerHTML = '';
    nav.innerHTML = '';

    CATEGORIES.forEach((cat, ci) => {
        // Nav pill
        const pill = document.createElement('button');
        pill.className = 'nav-pill';
        pill.id = `nav-${cat.id}`;
        pill.innerHTML = `${cat.emoji} ${cat.name} <div class="pill-progress" id="pill-prog-${cat.id}"></div>`;
        pill.onclick = () => {
            document.getElementById(`cat-${cat.id}`).scrollIntoView({ behavior: 'smooth' });
            setActiveNav(cat.id);
        };
        nav.appendChild(pill);

        // Category section
        const section = document.createElement('section');
        section.className = 'category-section';
        section.id = `cat-${cat.id}`;

        const answered = cat.questions.filter((_, qi) => state.answers[getQuestionId(ci, qi)] !== undefined).length;
        const correct = cat.questions.filter((_, qi) => {
            const a = state.answers[getQuestionId(ci, qi)];
            return a !== undefined && a === cat.questions[qi].ans;
        }).length;

        section.innerHTML = `
            <div class="category-header">
                <span class="category-emoji">${cat.emoji}</span>
                <div class="category-info">
                    <h2>${cat.name}</h2>
                    <div class="category-meta">
                        <span>${cat.questions.length} questions</span>
                        <span>${answered} answered</span>
                        <span>${correct} correct</span>
                    </div>
                </div>
                <div class="category-progress-bar">
                    <div class="category-progress-fill" style="width:${(answered/cat.questions.length)*100}%"></div>
                </div>
            </div>
        `;

        cat.questions.forEach((q, qi) => {
            const qid = getQuestionId(ci, qi);
            const userAns = state.answers[qid];
            const isAnswered = userAns !== undefined;
            const isCorrect = userAns === q.ans;
            const letters = ['A','B','C','D'];

            const card = document.createElement('div');
            card.className = `question-card${isAnswered ? (isCorrect ? ' answered-correct' : ' answered-wrong') : ''}`;
            card.style.animationDelay = `${qi * 0.05}s`;
            card.id = `q-${qid}`;

            let codeHtml = q.code ? `<div class="code-block">${escapeHtml(q.code)}</div>` : '';

            let optsHtml = q.opts.map((opt, oi) => {
                let cls = 'option-btn';
                if (isAnswered) {
                    cls += ' disabled';
                    if (oi === q.ans) cls += ' correct';
                    else if (oi === userAns && oi !== q.ans) cls += ' wrong';
                }
                return `<button class="${cls}" data-qid="${qid}" data-oi="${oi}" data-ci="${ci}" data-qi="${qi}" ${isAnswered ? 'disabled' : ''}>
                    <span class="option-letter">${letters[oi]}</span>
                    <span class="option-text">${opt}</span>
                </button>`;
            }).join('');

            card.innerHTML = `
                <div class="question-number">
                    <span class="q-badge">Q${qi + 1}</span>
                    <span class="q-difficulty ${q.diff}">${q.diff}</span>
                    ${isAnswered ? (isCorrect ? '<span style="color:var(--correct)">✓ Correct</span>' : '<span style="color:var(--wrong)">✗ Wrong</span>') : ''}
                </div>
                <div class="question-text">${q.q}</div>
                ${codeHtml}
                <div class="options-list">${optsHtml}</div>
                <div class="explanation ${isAnswered ? 'show' : ''}" id="exp-${qid}">
                    <div class="explanation-title">💡 Explanation</div>
                    <p>${q.exp}</p>
                </div>
            `;
            section.appendChild(card);
        });

        container.appendChild(section);
    });

    // Attach click handlers
    document.querySelectorAll('.option-btn:not(.disabled)').forEach(btn => {
        btn.addEventListener('click', handleAnswer);
    });

    updateStats();
}

function handleAnswer(e) {
    const btn = e.currentTarget;
    const qid = btn.dataset.qid;
    const oi = parseInt(btn.dataset.oi);
    const ci = parseInt(btn.dataset.ci);
    const qi = parseInt(btn.dataset.qi);
    const q = CATEGORIES[ci].questions[qi];
    const isCorrect = oi === q.ans;

    state.answers[qid] = oi;
    state.lastQuestion = qid;
    saveState();

    // Disable all options in this question
    const card = document.getElementById(`q-${qid}`);
    card.querySelectorAll('.option-btn').forEach((b, idx) => {
        b.classList.add('disabled');
        b.disabled = true;
        if (idx === q.ans) b.classList.add('correct');
        if (idx === oi && !isCorrect) b.classList.add('wrong');
    });

    // Update card border
    card.classList.add(isCorrect ? 'answered-correct' : 'answered-wrong');

    // Show result badge
    const qNum = card.querySelector('.question-number');
    const badge = document.createElement('span');
    badge.style.color = isCorrect ? 'var(--correct)' : 'var(--wrong)';
    badge.textContent = isCorrect ? '✓ Correct' : '✗ Wrong';
    qNum.appendChild(badge);

    // Show explanation
    document.getElementById(`exp-${qid}`).classList.add('show');

    updateStats();
}

function updateStats() {
    let total = 0, answered = 0, correct = 0;
    CATEGORIES.forEach((cat, ci) => {
        let catAnswered = 0;
        cat.questions.forEach((q, qi) => {
            total++;
            const a = state.answers[getQuestionId(ci, qi)];
            if (a !== undefined) {
                answered++;
                catAnswered++;
                if (a === q.ans) correct++;
            }
        });
        // Update category progress
        const fill = document.querySelector(`#cat-${cat.id} .category-progress-fill`);
        if (fill) fill.style.width = `${(catAnswered / cat.questions.length) * 100}%`;
        const pillProg = document.getElementById(`pill-prog-${cat.id}`);
        if (pillProg) pillProg.style.width = `${(catAnswered / cat.questions.length) * 100}%`;
    });

    const pct = total > 0 ? Math.round((answered / total) * 100) : 0;
    document.getElementById('overall-progress').textContent = pct + '%';
    document.getElementById('overall-correct').textContent = correct;
    document.getElementById('overall-wrong').textContent = answered - correct;
    document.getElementById('global-progress-bar').style.width = pct + '%';
    
    // Save totalQuestions for dashboard syncing
    state.totalQuestions = total;
    saveState();
}

function setActiveNav(catId) {
    document.querySelectorAll('.nav-pill').forEach(p => p.classList.remove('active'));
    const el = document.getElementById(`nav-${catId}`);
    if (el) { el.classList.add('active'); el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); }
}

// ===== SCROLL TRACKING =====
function updateNavOnScroll() {
    const sections = document.querySelectorAll('.category-section');
    let active = null;
    sections.forEach(s => {
        const rect = s.getBoundingClientRect();
        if (rect.top <= 200) active = s.id.replace('cat-', '');
    });
    if (active) setActiveNav(active);
}

let scrollTimeout;
window.addEventListener('scroll', () => {
    // Scroll-to-top button
    const btn = document.getElementById('scroll-top-btn');
    btn.classList.toggle('visible', window.scrollY > 400);

    updateNavOnScroll();

    // Save scroll position
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => { state.scrollY = window.scrollY; saveState(); }, 300);
});

document.getElementById('scroll-top-btn').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ===== RESET =====
document.getElementById('reset-btn').addEventListener('click', () => {
    if (confirm('Reset all progress? This cannot be undone.')) {
        state = { answers: {}, lastQuestion: null, scrollY: 0 };
        saveState();
        renderAll();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
});

// ===== RESUME =====
function checkResume() {
    if (Object.keys(state.answers).length > 0 && state.lastQuestion) {
        const banner = document.getElementById('resume-banner');
        banner.classList.add('show');
        document.getElementById('resume-yes').onclick = () => {
            banner.classList.remove('show');
            const el = document.getElementById(`q-${state.lastQuestion}`);
            if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300);
        };
        document.getElementById('resume-no').onclick = () => { banner.classList.remove('show'); };
        setTimeout(() => { if (banner.classList.contains('show')) banner.classList.remove('show'); }, 10000);
    }
}

// ===== INIT =====
renderAll();
checkResume();

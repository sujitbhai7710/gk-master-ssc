/**
 * GK Master - MCQ Component
 * Interactive multiple choice questions with click-to-check functionality
 * - Click option: green if correct, red if wrong
 * - Don't show answer by default
 * - Show explanation after answering
 */

class MCQComponent {
    constructor(question, container, options = {}) {
        this.question = question;
        this.container = container;
        this.answered = false;
        this.onAnswer = options.onAnswer || (() => {});
        this.render();
    }

    render() {
        const q = this.question;
        const card = document.createElement('div');
        card.className = 'mcq-card';
        card.id = `mcq-${q.id}`;

        const optionsHTML = ['a', 'b', 'c', 'd'].map(letter => {
            const text = q.options[letter] || '';
            return `
                <button class="mcq-option" data-letter="${letter}" data-correct="${q.answer === letter}">
                    <span class="letter">${letter.toUpperCase()}</span>
                    <span class="text">${utils.escapeHtml(text)}</span>
                </button>
            `;
        }).join('');

        card.innerHTML = `
            <div class="mcq-header">
                <span class="mcq-number">Q ${q.question_num}</span>
                <span class="mcq-source">${utils.escapeHtml(q.source || '')}</span>
            </div>
            <div class="mcq-question">${utils.escapeHtml(q.question)}</div>
            <div class="mcq-options">
                ${optionsHTML}
            </div>
            <div class="mcq-explanation">
                <h4>💡 Explanation</h4>
                <p>${utils.escapeHtml(q.explanation || 'Explanation not available.')}</p>
                <span class="mcq-answer-badge">Correct Answer: ${q.answer.toUpperCase()}</span>
            </div>
        `;

        this.container.appendChild(card);
        this.attachListeners(card);
    }

    attachListeners(card) {
        const options = card.querySelectorAll('.mcq-option');
        options.forEach(opt => {
            opt.addEventListener('click', (e) => this.handleOptionClick(e, card));
        });
    }

    handleOptionClick(e, card) {
        if (this.answered) return;

        const clicked = e.currentTarget;
        const letter = clicked.dataset.letter;
        const isCorrect = clicked.dataset.correct === 'true';
        const correctLetter = this.question.answer;

        this.answered = true;

        // Mark all options as answered
        card.querySelectorAll('.mcq-option').forEach(opt => {
            opt.classList.add('answered');
        });

        // Mark clicked option
        if (isCorrect) {
            clicked.classList.add('correct');
        } else {
            clicked.classList.add('incorrect');
            // Also highlight the correct one
            const correctOption = card.querySelector(`.mcq-option[data-letter="${correctLetter}"]`);
            if (correctOption) {
                correctOption.classList.add('show-correct');
            }
        }

        // Show explanation
        const explanation = card.querySelector('.mcq-explanation');
        if (explanation) {
            explanation.classList.add('show');
        }

        // Scroll explanation into view
        setTimeout(() => {
            explanation.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);

        // Track answer
        this.onAnswer(isCorrect, letter, correctLetter);
    }

    revealAnswer() {
        if (this.answered) return;
        const card = this.container.querySelector(`#mcq-${this.question.id}`);
        if (!card) return;

        const correctOption = card.querySelector(`.mcq-option[data-letter="${this.question.answer}"]`);
        if (correctOption) {
            this.answered = true;
            card.querySelectorAll('.mcq-option').forEach(opt => opt.classList.add('answered'));
            correctOption.classList.add('show-correct');
            const explanation = card.querySelector('.mcq-explanation');
            if (explanation) explanation.classList.add('show');
        }
    }
}

// MCQ Practice Page Manager
class MCQPracticePage {
    constructor(subject, chapterNum, chapterName, era) {
        this.subject = subject;
        this.chapterNum = chapterNum;
        this.chapterName = chapterName;
        this.era = era;
        this.questions = [];
        this.currentIndex = 0;
        this.score = { correct: 0, incorrect: 0, total: 0 };
        this.components = [];
    }

    async init() {
        // Use embedded questions if available, otherwise load from data
        if (window.GK_CHAPTER_QUESTIONS) {
            this.questions = window.GK_CHAPTER_QUESTIONS;
        } else {
            await loadData();
            this.questions = getChapterQuestions(this.subject, this.chapterNum, this.chapterName);
        }
        this.render();
    }

    render() {
        const main = document.querySelector('main');
        if (!main) return;

        const subjectColor = utils.getSubjectColor(this.subject);
        const subjectSlug = utils.getSubjectSlug(this.subject);
        const totalQ = this.questions.length;

        main.innerHTML = `
            <div class="chapter-hero" style="background: linear-gradient(135deg, ${subjectColor} 0%, ${this.darkenColor(subjectColor)} 100%);">
                <div class="container">
                    <div>
                        <div class="breadcrumb">
                            <a href="${getBasePath()}index.html">Home</a> &rsaquo;
                            <a href="${getBasePath()}subject/${subjectSlug}.html">${this.subject}</a> &rsaquo;
                            <span>${this.era}</span> &rsaquo;
                            <span>Chapter ${this.chapterNum}</span>
                        </div>
                        <h1>${utils.escapeHtml(this.chapterName)}</h1>
                        <p style="opacity: 0.95;">${this.era} &middot; ${totalQ} Questions</p>
                    </div>
                    <div class="stats">
                        <div class="stat">
                            <div class="num" id="stat-answered">0</div>
                            <div class="lbl">Answered</div>
                        </div>
                        <div class="stat">
                            <div class="num" id="stat-correct" style="color: #86efac;">0</div>
                            <div class="lbl">Correct</div>
                        </div>
                        <div class="stat">
                            <div class="num" id="stat-incorrect" style="color: #fca5a5;">0</div>
                            <div class="lbl">Incorrect</div>
                        </div>
                        <div class="stat">
                            <div class="num" id="stat-accuracy">0%</div>
                            <div class="lbl">Accuracy</div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="mcq-container">
                <div class="progress-container">
                    <div class="progress-bar">
                        <div class="progress-fill" id="progress-fill"></div>
                    </div>
                    <div class="progress-text">
                        <span id="progress-current">Question 1 of ${totalQ}</span>
                        <span><a href="${getBasePath()}theory/${subjectSlug}-${utils.slugify(this.era)}-${this.chapterNum}.html" style="color: var(--primary); font-weight: 600;">📖 Read Theory</a></span>
                    </div>
                </div>

                <div id="mcq-list"></div>

                <div class="mcq-nav">
                    <button class="btn btn-dark" id="btn-prev" disabled>← Previous</button>
                    <div>
                        <button class="btn btn-dark" id="btn-reveal-all">Show All Answers</button>
                        <button class="btn btn-dark" id="btn-next">Next →</button>
                    </div>
                </div>
            </div>
        `;

        this.renderQuestions();
        this.attachNavListeners();
    }

    renderQuestions() {
        const list = document.getElementById('mcq-list');
        if (!list) return;

        this.questions.forEach((q, idx) => {
            const container = document.createElement('div');
            container.className = 'mcq-wrapper';
            container.dataset.index = idx;
            if (idx > 0) container.style.display = 'none';

            const component = new MCQComponent(q, container, {
                onAnswer: (isCorrect, letter, correctLetter) => {
                    this.score.total++;
                    if (isCorrect) this.score.correct++;
                    else this.score.incorrect++;
                    this.updateStats();
                }
            });
            this.components.push(component);
            list.appendChild(container);
        });
    }

    attachNavListeners() {
        const btnPrev = document.getElementById('btn-prev');
        const btnNext = document.getElementById('btn-next');
        const btnRevealAll = document.getElementById('btn-reveal-all');

        if (btnPrev) {
            btnPrev.addEventListener('click', () => this.navigate(-1));
        }
        if (btnNext) {
            btnNext.addEventListener('click', () => this.navigate(1));
        }
        if (btnRevealAll) {
            btnRevealAll.addEventListener('click', () => {
                if (confirm('Show all answers? This will reveal the correct answers for all questions.')) {
                    this.components.forEach(c => c.revealAnswer());
                    showToast('All answers revealed');
                }
            });
        }
    }

    navigate(direction) {
        const newIndex = this.currentIndex + direction;
        if (newIndex < 0 || newIndex >= this.questions.length) return;

        const wrappers = document.querySelectorAll('.mcq-wrapper');
        if (wrappers[this.currentIndex]) {
            wrappers[this.currentIndex].style.display = 'none';
        }
        if (wrappers[newIndex]) {
            wrappers[newIndex].style.display = 'block';
            wrappers[newIndex].scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        this.currentIndex = newIndex;
        this.updateNav();
    }

    updateNav() {
        const btnPrev = document.getElementById('btn-prev');
        const btnNext = document.getElementById('btn-next');
        const progressFill = document.getElementById('progress-fill');
        const progressCurrent = document.getElementById('progress-current');

        if (btnPrev) btnPrev.disabled = this.currentIndex === 0;
        if (btnNext) btnNext.disabled = this.currentIndex === this.questions.length - 1;

        const progress = ((this.currentIndex + 1) / this.questions.length) * 100;
        if (progressFill) progressFill.style.width = progress + '%';
        if (progressCurrent) {
            progressCurrent.textContent = `Question ${this.currentIndex + 1} of ${this.questions.length}`;
        }
    }

    updateStats() {
        const statAnswered = document.getElementById('stat-answered');
        const statCorrect = document.getElementById('stat-correct');
        const statIncorrect = document.getElementById('stat-incorrect');
        const statAccuracy = document.getElementById('stat-accuracy');
        const progressFill = document.getElementById('progress-fill');
        const progressCurrent = document.getElementById('progress-current');

        if (statAnswered) statAnswered.textContent = this.score.total;
        if (statCorrect) statCorrect.textContent = this.score.correct;
        if (statIncorrect) statIncorrect.textContent = this.score.incorrect;
        const acc = this.score.total > 0 ? Math.round((this.score.correct / this.score.total) * 100) : 0;
        if (statAccuracy) statAccuracy.textContent = acc + '%';

        const progress = (this.score.total / this.questions.length) * 100;
        if (progressFill) progressFill.style.width = progress + '%';
        if (progressCurrent) {
            progressCurrent.textContent = `${this.score.total} of ${this.questions.length} answered`;
        }
    }

    darkenColor(color) {
        // Simple color darkening
        const hex = color.replace('#', '');
        const r = Math.max(0, parseInt(hex.substr(0, 2), 16) - 30);
        const g = Math.max(0, parseInt(hex.substr(2, 2), 16) - 30);
        const b = Math.max(0, parseInt(hex.substr(4, 2), 16) - 30);
        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    }
}

// Initialize MCQ practice page if we're on one
async function initMCQPracticePage() {
    const pageType = document.body.dataset.page;
    if (pageType !== 'mcq-practice') return;

    const subject = document.body.dataset.subject;
    const chapterNum = document.body.dataset.chapterNum;
    const chapterName = document.body.dataset.chapterName;
    const era = document.body.dataset.era;

    if (!subject || !chapterNum || !chapterName) {
        console.error('Missing required data attributes for MCQ practice page');
        return;
    }

    const page = new MCQPracticePage(subject, chapterNum, chapterName, era);
    await page.init();
}

document.addEventListener('DOMContentLoaded', () => {
    initMCQPracticePage();
});

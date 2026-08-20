/**
 * GK Master - Main JavaScript
 * Handles navigation, data loading, and page interactions
 */

// Global data cache
const GK_DATA = {
    questions: null,
    structure: null,
    stats: null,
};

// Subject color mapping
const SUBJECT_COLORS = {
    'History': '#dc2626',
    'Geography': '#059669',
    'Indian Polity': '#2563eb',
    'Indian Economy': '#d97706',
    'Science': '#7c3aed',
    'Static GK': '#0891b2',
};

const SUBJECT_SLUGS = {
    'history': 'History',
    'geography': 'Geography',
    'polity': 'Indian Polity',
    'economy': 'Indian Economy',
    'science': 'Science',
    'static-gk': 'Static GK',
};

const SUBJECT_ICONS = {
    'History': '📜',
    'Geography': '🌍',
    'Indian Polity': '⚖️',
    'Indian Economy': '💰',
    'Science': '🔬',
    'Static GK': '📚',
};

// Utility functions
const utils = {
    slugify: (text) => {
        return text.toLowerCase()
            .replace(/[''`]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    },

    getUrlParam: (name) => {
        const params = new URLSearchParams(window.location.search);
        return params.get(name);
    },

    getSubjectFromSlug: (slug) => {
        return SUBJECT_SLUGS[slug] || slug;
    },

    getSubjectSlug: (subject) => {
        const entry = Object.entries(SUBJECT_SLUGS).find(([k, v]) => v === subject);
        return entry ? entry[0] : utils.slugify(subject);
    },

    getSubjectColor: (subject) => {
        return SUBJECT_COLORS[subject] || '#4f46e5';
    },

    getSubjectIcon: (subject) => {
        return SUBJECT_ICONS[subject] || '📖';
    },

    escapeHtml: (text) => {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    formatNumber: (n) => {
        return n.toLocaleString('en-IN');
    },
};

// Data loading
async function loadData() {
    if (GK_DATA.questions) return GK_DATA;

    try {
        const [qRes, sRes, stRes] = await Promise.all([
            fetch('data/questions.json'),
            fetch('data/structure.json'),
            fetch('data/stats.json'),
        ]);

        if (!qRes.ok || !sRes.ok || !stRes.ok) {
            throw new Error('Failed to load data files');
        }

        GK_DATA.questions = await qRes.json();
        GK_DATA.structure = await sRes.json();
        GK_DATA.stats = await stRes.json();

        console.log('Data loaded:', {
            questions: GK_DATA.questions.length,
            subjects: Object.keys(GK_DATA.structure).length,
        });

        return GK_DATA;
    } catch (err) {
        console.error('Error loading data:', err);
        // Show error message
        const main = document.querySelector('main');
        if (main) {
            main.innerHTML = `
                <div class="container" style="padding: 4rem 0; text-align: center;">
                    <h2 style="color: var(--danger); margin-bottom: 1rem;">⚠️ Failed to Load Data</h2>
                    <p style="color: var(--gray-600);">Please refresh the page or try again later.</p>
                    <p style="color: var(--gray-500); font-size: 0.875rem; margin-top: 1rem;">Error: ${err.message}</p>
                </div>
            `;
        }
        throw err;
    }
}

// Get questions for a specific chapter
function getChapterQuestions(subject, chapterNum, chapterName) {
    return GK_DATA.questions.filter(q =>
        q.subject === subject &&
        q.chapter_num === chapterNum &&
        q.chapter_name === chapterName
    );
}

// Get chapter info from structure
function getChapterInfo(subject, chapterNum) {
    const subj = GK_DATA.structure[subject];
    if (!subj) return null;

    for (const eraName in subj.eras) {
        const era = subj.eras[eraName];
        const chapter = era.chapters.find(c => c.num === chapterNum);
        if (chapter) {
            return {
                ...chapter,
                era: eraName,
                era_slug: era.slug,
                subject: subject,
                subject_slug: utils.getSubjectSlug(subject),
            };
        }
    }
    return null;
}

// Navigation helpers
function initNavigation() {
    const menuToggle = document.querySelector('.menu-toggle');
    const siteNav = document.querySelector('.site-nav');

    if (menuToggle && siteNav) {
        menuToggle.addEventListener('click', () => {
            siteNav.classList.toggle('open');
        });
    }

    // Highlight active nav item
    const currentPath = window.location.pathname;
    document.querySelectorAll('.site-nav a').forEach(link => {
        const href = link.getAttribute('href');
        if (href && (currentPath.endsWith(href) || (href === 'index.html' && (currentPath === '/' || currentPath.endsWith('/'))))) {
            link.classList.add('active');
        }
    });
}

// Toast notification
function showToast(message, duration = 3000) {
    let toast = document.querySelector('.toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, duration);
}

// Common header HTML
function getHeaderHTML(activePage = '') {
    return `
    <header class="site-header">
        <div class="container">
            <a href="${window.location.pathname.includes('/chapter/') || window.location.pathname.includes('/theory/') || window.location.pathname.includes('/subject/') ? '../' : ''}index.html" class="site-logo">
                <span class="logo-icon">🎯</span>
                <span>GK Master</span>
            </a>
            <button class="menu-toggle" aria-label="Toggle menu">☰</button>
            <nav class="site-nav">
                <a href="${getBasePath()}index.html" class="${activePage === 'home' ? 'active' : ''}">Home</a>
                <a href="${getBasePath()}analysis.html" class="${activePage === 'analysis' ? 'active' : ''}">Analysis</a>
                <a href="${getBasePath()}subject/history.html">History</a>
                <a href="${getBasePath()}subject/geography.html">Geography</a>
                <a href="${getBasePath()}subject/polity.html">Polity</a>
                <a href="${getBasePath()}subject/economy.html">Economy</a>
                <a href="${getBasePath()}subject/science.html">Science</a>
                <a href="${getBasePath()}subject/static-gk.html">Static GK</a>
            </nav>
        </div>
    </header>`;
}

function getBasePath() {
    const path = window.location.pathname;
    if (path.includes('/chapter/') || path.includes('/theory/') || path.includes('/subject/')) {
        return '../';
    }
    return '';
}

function getFooterHTML() {
    const base = getBasePath();
    return `
    <footer class="site-footer">
        <div class="container">
            <div>
                <h4>🎯 GK Master</h4>
                <p style="color: var(--gray-400); font-size: 0.875rem; line-height: 1.6;">
                    Comprehensive SSC GK & GS Previous Year Questions database with detailed analysis,
                    interactive MCQ practice, and theory notes for all subjects.
                </p>
            </div>
            <div>
                <h4>Subjects</h4>
                <ul>
                    <li><a href="${base}subject/history.html">History</a></li>
                    <li><a href="${base}subject/geography.html">Geography</a></li>
                    <li><a href="${base}subject/polity.html">Polity</a></li>
                    <li><a href="${base}subject/economy.html">Economy</a></li>
                    <li><a href="${base}subject/science.html">Science</a></li>
                    <li><a href="${base}subject/static-gk.html">Static GK</a></li>
                </ul>
            </div>
            <div>
                <h4>Resources</h4>
                <ul>
                    <li><a href="${base}analysis.html">Analysis Dashboard</a></li>
                    <li><a href="${base}index.html">All Subjects</a></li>
                </ul>
            </div>
            <div>
                <h4>Stats</h4>
                <ul>
                    <li><a href="${base}analysis.html">3,527 Questions</a></li>
                    <li><a href="${base}analysis.html">126 Chapters</a></li>
                    <li><a href="${base}analysis.html">143 Categories</a></li>
                    <li><a href="${base}analysis.html">6 Subjects</a></li>
                </ul>
            </div>
        </div>
        <div class="footer-bottom">
            <p>&copy; 2025 GK Master. All data sourced from SSC previous year question papers. For educational purposes only.</p>
        </div>
    </footer>`;
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
});

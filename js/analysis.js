/**
 * GK Master - Analysis Dashboard Charts
 * Uses Chart.js to create visualizations of question distribution
 */

async function initAnalysis() {
    try {
        await loadData();
        renderCharts();
        renderAllChaptersList();
    } catch (err) {
        console.error('Failed to initialize analysis:', err);
    }
}

function renderCharts() {
    const stats = window.GK_STATS || GK_DATA.stats;
    const structure = window.GK_STRUCTURE || GK_DATA.structure;
    const subjectMeta = window.GK_SUBJECT_META || {};
    
    // Prepare data
    const subjects = Object.keys(structure);
    const counts = subjects.map(s => structure[s].total_questions);
    const colors = subjects.map(s => subjectMeta[s]?.color || '#4f46e5');
    const icons = subjects.map(s => subjectMeta[s]?.icon || '📖');
    
    // Chart 1: Bar chart - Questions by Subject
    const ctx1 = document.getElementById('chart-subject');
    if (ctx1) {
        new Chart(ctx1, {
            type: 'bar',
            data: {
                labels: subjects.map(s => `${subjectMeta[s]?.icon || ''} ${s}`),
                datasets: [{
                    label: 'Number of Questions',
                    data: counts,
                    backgroundColor: colors.map(c => c + '88'),
                    borderColor: colors,
                    borderWidth: 2,
                    borderRadius: 6,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(30, 41, 59, 0.95)',
                        padding: 12,
                        titleFont: { size: 14, weight: 'bold' },
                        bodyFont: { size: 13 },
                        callbacks: {
                            label: function(context) {
                                const total = counts.reduce((a, b) => a + b, 0);
                                const pct = ((context.parsed.y / total) * 100).toFixed(1);
                                return `${context.parsed.y} questions (${pct}%)`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { font: { size: 12 } },
                        grid: { color: 'rgba(0,0,0,0.05)' }
                    },
                    x: {
                        ticks: { font: { size: 11 } },
                        grid: { display: false }
                    }
                }
            }
        });
    }
    
    // Chart 2: Pie chart - Subject Distribution
    const ctx2 = document.getElementById('chart-subject-pie');
    if (ctx2) {
        new Chart(ctx2, {
            type: 'doughnut',
            data: {
                labels: subjects.map(s => `${subjectMeta[s]?.icon || ''} ${s}`),
                datasets: [{
                    data: counts,
                    backgroundColor: colors,
                    borderColor: '#ffffff',
                    borderWidth: 3,
                    hoverOffset: 12
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { 
                            font: { size: 11 },
                            padding: 12,
                            usePointStyle: true,
                            pointStyle: 'circle'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(30, 41, 59, 0.95)',
                        padding: 12,
                        callbacks: {
                            label: function(context) {
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const pct = ((context.parsed / total) * 100).toFixed(1);
                                return `${context.label}: ${context.parsed} (${pct}%)`;
                            }
                        }
                    }
                }
            }
        });
    }
}

function renderAllChaptersList() {
    const container = document.getElementById('all-chapters-list');
    if (!container) return;
    
    const structure = window.GK_STRUCTURE || GK_DATA.structure;
    const subjectMeta = window.GK_SUBJECT_META || {};
    
    // Slugify function (same as Python)
    function slugify(text) {
        return text.toLowerCase()
            .replace(/[''`]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }
    
    let html = '';
    let idx = 0;
    
    for (const subject of Object.keys(structure)) {
        const subj = structure[subject];
        const meta = subjectMeta[subject] || {};
        
        html += `<h3 style="margin-top: ${idx > 0 ? '2rem' : '0'}; margin-bottom: 1rem; color: ${meta.color || '#4f46e5'}; padding-bottom: 0.5rem; border-bottom: 2px solid ${meta.color || '#4f46e5'}33;">
            ${meta.icon || '📖'} ${subject} (${subj.total_questions} questions)
        </h3>`;
        
        for (const eraName of Object.keys(subj.eras)) {
            const era = subj.eras[eraName];
            const eraSlug = slugify(eraName);
            html += `<h4 style="margin: 1rem 0 0.5rem 0; color: var(--gray-700); font-size: 1rem;">${eraName}</h4>`;
            html += '<div class="chapter-list" style="margin-bottom: 1rem;">';
            
            for (const chap of era.chapters) {
                html += `
                    <a href="../chapter/${meta.slug}-${eraSlug}-${chap.num}.html" class="chapter-card">
                        <div>
                            <span class="num">${chap.num}</span>
                            <span class="name">${chap.name}</span>
                        </div>
                        <div class="meta">
                            <span class="qcount">${chap.total_questions} questions</span>
                            <span class="links">
                                <a href="../chapter/${meta.slug}-${eraSlug}-${chap.num}.html">Practice</a>
                                <a href="../theory/${meta.slug}-${eraSlug}-${chap.num}.html">Theory</a>
                            </span>
                        </div>
                    </a>`;
            }
            html += '</div>';
        }
        idx++;
    }
    
    container.innerHTML = html;
}

// Initialize when DOM is ready
if (document.body.dataset.page === 'analysis' || window.location.pathname.endsWith('analysis.html')) {
    document.addEventListener('DOMContentLoaded', initAnalysis);
}

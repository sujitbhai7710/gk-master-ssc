# GK Master - SSC GK & GS Previous Year Questions

A comprehensive static website for SSC General Knowledge and General Studies preparation, featuring:

## Features
- **3,527 Previous Year Questions** from SSC exams (CGL, CHSL, CPO, etc.)
- **6 Subjects**: History, Geography, Indian Polity, Indian Economy, Science, Static GK
- **126 Chapters** organized by subject and era
- **143 Detailed Categories** aligned with SSC syllabus
- **Interactive MCQ Practice** - click options to check answers (green/red feedback)
- **Comprehensive Theory Notes** for every chapter
- **Analysis Dashboard** with charts showing question distribution
- **Fully Responsive** - works on desktop, tablet, and mobile
- **No Login Required** - free for everyone

## Website Structure
```
├── index.html              # Landing page
├── analysis.html           # Analysis dashboard with charts
├── subject/                # 6 subject overview pages
├── chapter/                # 126 chapter MCQ practice pages
├── theory/                 # 126 theory notes pages
├── css/style.css           # Styles
├── js/                     # JavaScript (main, mcq, analysis)
└── data/                   # JSON data files
```

## Data Source
All questions are sourced from SSC previous year question papers (2024-2025). Each question includes:
- Question text
- Source exam name, date, and shift
- Four options (a, b, c, d)
- Detailed explanation
- Correct answer

## Technology
- Pure HTML, CSS, and vanilla JavaScript
- Chart.js for visualizations (CDN)
- No build step required - static files only
- Deployed on Cloudflare Pages

## How to Use
1. Visit the homepage and select a subject
2. Choose a chapter to practice
3. Read the theory notes first (recommended)
4. Practice the MCQs - click an option to check if it's correct
5. Review the explanation after answering
6. Track your progress with the stats counter

## License
For educational purposes. All question data belongs to respective SSC exam authorities.

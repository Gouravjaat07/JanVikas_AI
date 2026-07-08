# Frontend

All client-side page code for JanVikas AI lives here.

```
frontend/
├── App.jsx                       Top-level view switcher (the real root component)
├── shared/                       Reusable pieces used by 2+ pages
│   ├── constants.js              CATEGORIES, URGENCY_COLORS, NAV, …
│   ├── Header.jsx / Footer.jsx
│   ├── AnalysisCard.jsx          Rich AI-analysis card used by Submit + Track
│   ├── KPI.jsx / ScoreBar.jsx / SliderBlock.jsx / Layout.jsx
│
├── home-page/                    Landing / marketing page
│   └── Home.jsx
├── submit-complaint-page/        Citizen complaint form
│   └── Submit.jsx
├── my-complaints-page/           Complaint tracking view
│   └── Track.jsx
├── mp-dashboard-page/            MP Executive Dashboard (KPIs, NL search, brief, …)
│   └── MPDashboard.jsx
└── transparency-page/            Public transparency portal
    └── Transparency.jsx
```

The Next.js required entry-point `/app/app/page.js` is a thin shim that just
renders `<App />` from here. Next.js's App Router requires that file at that
exact path; we cannot physically move it, so we keep it as small as possible.

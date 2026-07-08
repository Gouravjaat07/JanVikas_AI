# Backend

All server-side code for JanVikas AI lives here.

```
backend/
├── db/            MongoDB connection helpers
├── llm/           Emergent LLM proxy client + prompts
├── routes/        One file per feature (health, complaints, stats, nl-search, mp-brief, debate, seed)
├── utils/         Shared server utilities (response helpers)
└── router.js      Central dispatcher used by the Next.js API entry-point
```

The only thing that stays in `/app/app/api/` is a **thin Next.js shim** —
`/app/app/api/[[...path]]/route.js` — that forwards every request into `router.js`.
Next.js's App Router requires that file at that exact path; we cannot physically
move it, so we keep it minimal.

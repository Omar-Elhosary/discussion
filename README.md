# Discussion v2 — Vercel-Ready Neo-Brutalist Minimal Platform

## Features
- **Unified Light High-Minimalism Brand Theme** (`#FAF8F3` grid, `Anton` / `Space Grotesk` / `Cairo`, crisp `1.5px solid #111111` borders, `3px 3px 0px #111111` hard shadows, Neon Lime `#D9F241` accents).
- **Routing**:
  - `/` — 3-section Landing Page (Promotion Hero, Previous Sessions from `data/sessions.json`, Contact & Join CTA).
  - `/discussion` — Interactive Practice App with Topics & Exams sidebar, list/card view toggle, solved counter + reset, and `Join Us` CTA in the navbar.
- **Zero-Auth First-Visit Lead Capture**: Prompts for Name & Phone/WhatsApp number once and stores leads via `/api/lead` (SQLite with WAL mode).
- **External WhatsApp Link**: Controlled in `data/config.json`.
- **Previous Sessions Cards**: Controlled in `data/sessions.json`.
- **Vercel Hosting Ready**: Includes `vercel.json` with SPA rewrites and `/api/lead.js` serverless function.

## Local Run
```bash
npm install
npm run dev
```

## Deploy to Vercel
1. Push `discussion-app-v2` to GitHub.
2. Import into Vercel (Framework Preset: **Vite**).
3. Deploy — `vercel.json` handles routing automatically.

# Discussion v3 — Minimalist Light/Dark + CSV Export

## What's New
1. **Light / Dark Minimalist Toggle:** Switch directly from the Sun/Moon icon in the navbar (`data-theme="light"` or `data-theme="dark"`), persisted in `localStorage`.
2. **Landing Page Hero Visual:** Split hero layout matching your reference image with the tilted SQL `sessions` schema card, lime offset shadow, and `OMAR ZAKY` pill.
3. **CSV Export Endpoint (`/api/leads.csv`):** Download collected leads as a CSV file. Set `EXPORT_SECRET` in Vercel environment variables to protect it (`GET /api/leads.csv?key=YOUR_SECRET`).
4. **Clean Phone UI (`<= 768px`):** Removes `Solved: 0` counter and the list/card toggle icons from the navbar, keeping only `Brand`, `Theme Switch`, and `Join Us` so nothing overflows, and keeps questions in scrolling list mode.

## Local Run
```bash
npm install
npm run dev
```

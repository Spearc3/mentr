# Mentr

A guided PWA that takes people from Sri Lanka to study, Ausbildung or work in Germany, in English, Sinhala and Tamil. This is a prototype. All listings and organisations are invented, and data stays in the browser.

```bash
npm install
npm start          # optimised build on http://localhost:4173
npm run dev        # development server on http://localhost:5173
npm test           # match engine, screen-change and stage-arrival rules
npm run test:rls   # database access rules (needs local Postgres 16)
npm run visuals    # rebuild public/art/ from the masters in app-visuals/
```

Fastest demo: Start my plan → pick a route → **Fill with a sample profile** → **Plan** to see the dated roadmap → add documents → send → swipe your matches → pick one → tick off steps in the plan.

## How it is put together

- `src/domain/plan.ts` the roadmap: every step per route, timed backwards from the start month, with sources and a feasibility check
- `src/domain/` matching, journey stages, stage arrivals, screen-change rules, requirement benchmarks, sourced facts
- `src/i18n/strings.ts` all UI text as `[en, si, ta]`
- `src/screens/` one file per screen
- `src/ui/icons.tsx` line icons, drawn in code
- `src/ui/art.tsx` scene images from `public/art/`, toned down in CSS
- `src/ui/kit.tsx`, `src/styles.css` the design system: buttons, pills, sheets, ring, light and dark themes
- `parked/` the advisor console and chat, removed from the app for now
- `scripts/optimize-visuals.py` turns `app-visuals/` into right-sized files and a mint icon set for dark mode
- `e2e/` browser checks for layout, the full journey, motion, contrast, speed and offline use. **Out of date since the December 2026 redesign**: they still expect the advisor and the old screens.
- `supabase/schema.sql` production schema with row-level security (not yet connected)
- `docs/PRODUCT-BRIEF.md` legal findings, data sources, decisions, next steps
- `docs/VISUAL-PROMPTS.md` how the visuals are made and how the app moves

## Visuals

Icons are line icons in `src/ui/icons.tsx`. The scene images still come from the pipeline in `app-visuals/` (`npm run visuals`), shown desaturated and darkened so they sit behind type. Replacing them with real photography of Sri Lanka and Germany would finish the look.

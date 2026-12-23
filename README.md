# DayBloom 🌸

An original soft life planner: habits that bloom, a water glass that pours, calendar,
daily page, goals, journal, library, money, vision board, notes, Sunday reset,
quick capture, themes + evening mode, XP/levels and statistics — animated throughout
(opening landscape scene with parallax + growing sprout, bubble-pop clicks, liquid
habit fills, petal bursts, 3D card tilt, cursor glow, breathing timer, drag-the-moon sleep).

Built as reference-inspired (feature structure from digital-planner reels + a planner
web app) with original name, look, wording and artwork.

## Run locally (₹0, no install needed)

```sh
cd app
npm start          # or: node backend/server.js
# open http://localhost:4173
```

The local server serves the frontend and the `/api/*` backend on one port.
Without a database URL, data is stored in `backend/data/db.json` (git-ignored);
the browser also keeps a localStorage offline cache.

## Architecture (NutriAI-style, simplified to one deploy)

NutriAI runs a separate frontend + backend on Vercel with Neon Postgres (Prisma).
DayBloom keeps the same shape — frontend + API + Postgres — in **one** Vercel project:

```
index.html / style.css / app.js   frontend (vanilla, no build step)
api/index.js                      Vercel serverless entry for /api/*
backend/handler.js                API: auth, state sync, server-computed stats
backend/server.js                 local dev server (static + API)
db/schema.sql                     Postgres model (users + per-user JSONB planner state)
vercel.json                       /api/* rewrite + security headers
test/api.test.js                  API tests (npm test)
```

- **Auth:** guest device account (instant, no sign-up wall) plus email/password
  register/login endpoints (scrypt hashes, HMAC tokens — same idea as NutriAI's JWT+bcrypt).
- **Data model:** one JSONB document per user (`daybloom_state.state`) holding all
  collections — habits, events, inbox, daily pages, goals, journal, books,
  transactions, vision cards, notes, reset — synced atomically from the frontend.
  `db/schema.sql` notes the future normalised tables if per-collection querying is needed.
- **Statistics:** `GET /api/stats` computes XP/level, habit completion, consistency,
  best streak, goals average, books/pages, spending by category, budget remaining,
  events this week/month and mood average from stored data (NutriAI-style stats route).
- **API:** `GET /api/health`, `POST /api/auth/guest|register|login`,
  `GET|PUT /api/state`, `GET /api/stats`, `GET /api/export`, `DELETE /api/account`.

## Deploy (free tiers only)

**Live (23 Dec 2026): https://flying-tungsten-2eyp92t.tmp.now** — Vercel
temporary deployment of the app exactly as built (Marigold + Indian touch, no
UI change). Temporary deployments expire ~59 minutes after creation unless
claimed into Aarya's Vercel account. Repo: https://github.com/aaryapatel1807/daybloom
(pushed 23 Dec 2026). Permanent route: import that repo as Vercel project
`daybloom` (connector project-creation returned 403, so this is a dashboard
step), and set `DATABASE_URL` (free Neon Postgres) + `JWT_SECRET`
env vars. Until then the API uses an ephemeral file store and the browser
localStorage cache is the durable copy. Test loop report:
`../TEST-LOOP-REPORT.md` (5 personas, round 2 clean 62/62).

Original permanent-deploy steps:

1. Create a free Postgres database on **Neon** (neon.tech) → copy its connection string.
2. Push this `app/` folder to a GitHub repo (e.g. `daybloom`).
3. Import the repo into **Vercel** (free Hobby plan), framework preset "Other", no build command.
4. Set environment variables in Vercel:
   - `DATABASE_URL` = the Neon connection string
   - `JWT_SECRET` = a long random string
5. Deploy. The API creates its tables automatically on first request
   (`pg` is the only dependency, installed by Vercel from `package.json`).
6. Optional later: custom domain, Google sign-in (like NutriAI), PWA install prompt.

## Notes

- Demo data is seeded on first open and is fully editable/deletable.
- Animations respect `prefers-reduced-motion`; the opening scene is skippable
  (tap) and near-instant for returning users.
- Export your data anytime from Settings (JSON/CSV).

## Differentiation upgrade (23 Dec 2026)
- **Marigold theme** (default for new users): turmeric/marigold orange, peacock teal, rose, cream + paisley-mandala accents; other themes + evening mode unchanged.
- **Indian touch:** ₹ with Indian formatting (₹1,25,000), English/हिन्दी/ગુજરાતી UI toggle, 2026–2027 Indian festivals in Calendar (lunar dates marked ~ tentative) + next-festival dashboard card, UPI/Cash/Card/Bank methods and Indian categories (Chai, Auto/Rickshaw, Recharge, Mess/Hostel, Kirana, College fees…); quick capture understands "spent 50 on chai via upi".
- **Study module:** exam countdowns, subjects + syllabus sliders, weekly timetable, assignments with overdue highlights, revision streaks (seeded B.Tech CSE demo data).
- **Focus timer:** 15/25/45/60/custom + 5-min break, growing-plant animation that blooms on completion, session log, +XP, feeds Deep work habit.
- **WhatsApp share:** "Share my day" opens wa.me with a summary — user sends it themselves.
All new data persists in localStorage and syncs to the backend state like existing data.

## Realistic artwork (23 Dec 2026)
Photorealistic Indian landscape photos replace the illustrated banner/orchard/opening artwork: `public/realistic/banner-morning.webp` (default), `banner-evening.webp` (evening mode), `banner-night.webp` (evening mode late night), `orchard.webp` (Orchard card, fruit dots overlay progress). Morning photo is also the opening-video poster and code-opening backdrop. Layout, features, Marigold/Indian touch unchanged.

## Realistic opening video (23 Dec 2026)
`public/daybloom-opening.mp4` is the photorealistic opening (real trees, sunrise
lake, marigolds → dashboard), web encode 1280×720 H.264 CRF 35 (preset
veryslow), 742 KB, faststart — the largest encode that pushes over the VM's
SSH proxy (911 KB+ packs disconnect; 1080p CRF 28 / 2.9 MB and 720p CRF 27 /
1.9 MB encodes were made and frame-checked but could not be pushed).
Masters stay outside the repo (too large for git/web autoplay):
4K master (3840×2160, 41 MB) at
`~/workspace/video-projects/f7ecf047-e9e3-5007-8eea-c50a33c532a1/daybloom-opening-realistic-4k.mp4`,
native take (1280×720, ~15 Mbps) beside it as
`daybloom-opening-realistic-native720.mp4`, plus the sharper web candidates
`daybloom-opening-realistic-web1080-crf28.mp4` (2.9 MB) and
`daybloom-opening-realistic-web720-crf27.mp4` (1.9 MB) for a future
browser-upload swap.

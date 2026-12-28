Use ck:cook to implement this task (invoke the `cook` skill; if you lack it: plan, implement, compile, test, no mocks).

# Task: step 2, replace Vite with Next.js

Work context: D:/AShiroru/ProgramCode/Project/Personal/Portfolio_An-22/Portfolio_An-22 (git root)
App folder: `Portfolio_An-22/` inside the git root. Branch: `feat/nextjs-3d-landing`. Stay on it.

## Read first
- `docs/SDS.md` (sections 2 and 3) and `docs/DESIGN.md` (all). These are approved. Follow them.
- `docs/plans/261228-0150-nextjs-3d-landing/plan.md`, step 2 only.

## Files you own
Everything in `Portfolio_An-22/` except `public/`, `README.md` and `ai-prompt.md`. Do not touch `docs/`, `old version/`, or the root files.

## Do
1. Replace Vite with the current stable Next.js (App Router, TypeScript strict, `src/` dir, npm). React must satisfy `>=19 <19.4`, because React Three Fiber comes in step 3. Check current Next.js docs; do not rely on memory.
2. Remove the Vite config, `index.html`, Vite tsconfigs, `src/main.tsx`, `src/App.tsx`, `src/vite-env.d.ts` and `src/components/homepage/`. Git keeps the history.
3. Tailwind v4 through PostCSS. Put the six DESIGN.md colours in `@theme` in `src/app/globals.css`.
4. Load the three fonts with `next/font/google`, with the `vietnamese` and `latin` subsets.
5. `src/app/layout.tsx`: `lang="vi"`, metadata, skip link, navbar, footer. Footer credits the An-22 model as DESIGN.md says, linking to https://sketchfab.com/3d-models/antonov-an-22-antei-291cbafe52314c159d0c80a17aa48eef and https://creativecommons.org/licenses/by/4.0/
6. `src/app/page.tsx`: static landing with four full-height sections plus an ending. Text lives in `src/content/`, separate from the components in `src/components/landing/`. Titles in order: "Từ số 0", "Những bước đầu", "Có lúc không thấy đường", "Giờ nhìn được xa hơn", ending "Chuyến bay chưa hạ cánh".
   - Known facts you may use: Shiroru, software engineer in Vietnam, FPT University since 2023, learning software engineering, cyber security and English, loves aircraft, travel, photography and video.
   - Do not invent anything else about this person. Where a personal story is missing, use one short neutral sentence.
   - Section 4 lists RecipeHub (coffee formula management, .NET 8 microservices, Next.js), MA6_Debt (wallets, debts and spending, full stack), VChibi (desktop pet for Windows, C#, WPF), QueenFlight (live flight radar, Next.js, .NET 9, label "Đang làm dở"). Plain list for now.
7. Navbar links only to sections that exist on the page. No dead links, no `href="#"`.
8. Working `dev`, `build`, `start` and `lint` scripts. Commit-ready `package-lock.json`; `.gitignore` covers `.next`.

## Constraints
- No 3D, no GSAP, no Supabase, no extra UI libraries in this step. YAGNI, KISS, DRY. Files under 200 lines, kebab-case names.
- UI copy is Vietnamese with correct accents, in the voice "mình". No em or en dashes in UI copy.
- Do not use `fuko.png`, `background.jpg` or the 747 videos. Do not delete them.
- Do not commit or push. Do not read any `.env` file.

## Acceptance
- `npm run lint` and `npm run build` exit 0 in `Portfolio_An-22/`.
- `/` renders all five parts from the server. No console errors. No horizontal scroll at 375px width.
- Keyboard focus is visible. Text contrast is at least 4.5:1.
- No remaining reference to vite or react-router.

End with `Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT` and a 1-2 line summary.

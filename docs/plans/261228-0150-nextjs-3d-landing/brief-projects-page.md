# Brief: page /projects (trial for DeepSeek Flash)

Use ck:cook to implement this task (invoke the `cook` skill; without it: plan, implement, check types, test, no mocks). App folder: `Portfolio_An-22/`. Read first: `docs/DESIGN.md`, `docs/REFERENCES.md`, `Portfolio_An-22/src/app/globals.css`, `Portfolio_An-22/src/components/landing/project-list.tsx`.

**Another worker is editing the 3D scene in the same folder right now.** Touch only your files. Anything else that needs changing: write it in the report.

## Your files

- Create: `src/app/projects/page.tsx`, `src/app/projects/[slug]/page.tsx`, `src/components/projects/*`, `public/images/projects/*`
- Edit: `src/content/projects.ts` only by adding fields. `slug`, `title`, `summary`, `stack`, `badge` keep their names and types, the landing uses them.
- Not yours: `globals.css`, `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/xem-canh`, `src/components/{flight,explore,landing,ui}`, other `src/content` files, `package.json`, `docs/`.

## Content: facts only

| Project | Folder with the README | GitHub |
|---|---|---|
| RecipeHub | `D:/AShiroru/LessonFPT/semester 8/project-prn-prm/RecipeHub` | https://github.com/UGing265/RecipeHub |
| MA6_Debt | `D:/AShiroru/ProgramCode/Project/Personal/MA6_Debt` | https://github.com/UGing265/MA6_Debt |
| VChibi | `D:/AShiroru/ProgramCode/Project/Personal/VChibi` | https://github.com/UGing265/VChibi |
| QueenFlight | `D:/AShiroru/ProgramCode/Project/Personal/QueenFlight` | https://github.com/UGing265/QueenFlight |

- In those folders read only `README.md` (and `docs/user-guide.md` for VChibi). Change nothing there. Never open `.env` files, configs, seeds or databases. Never copy accounts or passwords, the RecipeHub README lists demo ones.
- Write Vietnamese, short, plain, first person "mình". Every claim must be in the README. No numbers, results, users or roles that are not there.
- RecipeHub is a team course project. The owner's part is unknown: leave `role` empty, do not show it, and list it as an open question. Do the same for any other missing fact.
- VChibi may link to its GitHub Releases page. QueenFlight keeps the badge "Đang làm dở". No website links exist yet.

## Images

- VChibi only: `docs/images/app.png` and `docs/images/editor.png`, converted to WebP, max 1600 px wide, under 200 KB each, with Vietnamese alt text. Look at them before using them.
- The others have no approved image. Do not take screenshots from their folders, they may show private data. No placeholder boxes, no stock or generated images. Design the page so an entry without an image looks finished.

## Page

1. `/projects`: heading, one intro line, then the four projects in the order above. Each one is a large full-width row, not a card grid: big name in the display font, one sentence, stack in mono, buttons "Xem chi tiết" and "GitHub". Image with a sharp edge beside the text on desktop, above it on mobile.
2. `/projects/[slug]`: problem, what it does, how it is built, links, link to the next project. Unknown slug gives 404. Static params for the four slugs, own title and description.
3. Use the existing colours, fonts and spacing. Background night, text fuselage, one yellow button per screen at most. No gradients, no shadows, no blur, no icons library, no new dependency. Server components only.
4. External links: new tab, `rel="noopener noreferrer"`, and the visible or accessible text says GitHub.

## Checks

- Do NOT run `npm run build`, `npm install` or a dev server: the other worker and the owner share this folder. Use `npx tsc --noEmit` and `npx eslint src/app/projects src/components/projects src/content/projects.ts`. Errors in files that are not yours: ignore, mention them.
- The owner's dev server on http://localhost:3200 serves your pages. Check all five pages answer 200, an unknown slug answers 404, and look at 1440x900 and 375x812 screenshots if you have a browser tool. Do not stop that server.
- Files under 200 lines, kebab-case. No em or en dash in the text on the page. Vietnamese spelling checked.
- No commit, no push. Remove temporary files that you made, only yours.

End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT, a 1-2 line summary, and the open questions for the owner.

# Brief: add images to the projects pages

Use ck:cook to implement this task. Follow the repo's `AGENTS.md` if there is one.

## Files you own
- `Portfolio_An-22/src/content/projects.ts`
- `Portfolio_An-22/src/components/projects/*`
Another worker is editing every other file. Do not touch, format, stage, commit or push anything else. Image files already exist, do not change them.

## Images (all in `/images/projects/`)
RecipeHub, landscape, in this order:
1. `recipehub-landing.webp` 1200x750, "Trang giới thiệu"
2. `recipehub-recipe.webp` 1200x750, "Công thức có phiên bản và định lượng"
3. `recipehub-ai-draft.webp` 1200x750, "Tạo bản nháp công thức bằng AI"
4. `recipehub-quiz.webp` 1200x750, "Bài kiểm tra cho barista"
5. `recipehub-handbook-cover.webp` 1200x848, "Bìa sổ tay PDF"
6. `recipehub-handbook-contents.webp` 1200x848, "Mục lục sổ tay PDF"
7. `recipehub-handbook-recipe.webp` 1200x848, "Trang nguyên liệu trong PDF"
8. `recipehub-handbook-steps.webp` 1200x848, "Trang quy trình trong PDF"
RecipeHub, portrait: `recipehub-mobile.webp` 780x1688, "Trên điện thoại"
MA6_Debt, landscape: `ma6-debt-web.webp` "Trang giới thiệu", `ma6-debt-web-wallets.webp` "Các bước thiết lập ví" (both 1200x750)
MA6_Debt, portrait 780x1688: `ma6-debt-mobile.webp` "Trên điện thoại", `ma6-debt-mobile-wallets.webp` "Thiết lập ví", `ma6-debt-mobile-transaction.webp` "Ghi giao dịch"
Check real sizes with sharp and use those. Look at each image and write a true Vietnamese alt text.
QueenFlight stays without images: the owner says it is not ready.

## Work
1. Detail page: first landscape image full width of the column, the other landscape images in two columns from `lg`, one column below. An odd last image must not leave a hole that looks like a mistake.
2. Portrait images: their own row, each at most about 16rem wide, centred on phones, side by side from `sm`. Never stretched to full width.
3. The first image on a detail page uses eager loading (Next.js 16 property), to remove the LCP warning. List page: only the first row's image.
4. Wording: replace "Mình là chủ repository." and "Mình là tác giả." with "Mình tự làm.". RecipeHub `role` stays empty.
5. RecipeHub `does`: add AI recipe drafts and versioned PDF handbooks if they are missing. Facts only from RecipeHub's README and code. Never copy demo accounts or passwords.
No dash characters (em or en) in Vietnamese copy.

## Check
`npx tsc --noEmit` and `npm run lint` in `Portfolio_An-22/`. Do NOT run `npm run build` (the dev server on port 3200 uses the same folder; use that server to look). View `/projects`, `/projects/recipehub`, `/projects/ma6-debt` at 1440, 768 and 375 wide: no sideways scroll, no console warnings.

End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT and a 1 to 2 line summary.

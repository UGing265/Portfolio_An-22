# Brief: step 5, post list and editor for the owner

Use ck:cook to implement this task (if you lack it: plan, implement, compile, test, no mocks).

Repo root: `D:/AShiroru/ProgramCode/Project/Personal/Portfolio_An-22/Portfolio_An-22`, app in `Portfolio_An-22/`. Branch `feat/redesign-blog-projects`. Read `plan.md` next to this file (step 5), `docs/REFERENCES.md` (section on managing posts), `docs/DESIGN.md`, then `src/app/admin/**`, `src/components/editor/**`, `src/lib/admin/**`, `src/lib/post-content.ts`, `src/components/reading/post-body.tsx` and the admin check scripts.

## Goal

One owner writes here, on a computer, often for an hour. It should feel like a good newsroom tool: everything needed in sight, nothing jumping, no browser dialogs. Light ground, the site's own fonts and colours.

## Post list, `/admin`

1. A table: cover (small, contour lines when there is none), title, kind, topic, state, last change, a three-dot menu. Use the page's width.
2. Search without Vietnamese marks (reuse `post-search.ts`), filters for kind, state and topic, sort by last change, publication date or title. State in the address, like `/blog`.
3. Menu: Sửa, Xem (public posts only, opens `/blog/<slug>`), Xóa. Deleting asks in a native `<dialog>` that names the post. Keyboard and focus work.
4. Counts for all, public, private, draft double as the state filter.
5. Phone: rows become simple cards. Covers are signed in one request.

## Editor

1. Two columns on wide screens: title and body on the left, settings on the right (state, kind, topic, tags, address, summary, cover). One column on small ones. Save, state and preview stay in sight while scrolling a long post.
2. Kind switch at the top: Bài viết, Nhật ký, Video YouTube. For a video, a field for the YouTube address comes first; the video goes to the top of the body through the present `addYoutube`. A video post without a video may be saved as draft or private, not made public.
3. Address made from the title until the owner edits it or the post has been public once. Changing the address of a public post warns that old links stop working.
4. Tags: type and press Enter or comma, remove with a button or Backspace, suggestions from tags already in use. At most 10, 30 characters each, trimmed, no two that differ only by case or marks. Checked again on the server.
5. Cover: upload, replace, remove, a description, the 16:10 frame as on the blog (whole picture, never cropped), the text "Nên dùng 1600×1000". Use the present shrinking and upload.
6. Toolbar, sticky, in groups with icons, names and shortcuts for assistive tech: undo, redo; paragraph, H2, H3, H4; bold, italic, underline, strike, highlight, code; superscript, subscript; left, centre, right; bullets, numbers, quote, code block, rule; link, unlink, picture, YouTube; clear formatting. Pressed state follows the cursor. Highlight has one colour that is readable on the dark reading page.
7. No `window.prompt` or `window.confirm`: links and YouTube use a small panel at the toolbar with its own error text; publishing and deleting use a native `<dialog>`. Focus returns to the text and its selection survives.
8. Preview: a button opens a full-window dialog that shows the present, unsaved text exactly as the reading page does, by reusing its components. No new route, nothing saved.
9. Word count, "Đã lưu lúc ..." and "Có thay đổi chưa lưu". Ctrl+S saves. The warning when leaving stays. No autosave.
10. Pictures also by paste and drop into the text, through the same upload.

New packages: only `@tiptap/extension-highlight`, `-subscript`, `-superscript`, `-text-align`, at the version of the others. Underline is already in the starter kit.

## Data rules, the important part

1. `parseDoc` stays an allow-list and rebuilds what it stores. New: marks `underline`, `highlight` (no attributes), `subscript`, `superscript`; heading level 4; `textAlign` on paragraph and heading, only `left`, `center`, `right`, stored only when not left. Anything else is refused or dropped as today. `post-body.tsx` renders all of it, and its contents list keeps to levels 2 and 3.
2. The cover is a `media` row of the post with `is_cover`. It is part of the save: `PostInput` gets tags, cover id and cover description. The server checks that the cover is an image of this very post.
3. The cover counts as used in `hideUnused` and `show`. It is public only when the post is public. When the post goes private, or the cover is replaced or removed, its file moves and old links die, exactly like pictures in the body. A failed move is told and finished by the next save, as now.
4. At most one cover: a unique index enforces it, so clear the old mark before setting the new one, and let no failure in between leave a public post with a picture that should be hidden.
5. The optimistic check on `updated_at`, the refusals for signed-out and non-admin users, and the messages without database text stay as they are.

Do not edit migrations or touch the real database: the owner may not have applied `20261229020000_covers_tags_video.sql` yet. The stand-ins must have its columns and constraints.

## Constraints

YAGNI, KISS. Files kebab-case, under 200 lines (split `post-editor.tsx`). Interface words: few, plain Vietnamese, no en or em dashes, no raw ids shown. Public pages must not load editor code. Do not commit, push or switch branch; do not read any `.env*`; never sign in to or write to the real Supabase project. About 2 GB of memory is free: one build, one server, one browser at a time, nothing left running.

## Verify

Lint, build, all five checks, with new cases for: tags accepted, refused and normalised; each new mark, level 4, alignment and their refusals; the cover through publish, private, replace, remove and a failed move; a cover of another post refused; two covers impossible; a video post without a video; list search, filters and sort; everything refused for signed-out and non-admin users. Then drive the real page in a headless browser: write a post with every button, link panel, cover, tags, preview, save, publish, reopen and compare; keyboard only once. Screenshots of list and editor at 1440x900, 1280x720, 390x844, empty and full, all panels and dialogs. Critique as a designer and improve at least once. Update the admin lines in `docs/SDS.md` and `docs/DESIGN.md`. Remove temporary files.

End with what you changed, what is not verified, then `Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT` and a one or two line summary.
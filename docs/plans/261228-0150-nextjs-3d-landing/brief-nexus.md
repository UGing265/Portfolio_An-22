# Brief: add Nexus as the fifth project

Use ck:cook to implement this task. Start only after the repaint, loading screen and stills are finished.
Rules: no commit, no push, no `.env` reading, no database work, files under 200 lines, remove temporary files.

## Goal

The hold shows five crates in this order: RecipeHub, **Nexus**, MA6_Debt, VChibi, QueenFlight. The owner will add more projects later, so nothing may be hard-coded to four or five: hold length, camera path, progress values, exit and pass positions, crate places and counters derive from the project count. `cargo.ts` stays free of three.js; the flight-plan check must import it in node.

## Content for `src/content/projects.ts` (use this Vietnamese text as written)

- slug `nexus`, title `Nexus`
- summary: Giúp nhóm sinh viên khởi nghiệp biết bài mình sai ở đâu và nên sửa gì trước.
- shortRole: Dự án nhóm 6 người, mình làm fullstack một phần web.
- stack: Next.js, Hono, PostgreSQL
- github: https://github.com/CHECKPOINT-00/nexus-platform
- website: https://nexusforstartup.site/ (new optional `website` field; show it as "Mở website" wherever the GitHub link shows)
- role: Dự án nhóm 6 người. Phần code của mình gồm luồng gửi và quản lý hồ sơ dự án, bước kiểm tra nhóm, trang quản trị, đăng nhập bằng email và Google, thông báo, ví và lịch sử mua lượt, mục bài viết và bản điện thoại. Một bạn khác trong nhóm viết phần lớn code còn lại.
- context: Dự án của môn khởi nghiệp ở FPTU. Sinh viên trong môn phải nộp tài liệu ý tưởng qua từng vòng. Các bạn không thiếu lời khuyên: hỏi AI, hỏi anh chị, xem bài mẫu, nghe giảng viên nhận xét. Nhóm mình bắt đầu bằng cách đọc bài và góp ý thủ công cho 9 nhóm, rồi mới làm thành web.
- problems:
  - Nghe nhiều góp ý nhưng vẫn không biết tài liệu sai ở đâu, vì sao sai và nên sửa phần nào trước.
  - Bài bị điểm thấp thường chỉ còn vài ngày để sửa, sửa nhầm chỗ là hết giờ.
  - Sửa xong không biết bản mới có tốt hơn bản cũ không.
  - Góp ý thủ công thì chậm, còn lịch sử nằm rải rác ở biểu mẫu, Drive và tin nhắn.
- solution: Nhóm tải tài liệu lên, Nexus đọc và trả báo cáo: chỗ nào chưa hợp lý, trích đúng câu trong bài, giải thích vì sao và nên sửa gì trước. Sửa xong thì chấm lại để so với bản trước. Nhóm chưa có ý tưởng vẫn vào được bằng bước kiểm tra nhóm miễn phí. Nexus không làm bài hộ và không hứa điểm.
- does:
  - Đánh giá theo từng giai đoạn: ý tưởng, thị trường, mô hình kinh doanh, tài chính và pitch.
  - Trả báo cáo có trích dẫn từ bài nộp và thứ tự nên sửa.
  - Chấm lại bản đã sửa và so với báo cáo trước.
  - Kiểm tra nhóm và ý tưởng miễn phí, chỉ ra vai trò còn thiếu.
  - Ví, mua lượt bằng mã QR, thông báo trong app và qua email.
- howBuilt: Frontend dùng Next.js 16, React 19 và Mantine. Backend dùng Hono, Better Auth, Prisma với PostgreSQL, BullMQ với Redis cho việc chạy nền và Centrifugo cho cập nhật trực tiếp. Cả dự án nằm trong một monorepo Bun và Turborepo.

Do not add revenue, customer counts, grades, teammates' names or anything from internal documents.

## Pictures

Take them only from public pages of the website, logged out: do not sign in, submit forms or create an account. Home page at 1200x750, one or two more public sections or pages that show the product (sample report, stages, articles), and the home page on a phone (390x844 at 2x). Save as WebP in `public/images/projects/nexus-*.webp` like the others, with Vietnamese alt text describing what is really in the picture. Set `PICTURES.nexus` with the home screen and the phone. No cookie banner, no half-loaded page, no personal data.

## Cargo shape

A document being reviewed: a tall low-poly sheet on a stand with a few lines of text as bars. A magnifying glass passes slowly down the sheet; one line under it turns red, then blue when it has passed. Same matte low-poly style, size and hover behaviour as the other shapes in `cargo-models.ts`. Keep white, black and blue, red only on that line.

## Done when

- Landing on desktop: five crates, each with its own stop, no crate overlapping another or hiding behind the text; hologram, overview, arrows and Escape work for all five, counter says `/ 5`.
- The exit through the light and the final pass look as before, only later in the scroll.
- `/projects`, `/projects/nexus`, the phone list and the reduced-motion version include Nexus; website link opens in a new tab with `rel="noopener noreferrer"`.
- Existing links to other projects still work.
- Lint, build and the flight-plan check exit 0; no console errors.
- End with Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT and a two-line summary.

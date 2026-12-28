# Plan: SHIRORU, toàn bộ web trong 1 plan, 1 nhánh

**Mục tiêu:** landing 3D An-22 + trang chia sẻ hành trình từ số 0 + editor tự viết bài.
**Cách làm:** tất cả trên `feat/nextjs-3d-landing`. Mỗi bước = 1 commit, build pass, bạn xem rồi mới đi tiếp. Sai thì revert đúng bước đó.

## Phần 1: Nền móng
1. **Docs:** `docs/DESIGN.md` (màu, font, chuyển động), `docs/SDS.md` (sơ đồ, thư mục, bảng DB, quyền). Bạn duyệt trước khi code.
2. **Next.js:** thay Vite bằng App Router + TypeScript + Tailwind trong `Portfolio_An-22/`. Có navbar, footer, đúng font và màu.

## Phần 2: Landing 3D
3. **An-22 đứng yên:** nén model, React Three Fiber, xoay bằng chuột, thử quay cánh quạt.
4. **Chuyến bay:** GSAP ScrollTrigger lái camera: đường băng, cất cánh, xuyên mây, bay bằng.
5. **Nội dung cứng:** giới thiệu, các mốc, project, liên hệ trong `src/content/`.
6. **Mobile và máy yếu:** ảnh tĩnh thay 3D, tôn trọng cài đặt tắt chuyển động.

## Phần 3: Dữ liệu và bài viết
7. **Supabase:** bảng `posts`, `topics`, `media`; RLS chặn bài private ngay tại DB, chỉ bạn được ghi. Test bằng tài khoản khách.
8. **Trang đọc:** danh sách, lọc theo chủ đề (SE, an ninh mạng, tiếng Anh, đời sống), trang bài, thư viện ảnh, nhúng YouTube.
9. **Đăng nhập + editor:** viết, chèn ảnh, lưu nháp, private/public. Mặc định private.
10. **Backup:** GitHub Actions xuất DB và ảnh định kỳ ra nơi lưu riêng tư, không để trong repo public. Thử khôi phục 1 lần.

## Phần 4: Ra mắt
11. **SEO, ảnh xem trước khi share, ghi tên tác giả model, kiểm tra bảo mật.**
12. **Deploy:** nối GitHub trên vercel.com, Root Directory = `Portfolio_An-22`, thêm biến môi trường. Push và merge khi bạn đồng ý.

## Kiểm tra mỗi bước
- `lint` và `build` pass; xem browser desktop và mobile. Tôi tóm tắt file nào đổi, vì sao, nên đọc file nào trước.

## Cần từ bạn
- Trước bước 3: tải GLB "Antonov AN 22 Antei" của helijah trên Sketchfab (cần đăng nhập).
- Trước bước 5: mốc thời gian, 2-3 project thật, ảnh, link liên hệ.
- Trước bước 7: tạo project Supabase. Key để trong `.env.local`, không dán vào chat, không commit.
- Trước bước 10: chọn nơi lưu backup.

## Rủi ro
- Cánh quạt dính thân: tách bằng Blender, hoặc dùng đĩa quay mờ.
- Nhánh sống lâu: commit nhỏ, có thể deploy preview trên Vercel sau bước 6 để xem sớm.

## Chia việc (chốt 28/12/2026, áp dụng sau khi xong bước 3)
- **Sonnet:** cảnh 3D, mọi giao diện (kể cả trang `/projects`), database, đăng nhập, editor, bảo mật.
- **DeepSeek Flash:** việc vặt, không quyết định giao diện: thu gom thông tin dự án vào `src/content/`, nén và đổi tên ảnh, soát chính tả, cập nhật docs, script kiểm tra nhỏ.
- Thử nghiệm: Flash làm trang `/projects` trước. Không đạt thì Sonnet làm lại.
- Tối đa 2 thợ. Không sửa chung file. Không chạy việc khác khi đang đo tốc độ.

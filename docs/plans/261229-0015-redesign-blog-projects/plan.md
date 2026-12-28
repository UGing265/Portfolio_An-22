# Làm lại menu, Dự án, Blog và trình soạn bài

Nền tối cho Dự án, Blog, trang đọc bài và Ảnh và video. Trang quản lý và soạn bài giữ nền sáng như news. Chuyến bay 3D ở trang chủ giữ nguyên. Web tham khảo đã ghi ở `docs/REFERENCES.md`.

## Ai làm gì
- **Sonnet 5.6 (thợ chính):** toàn bộ code giao diện, database, trình soạn bài và script kiểm tra. Dùng lại phiên đang mở.
- **DeepSeek Flash (việc vặt):** soát chính tả chữ trên giao diện, cập nhật `docs/SDS.md`, `docs/DESIGN.md`. Chỉ chạy sau khi Sonnet xong bước đó, không sửa code.
- **Tôi:** viết đề bài từng bước, đọc code, tự chạy kiểm tra, chụp màn hình cho bạn xem, commit và push.
- **Bạn:** xem và duyệt sau mỗi bước, chạy một file SQL ở bước 4, merge.

## Cách làm chung
- Nhánh mới `feat/redesign-blog-projects`, tách từ nhánh hiện tại. Web thật chỉ đổi khi bạn duyệt xong hết.
- Mỗi bước là một lần xem và commit riêng. Bước trước bạn chưa duyệt thì chưa làm bước sau.
- Bước nào cũng phải qua lint, build và đủ 5 bộ kiểm tra đang có, rồi xem trên máy tính và cỡ điện thoại.

## Bước 1: Menu icon (Sonnet)
- Bỏ thanh đen và 4 chữ. Còn chữ SHIRORU bên trái, một nút icon bên phải.
- Bấm vào mở menu phủ màn hình: chữ lớn kèm icon cho Hành trình, Dự án, Blog, Ảnh và video. Dưới cùng có Email và GitHub.
- Đóng bằng nút X, phím Esc hoặc chọn một mục. Dùng được bằng bàn phím.
- Nút phải nhìn rõ trên cả 4 kiểu trời của trang chủ.
- File: `site-navbar.tsx`, `site.ts`, thêm `site-menu.tsx`.

## Bước 2: Trang Dự án "Khoang hàng" (Sonnet)
- 5 dải ảnh đứng kín màn hình, đánh số Lô 01 đến Lô 05. Rê chuột hoặc Tab tới thì dải mở rộng, hiện tên, bài toán và công nghệ.
- Bấm vào thì ảnh phóng to thành đầu trang chi tiết. Trình duyệt không hỗ trợ thì chuyển trang bình thường.
- Quá 5 dự án thì kéo ngang, không cướp cuộn chuột. Điện thoại xếp dọc.
- **Bìa tự vẽ** bằng đường đồng mức cho thứ không có ảnh, như QueenFlight. Mỗi tên ra một hình cố định. Blog dùng lại bìa này.
- Trang chi tiết: ảnh lớn đầu trang, xen ảnh giữa các đoạn kể. Chữ đã viết giữ nguyên.
- File: `src/app/projects/`, `src/components/projects/`, thêm `contour-cover.tsx`.

## Bước 3: Trang Blog và trang đọc (Sonnet)
- Địa chỉ mới `/blog`. Link `/posts` cũ tự chuyển sang, kể cả link từng bài.
- Đầu trang: ô tìm kiếm gõ không dấu vẫn ra, lọc theo chủ đề và loại.
- Bài mới nhất nằm lớn trên cùng. Dưới là thẻ to nhỏ xen kẽ, nhật ký là mẩu nhỏ chỉ có chữ.
- Ít bài vẫn phải đẹp, vì hiện mới có 1 bài.
- Trang đọc: mục lục khi bài có từ 3 đề mục, nút chia sẻ, bài cùng chủ đề.
- File: `src/app/blog/`, `src/components/reading/`, `posts.ts`, `sitemap.ts`, các script kiểm tra đang gọi `/posts`.

## Bước 4: Database cho ảnh bìa, thẻ, Video (Sonnet viết, bạn chạy)
- Thêm một file SQL mới, chỉ thêm chứ không xóa hay sửa dữ liệu cũ: cột thẻ cho bài, đánh dấu ảnh nào là bìa, loại bài Video.
- Đánh dấu bìa ngay trên bảng ảnh để sao lưu và khôi phục vẫn chạy được như cũ.
- Bìa của bài private cũng private. Chuyển bài về private thì link ảnh bìa cũ phải chết. Có kiểm tra riêng cho việc này.
- Thứ tự: tôi chạy sao lưu, bạn dán SQL vào Supabase, tôi kiểm tra lại. Bản dev và web thật chung một database, nên phải làm đúng thứ tự.

## Bước 5: Quản lý và trình soạn bài kiểu news (Sonnet)
- **Danh sách:** bảng có ảnh bìa, tiêu đề, loại, trạng thái, ngày cập nhật. Có tìm kiếm, lọc, sắp xếp. Menu ba chấm gồm Sửa, Xem, Xóa.
- **Form:** chọn Bài viết, Nhật ký hoặc Video YouTube; tiêu đề, chủ đề và thẻ, tóm tắt, đường dẫn tự tạo, ảnh bìa kèm mô tả.
- **Nút định dạng thêm:** hoàn tác, làm lại, gạch chân, tô sáng, chỉ số trên và dưới, xóa định dạng, đề mục nhỏ H4, căn lề, bỏ link.
- Thanh nút dính trên đầu khi cuộn bài dài. Ô nhập link và video là khung nhỏ tại chỗ, bỏ hộp thoại của trình duyệt.
- **Khác news:** có nút Xem trước, và giữ Nháp, Riêng tư, Công khai. Đăng công khai vẫn phải xác nhận.
- Trang đọc phải hiện đúng mọi định dạng mới. Định dạng lạ bị từ chối khi lưu.
- File: `src/app/admin/`, `src/components/editor/`, `src/lib/admin/`, `post-content.ts`, `post-body.tsx`. Thêm 4 gói Tiptap chính thức.

## Bước 6: Dọn và đưa lên web
- Flash cập nhật docs và soát chính tả. Tôi xem lại toàn bộ, đo tốc độ, chụp đủ các trang.
- Bạn thử thật một lượt: đăng nhập, viết bài có bìa, đăng, chuyển lại private. Đạt thì mới đưa lên me.shiroru.studio.

## Chưa làm đợt này
- Bình luận, nút thích, bài đọc nhiều, trang Thành tích, logo.

## Rủi ro
- Ảnh dự án là ảnh ngang, cắt vào dải đứng dễ mất phần hay. Mỗi dự án phải chỉnh riêng vùng ảnh được thấy.
- Hiệu ứng ảnh phóng to giữa hai trang còn mới. Nếu chạy không ổn, tôi bỏ nó và báo bạn, không cố giữ.

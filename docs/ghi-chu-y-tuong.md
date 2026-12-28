# Ghi chú ý tưởng

File này viết cho người đọc, không phải cho máy. Quên mình đã nói gì thì mở ra xem. Cập nhật: 29/12/2026.

## Trang này là gì

Một chuyến bay của chiếc An-22. Cuộn xuống là máy bay nổ máy, cất cánh, lên mây, rồi mình đi vào khoang hàng xem dự án. Cuối cùng máy bay lướt qua và bay xa mãi, không hạ cánh.

## Đã chốt

- **Màu:** trắng, đen, xanh. Không dùng vàng.
- **Khoang hàng:** mỗi dự án là một lô hàng. Rê chuột thì hiện hologram, bấm thì xem tổng quan, bấm nữa thì vào trang chi tiết.
- **Tạm thời 5 lô:** RecipeHub, Nexus, MA6_Debt, VChibi, QueenFlight.
- **Đoạn cuối:** nhanh ngay từ đầu rồi chậm dần mãi, không bao giờ dừng hẳn.
- **Sơn máy bay:** theo ảnh An-22 thật, có chữ SHIRORU, giữ cờ Liên Xô, không vẽ khe hút gió.
- **Điện thoại:** làm cơ bản. Dồn sức cho bản web trên máy tính.
- **Cách viết dự án:** kể bối cảnh và vấn đề trước, tính năng để riêng phía sau.

## Kế hoạch: xong gì, sắp làm gì

Cả trang có 12 bước.

- **Bước 1 đến 4, xong:** thiết kế, dựng Next.js, máy bay 3D, chuyến bay theo cuộn chuột.
- **Bước 5, một nửa:** phần dự án có rồi. Phần giới thiệu, các mốc và liên hệ đợi bạn kể.
- **Bước 6, xong:** điện thoại và máy yếu xem bản ảnh tĩnh. Chưa thử trên điện thoại thật.
- **Chỉnh thêm theo ý bạn, xong:** sơn lại máy bay, màn hình chờ lúc tải trang, thêm Nexus thành lô thứ hai.
- **Bước 7, xong:** Supabase, là nơi lưu bài viết và ảnh. Đã nối được database thật. Đã tắt đăng ký mới.
- **Bước 8, xong:** trang đọc nhật ký, lọc theo chủ đề, thư viện ảnh, nhúng video YouTube.
- **Bước 9, xong phần code:** đăng nhập ở `/login`, viết bài ở `/admin`. Mỗi bài chọn Nháp, Riêng tư hoặc Công khai. Còn phải thử một lượt với tài khoản thật.
- **Bước 10, xong:** mỗi tuần GitHub tự chép bài viết và ảnh vào repo riêng tư `portfolio-backup`. Đã chạy thật thành công ngày 28/12/2026. Đổi mật khẩu đăng nhập web thì phải sửa cả secret `OWNER_PASSWORD`. Chưa thử khôi phục vào một dự án Supabase thật.
- **Bước 11, xong:** ảnh hiện khi chia sẻ link, sitemap cho Google, header bảo mật, máy chủ đặt ở Dublin cho gần database (project Supabase đang nằm ở Ireland).
- **Bước 12, đã lên mạng:** https://me.shiroru.studio, chạy trên Vercel.

## Đợt làm lại giao diện (29/12/2026)

Nằm ở PR #3, nhánh `feat/redesign-blog-projects`. Bạn thử xong rồi tự merge vào `dev`.

- **Menu, xong:** bốn chữ trên đầu trang gom thành một nút icon, bấm vào mở menu kín màn hình.
- **Dự án, xong:** nền tối, năm dải ảnh đứng như lô hàng. Rê chuột thì dải mở rộng. Dự án chưa có ảnh dùng bìa tự vẽ bằng đường đồng mức.
- **Blog, xong:** tên mới của "Nhật ký", địa chỉ `/blog`, link `/posts` cũ tự chuyển sang. Nền tối, tìm không dấu, bài mới nhất nằm lớn trên cùng. Bộ lọc là một hàng chữ, chủ đề gom vào một nút. Bài không có ảnh thì thành thẻ chữ.
- **Quản lý và editor, xong:** làm theo cách của news. Bảng bài có tìm, lọc, sắp xếp. Editor có thẻ, ảnh bìa, xem trước và đủ nút định dạng. Phần này giữ nền sáng.
- **Database, xong:** đã chạy file thêm ảnh bìa và thẻ trong Supabase.
- **Chuyển động, xong:** menu mở tròn ra từ nút, các mục trồi lên lần lượt; nút bấm lún xuống rồi loang viền, bấm nhanh vẫn thấy.
- **Ba tuyến bay, xong phần khung:** trang `/tuyen-bay`, xem mục riêng bên dưới.

## Ba tuyến bay

Ý của bạn: Blog trộn mọi thứ theo ngày, còn SE, CS và EN là ba hành trình khác nhau, nên mỗi thứ được kể riêng từ số 0.

- **Cách xem:** ba đường bay trên một bản đồ. Chọn một tuyến, cuộn tới trạm nào thì máy bay bay tới trạm đó.
- **Trạm là gì:** một cái mốc, một dự án, một lần vấp hoặc một thành tích. Thành tích có nền trắng cho nổi.
- **Khác Blog chỗ nào:** Blog viết hằng ngày. Ba tuyến bay chỉ giữ mốc đáng nhớ, mỗi mốc có thể dẫn sang bài blog hoặc dự án.
- **Đang có:** SE có 5 dự án, chưa xếp theo thời gian. CS (tạm hiểu là an ninh mạng) và EN còn trống.
- **Tên "Ba tuyến bay"** là tên tạm, đổi được.
- **Trước khi lên web chính:** mỗi tuyến nên có ít nhất 2 đến 3 trạm.
- **Thêm trạm ở đâu:** file `src/content/routes.ts`. Chưa thêm được từ trang quản lý.

Chuyện cần kể cho từng tuyến nằm ở mục "Cần bạn kể" cuối file.

## Ba loại nhãn của một bài

- **Loại:** Kiến thức (đọc để học một điều) hoặc Nhật ký (chuyện của bạn). Video YouTube chèn vào trong bài, không phải một loại riêng.
- **Chủ đề:** bài thuộc mảng nào, mỗi bài một chủ đề. Chưa có chủ đề "An ninh mạng", muốn thêm thì phải thêm trong Supabase.
- **Thẻ:** tự gõ, tối đa 10 thẻ mỗi bài, ví dụ #SQL.

## Để sau

- **Thêm nhiều dự án nữa.** Gợi ý: khoang hàng chỉ giữ các dự án nổi bật, còn lại nằm ở trang Dự án. Như vậy thêm bao nhiêu cũng không làm chuyến bay dài ra.
- **Học ở đâu, làm ở đâu.** Chưa tính chỗ đặt.
- **Video và thành tích.** Bạn nghĩ nên tách riêng, giống blog. Thành tích giờ có chỗ trong Ba tuyến bay. Trang "Video" riêng thì chưa quyết.
- **Logo.** Chưa ưng mẫu nào, tạm gác.

## Cần bạn kể, không gấp

Ghi vài chữ là đủ: năm nào, chuyện gì, có ảnh hay link không. Repo này công khai, chuyện nào chưa muốn ai thấy thì đừng ghi vào đây. Các ví dụ là bịa, chỉ để dễ hình dung.

**Tuyến SE (phần mềm)**

- 5 dự án làm theo thứ tự nào, năm nào:
- Bắt đầu học code ra sao:
- Chuyện vấp, giải thưởng nếu có:

**Tuyến CS (an ninh mạng)**, ví dụ "2025, thi CTF lần đầu, bị loại vòng 1"

- Vì sao thích, bắt đầu từ đâu:
- Các mốc: đã học gì, thi gì, làm được gì:
- Đang nhắm tới gì:

**Tuyến EN (tiếng Anh)**, ví dụ "năm 1 không dám nói, năm 3 thuyết trình trước lớp"

- Lúc đầu ra sao:
- Các mốc: điểm thi, lần nói trước đám đông, cách học hợp với bạn:
- Đang nhắm tới gì:

**Chung cho cả trang**

- Các mốc từ năm 2023 đến nay:
- Một chuyện khó khăn bạn từng trải qua:
- 3 đến 6 tấm ảnh:
- Video nào, thành tích nào muốn khoe:

Link liên hệ đã đủ: email ở cuối trang, GitHub ở đoạn kết. Số điện thoại không đưa lên web.

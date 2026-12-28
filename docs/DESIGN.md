# DESIGN: SHIRORU

Luật giao diện. Trạng thái: **đã duyệt 28/12/2026**. Cách xây xem [SDS.md](./SDS.md).

## Ý tưởng

Hành trình từ số 0 là một chuyến bay của An-22. Máy bay là nhân vật chính, mọi thứ khác nhường chỗ.

## Màu

Trắng, đen và xanh. Màu khác chỉ đến từ bầu trời, máy bay và ảnh dự án.

| Tên | Mã | Dùng cho |
|---|---|---|
| `fuselage` | `#E9EDF1` | Trắng: nền sáng, chữ và nút chính trên nền tối |
| `cobalt` | `#1F3F8F` | Xanh nhấn trên nền sáng: link, viền, mục đang chọn |
| `sky` | `#8FB4D9` | Xanh nhấn trên nền tối: link, viền, mục đang chọn |
| `night` | `#0B111C` | Đen: nền tối, chữ và nút chính trên nền sáng |
| `steel` | `#55606E` | Chữ phụ trên nền sáng |

Nút chính luôn ngược màu với nền: nền tối thì nút trắng chữ đen, nền sáng thì nút đen chữ trắng. Rê chuột vào thì chuyển xanh. Không dùng vàng cho giao diện; vàng chỉ còn ở đầu cánh quạt của máy bay. Trang dự án cũng theo ba màu này, ảnh chụp sản phẩm mang màu riêng của từng dự án.

## Font

| Vai trò | Font | Cỡ |
|---|---|---|
| Tiêu đề | Saira Extra Condensed 700 | 40 đến 128px, theo màn hình |
| Nội dung | Be Vietnam Pro 400, 600 | 17px, dòng cao 1.7 |
| Ngày tháng, số liệu | JetBrains Mono 400 | 14px |

Dòng chữ trong bài dài tối đa khoảng 68 ký tự. Tiêu đề tiếng Việt cần dòng cao từ 1.05 để dấu không chạm nhau.

## Bốn cảnh trên landing

| Cảnh | Trời | Máy bay | Chữ |
|---|---|---|---|
| 1. Đường băng | Theo giờ của người xem ([LIGHTING.md](./LIGHTING.md)) | Đứng yên giữa sân bay, cảnh phủ kín màn hình, kéo chuột để xoay | "Từ số 0" và lời giới thiệu |
| 2. Cất cánh | Sáng dần | Rời đất, camera bám sườn | Các mốc FPTU, SE |
| 3. Xuyên mây | Mây xám, tối | Mờ hiện trong mây | Lúc khó, chuyện buồn |
| 4. Bay bằng | Trời xanh mở rộng | Nhỏ lại, bay xa | Project, bài viết, liên hệ |

```
┌──────────────────────────────────────┐
│ SHIRORU                         [≡]  │
│                                      │
│  TỪ SỐ 0                  ___        │
│  Lời giới thiệu     ═════(An-22)══   │
│  [Bắt đầu bay]            ‾‾‾        │
│ ──────────── đường băng ──────────── │
└──────────────────────────────────────┘
```

Không có thanh menu: chỉ có chữ SHIRORU bên trái và một nút icon bên phải. Nút mở menu phủ màn hình nền `night`, chữ lớn kèm icon: Hành trình, Ba tuyến bay, Dự án, Blog, Ảnh và video; dưới cùng là Email và GitHub. Trang chủ: chữ và nút nằm trên miếng nền `night` nhỏ, nổi trên cảnh. Trang khác: nằm trên dải cùng màu trang.

Chữ và máy bay không đè lên nhau. Trên điện thoại: máy bay nằm trên, chữ nằm dưới.

## Blog và trang đọc

Nền tối cho `/blog`, trang bài, `/gallery` và `/credits`; đăng nhập và quản lý giữ nền sáng. Bài mới nhất to, sau đó bài kiến thức có ảnh bìa đi từng đôi, nhật ký là ghi chú chữ. Chỉ có hai loại bài: Kiến thức và Nhật ký; video chèn trong bài. Lọc là một hàng chữ, chủ đề gom vào một nút xổ xuống. Ảnh bìa lấp đầy khung 16:10, ảnh khác tỉ lệ bị cắt mép; bài không chọn bìa thì lấy ảnh đầu tiên trong bài, bài không có ảnh nào thì thành thẻ chữ, không có khung giả ảnh. Tìm (không cần dấu) và lọc đều nằm trên địa chỉ.

Ảnh bìa tỉ lệ 16:10, nên tải lên cỡ 1600×1000. Ảnh khác tỉ lệ vẫn hiện nguyên, không cắt. Bài không có bìa dùng đường đồng mức.

## Ba tuyến bay

`/tuyen-bay` kể ba hành trình riêng từ số 0: SE, CS, EN; nền tối. Bản đồ ba đường dính bên trái, cột phải là danh sách tuyến hoặc các trạm của tuyến đã chọn (nằm trên địa chỉ, `?tuyen=se`). Cuộn tới trạm nào thì máy bay bay tới đó, bật giảm chuyển động thì đứng luôn tại chỗ. Trạm thành tích đứng trên nền `fuselage`. Đường EN dùng `#5F86E0` vì `cobalt` chìm trên nền đêm. Nội dung ở `src/content/routes.ts`, không bịa: tuyến chưa có gì thì ghi "Chưa có trạm nào."

## Khoe dự án (cảnh 4)

Mỗi project chiếm gần trọn màn hình, cuộn qua từng cái. Ảnh project là khung lớn trôi giữa trời, nghiêng nhẹ theo chuột.

```
┌──────────────────────────────────────┐
│  TÊN PROJECT            ┌──────────┐ │
│  Một câu: làm ra để gì  │ ảnh hoặc │ │
│  Vai trò, công nghệ     │ video    │ │
│  [Xem web]  GitHub      └──────────┘ │
└──────────────────────────────────────┘
```

- Bốn project trên landing, theo thứ tự: RecipeHub, MA6_Debt, VChibi, QueenFlight. Còn lại ở `/projects`.
- QueenFlight đứng cuối, nhãn "Đang làm dở", nối thẳng vào đoạn kết "Chuyến bay chưa hạ cánh".
- Dự án nhóm hoặc công ty: ghi rõ phần việc của chủ trang, không đưa source hay dữ liệu nội bộ.
- Trang `/projects`: mỗi dự án là một dải dọc đánh số "Lô 01", rê chuột hoặc Tab thì dải mở ra, ảnh có màu. Điện thoại và máy cảm ứng: xếp thành từng khối ngang, không cần rê. Dự án chưa có ảnh, hoặc ảnh chụp màn hình không cắt được mà không đứt chữ, dùng nền đường đồng mức khi dải đóng.
- Bấm vào: ảnh phóng to thành đầu trang chi tiết (ảnh chụp màn hình app thì đứng nguyên vẹn trên nền đường đồng mức, không lặp lại bên dưới), rồi kể theo thứ tự bối cảnh, vấn đề, cách giải quyết, tính năng (ảnh xen giữa), công nghệ, liên kết; cuối trang là ảnh lớn dẫn sang dự án tiếp theo.
- Thiếu link web hoặc GitHub thì ẩn nút đó. Điện thoại: ảnh trên, chữ dưới, không nghiêng.

## Hình ảnh

- Máy bay, trời, mây, đường băng: 3D render trực tiếp, không dùng ảnh.
- Ảnh và video đời thật: chỉ dùng của chủ trang.
- Ảnh project: chụp màn hình sản phẩm thật.
- Không dùng ảnh hoặc video chưa rõ nguồn.

## Chuyển động

- Cuộn điều khiển chuyến bay. Không chiếm quyền cuộn: khách cuộn nhanh, chậm hay ngược đều được.
- Nút phản hồi ngay khi ấn. Cảm giác như máy bay nặng nhưng điều khiển chính xác: nhanh, êm, không nảy, không phát sáng, không lặp.
- Một bộ thời gian và đường cong chung trong `globals.css`: rê chuột 320ms, nút trở về 480ms sau khi thả, mở menu khoảng 1 giây tính cả các mục, đóng 420ms.
- Menu là khối nền đêm mở tròn ra từ nút, ba gạch thành dấu X, các mục trồi lên lần lượt. Nút chính được tô màu quét từ trái, ấn thì lún liền, thả ra viền loang rồi mới về chỗ, nên bấm nhanh vẫn thấy.
- Chỉ chuyển động khi rê bằng chuột; bật giảm chuyển động thì không có gì di chuyển.
- Bật giảm chuyển động: thay 3D bằng ảnh tĩnh từng cảnh, vẫn đủ nội dung.
- Không tự phát âm thanh.

## Trang đọc và editor

Không có 3D. Trang quản lý và editor nền `fuselage`, chữ `night`. Danh sách bài là bảng, trên điện thoại thành thẻ. Editor hai cột trên màn rộng (chữ bên trái, cài đặt bên phải), một cột trên điện thoại; thanh công cụ và hàng lưu luôn trong tầm mắt. Xác nhận đăng và xóa dùng hộp thoại của trang, không dùng hộp của trình duyệt. Bài private có nhãn "Riêng tư" rõ ràng khi chủ trang xem.

## Tránh

- Gradient tím, thẻ kính mờ khắp nơi, số liệu bịa.
- Chữ đặt trên vùng 3D sáng tối lẫn lộn mà không có nền đỡ.
- Hiệu ứng không gắn với chuyến bay.

## Ghi công

Model: Antonov AN 22 "Antei" của helijah, Sketchfab, CC Attribution. Tên và link nằm ở trang `/credits`, footer mọi trang có link "Ghi công" dẫn tới. Không bỏ link này: giấy phép yêu cầu ghi tên tác giả.

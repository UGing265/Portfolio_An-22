# LIGHTING: ánh sáng cho chuyến bay

Trạng thái: **bản thử**. Số trong tài liệu là điểm bắt đầu, chỉnh lại sau khi xem ảnh chụp. Vật thể xem [SCENE-3D.md](./SCENE-3D.md).

## Ý tưởng

Từ tối ra sáng. "Từ số 0" bắt đầu lúc đêm sắp sáng, càng bay trời càng rõ. Cảnh 1 trong tài liệu này thay cho "rạng sáng" ở DESIGN.md.

## Ba đèn cơ bản

| Đèn | Vị trí | Việc | Độ mạnh so với đèn chính |
|---|---|---|---|
| Chính (key) | Trước, chếch một bên, trên cao | Tạo khối, quyết định hướng bóng | 1 |
| Phụ (fill) | Bên đối diện | Cứu vùng tối khỏi đen kịt | 0.2 đến 0.4 |
| Viền (rim) | Phía sau, hơi cao | Vẽ đường sáng quanh thân | 1.5 đến 3 khi trời tối |

Cộng thêm **ánh sáng môi trường** (environment map): thứ mà thân kim loại phản chiếu. Thiếu nó, máy bay trông như nhựa.

## Sáng theo từng cảnh

| Cảnh | Đèn chính | Đèn viền | Trời | Cảm giác |
|---|---|---|---|---|
| 1. Đường băng, đêm sắp sáng | Xanh lạnh `#7C9CCB`, yếu | Cam ấm `#FFB067`, mạnh | Đen xanh, chân trời hé cam | Tĩnh, chờ đợi |
| 2. Cất cánh, bình minh | Vàng ấm `#FFD9A0`, mạnh dần | Cam nhạt dần | Cam sang xanh | Hy vọng |
| 3. Xuyên mây | Xám `#AEB8C4`, đều, gần như không bóng | Gần tắt | Xám đục | Mất phương hướng |
| 4. Bay bằng, ban ngày | Trắng `#FFF6E8`, mạnh, từ trên cao | Trắng nhẹ | Xanh `sky` | Thoáng, rõ |

Chuyển cảnh bằng cách trộn dần các giá trị theo vị trí cuộn, không nhảy đột ngột.

## Đèn đường băng

- Hai hàng bóng nhỏ, chạy về phía chân trời để dẫn mắt tới máy bay.
- Là vật liệu tự phát sáng, không phải đèn thật: hàng trăm đèn thật sẽ rất nặng.
- Thêm một hoặc hai đèn thật gần máy bay để thân hứng được ánh ấm từ mặt đất.
- Mặt đường hơi bóng, để vệt sáng loang ra như vừa mưa.

## Hậu kỳ

| Hiệu ứng | Dùng để | Mức | Điện thoại |
|---|---|---|---|
| Tone mapping | Giữ chi tiết vùng rất sáng | Luôn bật | Có |
| Quầng đèn | Ánh loang quanh bóng đèn | Mỗi đèn một đốm sáng nhỏ, không dùng bloom cả màn hình vì quá nặng | Có |
| Film grain | Không dùng, tốn card hình | | |
| Vignette | Kéo mắt vào giữa | Nhẹ, làm bằng CSS | Có |
| Lệch màu viền | Không dùng | | |

## Luật

- Chỉ **một** đèn đổ bóng.
- Máy bay luôn tách khỏi nền: nheo mắt vẫn nhận ra dáng An-22.
- Chữ đạt tương phản 4.5:1 trên vùng nền thật phía sau nó, ở mọi cảnh.
- Vẫn trong giới hạn hiệu năng của SCENE-3D.md.
- Mọi con số nằm chung một file, để chỉnh mà không phải tìm khắp nơi.

## Cách thử

1. Tắt hết đèn. Bật từng đèn một, chụp lại, xem nó đóng góp gì.
2. Chụp cùng một góc, cùng cỡ màn hình.
3. Chỉnh từng kiểu cho tới khi máy bay tách rõ khỏi nền và chữ dễ đọc.

## Theo giờ trong ngày

Chốt ngày 28/12/2026: giữ cả ba kiểu, thêm một kiểu ban ngày. Trang chọn kiểu theo **giờ trên máy người xem** lúc mở trang.

| Giờ | Kiểu | Cảm giác |
|---|---|---|
| 05:00 đến 06:59 | C. Sương sáng (`c`) | Sáng sớm, dịu |
| 07:00 đến 16:59 | D. Ban ngày (`d`) | Trời xanh, nắng rõ, đèn đường băng tắt |
| 17:00 đến 18:59 | B. Viền cam (`b`) | Trời cam, tương phản nóng lạnh |
| 19:00 đến 04:59 | A. Xanh đêm (`a`) | Kín, đèn nổi bật |

- Thêm `?look=a|b|c|d` vào địa chỉ để xem một kiểu bất kỳ.
- Kiểu không đổi giữa lúc đang xem trang.
- Bảng "Sáng theo từng cảnh" ở trên cần viết lại ở bước 4: khi cuộn, trời đổi theo độ cao và mây, bắt đầu từ kiểu của giờ đó, không cố định từ đêm ra sáng.

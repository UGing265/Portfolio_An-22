# LIGHTING: ánh sáng cho chuyến bay

Trạng thái: **bản thử**. Số trong tài liệu là điểm bắt đầu, chỉnh lại sau khi xem ảnh chụp. Vật thể xem [SCENE-3D.md](./SCENE-3D.md).

## Ý tưởng

Trời theo giờ của người xem: đêm, bình minh, sương sáng hoặc ban ngày. Chuyến bay giữ kiểu đó từ đầu đến cuối, qua mây rồi lên trên mây.

## Ba đèn cơ bản

| Đèn | Vị trí | Việc | Độ mạnh so với đèn chính |
|---|---|---|---|
| Chính (key) | Trước, chếch một bên, trên cao | Tạo khối, quyết định hướng bóng | 1 |
| Phụ (fill) | Bên đối diện | Cứu vùng tối khỏi đen kịt | 0.2 đến 0.4 |
| Viền (rim) | Phía sau, hơi cao | Vẽ đường sáng quanh thân | 1.5 đến 3 khi trời tối |

Cộng thêm **ánh sáng môi trường** (environment map): thứ mà thân kim loại phản chiếu. Thiếu nó, máy bay trông như nhựa.

## Sáng theo từng cảnh

Trang chọn một kiểu (`a`, `b`, `c`, `d`, xem "Theo giờ trong ngày") lúc mở. Đèn chiếu lên máy bay giữ nguyên theo kiểu đó suốt chuyến bay. Khi cuộn, chỉ trời, sương, sao và mây thay đổi theo độ cao.

| Cảnh | Trời | Mây và hiệu ứng | Chữ |
|---|---|---|---|
| 1. Đường băng | Trời của kiểu, có ánh chân trời | Chưa có mây. Đèn đường băng và nhà ga theo kiểu | Nền sẵn của cảnh |
| 2. Cất cánh | Đất lùi xuống, trời chuyển dần sang màu trên cao | Cuối đoạn mây bắt đầu khép lại | Nền sẵn của cảnh |
| 3. Trong mây | Mù, sương khép sát quanh máy bay | Mây che khoảng nửa thân sau, trôi chậm. Vệt sáng bay ngang | Tối thêm phía sau chữ |
| 4. Trên mây | `a`, `b`, `c`: trời của kiểu, tối đi còn 55%. `d`: xanh ban ngày rõ | Sàn mây bên dưới, sáng theo kiểu. Vệt mờ sau hai động cơ ngoài | Tối thêm phía sau chữ |
| 5. Bay xa | Như cảnh 4 | Như cảnh 4, máy bay quay đi và nhỏ lại | Tối thêm phía sau chữ |

Sao chỉ có ở kiểu tối, ẩn khi ở trong mây. Chuyển cảnh bằng cách trộn dần theo vị trí cuộn, không nhảy đột ngột. Phần tối sau chữ nằm bên trái trên màn hình ngang và nằm dưới trên màn hình dọc.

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

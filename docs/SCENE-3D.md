# SCENE 3D: dựng gì, bằng cách nào

Danh sách vật thể 3D của landing. Câu chuyện và màu xem [DESIGN.md](./DESIGN.md), component xem [SDS.md](./SDS.md) mục 5.1.

## Nguyên tắc

- Tự dựng bằng code mọi thứ, trừ chiếc An-22.
- Mỗi vật phải phục vụ một cảnh. Không thêm chỉ vì đẹp.
- Vật lặp lại (đèn, mây, hạt) dùng instancing: vẽ nhiều bản sao trong một lần gọi, để nhẹ máy.

## Tải về

| Vật | Nguồn | Ghi chú |
|---|---|---|
| An-22 | helijah, Sketchfab, CC Attribution | GLB 4.2 MB, bánh đáp đang thu trong thân, bước 3b hạ xuống, không animation |

## Tự dựng

| Vật | Cảnh | Cách làm | Bước |
|---|---|---|---|
| Đường băng, vạch sơn | 1, 2 | Mặt phẳng và shader vẽ vạch | 3 |
| Đèn đường băng | 1, 2 | Khối nhỏ phát sáng, instancing | 3 |
| Bầu trời | 1 đến 4 | Shader đổi màu theo tiến độ cuộn | 3 |
| Sương thấp | 1 | Fog và vài lớp mặt phẳng mờ | 4 |
| Mặt đất, đồi xa | 2 | Lưới phẳng nhô theo hàm nhiễu (noise) | 4 |
| Mây | 3, 4 | Mặt phẳng mờ xếp lớp, instancing | 4 |
| Hạt bay ngang | 3 | Points, tạo cảm giác tốc độ | 4 |
| Vệt khói | 4 | Dải mờ dần sau cánh | 4 |
| Khung ảnh project | 4 | Mặt phẳng dán ảnh, nghiêng theo chuột | 5 |
| Radar của QueenFlight | 4 | Vòng tròn và tia quét bằng shader | 5 |

## Chuyển động

| Cái gì | Điều khiển bởi |
|---|---|
| Camera, độ cao máy bay, màu trời | Vị trí cuộn |
| Cánh quạt | Thời gian. Chậm ở cảnh 1, nhanh dần từ cảnh 2 |
| Xoay máy bay | Kéo chuột hoặc ngón tay, chỉ ở cảnh 1 |
| Nghiêng nhẹ máy bay và khung ảnh | Vị trí chuột, tắt trên điện thoại |

Cánh quạt đang gộp chung mesh với phần khác. Thử tách theo vị trí hình học; không được thì ẩn cánh gốc và dùng đĩa quay mờ.

## Giới hạn

- Mục tiêu 60 fps trên laptop phổ thông, tối thiểu 30 fps trên điện thoại tầm trung.
- Dưới 100 draw call mỗi khung hình.
- Độ phân giải render tối đa 2x trên máy tính, 1.5x trên điện thoại.
- Dừng render khi khung 3D ra khỏi màn hình hoặc tab bị ẩn.
- Bật giảm chuyển động hoặc không có WebGL: dùng ảnh tĩnh chụp từ chính các cảnh này.

## Để dành

Ý tưởng thích nhưng chưa làm trong plan hiện tại:

- An-22 low-poly tự dựng 100%, dùng cho màn hình loading hoặc logo.
- Nhà chứa máy bay: trang `/projects` dạng hangar, mỗi project một chỗ đậu.
- Thêm Boeing 747, Su-27, Tu-95 để khách đổi máy bay.
- Trời đổi theo giờ thật ở Việt Nam.

import type { Project } from "../projects.ts";

export const queenflight: Project = {
  slug: "queenflight",
  shortRole: "Mình thiết kế và phát triển.",
  title: "QueenFlight",
  summary: "Mở trình duyệt là thấy máy bay đang ở đâu.",
  stack: "Next.js, .NET 9",
  badge: "Đang làm dở",
  github: "https://github.com/UGing265/QueenFlight",
  role: "Mình thiết kế và phát triển.",
  context:
    "Dành cho người mê máy bay và người đang đi hoặc chờ một chuyến bay, muốn xem nhanh trên trình duyệt mà không cài thêm ứng dụng.",
  problems: [
    "Dữ liệu chuyến bay thô là những dòng tọa độ, độ cao, hướng bay: nhìn vào không hình dung được gì.",
    "Dữ liệu từ nguồn miễn phí có lúc thiếu tọa độ, có lúc nguồn bị lỗi, nên đưa thẳng lên bản đồ sẽ sai hoặc đứng hình.",
  ],
  solution:
    "QueenFlight lấy dữ liệu về, bỏ những dòng thiếu tọa độ rồi mới vẽ máy bay lên bản đồ, xoay đúng hướng đang bay. Khi nguồn lỗi, hệ thống tự thử lại. Dự án còn đang làm dở.",
  does: [
    "Tự lấy dữ liệu từ OpenSky Network khoảng mỗi 10 đến 15 giây.",
    "Bản đồ 3D tương tác bằng Mapbox GL JS, có thu phóng, kéo và định vị người dùng.",
    "Biểu tượng máy bay xoay theo hướng bay; bấm vào hiện callsign, độ cao, vận tốc và quốc gia.",
    "Backend lọc dữ liệu thiếu tọa độ hoặc nhiễu trước khi gửi cho người xem.",
    "Chỉ gửi phần dữ liệu thay đổi qua SignalR và dùng Polly để thử lại khi API ngoài lỗi.",
  ],
  howBuilt:
    "Frontend dùng Next.js App Router, Tailwind CSS, Mapbox GL JS và SignalR. Backend là ASP.NET Core 9 Web API, lấy dữ liệu bằng hosted service và đẩy cập nhật qua SignalR với MessagePack. Dữ liệu tạm lưu trong Redis, metadata lưu ở PostgreSQL.",
};

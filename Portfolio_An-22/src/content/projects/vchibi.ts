import type { Project } from "../projects.ts";

export const vchibi: Project = {
  slug: "vchibi",
  shortRole: "Mình tự làm.",
  title: "VChibi",
  summary: "Idol của mình, bản chibi, đi dạo trên màn hình Windows.",
  stack: "C#, WPF",
  github: "https://github.com/UGing265/VChibi",
  releases: "https://github.com/UGing265/VChibi/releases",
  role: "Mình tự làm.",
  context:
    "Mình muốn ngắm idol của mình ngay trên màn hình trong lúc làm việc, và làm app này để tặng một người bạn.",
  problems: [
    "Nhân vật đứng trên màn hình rất dễ gây vướng: che nút cần bấm hoặc làm cửa sổ đang gõ mất con trỏ.",
    "Muốn dùng nhân vật của riêng mình thì phải tự ghép từng khung hình thành chuyển động.",
  ],
  solution:
    "Nhân vật của VChibi đi lại phía trên các cửa sổ, nhưng cú bấm chuột vẫn xuyên xuống ứng dụng bên dưới và không cướp chỗ đang gõ. Ai có ảnh PNG đều tự ghép được nhân vật ngay trong app, không cần viết code.",
  does: [
    "Nhân vật chạy trên desktop, di chuyển ngẫu nhiên và luân phiên động tác Đứng, Đi.",
    "Cửa sổ pet cho thao tác chuột xuyên xuống ứng dụng bên dưới và không giành focus.",
    "Thư viện pet để xem trước, thả ra desktop, ẩn hoặc thay nhân vật đang dùng.",
    "Trình chỉnh sửa tạo pet từ ảnh PNG, sắp xếp khung hình và chỉnh FPS cho từng động tác.",
    "Nhập gói pet từ thư mục có pet.json, chỉnh kích thước và tốc độ riêng cho từng pet.",
    "Đóng cửa sổ quản lý thì ẩn về khay hệ thống, pet vẫn chạy tiếp.",
  ],
  howBuilt:
    "App làm bằng C# / .NET 10 / WPF, dùng animation PNG cho sprite 2D, tổ chức theo MVVM trong một project WPF. Dữ liệu nằm trong %LOCALAPPDATA%\\VChibi\\. Bản phát hành cho Windows 10/11 x64 tự kèm runtime .NET. Hiện tại app tập trung vào sprite 2D với hai động tác Đứng và Đi.",
  images: [
    {
      src: "/images/projects/vchibi-app.webp",
      alt: "Cửa sổ thư viện VChibi với danh sách pet, khung xem trước nhân vật và cài đặt kích thước, tốc độ.",
      width: 1128,
      height: 712,
      caption: "Thư viện pet",
    },
    {
      src: "/images/projects/vchibi-editor.webp",
      alt: "Trình chỉnh sửa pet VChibi với các khung hình Đứng và Đi, thanh FPS và khung xem trước animation.",
      width: 1128,
      height: 712,
      caption: "Trình chỉnh sửa pet",
    },
  ],
};

import type { Project } from "../projects.ts";

export const nexus: Project = {
  slug: "nexus",
  title: "Nexus",
  summary: "Giúp nhóm sinh viên khởi nghiệp biết bài mình sai ở đâu và nên sửa gì trước.",
  shortRole: "Dự án nhóm 6 người, mình làm fullstack một phần web.",
  stack: "Next.js, Hono, PostgreSQL",
  github: "https://github.com/CHECKPOINT-00/nexus-platform",
  website: "https://nexusforstartup.site/",
  role: "Dự án nhóm 6 người. Phần code của mình gồm luồng gửi và quản lý hồ sơ dự án, bước kiểm tra nhóm, trang quản trị, đăng nhập bằng email và Google, thông báo, ví và lịch sử mua lượt, mục bài viết và bản điện thoại. Một bạn khác trong nhóm viết phần lớn code còn lại.",
  context: "Dự án của môn khởi nghiệp ở FPTU. Sinh viên trong môn phải nộp tài liệu ý tưởng qua từng vòng. Các bạn không thiếu lời khuyên: hỏi AI, hỏi anh chị, xem bài mẫu, nghe giảng viên nhận xét. Nhóm mình bắt đầu bằng cách đọc bài và góp ý thủ công cho 9 nhóm, rồi mới làm thành web.",
  problems: [
    "Nghe nhiều góp ý nhưng vẫn không biết tài liệu sai ở đâu, vì sao sai và nên sửa phần nào trước.",
    "Bài bị điểm thấp thường chỉ còn vài ngày để sửa, sửa nhầm chỗ là hết giờ.",
    "Sửa xong không biết bản mới có tốt hơn bản cũ không.",
    "Góp ý thủ công thì chậm, còn lịch sử nằm rải rác ở biểu mẫu, Drive và tin nhắn.",
  ],
  solution: "Nhóm tải tài liệu lên, Nexus đọc và trả báo cáo: chỗ nào chưa hợp lý, trích đúng câu trong bài, giải thích vì sao và nên sửa gì trước. Sửa xong thì chấm lại để so với bản trước. Nhóm chưa có ý tưởng vẫn vào được bằng bước kiểm tra nhóm miễn phí. Nexus không làm bài hộ và không hứa điểm.",
  does: [
    "Đánh giá theo từng giai đoạn: ý tưởng, thị trường, mô hình kinh doanh, tài chính và pitch.",
    "Trả báo cáo có trích dẫn từ bài nộp và thứ tự nên sửa.",
    "Chấm lại bản đã sửa và so với báo cáo trước.",
    "Kiểm tra nhóm và ý tưởng miễn phí, chỉ ra vai trò còn thiếu.",
    "Ví, mua lượt bằng mã QR, thông báo trong app và qua email.",
  ],
  howBuilt: "Frontend dùng Next.js 16, React 19 và Mantine. Backend dùng Hono, Better Auth, Prisma với PostgreSQL, BullMQ với Redis cho việc chạy nền và Centrifugo cho cập nhật trực tiếp. Cả dự án nằm trong một monorepo Bun và Turborepo.",
  images: [
    {
      src: "/images/projects/nexus-home.webp",
      alt: "Trang chủ Nexus: lời giới thiệu đánh giá và phản biện dự án khởi nghiệp, bên cạnh là ví dụ câu trả lời đạt và không đạt.",
      width: 1200,
      height: 750,
      caption: "Trang chủ",
    },
    {
      src: "/images/projects/nexus-report.webp",
      alt: "Một báo cáo phản biện của Nexus với điểm tổng quát và điểm từng tiêu chí, tên dự án đã được che.",
      width: 1200,
      height: 750,
      caption: "Báo cáo phản biện",
    },
    {
      src: "/images/projects/nexus-stages.webp",
      alt: "Bốn giai đoạn đánh giá: ý tưởng, thị trường, mô hình kinh doanh, tài chính và pitch.",
      width: 1200,
      height: 750,
      caption: "Bốn giai đoạn",
    },
    {
      src: "/images/projects/nexus-phone-home.webp",
      alt: "Trang chủ Nexus trên điện thoại.",
      width: 780,
      height: 1688,
      caption: "Trên điện thoại",
    },
  ],
};

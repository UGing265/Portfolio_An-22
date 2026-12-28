import type { Project } from "../projects.ts";

export const recipehub: Project = {
  slug: "recipehub",
  shortRole: "Dự án nhóm 4 người, mình làm fullstack phần lớn.",
  title: "RecipeHub",
  summary: "Giúp chuỗi đồ uống giữ một công thức chuẩn, từ phòng R&D đến quầy pha.",
  stack: ".NET 8 microservices, Next.js",
  github: "https://github.com/UGing265/RecipeHub",
  role: "Dự án nhóm 4 người. Mình làm fullstack phần lớn hệ thống: giao diện web, công thức, quiz, sổ tay PDF và ảnh AI. Các bạn trong nhóm làm đăng nhập, kho nguyên liệu, audit và app mobile, rồi cùng mình vẽ ERD, nghĩ tính năng và góp ý thiết kế web.",
  context:
    "Dự án môn học, đặt trong bối cảnh một chuỗi đồ uống. Đội R&D thử món mới liên tục, còn barista ở từng cửa hàng phải pha ra đúng một vị. Công thức đi từ người nghĩ ra món đến người đứng quầy qua file Excel, PDF và tin nhắn Zalo.",
  problems: [
    "Barista không biết file nào là bản đang áp dụng, nên mỗi quầy có thể pha theo một bản khác nhau.",
    "Đổi một nguyên liệu hay đổi cỡ mẻ là phải tính lại định lượng bằng tay và sửa ở nhiều nơi, rất dễ sai.",
    "Làm tài liệu hướng dẫn tốn công: tự chụp ảnh, tự dàn trang, mỗi bản trình bày một kiểu.",
    "Quản lý không biết barista đã nắm quy trình chưa, cũng không biết ai đã sửa công thức và sửa lúc nào.",
  ],
  solution:
    "RecipeHub đưa công thức về một nơi. Đội R&D soạn và phát hành theo phiên bản; bản đã phát hành thì không sửa được, muốn đổi phải ra bản mới. Barista chỉ thấy bản đã phát hành, tải sổ tay PDF được dàn trang sẵn và làm quiz để kiểm tra mình đã nắm quy trình. Mọi thay đổi đều được ghi lại.",
  does: [
    "Đăng nhập bằng JWT, làm mới phiên và phân quyền người dùng.",
    "Quản lý catalog, nguyên liệu và công thức đồ uống theo phiên bản, kèm SOP.",
    "Tạo bản nháp công thức bằng AI từ tên món và mô tả, chạy nền rồi kiểm lại trước khi lưu.",
    "Quy đổi đơn vị, tính tổng và xuất sổ tay PDF từ các phiên bản công thức đã phát hành.",
    "Làm quiz, quản lý media và ảnh AI, ghi nhật ký kiểm toán.",
  ],
  howBuilt:
    "Backend dùng .NET 8, YARP làm gateway, PostgreSQL database-per-service, Kafka cho nhật ký kiểm toán, Redis Streams cho việc ảnh AI và gRPC giữa các service. Frontend dùng Next.js 16 và React 19.",
  images: [
    {
      src: "/images/projects/recipehub-landing.webp",
      alt: "Trang giới thiệu RecipeHub với ảnh ba ly đồ uống, nút Bắt đầu và thẻ công thức cà phê sữa đá.",
      width: 1200,
      height: 750,
      caption: "Trang giới thiệu",
    },
    {
      src: "/images/projects/recipehub-recipe.webp",
      alt: "Trang công thức Trà Ô Long Sữa Nướng Đậm Vị với nhãn phiên bản v1.0, bảng thông số và định lượng nguyên liệu.",
      width: 1200,
      height: 750,
      caption: "Công thức có phiên bản và định lượng",
    },
    {
      src: "/images/projects/recipehub-ai-draft.webp",
      alt: "Trang tạo công thức bằng AI với ô tên món, ô mô tả và nút tạo bản nháp bằng AI.",
      width: 1200,
      height: 750,
      caption: "Tạo bản nháp công thức bằng AI",
    },
    {
      src: "/images/projects/recipehub-quiz.webp",
      alt: "Trang làm bài kiểm tra quiz với câu hỏi trắc nghiệm, thanh tiến độ và các đáp án.",
      width: 1200,
      height: 750,
      caption: "Bài kiểm tra cho barista",
    },
    {
      src: "/images/projects/recipehub-handbook-cover.webp",
      alt: "Bìa sổ tay pha chế PDF với ảnh hai ly đồ uống trên khay, dòng chữ Sổ tay pha chế và Ấn bản nội bộ.",
      width: 1200,
      height: 848,
      caption: "Bìa sổ tay PDF",
    },
    {
      src: "/images/projects/recipehub-handbook-contents.webp",
      alt: "Trang mục lục sổ tay pha chế với tiêu đề Trong ấn bản này, danh sách ba công thức kèm ảnh đồ uống và số trang.",
      width: 1200,
      height: 848,
      caption: "Mục lục sổ tay PDF",
    },
    {
      src: "/images/projects/recipehub-handbook-recipe.webp",
      alt: "Trang nguyên liệu trong sổ tay pha chế với ảnh trà Ô Long sữa nướng, bảng bốn nguyên liệu định lượng và thông số thành phẩm.",
      width: 1200,
      height: 848,
      caption: "Trang nguyên liệu trong PDF",
    },
    {
      src: "/images/projects/recipehub-handbook-steps.webp",
      alt: "Trang quy trình trong sổ tay pha chế với ba bước pha Trà Ô Long Sữa Nướng Đậm Vị, thời gian từng bước và ảnh thành phẩm.",
      width: 1200,
      height: 848,
      caption: "Trang quy trình trong PDF",
    },
    {
      src: "/images/projects/recipehub-mobile.webp",
      alt: "Trang công thức Trà Ô Long Sữa Nướng Đậm Vị trên điện thoại với nhãn phiên bản, nút xuất bản PDF và bảng thông số kỹ thuật.",
      width: 780,
      height: 1688,
      caption: "Trên điện thoại",
    },
  ],
};

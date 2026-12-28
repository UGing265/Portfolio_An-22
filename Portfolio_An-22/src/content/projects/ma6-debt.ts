import type { Project } from "../projects.ts";

export const ma6Debt: Project = {
  slug: "ma6-debt",
  shortRole: "Mình tự làm.",
  title: "MA6_Debt",
  summary: "Biết tiền đi đâu, ai còn nợ mình và mình còn nợ ai.",
  stack: "Full stack",
  github: "https://github.com/UGing265/MA6_Debt",
  role: "Mình tự làm.",
  context:
    "Nhóm mình có 6 người, đi du lịch Malaysia cùng nhau. Một người trả tiền trước cho cả nhóm, những người còn lại phải ghi ra mình nợ khoản nào và đã trả chưa. Về nhà, mình vẫn ghi mọi chuyện tiền bạc trong app ghi chú như vậy. App này ra đời để thay cái ghi chú đó, và tên MA6 lấy từ chuyến đi: MA là Malaysia, 6 là sáu người.",
  problems: [
    "Nợ của từng người ghi lẫn trong ghi chú, tháng nào cũng phải lấy máy tính ra cộng lại.",
    "Trả hộ hóa đơn 500k cho hai người thì ví giảm 500k, nhưng mình chỉ tiêu 250k. Ghi chú không tách được hai con số này.",
    "Mình đặt mức sinh hoạt mỗi ngày là 100k, nhưng tiền điện và các gói thuê bao trả một lần đã vượt xa số đó. Gộp chung thì không biết mình có tiêu lố thật hay không.",
  ],
  solution:
    "Mỗi lần ghi một khoản chi, chỉ cần chọn ai trả và phần của người kia là bao nhiêu. App tự trừ đúng ví, tự cộng hoặc trừ nợ với từng người, và cho xem tổng tiền ở mọi ví cùng một chỗ. Sau này mình thêm nhóm chi tiêu, để tiền điện và thuê bao tách khỏi mức sinh hoạt mỗi ngày.",
  does: [
    "Quản lý nhiều ví theo cây cha con, đặt ví mặc định và chuyển tiền giữa các ví.",
    "Ghi giao dịch nhanh, gắn khoản nợ với đối tác và theo dõi ai trả ai.",
    "Xem lịch sử giao dịch, lọc theo ví, đối tác và thẻ.",
    "Theo dõi tài sản ròng, thống kê chi tiêu theo tháng và biểu đồ trên dashboard.",
    "Đăng ký, đăng nhập bằng JWT, sửa hồ sơ và đổi mật khẩu.",
  ],
  howBuilt:
    "Backend dùng .NET 9 Web API, Entity Framework Core với PostgreSQL, MediatR cho CQRS, FluentValidation, BCrypt và JWT Bearer. Frontend dùng Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, React Hook Form và Zod.",
  images: [
    {
      src: "/images/projects/ma6-debt-app-dashboard.webp",
      alt: "Trang tổng quan MA6_Debt trên máy tính với thống kê thu chi theo tháng, biểu đồ phân tích chi tiêu và thẻ nợ.",
      width: 1200,
      height: 750,
      caption: "Tổng quan thu chi và nợ",
    },
    {
      src: "/images/projects/ma6-debt-app-history.webp",
      alt: "Trang lịch sử giao dịch MA6_Debt trên máy tính với ô tìm kiếm, bộ lọc theo loại và danh sách giao dịch theo ngày.",
      width: 1200,
      height: 750,
      caption: "Lịch sử giao dịch",
    },
    {
      src: "/images/projects/ma6-debt-app-wallets.webp",
      alt: "Trang quản lý ví MA6_Debt trên máy tính với tổng số dư và danh sách ví MoMo, ngân hàng, tiền mặt.",
      width: 1200,
      height: 750,
      caption: "Tiền ở mọi ví",
    },
    {
      src: "/images/projects/ma6-debt-phone-dashboard.webp",
      alt: "Màn hình tổng quan MA6_Debt trên điện thoại với thẻ thu chi tháng, biểu đồ phân tích chi tiêu và thanh điều hướng.",
      width: 780,
      height: 1688,
      caption: "Tổng quan trên điện thoại",
    },
    {
      src: "/images/projects/ma6-debt-phone-history.webp",
      alt: "Màn hình lịch sử MA6_Debt trên điện thoại với ô tìm kiếm, bộ lọc và danh sách giao dịch theo ngày.",
      width: 780,
      height: 1688,
      caption: "Lịch sử trên điện thoại",
    },
    {
      src: "/images/projects/ma6-debt-phone-partners.webp",
      alt: "Màn hình đối tác MA6_Debt trên điện thoại với danh sách người đang nợ mình và số tiền.",
      width: 780,
      height: 1688,
      caption: "Ai đang nợ mình",
    },
  ],
};

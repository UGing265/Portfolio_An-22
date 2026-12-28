export type ProjectImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
};

export type Project = {
  slug: string;
  title: string;
  summary: string;
  stack?: string;
  badge?: string;
  github?: string;
  releases?: string;
  role?: string;
  /** One line, for the landing. */
  shortRole?: string;
  context: string;
  problems: string[];
  solution: string;
  does: string[];
  howBuilt: string;
  images?: ProjectImage[];
};

/** The screenshot the landing shows for each project, and the phone one that sits on its corner. */
export const PICTURES: Record<string, { screen: string; phone?: string }> = {
  recipehub: { screen: "recipehub-recipe" },
  "ma6-debt": { screen: "ma6-debt-app-dashboard", phone: "ma6-debt-phone-dashboard" },
  vchibi: { screen: "vchibi-app" },
};

export const projects: Project[] = [
  {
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
  },
  {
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
  },
  {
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
  },
  {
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
  },
];

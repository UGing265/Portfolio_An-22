# SDS: SHIRORU Portfolio

Bản thiết kế phần mềm. Trạng thái: **đã duyệt 28/12/2026**. Giao diện xem [DESIGN.md](./DESIGN.md).

## 1. Tổng quan

Web cá nhân kể hành trình từ số 0 (SE, an ninh mạng, tiếng Anh, đời sống), vừa là portfolio vừa là nơi chia sẻ kiến thức.

| Vai trò | Làm được gì |
|---|---|
| Khách | Xem landing, đọc bài public, lọc theo chủ đề, xem ảnh và video |
| Chủ trang | Mọi thứ của khách, thêm: đăng nhập, viết, sửa, xóa, đặt private/public |

Không làm: khách đăng ký tài khoản, bình luận, đa ngôn ngữ.

## 2. Kiến trúc

```mermaid
flowchart LR
  K[Trình duyệt] --> N[Next.js trên Vercel]
  N --> C[src/content: nội dung cứng]
  N --> D[(Supabase Postgres)]
  N --> S[(Supabase Storage: ảnh)]
  K --> Y[YouTube nhúng]
  G[GitHub Actions] -->|xuất định kỳ| D
  G -->|xuất định kỳ| S
  G --> B[(Kho backup riêng tư)]
```

| Phần | Chọn | Lý do |
|---|---|---|
| Web | Next.js App Router, TypeScript | Bài viết render ở server: lên Google, có ảnh xem trước khi share |
| CSS | Tailwind | Đang dùng sẵn |
| 3D | three, React Three Fiber, drei | Viết cảnh 3D bằng component React |
| Cuộn | GSAP ScrollTrigger | Gắn camera vào vị trí cuộn |
| Dữ liệu | Supabase | Postgres, đăng nhập, lưu ảnh trong một chỗ |
| Editor | Tiptap, lưu JSON | Soạn trực quan, không phải lọc HTML thô |

Nội dung nằm ở đâu:
- **Trong code:** giới thiệu, các mốc, project, liên hệ. Ít đổi, git giữ lịch sử. Landing vẫn chạy khi Supabase hỏng.
- **Trong DB:** bài viết, nhật ký, ảnh, link video.

## 3. Cấu trúc thư mục

```
Portfolio_An-22/
├── public/models/            model An-22 đã nén
├── supabase/migrations/      file SQL tạo bảng và quyền
└── src/
    ├── app/
    │   ├── page.tsx          landing
    │   ├── projects/         danh sách và chi tiết project
    │   ├── blog/             danh sách (tìm, lọc) và trang bài
    │   ├── gallery/          ảnh, video
    │   ├── login/
    │   └── admin/            editor, chỉ chủ trang
    ├── components/
    │   ├── flight/           cảnh 3D, camera, An-22
    │   ├── landing/          chữ và section
    │   ├── editor/
    │   └── ui/               nút, thẻ dùng chung
    ├── content/              nội dung cứng
    └── lib/                  kết nối Supabase, truy vấn
```

Mỗi project trong `src/content/` gồm: `slug`, `title`, `summary`, `role`, `stack`, `cover` (ảnh hoặc video), `websiteUrl?`, `githubUrl?`, `status` (`done`, `active`, `paused`), `context` (`personal`, `team`, `company`), `body`. Dấu `?` là có thể trống.

## 4. Database

```mermaid
erDiagram
  topics ||--o{ posts : "phân loại"
  posts ||--o{ media : "chứa"
  topics {
    uuid id PK
    text slug UK
    text name
  }
  posts {
    uuid id PK
    uuid topic_id FK
    text slug UK
    text title
    text excerpt
    jsonb content
    text kind "article, diary, video"
    text_array tags
    text status "draft, published"
    text visibility "private, public"
    timestamptz published_at
    timestamptz created_at
    timestamptz updated_at
  }
  media {
    uuid id PK
    uuid post_id FK "có thể trống"
    text kind "image, youtube"
    text storage_path
    text youtube_id
    text caption
    boolean is_cover "ảnh bìa của bài"
    text visibility "private, public"
    timestamptz created_at
  }
  admins {
    uuid user_id PK
  }
```

Mỗi bài có một chủ đề. Giá trị mặc định: `draft` và `private`.

### Quyền (RLS: Postgres tự lọc từng dòng theo người hỏi)

| Bảng | Khách đọc được | Ghi |
|---|---|---|
| `topics` | Tất cả | Chủ trang |
| `posts` | Khi `published` **và** `public` | Chủ trang |
| `media` | Khi `public` **và** không thuộc bài nào, hoặc bài đó khách đọc được | Chủ trang |
| `admins` | Không | Không qua web |

- Ảnh để trong bucket private, server cấp link có hạn. Nhờ vậy ảnh của nhật ký private không lộ qua link trực tiếp.
- Chủ trang là người có ID trong `admins`. Tắt đăng ký tài khoản mới.
- Khóa quyền cao nhất của Supabase không bao giờ xuống trình duyệt.

## 5. Chức năng chính

### 5.1 Chuyến bay trên landing

```mermaid
sequenceDiagram
  actor K as Khách
  participant P as Trang (chữ)
  participant S as ScrollTrigger
  participant C as Cảnh 3D
  K->>P: Mở trang
  P-->>K: Hiện chữ và ảnh tĩnh ngay
  P->>C: Tải model sau, thay ảnh tĩnh khi xong
  K->>S: Cuộn
  S->>C: Tiến độ từ 0 đến 1
  C-->>K: Đổi vị trí camera, máy bay, mây
```

Component: `FlightCanvas` (khung 3D), `An22Model` (máy bay, cánh quạt), `CameraRig` (đường bay camera), `SkyEnvironment` (trời, mây), `StaticFlight` (ảnh tĩnh thay thế).

Dùng `StaticFlight` khi: không có WebGL, model lỗi, hoặc người dùng bật giảm chuyển động.

### 5.2 Đọc bài

```mermaid
sequenceDiagram
  actor K as Khách
  participant N as Next.js
  participant D as Postgres
  K->>N: GET /blog/ten-bai
  N->>D: Tìm bài theo slug, quyền khách
  D->>D: RLS kiểm tra published và public
  alt Được phép
    D-->>N: Bài viết
    N-->>K: Trang bài
  else Private hoặc không tồn tại
    D-->>N: Không có dòng nào
    N-->>K: 404
  end
```

Cả hai trường hợp cùng trả 404, để khách không biết bài private có tồn tại.

### 5.3 Lưu bài

```mermaid
sequenceDiagram
  actor A as Chủ trang
  participant E as Editor
  participant N as Server Action
  participant D as Postgres
  A->>E: Viết, chọn private hoặc public
  E->>N: Lưu
  N->>N: Kiểm tra đăng nhập và dữ liệu
  N->>D: Ghi bài
  D->>D: RLS kiểm tra admins
  D-->>N: Kết quả
  N-->>E: Đã lưu, hoặc báo lỗi và giữ nguyên chữ đang viết
```

Danh sách ở `/admin` tìm, lọc và sắp xếp theo địa chỉ trang. Editor có nút xem trước hiện đúng như trang đọc mà không lưu gì. Bài có thẻ, ảnh bìa (một ảnh mỗi bài) và bài loại video phải có video mới đăng công khai được.

Chuyển sang public phải bấm xác nhận. Chuyển từ public về private thì đổi đường dẫn file ảnh, vì link có hạn đã cấp trước đó vẫn mở được cho tới khi hết hạn.

### 5.4 Backup

Kho GitHub của web là công khai, nên backup nằm trong một **kho GitHub riêng tư** khác, chứa script, workflow và dữ liệu. Nguồn của script và workflow là `backup/` ở gốc kho web, chép tay sang kho riêng tư.

- GitHub Actions chạy hằng tuần và chạy tay được. Script đăng nhập bằng tài khoản chủ trang với khóa publishable, nên RLS vẫn áp dụng và không cần khóa secret hay mật khẩu database.
- Lưu chủ đề, bài, dòng media (JSON, thứ tự ổn định) và các file ảnh được trỏ tới vào `data/`. `data/` chỉ giữ hiện trạng, bản cũ nằm trong lịch sử git. Chỉ commit khi có thay đổi.
- Lỗi (đăng nhập, không phải chủ trang, thiếu ảnh, mất kết nối) thì dừng và giữ nguyên bản tốt gần nhất. Lần trước có bài mà nay không còn bài nào thì phải cho phép rõ ràng.
- Khôi phục: `restore.mjs` đưa vào dự án trống đã chạy migration, giữ id, ngày, trạng thái, đường dẫn ảnh. Chạy lại được nếu dừng giữa chừng. Tài khoản đăng nhập và bảng `admins` không nằm trong backup, phải tạo lại tay.
- **Không mã hóa:** kho đã riêng tư, còn mất khóa thì backup thành vô dụng. Đổi lại, ai vào được kho backup là đọc được cả bài private.
- Kiểm tra: `npm run check:backup` sao lưu rồi khôi phục trên máy với dữ liệu giả. Chưa thử khôi phục vào dự án Supabase thật.

## 6. Yêu cầu chất lượng

- Chữ hiện trước, 3D tải sau. Model nén dưới 5 MB.
- Điện thoại: giảm độ phân giải render và số mây.
- Dùng được bằng bàn phím, chữ đủ tương phản.
- Test quyền: khách không đọc được bài nháp, bài private, ảnh private; không ghi được bảng nào.

## 7. Còn mở

- Model đã mở: GLB 4.2 MB, 32 mesh, có bánh đáp, không animation. Cánh quạt không phải node riêng, phải tách theo vị trí hình học ở bước 3. Không tách được thì dùng đĩa quay mờ.
- Backup (5.4): chép `backup/` sang kho riêng tư, đặt bốn secret, chạy thử một lần, rồi khôi phục thử vào một dự án Supabase thật.

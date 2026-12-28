# Tạo Supabase cho trang

Supabase là nơi cất bài viết và ảnh. Làm một lần, khoảng 10 phút. Tên nút trên trang Supabase có thể đổi đôi chút.

## Phần 1: tạo project

1. Vào https://supabase.com, đăng nhập bằng GitHub.
2. Bấm **New project**. Tên: `shiroru`. Region: **Southeast Asia (Singapore)**. Chọn gói miễn phí.
3. Supabase cho đặt mật khẩu database. Bấm tạo ngẫu nhiên rồi cất vào chỗ giữ mật khẩu của bạn. Không gửi vào chat.
4. Đợi vài phút cho project chạy xong.

## Phần 2: lấy hai giá trị

1. Vào **Project Settings**, mục **API Keys**.
2. Lấy **Project URL** và khóa **Publishable key** (bắt đầu bằng `sb_publishable_`).
3. Không lấy khóa **Secret key** (bắt đầu bằng `sb_secret_`). Khóa đó bỏ qua mọi lớp bảo vệ, trang này không dùng tới.
4. Tạo file `Portfolio_An-22/.env.local`, nằm cạnh `package.json`:

```
NEXT_PUBLIC_SUPABASE_URL=dán Project URL vào đây
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=dán Publishable key vào đây
```

File này đã được git bỏ qua, không lên GitHub.

## Phần 3: tạo bảng

1. Mở file trong thư mục `Portfolio_An-22/supabase/migrations/`, chép toàn bộ.
2. Trên Supabase, vào **SQL Editor**, dán vào, bấm **Run**.

## Phần 4: chỉ mình bạn được viết

1. Vào **Authentication**, mục **Users**, bấm **Add user**, nhập email và mật khẩu của bạn.
2. Vào phần cài đặt đăng nhập của **Authentication**, tắt **Allow new users to sign up**.
3. Chép **User UID** của tài khoản vừa tạo.
4. Vào **SQL Editor**, chạy dòng này, thay phần trong dấu nháy:

```sql
insert into public.admins (user_id) values ('dán User UID vào đây');
```

## Phần 5: thử lại

Mở terminal trong thư mục `Portfolio_An-22` (chỗ có `package.json`), chạy `npm run check:supabase`. Lệnh này đóng vai khách lạ, thử đọc và ghi vào database thật. Không dòng nào ghi `FAIL` là đạt. Dòng `skip` về ảnh là bình thường khi chưa có ảnh nào.

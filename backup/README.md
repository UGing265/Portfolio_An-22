# Sao lưu SHIRORU Portfolio

Thư mục này là nguồn của **kho backup riêng tư**. Chép toàn bộ nội dung (gồm cả `.github`) vào gốc của một kho GitHub **private**. Dữ liệu chứa cả bài nháp và bài riêng tư, không mã hóa, nên không bao giờ để trong kho công khai.

Mỗi tuần (sáng Chủ nhật, giờ Việt Nam) GitHub Actions chạy `backup.mjs`: đăng nhập bằng tài khoản chủ trang, lưu vào `data/`:

- `topics.json`, `posts.json`, `media.json`: toàn bộ các dòng.
- `files/`: ảnh mà bảng `media` trỏ tới.

`data/` chỉ giữ những gì đang có. Bản cũ nằm trong lịch sử git. Chỉ tạo commit khi có thay đổi. Chạy lỗi thì bản tốt gần nhất được giữ nguyên, và GitHub gửi thư báo lỗi.

## Bốn secret

Vào kho backup: Settings, Secrets and variables, Actions, New repository secret.

| Tên | Giá trị |
|---|---|
| `SUPABASE_URL` | Địa chỉ dự án, dạng `https://xxxx.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | Khóa publishable (không dùng khóa secret) |
| `OWNER_EMAIL` | Email đăng nhập của chủ trang |
| `OWNER_PASSWORD` | Mật khẩu của chủ trang |

Đổi mật khẩu thì nhớ đổi cả `OWNER_PASSWORD`.

## Chạy bằng tay

Trên GitHub: tab Actions, chọn "Sao lưu", bấm Run workflow.

Nếu báo "Lần trước có bài, lần này không còn bài nào" và đúng là bạn đã xóa hết bài, chạy lại và đánh dấu ô cho phép.

Trên máy (cần Node.js 20 trở lên, không cần cài gói nào), trong thư mục kho backup, đặt bốn biến môi trường cùng tên như trên rồi chạy:

```
node backup.mjs
```

PowerShell đặt biến như sau: `$env:SUPABASE_URL = "https://xxxx.supabase.co"`. Mật khẩu gõ kiểu này nằm trong lịch sử lệnh, xong việc thì đóng cửa sổ và xóa lịch sử.

## Không có trong bản sao lưu

**Tài khoản đăng nhập và dòng trong bảng `admins` không được sao lưu.** Khi khôi phục phải tạo lại bằng tay (bước 3 và 4). Cấu trúc bảng và quyền nằm trong file migration của kho code, không nằm ở đây.

## Khôi phục

1. Tạo dự án Supabase mới. Tắt đăng ký tài khoản mới.
2. Mở SQL editor, dán toàn bộ file trong `supabase/migrations/` của kho code và chạy.
3. Vào Authentication, Users, tạo tài khoản chủ trang.
4. Chép User UID của tài khoản đó rồi chạy trong SQL editor: `insert into public.admins values ('USER-UID');`
5. Lấy kho backup về máy. Muốn bản cũ hơn thì `git checkout <commit> -- data` (trước đó xóa thư mục `data`).
6. Đặt bốn biến môi trường theo **dự án mới**, rồi chạy:

```
node restore.mjs
```

7. Đổi địa chỉ và khóa trong Vercel và trong bốn secret sang dự án mới, rồi **deploy lại** trên Vercel. Địa chỉ Supabase được ghi vào header bảo mật lúc build, chưa deploy lại thì trang chặn ảnh.

Lưu ý:

- Chỉ khôi phục vào dự án chưa có bài. Dự án đã có bài thì script từ chối và không ghi gì.
- Dừng giữa chừng (mất mạng, tắt máy): chạy lại đúng lệnh đó với cùng thư mục `data`. Trong lúc chưa xong, trang web có một chủ đề tạm tên "Đang khôi phục", xong việc nó tự mất.
- Id, ngày tháng, trạng thái, private hay public và đường dẫn ảnh được giữ nguyên.
- Chủ đề có sẵn do migration tạo được thay bằng chủ đề trong bản sao lưu (ghép theo slug). Chủ đề có sẵn mà bản sao lưu không có thì vẫn còn, xóa tay nếu không cần.

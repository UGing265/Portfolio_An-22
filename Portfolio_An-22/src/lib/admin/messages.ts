export const NO_SESSION = "Phiên đăng nhập đã hết hoặc chưa kiểm tra được. Đăng nhập lại ở một tab khác rồi bấm lại, chữ ở đây vẫn còn.";
export const NO_RIGHTS = "Tài khoản này chưa được cấp quyền viết.";
export const FAILED = "Chưa lưu được vì máy chủ dữ liệu không trả lời đúng. Chữ vẫn còn đây, thử lại sau một lúc.";
export const GONE = "Bài này không còn nữa.";
export const SLUG_TAKEN = "Đường dẫn này đã có bài khác dùng. Đổi đường dẫn rồi lưu lại.";
export const MOVE_FAILED = "Đã lưu, nhưng chưa đổi được đường dẫn của một số ảnh, nên link ảnh cũ có thể vẫn mở được. Bấm Lưu để thử lại.";
export const STILL_SHOWN = "Chưa công khai được vì một ảnh đã bỏ khỏi bài chưa ẩn được. Chữ vẫn còn đây, thử lại sau một lúc.";
export const OLD_LINK =
  "Đã lưu. Ảnh vừa bỏ khỏi bài chưa đổi được đường dẫn nên link cũ có thể còn mở được. Muốn chặn hẳn, chuyển bài sang Riêng tư rồi công khai lại.";
export const CHANGED_ELSEWHERE = "Bài này đã được lưu ở nơi khác sau khi bạn mở. Chữ vẫn còn đây, chưa ghi đè gì.";
export const FOREIGN_MEDIA = "Có ảnh hoặc video thuộc bài khác. Xóa đi rồi thêm lại.";
export const NO_VIDEO = "Bài video chưa có video nên chưa công khai được. Thêm video, hoặc lưu nháp hay riêng tư.";
export const FOREIGN_COVER = "Ảnh bìa phải là ảnh của chính bài này. Tải ảnh bìa lên lại.";
export const COVER_KEPT = "Chưa đổi được ảnh bìa nên chưa lưu. Chữ vẫn còn đây, thử lại sau một lúc.";
export const COVER_FAILED = "Đã lưu bài, nhưng chưa đổi được ảnh bìa. Bấm Lưu để thử lại.";
export const PUBLISH_FAILED = "Đã lưu bài, nhưng một số ảnh hoặc video chưa công khai được. Bấm Lưu để thử lại.";

/** Postgres and storage both say this when row level security refuses a write. */
export const refused = (error: { code?: string; message?: string; statusCode?: string }) =>
  error.code === "42501" || error.statusCode === "403" || /row-level security/i.test(error.message ?? "");

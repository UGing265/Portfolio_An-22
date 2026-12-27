export const explore = {
  title: "Xem cảnh",
  barLabel: "Điều khiển cảnh 3D",
  lookLabel: "Kiểu sáng",
  looks: [
    { id: "hour", label: "Theo giờ" },
    { id: "a", label: "Xanh đêm" },
    { id: "b", label: "Viền cam" },
    { id: "c", label: "Sương sáng" },
    { id: "d", label: "Ban ngày" },
  ],
  viewLabel: "Góc nhìn",
  views: [
    { id: "all", label: "Toàn cảnh" },
    { id: "plane", label: "Máy bay" },
    { id: "cockpit", label: "Buồng lái" },
    { id: "terminal", label: "Nhà ga" },
    { id: "runway", label: "Đường băng" },
  ],
  back: "Về trang chính",
  hint: "Kéo để xoay, lăn chuột để phóng to, chuột phải để di chuyển.",
  noWebgl: "Trình duyệt này không chạy được 3D, nên chỉ có ảnh tĩnh.",
} as const;

export type ViewId = (typeof explore.views)[number]["id"];

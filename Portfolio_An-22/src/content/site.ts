/** The reading pages, linked from the menu and the footer. */
const reading = [
  { href: "/blog", label: "Blog" },
  { href: "/gallery", label: "Ảnh và video" },
];

export const site = {
  /** The public address, without a slash at the end. */
  url: "https://me.shiroru.studio",
  name: "SHIRORU",
  /** Made by scripts/capture-share.mjs. */
  shareImage: { url: "/images/share.jpg", width: 1200, height: 630, alt: "Máy bay An-22 bên chữ SHIRORU" },
  author: { name: "Shiroru", jobTitle: "Kỹ sư phần mềm", country: "VN", github: "https://github.com/UGing265" },
  title: "Shiroru | Từ số 0",
  description: "Hành trình từ số 0 của Shiroru, kỹ sư phần mềm ở Việt Nam.",
  skipLink: "Bỏ qua đến nội dung",
  navLabel: "Chính",
  menu: { label: "Menu", open: "Mở menu", close: "Đóng menu" },
  nav: [
    { href: "/#tu-so-0", label: "Hành trình" },
    { href: "/tuyen-bay", label: "Ba tuyến bay" },
    { href: "/projects", label: "Dự án" },
    ...reading,
  ],
  reading,
  footerNavLabel: "Cuối trang",
  contact: { label: "Email", href: "mailto:sashiki3890@gmail.com" },
  credit: {
    label: "Ghi công",
    href: "/credits",
    pageIntro: "Tác phẩm của người khác được dùng trên trang này.",
    intro: "Mô hình máy bay:",
    model: {
      label: "Antonov AN 22 \"Antei\" của helijah trên Sketchfab, đã sơn lại",
      href: "https://sketchfab.com/3d-models/antonov-an-22-antei-291cbafe52314c159d0c80a17aa48eef",
    },
    license: {
      label: "giấy phép CC Attribution 4.0",
      href: "https://creativecommons.org/licenses/by/4.0/",
    },
  },
};

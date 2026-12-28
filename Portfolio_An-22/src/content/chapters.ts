export type Chapter = {
  id: string;
  title: string;
  text: string;
  tone: "blue" | "light" | "dark";
  date?: string;
  action?: { href: string; label: string };
};

export const chapters: Chapter[] = [
  {
    id: "tu-so-0",
    title: "Từ số 0",
    text: "Mình là Shiroru, kỹ sư phần mềm ở Việt Nam. Mình thích máy bay, du lịch, chụp ảnh và làm video.",
    tone: "dark",
    action: { href: "#nhung-buoc-dau", label: "Bắt đầu bay" },
  },
  {
    id: "nhung-buoc-dau",
    title: "Những bước đầu",
    date: "2023",
    text: "Mình vào Đại học FPT năm 2023. Mình đang học kỹ thuật phần mềm, an ninh mạng và tiếng Anh.",
    tone: "light",
  },
  {
    id: "khong-thay-duong",
    title: "Có lúc không thấy đường",
    text: "Chuyện của đoạn này mình sẽ kể sau.",
    tone: "dark",
  },
  {
    id: "du-an",
    title: "Giờ nhìn được xa hơn",
    text: "Đây là những thứ mình đã và đang làm.",
    tone: "blue",
  },
  {
    id: "chua-ha-canh",
    title: "Chuyến bay chưa hạ cánh",
    text: "Mình vẫn đang bay. Hẹn gặp bạn ở chặng sau.",
    action: { href: "https://github.com/UGing265", label: "GitHub của mình" },
    tone: "dark",
  },
];

export type Project = {
  slug: string;
  title: string;
  summary: string;
  stack?: string;
  badge?: string;
};

export const projects: Project[] = [
  {
    slug: "recipehub",
    title: "RecipeHub",
    summary: "Quản lý công thức pha cà phê.",
    stack: ".NET 8 microservices, Next.js",
  },
  {
    slug: "ma6-debt",
    title: "MA6_Debt",
    summary: "Theo dõi ví, nợ và chi tiêu.",
    stack: "Full stack",
  },
  {
    slug: "vchibi",
    title: "VChibi",
    summary: "Thú cưng trên màn hình máy tính Windows.",
    stack: "C#, WPF",
  },
  {
    slug: "queenflight",
    title: "QueenFlight",
    summary: "Radar theo dõi chuyến bay trực tiếp.",
    stack: "Next.js, .NET 9",
    badge: "Đang làm dở",
  },
];

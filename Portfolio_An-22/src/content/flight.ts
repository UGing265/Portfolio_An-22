import { LAST_SHOT } from "../components/flight/framing.ts";

export const flight = {
  loading: "Đang tải",
  imageAlt: "Máy bay vận tải An-22 đứng trên đường băng.",
  controlLabel: "Máy bay An-22. Kéo ngang hoặc dùng phím mũi tên trái, phải để xoay.",
  /** Still pictures of the later chapters, by chapter id. `shot` is the chapter's number in the flight. */
  stills: {
    "nhung-buoc-dau": { name: "takeoff", shot: 1, alt: "Máy bay An-22 vừa rời đường băng." },
    "khong-thay-duong": { name: "cloud", shot: 2, alt: "Máy bay An-22 bay trong mây mù." },
    "du-an": { name: "cruise", shot: 3, alt: "Máy bay An-22 bay bằng trên biển mây." },
    "chua-ha-canh": { name: "away", shot: LAST_SHOT, alt: "Máy bay An-22 bay xa dần trên biển mây." },
  } as Record<string, { name: string; shot: number; alt: string }>,
};

import type { Metadata } from "next";
import { site } from "@/content/site";

export const metadata: Metadata = { title: `Viết - ${site.name}`, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}

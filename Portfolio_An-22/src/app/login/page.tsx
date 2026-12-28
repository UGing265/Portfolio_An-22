import type { Metadata } from "next";
import { PageTitle, ReadingPage } from "@/components/reading/reading-page";
import { site } from "@/content/site";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: `Đăng nhập - ${site.name}`, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <ReadingPage>
      <PageTitle title="Đăng nhập" intro="Chỉ dành cho chủ trang." />
      <div className="max-w-sm">
        <LoginForm />
      </div>
    </ReadingPage>
  );
}

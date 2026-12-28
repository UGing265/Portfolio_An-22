"use server";

import { redirect } from "next/navigation";
import { ownerClient } from "@/lib/admin/session";

const UNREACHABLE = "Chưa đăng nhập được vì chưa kết nối tới máy chủ. Thử lại sau một lúc.";

export async function signIn(_previous: { error: string; email: string } | null, form: FormData) {
  const email = String(form.get("email") ?? "").slice(0, 320);
  const password = String(form.get("password") ?? "").slice(0, 200);
  try {
    const db = await ownerClient();
    if (!db) return { email, error: UNREACHABLE };
    const { error } = await db.auth.signInWithPassword({ email, password });
    // One message for every refusal, so nobody learns which addresses have an account.
    if (error) return { email, error: error.status && error.status < 500 && error.status !== 429 ? "Email hoặc mật khẩu không đúng." : UNREACHABLE };
  } catch {
    return { email, error: UNREACHABLE };
  }
  redirect("/admin");
}

export async function signOut() {
  const db = await ownerClient({ mayClear: true });
  await db?.auth.signOut({ scope: "local" });
  redirect("/login");
}

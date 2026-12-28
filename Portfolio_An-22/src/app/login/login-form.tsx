"use client";

import { useActionState } from "react";
import { fieldClass } from "@/components/editor/field";
import { signIn } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, null);
  return (
    <form action={action} className="space-y-5">
      <label className="block">
        Email
        <input name="email" type="email" required autoComplete="username" defaultValue={state?.email} className={fieldClass} />
      </label>
      <label className="block">
        Mật khẩu
        <input name="password" type="password" required autoComplete="current-password" className={fieldClass} />
      </label>
      <p role="alert" className="empty:hidden">
        {state?.error}
      </p>
      <button type="submit" disabled={pending} className="primary-button on-light cursor-pointer rounded px-5 py-2 font-semibold disabled:opacity-60">
        {pending ? "Đang đăng nhập" : "Đăng nhập"}
      </button>
    </form>
  );
}

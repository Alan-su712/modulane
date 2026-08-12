"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { createBrowserSupabaseClient } from "../../lib/supabase/client";
import styles from "./AdminLogin.module.css";

const copy = {
  en: { email: "Email", error: "Invalid email or password.", eyebrow: "Admin access", intro: "Use the configured Supabase Auth account to inspect Sandbox orders.", password: "Password", signingIn: "Signing in…", submit: "Sign in", title: "Sign in to Demo Admin", unavailable: "Admin sign-in is not configured." },
  zh: { email: "邮箱", error: "邮箱或密码错误。", eyebrow: "Admin 访问", intro: "使用已配置的 Supabase Auth 管理员账号查看 Sandbox 订单。", password: "密码", signingIn: "登录中…", submit: "登录", title: "登录 Demo Admin", unavailable: "Admin 登录尚未配置。" },
} as const;

export function AdminLoginForm({ locale }: { locale: Locale }) {
  const router = useRouter();
  const text = copy[locale];
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    try {
      const { error: signInError } = await createBrowserSupabaseClient().auth.signInWithPassword({ email, password });
      if (signInError) {
        setError(text.error);
        setPending(false);
        return;
      }

      router.replace(localePath(locale, "/demo-admin"));
      router.refresh();
    } catch {
      setError(text.unavailable);
      setPending(false);
    }
  }

  return <main className={styles.main}><section aria-labelledby="admin-login-title" className={styles.panel}><p className={styles.eyebrow}>{text.eyebrow}</p><h1 id="admin-login-title">{text.title}</h1><p className={styles.intro}>{text.intro}</p><form className={styles.form} onSubmit={handleSubmit}><label className={styles.field}><span>{text.email}</span><input autoComplete="email" name="email" required type="email" /></label><label className={styles.field}><span>{text.password}</span><input autoComplete="current-password" name="password" required type="password" /></label>{error && <p aria-live="polite" className={styles.error} role="alert">{error}</p>}<button className={styles.submit} disabled={pending} type="submit">{pending ? text.signingIn : text.submit}</button></form></section></main>;
}

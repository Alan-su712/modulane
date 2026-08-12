"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { createBrowserSupabaseClient } from "../../lib/supabase/client";
import styles from "./AdminLogin.module.css";

const copy = {
  en: {
    contextEyebrow: "Modulane / Sandbox",
    contextTitle: "A quieter way to inspect order operations.",
    contextIntro: "The Demo Admin is a read-only workspace for reviewing the current Sandbox order state.",
    facts: ["Read-only order records", "Localized product presentation", "No customer actions or payment controls"],
    email: "Email",
    error: "Invalid email or password.",
    eyebrow: "Admin access",
    intro: "Use the configured Supabase Auth account to inspect Sandbox orders.",
    password: "Password",
    showPassword: "Show password",
    hidePassword: "Hide password",
    signingIn: "Signing in…",
    submit: "Sign in",
    title: "Sign in to Demo Admin",
    unavailable: "Admin sign-in is not configured.",
  },
  zh: {
    contextEyebrow: "Modulane / Sandbox",
    contextTitle: "以更清晰的方式查看订单运营状态。",
    contextIntro: "Demo Admin 是一个只读工作区，用于查看当前 Sandbox 订单状态。",
    facts: ["只读订单记录", "按当前语言展示商品", "不提供客户操作或支付控制"],
    email: "邮箱",
    error: "邮箱或密码错误。",
    eyebrow: "Admin 访问",
    intro: "使用已配置的 Supabase Auth 管理员账号查看 Sandbox 订单。",
    password: "密码",
    showPassword: "显示密码",
    hidePassword: "隐藏密码",
    signingIn: "登录中…",
    submit: "登录",
    title: "登录 Demo Admin",
    unavailable: "Admin 登录尚未配置。",
  },
} as const;

export function AdminLoginForm({ locale }: { locale: Locale }) {
  const router = useRouter();
  const text = copy[locale];
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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

  return <main className={styles.main}>
    <div className={styles.context}>
      <p className={styles.eyebrow}>{text.contextEyebrow}</p>
      <h1>{text.contextTitle}</h1>
      <p className={styles.contextIntro}>{text.contextIntro}</p>
      <ul className={styles.facts}>{text.facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
    </div>
    <section aria-labelledby="admin-login-title" className={styles.panel}>
      <p className={styles.eyebrow}>{text.eyebrow}</p>
      <h2 id="admin-login-title">{text.title}</h2>
      <p className={styles.intro}>{text.intro}</p>
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.field}><label htmlFor="admin-email">{text.email}</label><input autoComplete="email" id="admin-email" name="email" required type="email" /></div>
        <div className={styles.field}><label htmlFor="admin-password">{text.password}</label><div className={styles.passwordField}><input autoComplete="current-password" id="admin-password" name="password" required type={showPassword ? "text" : "password"} /><button aria-label={showPassword ? text.hidePassword : text.showPassword} className={styles.passwordToggle} onClick={() => setShowPassword((value) => !value)} type="button">{showPassword ? <EyeOff aria-hidden="true" size={16} /> : <Eye aria-hidden="true" size={16} />}</button></div></div>
        {error && <p aria-live="polite" className={styles.error} role="alert">{error}</p>}
        <button className={styles.submit} disabled={pending} type="submit">{pending ? text.signingIn : text.submit}</button>
      </form>
    </section>
  </main>;
}

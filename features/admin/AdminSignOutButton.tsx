"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import type { Locale } from "../../lib/i18n/locales";
import { localePath } from "../../lib/i18n/routes";
import { createBrowserSupabaseClient } from "../../lib/supabase/client";
import styles from "./AdminSignOutButton.module.css";

export function AdminSignOutButton({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);
  const label = locale === "en" ? "Sign out" : "退出";

  async function handleSignOut() {
    setError(false);
    setPending(true);

    try {
      const { error: signOutError } = await createBrowserSupabaseClient().auth.signOut();
      if (signOutError) {
        setError(true);
        setPending(false);
        return;
      }

      router.replace(localePath(locale, "/admin/login"));
      router.refresh();
    } catch {
      setError(true);
      setPending(false);
    }
  }

  return <div className={styles.wrap}><button aria-label={label} disabled={pending} onClick={handleSignOut} type="button">{pending ? (locale === "en" ? "Signing out…" : "退出中…") : label}</button>{error && <span aria-live="polite" role="alert">{locale === "en" ? "Sign out failed. Try again." : "退出失败，请重试。"}</span>}</div>;
}

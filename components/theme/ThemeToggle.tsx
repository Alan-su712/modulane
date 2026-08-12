"use client";

import { Moon, Sun } from "lucide-react";
import type { Locale } from "../../lib/i18n/locales";
import { useTheme } from "./ThemeProvider";

const copy = {
  en: {
    switchToDark: "Switch to dark theme",
    switchToLight: "Switch to light theme",
    themeSettings: "Theme",
    light: "Light",
    dark: "Dark",
    followSystem: "Follow system",
  },
  zh: {
    switchToDark: "切换到深色主题",
    switchToLight: "切换到浅色主题",
    themeSettings: "主题",
    light: "浅色",
    dark: "深色",
    followSystem: "跟随系统",
  },
} as const;

/** Header 二态 shortcut：resolved Light → 保存 Dark；resolved Dark → 保存 Light。不循环到 System。 */
export function ThemeShortcut({ locale }: { locale: Locale }) {
  const { resolvedTheme, toggle } = useTheme();
  const text = copy[locale];
  const isLight = resolvedTheme === "light";

  return (
    <button
      aria-label={isLight ? text.switchToDark : text.switchToLight}
      className="themeShortcut"
      onClick={toggle}
      title={isLight ? text.switchToDark : text.switchToLight}
      type="button"
    >
      {isLight ? <Moon aria-hidden="true" size={15} /> : <Sun aria-hidden="true" size={15} />}
    </button>
  );
}

/** Mobile Sheet secondary settings：Light / Dark / Follow system。 */
export function ThemeSettings({ locale }: { locale: Locale }) {
  const { storedPreference, setPreference } = useTheme();
  const text = copy[locale];
  const options = [
    { value: "light", label: text.light },
    { value: "dark", label: text.dark },
    { value: "system", label: text.followSystem },
  ] as const;

  return (
    <div className="themeSettings" role="group" aria-label={text.themeSettings}>
      {options.map((option) => (
        <button
          aria-pressed={storedPreference === option.value}
          className={storedPreference === option.value ? "active" : undefined}
          key={option.value}
          onClick={() => setPreference(option.value)}
          type="button"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

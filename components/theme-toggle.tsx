"use client";

import { MoonStar, SunMedium } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslations } from "@/lib/use-translations";

interface ThemeToggleProps {
  compactOnMobile?: boolean;
}

export function ThemeToggle({ compactOnMobile = false }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = useTranslations();
  const isDark = (resolvedTheme ?? "dark") !== "light";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="group flex items-center gap-2 rounded-full border border-black/10 bg-white/80 px-3 py-1.5 text-xs font-bold text-gray-700 shadow-[0_10px_30px_-18px_rgba(15,23,42,0.4)] transition-all hover:border-orange-300 hover:bg-orange-50 dark:border-white/10 dark:bg-white/5 dark:text-gray-100 dark:hover:border-orange-400/60 dark:hover:bg-white/10"
      aria-label="Toggle theme"
      aria-pressed={isDark}
    >
      <span className="relative flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#ff9a52] to-[#ff6b00] text-white shadow-[0_10px_24px_-12px_rgba(255,107,0,0.9)]">
        <SunMedium
          className={`absolute h-3.5 w-3.5 transition-all duration-300 ${
            isDark ? "translate-y-5 opacity-0" : "translate-y-0 opacity-100"
          }`}
        />
        <MoonStar
          className={`absolute h-3.5 w-3.5 transition-all duration-300 ${
            isDark ? "translate-y-0 opacity-100" : "-translate-y-5 opacity-0"
          }`}
        />
      </span>
      <span className={compactOnMobile ? "hidden sm:inline" : undefined}>
        {isDark ? t("header.darkMode") : t("header.lightMode")}
      </span>
    </button>
  );
}

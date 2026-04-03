"use client";

import { useState, useRef, useEffect } from "react";
import { Languages } from "lucide-react";
import { useTranslations, type LocaleType } from "@/lib/use-translations";

const OPTIONS: { value: LocaleType; label: string }[] = [
  { value: "en", label: "English" },
  { value: "hi", label: "हिंदी" },
  { value: "or", label: "ଓଡ଼ିଆ" },
];

interface LanguagePickerProps {
  compactOnMobile?: boolean;
}

export function LanguagePicker({ compactOnMobile = false }: LanguagePickerProps) {
  const { locale, setLocale } = useTranslations();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currentLabel = OPTIONS.find((o) => o.value === locale)?.label ?? "English";

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="group flex items-center gap-2 rounded-full border border-black/10 bg-white/80 px-3 py-1.5 text-xs font-bold text-gray-700 shadow-[0_10px_30px_-18px_rgba(15,23,42,0.4)] transition-all hover:border-orange-300 hover:bg-orange-50 dark:border-white/10 dark:bg-white/5 dark:text-gray-100 dark:hover:border-orange-400/60 dark:hover:bg-white/10"
        aria-label="Select language"
        aria-expanded={open}
      >
        <span className="relative flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#ff9a52] to-[#ff6b00] text-white shadow-[0_10px_24px_-12px_rgba(255,107,0,0.9)]">
          <Languages className="h-3.5 w-3.5" />
        </span>
        <span className={compactOnMobile ? "hidden max-w-[4.5rem] truncate sm:inline" : "max-w-[4.5rem] truncate"}>
          {currentLabel}
        </span>
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-1.5 min-w-[140px] rounded-xl border border-black/10 bg-white py-1 shadow-lg dark:border-white/10 dark:bg-[rgba(15,18,26,0.95)]">
          {OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                setLocale(opt.value);
                setOpen(false);
              }}
              className={`w-full px-4 py-2.5 text-left text-xs font-semibold transition-colors ${
                locale === opt.value
                  ? "bg-orange-50 text-[#ff6b00] dark:bg-orange-500/20 dark:text-orange-200"
                  : "text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-white/10"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

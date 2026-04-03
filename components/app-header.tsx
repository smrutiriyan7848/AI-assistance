"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { History, House, Stethoscope } from "lucide-react";
import { LanguagePicker } from "@/components/language-picker";
import { ThemeToggle } from "@/components/theme-toggle";
import { ZeevaanLogo } from "@/components/zeevaan-logo";
import { useTranslations } from "@/lib/use-translations";
import { cn } from "@/lib/utils";

interface AppHeaderProps {
  title: string;
  subtitle: string;
  mode?: "patient" | "doctor";
}

const links = {
  patient: [
    { href: "/", label: "Chat", icon: House },
    { href: "/history", label: "History", icon: History },
  ],
  doctor: [
    { href: "/doctors", label: "Doctor Queue", icon: Stethoscope },
    { href: "/", label: "Chat", icon: House },
  ],
};

export function AppHeader({
  title,
  subtitle,
  mode = "patient",
}: AppHeaderProps) {
  const pathname = usePathname();
  const { locale } = useTranslations();

  return (
    <header className="sticky top-0 z-20 border-b border-black/5 bg-white/75 backdrop-blur-xl dark:border-white/10 dark:bg-[rgba(9,11,16,0.82)]">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:gap-6 sm:px-6">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-full border border-black/10 bg-white/80 px-3 py-2 dark:border-white/10 dark:bg-white/5"
          >
            <ZeevaanLogo size={34} />
            <div className="flex flex-col">
              <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-gray-900 sm:text-sm sm:tracking-[0.2em] dark:text-white">
                Zeevaan
              </span>
              <span className="hidden text-[10px] font-medium text-gray-400 sm:inline">
                {subtitle}
              </span>
            </div>
          </Link>
          <div className="hidden md:block">
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">
              {title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <nav className="hidden items-center gap-2 md:flex">
            {links[mode].map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={`${item.href}?lang=${locale}`}
                  className={cn(
                    "flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold transition-colors",
                    active
                      ? "border-orange-400/30 bg-orange-500/15 text-orange-700 dark:text-orange-100"
                      : "border-black/10 bg-white/80 text-gray-600 hover:bg-orange-50 hover:text-gray-900 dark:border-white/10 dark:bg-white/5 dark:text-gray-300 dark:hover:bg-white/10 dark:hover:text-white"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <LanguagePicker compactOnMobile />
          <ThemeToggle compactOnMobile />
        </div>
      </div>
    </header>
  );
}

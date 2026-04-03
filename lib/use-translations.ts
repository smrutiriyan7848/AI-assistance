"use client";

import { useQueryState, parseAsStringLiteral } from "nuqs";
import { useMemo } from "react";
import {
  type Locale,
  getTranslation,
} from "./translations";

const LOCALES = ["en", "hi", "or"] as const;
export type LocaleType = (typeof LOCALES)[number];

const langParser = parseAsStringLiteral(LOCALES).withDefault("en");

export function useTranslations() {
  const [locale, setLocale] = useQueryState("lang", langParser);

  const t = useMemo(
    () =>
      (key: string, vars?: Record<string, string>) =>
        getTranslation(locale as Locale, key, vars),
    [locale]
  );

  return { locale: locale as Locale, setLocale, t };
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { JSX } from "react";

import { locales, localePath, stripLocalePrefix, type Locale } from "@/lib/i18n/config";

const labels: Record<Locale, string> = {
  en: "English",
  es: "Español",
};

export function LanguageToggle({ locale }: { locale: Locale }): JSX.Element {
  const pathname = usePathname();
  const pathWithoutLocale = stripLocalePrefix(pathname);

  return (
    <div
      aria-label="Language"
      className="flex items-center gap-1"
      role="group"
    >
      {locales.map((option) => {
        const active = option === locale;
        return (
          <Link
            aria-current={active ? "true" : undefined}
            aria-label={labels[option]}
            className={
              active
                ? "inline-flex min-h-11 items-center px-1 font-mono text-caption text-text-weak underline decoration-border-general underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-strong"
                : "inline-flex min-h-11 items-center px-1 font-mono text-caption text-text-weaker transition-colors hover:text-text-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-strong"
            }
            href={localePath(option, pathWithoutLocale)}
            hrefLang={option}
            key={option}
            title={labels[option]}
          >
            {option}
          </Link>
        );
      })}
    </div>
  );
}

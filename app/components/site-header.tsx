import Link from "next/link";
import { Mountains } from "@phosphor-icons/react/dist/ssr";
import type { JSX } from "react";

import { localePath, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";

import { HeaderNav } from "./header-nav";
import { LanguageToggle } from "./language-toggle";
import { SiteMenu } from "./site-menu";

export function SiteHeader({
  locale,
  nav,
}: {
  locale: Locale;
  nav: Dictionary["nav"];
}): JSX.Element {
  return (
    <header className="flex items-center justify-between gap-4 px-6 py-5 md:px-container-px">
      <Link
        className="flex min-h-11 min-w-0 items-center gap-2 text-body font-medium text-text-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-strong"
        href={localePath(locale)}
      >
        <Mountains className="shrink-0" size={18} weight="fill" />
        <span className="truncate">Jesús Gutiérrez Siliceo</span>
      </Link>
      <div className="flex shrink-0 items-center gap-6 md:gap-10">
        <HeaderNav locale={locale} nav={nav} />
        <SiteMenu locale={locale} nav={nav} />
        <LanguageToggle locale={locale} />
      </div>
    </header>
  );
}

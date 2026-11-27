"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { JSX } from "react";

import { localePath, stripLocalePrefix, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";

export function HeaderNav({
  locale,
  nav,
}: {
  locale: Locale;
  nav: Dictionary["nav"];
}): JSX.Element {
  const path = stripLocalePrefix(usePathname());
  const items = [
    { href: localePath(locale), label: nav.work, active: path === "/" || path.startsWith("/projects") },
    { href: localePath(locale, "/about"), label: nav.about, active: path === "/about" },
  ];

  return (
    <nav aria-label={nav.menu} className="hidden items-center gap-5 md:flex">
      {items.map((item) => (
        <Link
          aria-current={item.active ? "page" : undefined}
          className={`inline-flex min-h-11 items-center text-caption lowercase transition-colors hover:text-text-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-strong ${
            item.active ? "text-text-strong" : "text-text-weaker"
          }`}
          href={item.href}
          key={item.href}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

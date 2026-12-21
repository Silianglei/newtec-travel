"use client";

import { Suspense } from "react";
import { Globe } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Link, usePathname } from "@/i18n/navigation";
import { LOCALE_NAMES, routing } from "@/i18n/routing";
import { cn } from "@/shared/utils";

type LanguageToggleProps = {
  locale: string;
  label: string;
  /**
   * "bar" is the navy strip above the header and "menu" the same control on
   * white; both show the two languages. "button" is only the other language,
   * for the desktop header, where the Vietnamese links leave no room for two.
   */
  variant: "bar" | "menu" | "button";
  className?: string;
};

/**
 * Every language is written in itself. A reader who has no English is looking
 * for the words "Tiếng Việt", so they are on screen rather than behind an icon
 * or a code like "VI". No flags: a flag stands for a country, not a language,
 * and which Vietnamese flag to fly is a painful question for many of the
 * agency's own customers.
 */
export function LanguageToggle(props: LanguageToggleProps) {
  /* Reading the query opts out of prerendering up to the nearest boundary, so
     the static page ships the same control without one and then gains it. */
  return (
    <Suspense fallback={<Control {...props} query="" />}>
      <ControlWithQuery {...props} />
    </Suspense>
  );
}

function ControlWithQuery(props: LanguageToggleProps) {
  return <Control {...props} query={useSearchParams().toString()} />;
}

function Control({
  locale,
  label,
  variant,
  className,
  query
}: LanguageToggleProps & { query: string }) {
  /* The same page in the other language, search and chosen flight included:
     switching language should never cost someone their place. */
  const pathname = usePathname();
  const href = query ? `${pathname}?${query}` : pathname;

  if (variant === "button") {
    return routing.locales
      .filter((option) => option !== locale)
      .map((option) => (
        <Link
          className={cn(
            "inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-control)] border border-[var(--brand)] px-3 text-sm font-semibold text-[color:var(--brand)] no-underline transition-colors hover:bg-[var(--brand-soft)]",
            className
          )}
          href={href}
          key={option}
          lang={option}
          locale={option}
        >
          <Globe aria-hidden="true" size={14} />
          {LOCALE_NAMES[option]}
        </Link>
      ));
  }

  const onBar = variant === "bar";
  return (
    <nav aria-label={label} className={cn("flex items-center gap-2.5", className)}>
      <Globe
        aria-hidden="true"
        className={cn("shrink-0", onBar ? "text-white" : "text-[color:var(--brand)]")}
        size={20}
      />
      <div
        className={cn(
          "grid flex-1 grid-cols-2 rounded-[var(--radius-control)] border p-0.5",
          onBar ? "border-white/45" : "border-[var(--line-strong)]"
        )}
      >
        {routing.locales.map((option) => {
          const current = option === locale;
          return (
            <Link
              aria-current={current ? "true" : undefined}
              className={cn(
                "flex min-h-11 items-center justify-center whitespace-nowrap rounded-[8px] px-3 text-base font-semibold no-underline",
                onBar && (current ? "bg-white text-[color:var(--brand)]" : "text-white"),
                !onBar && (current ? "bg-[var(--brand)] text-white" : "text-[color:var(--ink)]")
              )}
              href={href}
              key={option}
              lang={option}
              locale={option}
            >
              {LOCALE_NAMES[option]}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

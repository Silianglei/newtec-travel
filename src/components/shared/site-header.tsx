import { Mail, Menu } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { COMPANY } from "@/shared/company";
import { BrandLockup } from "./brand-lockup";
import { LanguageToggle } from "./language-toggle";

type SiteHeaderProps = {
  locale: string;
  labels: {
    home: string;
    flights: string;
    tours: string;
    searchCta: string;
    reviews: string;
    language: string;
    menu: string;
  };
};

const navLinkClassName =
  "rounded-[var(--radius-control)] px-3 py-2 text-sm font-medium text-[color:var(--ink-soft)] no-underline transition-colors hover:bg-[var(--ivory)] hover:text-[color:var(--ink)]";

export function SiteHeader({ locale, labels }: SiteHeaderProps) {
  return (
    <>
      {/* Phones and tablets have no room for this beside the lockup, and inside
        the menu nobody who needs it would find it. It sits above the sticky
        header, so it is the first thing on the page and then scrolls away. */}
      <div className="bg-[var(--brand)] lg:hidden">
        <LanguageToggle
          className="shell h-[var(--language-bar)]"
          label={labels.language}
          locale={locale}
          variant="bar"
        />
      </div>
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--paper)] text-[color:var(--ink)]">
        <div className="shell flex h-16 items-center justify-between gap-6 lg:gap-8">
          <Link href="/" className="shrink-0 no-underline" aria-label={labels.home}>
            <BrandLockup compact stock="var(--paper)" />
          </Link>

          {/* In flow rather than absolutely centred: centring it over the whole
            header pushed the last link into the address beside it on narrower
            desktops. Centring it in the space left over always leaves a gap. */}
          <nav
            aria-label={labels.menu}
            className="hidden flex-1 items-center justify-center gap-1 lg:flex"
          >
            <Link className={navLinkClassName} href="/flights">
              {labels.flights}
            </Link>
            <Link className={navLinkClassName} href="/tours">
              {labels.tours}
            </Link>
            <a
              className={navLinkClassName}
              href={COMPANY.reviewsUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              {labels.reviews}
            </a>
          </nav>

          <div className="hidden shrink-0 items-center gap-4 lg:flex">
            {/* The address itself rather than a word standing in for it: it is the
              one way in to the agency, so it should be readable without a click
              and copyable without a hunt through the footer. */}
            <a
              className="hidden items-center gap-2 text-sm font-semibold text-[color:var(--ink)] no-underline xl:flex"
              href={COMPANY.email.href}
            >
              <Mail aria-hidden="true" className="text-[color:var(--brand)]" size={14} />
              {COMPANY.email.address}
            </a>
            <LanguageToggle label={labels.language} locale={locale} variant="button" />
            {/* A request always starts from a flight, so the call to action is
              the search rather than an empty form. */}
            <Link className="button-accent min-h-10 px-5 text-[0.82rem]" href="/flights">
              {labels.searchCta}
            </Link>
          </div>

          <details className="group relative lg:hidden">
            <summary
              aria-label={labels.menu}
              className="grid size-10 cursor-pointer list-none place-items-center rounded-[var(--radius-control)] border border-[var(--line)] [&::-webkit-details-marker]:hidden"
            >
              <Menu aria-hidden="true" size={18} />
            </summary>
            <div className="absolute right-0 top-[calc(100%+10px)] w-[min(20rem,calc(100vw-28px))] rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--paper)] p-3 shadow-[var(--shadow-md)]">
              <nav aria-label={labels.menu} className="grid divide-y divide-[var(--line)]">
                <Link className="px-2 py-4 text-sm font-medium no-underline" href="/flights">
                  {labels.flights}
                </Link>
                <Link className="px-2 py-4 text-sm font-medium no-underline" href="/tours">
                  {labels.tours}
                </Link>
                <a
                  className="px-2 py-4 text-sm font-medium no-underline"
                  href={COMPANY.reviewsUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {labels.reviews}
                </a>
              </nav>
              <div className="mt-2 grid gap-1 border-t border-[var(--line)] pt-3 text-sm text-[color:var(--ink-soft)]">
                <a
                  className="flex items-center gap-2 break-all px-2 py-2"
                  href={COMPANY.email.href}
                >
                  <Mail aria-hidden="true" className="shrink-0" size={14} />
                  {COMPANY.email.address}
                </a>
              </div>
              {/* Again here because the header, unlike the bar, is always in reach. */}
              <LanguageToggle
                className="px-2 py-2"
                label={labels.language}
                locale={locale}
                variant="menu"
              />
            </div>
          </details>
        </div>
      </header>
    </>
  );
}

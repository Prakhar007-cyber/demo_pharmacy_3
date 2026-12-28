import Link from "next/link";
import type { ReactNode } from "react";
import { AnimatedContent } from "./AnimatedContent";
import { IconMotion } from "./IconMotion";
import { MedicineIcon } from "./MedicineIcon";
import { BlurText } from "./BlurText";
import { GlobalSearch } from "./GlobalSearch";
import { formatPhone } from "@/lib/format";
import { href, type Lang } from "@/lib/i18n/lang";
import { pages } from "@/lib/i18n/pages";
import { ui } from "@/lib/i18n/ui";
import { priceLists } from "@/lib/prices/repository";
import { hospital } from "@/lib/site";

/** `path` is the page's path without a language, so the switch opens the same page. `printBare` prints only the content. */
export async function Shell({ lang, path, printBare, children }: { lang: Lang; path: string; printBare?: boolean; children: ReactNode }) {
  const t = pages[lang];
  const [latest] = await priceLists.listDates();
  const other: Lang = lang === "en" ? "hi" : "en";
  const nav = [
    ["/prices", t.nav.prices], ["/bill-check", t.nav.bill], ["/prices/history", t.nav.history], ["/disclosure", t.nav.disclosure],
  ] as const;
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip print:block">
      <a href="#main" className="no-print sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">{t.skip}</a>
      {hospital.isDemo && <p className={`${printBare ? "no-print" : ""} bg-ink py-1 text-center text-xs sm:text-sm text-white print:bg-white print:text-left print:text-ink`}><span className="wrap block">{t.demoStrip}</span></p>}
      <header className="no-print border-b border-rule">
        <div className="wrap flex items-center justify-between gap-x-2 pt-3 pb-1">
          <Link href={href(lang, "/")} prefetch={false} className="flex items-center gap-3 leading-snug no-underline">
            <MedicineIcon name="pharmacy" className="hidden size-11 sm:block" />
            <span><span className="block font-semibold sm:text-lg">{hospital.pharmacyName[lang]}</span>
            <span className="block text-sm text-soft">{hospital.hospitalName[lang]}</span></span>
          </Link>
          <div className="flex shrink-0 flex-col-reverse items-end text-sm sm:flex-row sm:items-center sm:gap-x-5 sm:text-[0.9375rem]">
            <a href={`tel:+${hospital.phone}`} aria-label={`${t.call}, ${formatPhone(hospital.phone)}`} className="figures inline-flex min-h-7 items-center sm:min-h-11">{formatPhone(hospital.phone)}</a>
            <span className="flex items-center gap-x-3 sm:flex-row-reverse sm:gap-x-5">
            <GlobalSearch date={latest!} pricesHref={href(lang, "/prices")} t={ui[lang]} />
            <a href={href(other, path)} hrefLang={other} lang={other} className="inline-flex min-h-11 items-center px-1 text-base font-semibold sm:min-h-11">{t.switchTo}</a>
            </span>
          </div>
        </div>
        <nav aria-label={t.nav.label} className="wrap">
          <ul className="-mx-2 flex flex-wrap text-[0.9375rem] sm:gap-x-2">
            {nav.map(([to, label]) => (
              <li key={to}>
                <Link href={href(lang, to)} prefetch={false} aria-current={path === to ? "page" : undefined}
                  className="mx-2 inline-flex min-h-11 items-center border-b-3 border-transparent no-underline hover:border-rule aria-[current=page]:border-teal aria-[current=page]:font-semibold">{label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main id="main" tabIndex={-1} className="wrap grow pt-8 pb-16 outline-none sm:pt-12 print:py-0">{children}</main>
      <footer className={`${printBare ? "no-print" : ""} border-t-4 border-sun bg-deep text-sm text-mint print:border-t print:border-rule print:bg-white print:text-soft`}>
        <div className="wrap space-y-1 py-9 print:py-3 [&_a]:text-white [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center">
          <p className="no-print text-lg font-semibold text-white">{hospital.pharmacyName[lang]}</p>
          <ul className="no-print flex flex-wrap gap-x-6 pb-2">{nav.map(([to, label]) => <li key={to}><Link href={href(lang, to)} prefetch={false}>{label}</Link></li>)}</ul>
          <p>{t.footer.reference}</p>
          <p className="no-print">{t.footer.noSale} {t.footer.noAdvice}</p>
          <p className="no-print pt-2"><Link href={href(lang, "/posters")} prefetch={false}>{t.footer.posters}</Link></p>
        </div>
      </footer>
      <IconMotion />
    </div>
  );
}

export function PageTitle({ children, lead, icon = "list" }: { children: string; lead?: ReactNode; icon?: string }) {
  return (
    <div className="band -mt-8 mb-8 flex items-center justify-between gap-8 py-8 sm:-mt-12 sm:py-11 print:m-0 print:mb-3 print:p-0">
      <div className="max-w-3xl">
      <h1><BlurText text={children} /></h1>
      {lead && <div className="mt-3 text-lg text-mint print:mt-1 print:text-sm print:text-soft">{lead}</div>}
      </div>
      <MedicineIcon name={icon} className="no-print hidden size-28 text-deep md:block" />
    </div>
  );
}

/** Heading on the left, content on the right, a thin rule above. */
export function Section({ title, id, children }: { title: string; id: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-x-10 gap-y-4 border-t border-rule py-9 md:grid-cols-[15rem_minmax(0,1fr)] print:grid-cols-[42mm_minmax(0,1fr)] print:break-inside-avoid print:gap-x-4 print:py-2">
      {/* In a grid, "keep with next" spreads to the whole section and chains every section together in print. */}
      <h2 id={id} className="print:break-after-auto!">{title}</h2>
      <AnimatedContent className="min-w-0">{children}</AnimatedContent>
    </section>
  );
}

export function Facts({ items }: { items: readonly (readonly [string, ReactNode])[] }) {
  return (
    <dl className="grid gap-x-8 sm:grid-cols-[13rem_minmax(0,1fr)] print:grid-cols-[42mm_minmax(0,1fr)]">
      {items.map(([k, v]) => (
        <div key={k} className="grid grid-cols-subgrid py-1.5 sm:col-span-2 print:py-0.5">
          <dt className="text-soft">{k}</dt>
          <dd className="min-w-0 wrap-break-word">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

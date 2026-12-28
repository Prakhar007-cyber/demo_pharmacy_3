import { Freshness } from "@/components/Freshness";
import { PriceRow, PriceTable } from "@/components/PriceTable";
import { PrintButton } from "@/components/PrintButton";
import { PageTitle, Shell } from "@/components/Shell";
import { formatDate } from "@/lib/dates";
import { PAGE_SIZE, pageCount } from "@/lib/history";
import { fill } from "@/lib/i18n/fill";
import { href, type Lang } from "@/lib/i18n/lang";
import { pages } from "@/lib/i18n/pages";
import { ui } from "@/lib/i18n/ui";
import { priceLists } from "@/lib/prices/repository";
import { addressLine, hospital } from "@/lib/site";

export async function PricesPageView({ lang, date, page }: { lang: Lang; date: string; page: number }) {
  const t = pages[lang];
  const u = ui[lang];
  const { items } = (await priceLists.getList(date))!;
  const [latest] = await priceLists.listDates();
  const total = pageCount(items.length);
  const start = (page - 1) * PAGE_SIZE;
  const shown = formatDate(date, lang);
  const at = (n: number) => href(lang, `/prices/${date}/page/${n}`);
  const link = "inline-flex min-h-11 min-w-11 items-center justify-center px-2";
  return (
    <Shell lang={lang} path={`/prices/${date}/page/${page}`}>
      <PageTitle lead={fill(t.prices.page, { n: page, total })}>{fill(t.prices.date, { date: shown })}</PageTitle>
      {date === latest && <Freshness date={date} template={u.stale} />}
      <p className="mb-5"><a href={href(lang, `/prices/${date}`)}>{t.prices.interactive}</a></p>
      <div className="prices-box !max-h-none" role="region" aria-label={t.prices.region} tabIndex={0}>
        <PriceTable t={u} caption={fill(t.prices.caption, { date: shown })} rowCount={items.length}>
          {items.slice(start, start + PAGE_SIZE).map((m, i) => <PriceRow key={m.id} medicine={m} t={u} index={start + i} href={href(lang, `/prices/${date}?item=${encodeURIComponent(m.id)}`)} />)}
        </PriceTable>
      </div>
      <nav aria-label={t.prices.pageNav} className="no-print mt-6 flex flex-wrap items-center gap-x-2">
        {page > 1 && <a rel="prev" className={link} href={at(page - 1)}>{t.prices.previous}</a>}
        {Array.from({ length: total }, (_, i) => i + 1).filter((n) => n === 1 || n === total || Math.abs(n - page) <= 3).map((n) => (
          <a key={n} href={at(n)} aria-label={fill(t.prices.page, { n, total })} aria-current={n === page ? "page" : undefined} className={`${link} figures aria-[current=page]:font-semibold aria-[current=page]:no-underline aria-[current=page]:shadow-[inset_0_-3px_var(--color-teal)]`}>{n}</a>
        ))}
        {page < total && <a rel="next" className={link} href={at(page + 1)}>{t.prices.next}</a>}
      </nav>
    </Shell>
  );
}

/** The whole list as one document for A4. */
export async function PricesPrintView({ lang, date }: { lang: Lang; date: string }) {
  const t = pages[lang];
  const u = ui[lang];
  const { items } = (await priceLists.getList(date))!;
  const shown = formatDate(date, lang);
  return (
    <Shell lang={lang} path={`/prices/${date}/print`}>
      <PageTitle lead={`${hospital.hospitalName[lang]}, ${addressLine(lang)}`}>{`${hospital.pharmacyName[lang]}: ${fill(t.prices.date, { date: shown })}`}</PageTitle>
      <div className="no-print mb-6 flex flex-wrap items-center gap-4"><PrintButton label={u.print} solid /><span className="text-soft">{t.prices.printHint}</span></div>
      <div className="mb-4 max-w-3xl text-[0.9375rem] print:mb-2 print:max-w-none print:text-[8pt]">
        <p>{(["ptr", "ptc", "mrp"] as const).map((k) => `${k.toUpperCase()}: ${u.scale[k]}`).join(lang === "hi" ? "। " : ". ")}{lang === "hi" ? "।" : "."}</p>
        <p>{hospital.priceBasis[lang]}</p>
        <p>{hospital.licences.map((l) => `${fill(t.fields.licence, { form: l.form })}: ${l.number}`).join(", ")}</p>
      </div>
      <div className="prices-box !max-h-none" role="region" aria-label={t.prices.region} tabIndex={0}>
        <PriceTable t={u} caption={fill(t.prices.caption, { date: shown })} rowCount={items.length} printHeading={`${hospital.pharmacyName[lang]}. ${fill(t.prices.caption, { date: shown })}`}>
          {items.map((m, i) => <PriceRow key={m.id} medicine={m} t={u} index={i} />)}
        </PriceTable>
      </div>
    </Shell>
  );
}

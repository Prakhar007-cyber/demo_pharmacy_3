import { Freshness } from "@/components/Freshness";
import { PriceExplorer } from "@/components/PriceExplorer";
import { PageTitle, Shell } from "@/components/Shell";
import { formatDate } from "@/lib/dates";
import { fill } from "@/lib/i18n/fill";
import { href, type Lang } from "@/lib/i18n/lang";
import { pages } from "@/lib/i18n/pages";
import { ui } from "@/lib/i18n/ui";
import { priceLists } from "@/lib/prices/repository";
import { hospital } from "@/lib/site";

/** Without a date this is /prices, always the latest list. */
export async function PricesView({ lang, date }: { lang: Lang; date?: string }) {
  const t = pages[lang];
  const u = ui[lang];
  const [latest] = await priceLists.listDates();
  const list = (await priceLists.getList(date ?? latest!))!;
  const shown = formatDate(list.date, lang);
  const past = list.date !== latest;
  const to = (path: string) => href(lang, path);
  return (
    <Shell lang={lang} path={date ? `/prices/${date}` : "/prices"}>
      <PageTitle lead={date ? undefined : fill(t.prices.date, { date: shown })}>{date ? fill(t.prices.date, { date: shown }) : t.prices.title}</PageTitle>
      {past ? (
        <p className="mb-5 max-w-3xl border-l-4 border-teal py-1 pl-3">{fill(t.prices.old, { date: shown })} <a href={to("/prices")} className="font-semibold">{t.prices.latest}</a></p>
      ) : <Freshness date={list.date} template={u.stale} />}

      <dl className="mb-6 grid gap-x-8 gap-y-1 border-y border-rule py-3 text-[0.9375rem] md:grid-cols-3 print:hidden">
        {(["ptr", "ptc", "mrp"] as const).map((k) => (
          <div key={k} className="flex gap-3 md:block"><dt className={`w-10 shrink-0 font-semibold ${k === "ptc" ? "text-teal" : ""}`}>{k.toUpperCase()}</dt><dd>{u.scale[k]}</dd></div>
        ))}
      </dl>

      <PriceExplorer date={list.date} total={list.items.length} firstRows={list.items.slice(0, 30)} forms={[...new Set(list.items.map((m) => m.form))].sort()}
        caption={fill(t.prices.caption, { date: shown })} regionLabel={t.prices.region} siteUrl={hospital.siteUrl} t={u}>
        <span className="hidden flex-wrap gap-x-5 md:ml-auto md:flex [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center">
          <a href={to(`/prices/${list.date}/page/1`)}>{t.prices.byPage}</a>
          <a href={`/data/${list.date}.csv`} download>{t.prices.csv}</a>
          <a href={to(`/prices/${list.date}/print`)}>{t.prices.print}</a>
        </span>
      </PriceExplorer>

      <section className="mt-10 max-w-3xl space-y-2 text-[0.9375rem]" aria-labelledby="basis">
        <h2 id="basis">{t.prices.basis}</h2>
        <p>{hospital.priceBasis[lang]}</p>
        <p className="no-print"><a href={to(`/prices/${list.date}/page/1`)}>{t.prices.byPage}</a>. {t.prices.byPageHint}</p>
        <ul className="no-print [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center">
          <li><a href={to(`/prices/${list.date}/changes`)}>{t.prices.changes}</a></li>
          <li className="md:hidden"><a href={`/data/${list.date}.csv`} download>{t.prices.csv}</a></li>
          <li className="md:hidden"><a href={to(`/prices/${list.date}/print`)}>{t.prices.print}</a></li>
        </ul>
      </section>
    </Shell>
  );
}

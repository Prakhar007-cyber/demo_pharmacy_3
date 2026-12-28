import Link from "next/link";
import { Fragment } from "react";
import { BillCheck } from "@/components/BillCheck";
import { Freshness } from "@/components/Freshness";
import { Pharmacists } from "@/components/Pharmacists";
import { PrintButton } from "@/components/PrintButton";
import { Qr } from "@/components/Qr";
import { Facts, PageTitle, Section, Shell } from "@/components/Shell";
import { addDays, formatDate } from "@/lib/dates";
import { formatPhone } from "@/lib/format";
import { getHistory } from "@/lib/history";
import { fill } from "@/lib/i18n/fill";
import { href, type Lang } from "@/lib/i18n/lang";
import { pages } from "@/lib/i18n/pages";
import { ui } from "@/lib/i18n/ui";
import { priceLists } from "@/lib/prices/repository";
import { addressLine, hospital } from "@/lib/site";

export async function BillView({ lang }: { lang: Lang }) {
  const t = pages[lang].bill;
  const u = ui[lang];
  const dates = await priceLists.listDates();
  const lists = dates.map((date, i) => ({
    date,
    label: i === 0 ? fill(u.bill.latest, { date: formatDate(date, lang) }) : fill(u.bill.until, { date: formatDate(date, lang), end: formatDate(addDays(dates[i - 1]!, -1), lang) }),
  }));
  return (
    <Shell lang={lang} path="/bill-check">
      <PageTitle icon="receipt" lead={t.intro}>{t.title}</PageTitle>
      <p className="no-print mb-6 max-w-3xl border-l-4 border-teal py-1 pl-3">{t.privacy}</p>
      <Freshness date={dates[0]!} template={u.stale} />
      <noscript><p className="mb-6 max-w-3xl font-semibold">{t.noJs} <a href={href(lang, `/prices/${dates[0]}/page/1`)}>{pages[lang].prices.byPage}</a></p></noscript>
      <BillCheck lists={lists} t={u} />
      <p className="mt-10 max-w-3xl border-t border-rule pt-4 print:mt-4 print:pt-2 text-[0.9375rem] text-soft">{hospital.priceBasis[lang]}</p>
    </Shell>
  );
}

export async function DisclosureView({ lang }: { lang: Lang }) {
  const t = pages[lang];
  const d = t.disclosure;
  const history = await getHistory();
  const recent = history.slice(0, 8);
  const latest = history[0]!;
  const phone = (n: string) => <a className="figures" href={`tel:+${n}`}>{formatPhone(n)}</a>;
  const url = `${hospital.siteUrl}${href(lang, "/")}`;
  return (
    <Shell lang={lang} path="/disclosure">
      <PageTitle icon="licence" lead={<p>{t.footer.reference}</p>}>{d.title}</PageTitle>
      <Freshness date={latest.date} template={ui[lang].stale} />
      <div className="no-print mb-8 flex flex-wrap gap-3"><Link href={href(lang, "/disclosure/inspector")} prefetch={false} className="btn btn-solid">{t.inspector.open}</Link><PrintButton label={d.print} /></div>

      <Section title={d.premises} id="premises">
        <Facts items={[
          [t.fields.pharmacy, hospital.pharmacyName[lang]],
          [t.fields.hospital, hospital.hospitalName[lang]],
          [t.fields.holder, hospital.licenceHolder[lang]],
          [t.fields.address, addressLine(lang)],
          [t.fields.floor, hospital.floor[lang]],
          [t.fields.hours, hospital.hours[lang]],
          [t.fields.phone, phone(hospital.phone)],
          [t.fields.grievance, <>{hospital.grievance.name[lang]}, {phone(hospital.grievance.phone)}, <a href={`mailto:${hospital.grievance.email}`}>{hospital.grievance.email}</a></>],
        ]} />
      </Section>
      <Section title={d.licences} id="licences">
        <table className="plain max-w-2xl">
          <thead><tr><th scope="col">{d.formNo}</th><th scope="col">{d.number}</th><th scope="col">{d.valid}</th></tr></thead>
          <tbody>{hospital.licences.map((l) => <tr key={l.number}><td>{l.form}</td><td className="figures">{l.number}</td><td>{formatDate(l.validTill, lang)}</td></tr>)}</tbody>
        </table>
      </Section>
      <Section title={d.pharmacists} id="pharmacists"><Pharmacists lang={lang} /></Section>
      <Section title={d.priceList} id="price-list">
        <Facts items={[
          [d.latest, <strong key="d" className="font-semibold">{formatDate(latest.date, lang)}</strong>],
          [d.count, latest.count],
          [d.contents, d.contentsValue],
          [t.fields.priceBasis, hospital.priceBasis[lang]],
          [d.full, <a key="f" href={href(lang, "/prices")}>{hospital.siteUrl}{href(lang, "/prices")}</a>],
        ]} />
      </Section>
      <Section title={d.updates} id="updates">
        <p className="mb-3">{fill(d.updated, { n: recent.length, missed: recent.slice(0, -1).reduce((n, h) => n + h.missed, 0) })}</p>
        <table className="plain max-w-3xl">
          <thead><tr><th scope="col">{t.history.date}</th><th scope="col" className="num">{t.history.items}</th><th scope="col">{d.gap}</th><th scope="col" className="no-print">{d.download}</th></tr></thead>
          <tbody>
            {recent.map((h, i) => (
              <Fragment key={h.date}>
                <tr>
                  <th scope="row"><a href={href(lang, `/prices/${h.date}`)}>{formatDate(h.date, lang)}</a></th>
                  <td className="num figures">{h.count}</td>
                  <td>{h.daysSincePrevious === null ? d.firstList : <span className={h.daysSincePrevious > 7 ? "text-amber" : ""}>{fill(d.late, { n: h.daysSincePrevious })}</span>}</td>
                  <td className="no-print"><a href={`/data/${h.date}.csv`} download aria-label={`${d.download}: ${formatDate(h.date, lang)}`}>{d.download}</a></td>
                </tr>
                {i < recent.length - 1 && Array.from({ length: h.missed }, (_, k) => {
                  const week = addDays(h.previous!, 7 * (h.missed - k));
                  return <tr key={week}><td colSpan={4} className="font-semibold text-amber">{fill(d.noList, { date: formatDate(week, lang) })}</td></tr>;
                })}
              </Fragment>
            ))}
          </tbody>
        </table>
        <p className="no-print mt-3"><a href={href(lang, "/prices/history")}>{t.home.past}</a></p>
      </Section>
      <Section title={d.access} id="access">
        <div className="keep flex flex-wrap items-center gap-6">
          <div className="-ml-3 w-40 print:w-[30mm]"><Qr url={url} label={fill(d.qrAlt, { url })} /></div>
          <p className="wrap-anywhere">{url}</p>
        </div>
      </Section>
    </Shell>
  );
}

const SIZES = ["a4", "a5", "a6"] as const;

export function PostersView({ lang }: { lang: Lang }) {
  const t = pages[lang].posters;
  const readable = hospital.siteUrl.replace(/^https?:\/\//, "");
  return (
    <Shell lang={lang} path="/posters" printBare>
      <div className="no-print"><PageTitle icon="poster" lead={t.intro}>{t.title}</PageTitle></div>
      {SIZES.map((size) => (
        <section key={size} data-size={size} className="poster-group mb-12 print:mb-0" aria-labelledby={`poster-${size}`}>
          <div className="no-print mb-3 flex flex-wrap items-center gap-4"><h2 id={`poster-${size}`}>{t.sizes[size]}</h2><PrintButton label={t.print} only={size} /></div>
          <div className="overflow-x-auto print:overflow-visible" role="region" aria-label={t.sizes[size]} tabIndex={0}>
            <div className={`poster poster-${size}`}>
              <div className="border-b-[0.15em] border-teal pb-[0.7em]">
                <p lang="hi" className="text-[1.15em] leading-snug font-semibold text-teal">{hospital.pharmacyName.hi}</p>
                <p lang="en" className="text-[1.15em] leading-snug font-semibold text-teal">{hospital.pharmacyName.en}</p>
              </div>
              <p lang="hi" className="mt-[0.75em] text-[2.7em] leading-[1.3] font-semibold">दवा की कीमत यहाँ देखें</p>
              <p lang="en" className="text-[1.75em] leading-tight font-semibold">Check medicine prices here</p>
              <div className="my-auto w-[62%] self-center"><Qr url={hospital.siteUrl} label={fill(pages[lang].disclosure.qrAlt, { url: hospital.siteUrl })} /></div>
              <p lang="en" className="text-center text-[1.2em] font-semibold wrap-anywhere">{readable}</p>
              {hospital.isDemo && <p className="mt-[0.5em] text-center text-[0.8em] text-soft">{pages.hi.demoStrip.split("।")[0]}। Demo website.</p>}
            </div>
          </div>
        </section>
      ))}
    </Shell>
  );
}

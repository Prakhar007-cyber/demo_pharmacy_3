import Link from "next/link";
import type { CSSProperties } from "react";
import { DutyNow, ExitOnEscape, ListAge } from "@/components/InspectorParts";
import { Freshness } from "@/components/Freshness";
import { PrintButton } from "@/components/PrintButton";
import { Qr } from "@/components/Qr";
import { formatDate, formatDay } from "@/lib/dates";
import { formatPhone } from "@/lib/format";
import { getHistory } from "@/lib/history";
import { fill } from "@/lib/i18n/fill";
import { href, type Lang } from "@/lib/i18n/lang";
import { pages } from "@/lib/i18n/pages";
import { ui } from "@/lib/i18n/ui";
import { buildSlots } from "@/lib/prices/timeline";
import { addressLine, hospital } from "@/lib/site";

const WEEKS = 8;

/** One screen with the whole record. A page of its own, so a QR code can open it and it needs no JavaScript. */
export async function InspectorView({ lang }: { lang: Lang }) {
  const t = pages[lang];
  const v = t.inspector;
  const history = await getHistory();
  const counts = new Map(history.map((h) => [h.date, h.count]));
  const slots = buildSlots(history.map((h) => h.date).reverse()).slice(-WEEKS);
  const missed = slots.filter((s) => s.missed).length;
  const latest = history[0]!;
  const exit = href(lang, "/disclosure");
  const url = `${hospital.siteUrl}${href(lang, "/disclosure/inspector")}`;
  // Eight blocks, each 220ms, the last one done by 600ms.
  const delay = (i: number) => ({ "--delay": `${Math.round((i * 360) / Math.max(1, slots.length - 1))}ms` }) as CSSProperties;
  return (
    <main id="main" tabIndex={-1} className="wrap flex min-h-dvh flex-col outline-none">
      <ExitOnEscape to={exit} />
      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 border-b-3 border-teal pt-5 pb-4 print:pt-0 print:pb-2">
        <div>
          {hospital.isDemo && <p className="text-sm text-soft">{t.demoStrip}</p>}
          <h1 className="text-[clamp(1.5rem,1.2rem+1.4vw,2.25rem)]">{hospital.pharmacyName[lang]}</h1>
          <p className="text-soft">{hospital.hospitalName[lang]}, {addressLine(lang)}</p>
        </div>
        <div className="no-print flex gap-3">
          <PrintButton label={v.print} />
          <Link href={exit} prefetch={false} className="btn btn-solid" aria-keyshortcuts="Escape">{v.exit}</Link>
        </div>
      </header>

      <div className="grid gap-x-12 border-b border-rule md:grid-cols-3 print:grid-cols-3 print:gap-x-5">
        <section aria-labelledby="i-licence" className="py-5 max-md:border-b max-md:border-rule print:py-3">
          <h2 id="i-licence" className="text-base">{t.disclosure.licences}</h2>
          <ul className="mt-2 space-y-2">
            {hospital.licences.map((l) => (
              <li key={l.number}><span className="figures block text-xl font-semibold">{l.number}</span><span className="text-soft">{t.disclosure.formNo} {l.form}, {fill(t.fields.validTill, { date: formatDate(l.validTill, lang) })}</span></li>
            ))}
          </ul>
          <p className="mt-3 text-soft">{t.fields.holder}</p>
          <p>{hospital.licenceHolder[lang]}</p>
        </section>
        <section aria-labelledby="i-duty" className="py-5 max-md:border-b max-md:border-rule print:py-3">
          <h2 id="i-duty" className="text-base">{v.onDuty}</h2>
          <ul className="mt-2 space-y-3">
            {hospital.pharmacists.map((p) => (
              <li key={p.registrationNumber}>
                <span className="block text-xl font-semibold">{p.name[lang]}</span>
                <span className="block">{p.shift[lang]} <DutyNow hours={p.dutyHours} label={v.dutyNow} /></span>
                <span className="figures text-soft">{p.registrationNumber}</span><span className="text-soft">, {p.qualification}, {p.council[lang]}</span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="i-list" className="py-5 print:py-3">
          <h2 id="i-list" className="text-base">{v.latest}</h2>
          <p className="mt-2 text-3xl leading-tight font-semibold">{formatDate(latest.date, lang)}</p>
          <p className="min-h-6 text-soft"><ListAge date={latest.date} today={v.today} age={v.age} /></p>
          <p className="mt-2">{fill(v.medicines, { n: latest.count })}: {t.disclosure.contentsValue}</p>
          <p className="no-print"><a className="inline-flex min-h-11 items-center font-semibold" href={href(lang, "/prices")}>{t.home.fullList}</a></p>
        </section>
      </div>
      <Freshness date={latest.date} template={ui[lang].stale} />

      <section aria-labelledby="i-strip" className="py-6 print:py-3">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6">
          <h2 id="i-strip">{fill(v.strip, { n: slots.length })}</h2>
          <p>{fill(v.summary, { lists: slots.length - missed, missed })}</p>
        </div>
        <ol className="grid grid-cols-2 gap-2 min-[30rem]:grid-cols-4 lg:grid-cols-8 print:grid-cols-8 print:gap-1" data-testid="strip">
          {slots.map((s, i) => (
            <li key={s.date}>
              {s.missed ? (
                <div className="strip-block is-missed" style={delay(i)}>
                  <span className="sr-only">{fill(v.missedWeek, { date: formatDate(s.date, lang) })}</span>
                  <span aria-hidden="true" className="font-semibold">{formatDay(s.date, lang)}</span>
                  <span aria-hidden="true" className="text-lg font-semibold">✕ {v.missed}</span>
                </div>
              ) : (
                <a className="strip-block" style={delay(i)} href={href(lang, `/prices/${s.date}`)}>
                  <span className="font-semibold">{formatDay(s.date, lang)}</span>
                  <span className="text-sm"><span aria-hidden="true">✓ </span>{v.published}<span className="block">{fill(v.medicines, { n: counts.get(s.date)! })}</span></span>
                </a>
              )}
            </li>
          ))}
        </ol>
      </section>

      <footer className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-rule py-4 text-sm text-soft print:py-2">
        <div className="-ml-2 w-24"><Qr url={url} label={fill(t.disclosure.qrAlt, { url })} /></div>
        <div className="min-w-0 flex-1 basis-60">
          <p className="font-semibold text-ink">{v.qr}</p>
          <p>{t.footer.reference}</p>
          <p>{t.fields.phone}: <a className="figures" href={`tel:+${hospital.phone}`}>{formatPhone(hospital.phone)}</a></p>
        </div>
      </footer>
    </main>
  );
}

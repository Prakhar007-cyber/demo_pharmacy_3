import type { ReactNode } from "react";
import { Freshness } from "@/components/Freshness";
import { Pharmacists } from "@/components/Pharmacists";
import { BlurText } from "@/components/BlurText";
import { CountUp } from "@/components/CountUp";
import { HomeHero } from "@/components/HomeHero";
import { AnimatedContent } from "@/components/AnimatedContent";
import { MedicineIcon } from "@/components/MedicineIcon";
import { Facts, Shell } from "@/components/Shell";
import { formatDate } from "@/lib/dates";
import { formatPhone, formatRupees } from "@/lib/format";
import { getHistory } from "@/lib/history";
import { fill } from "@/lib/i18n/fill";
import { href, type Lang } from "@/lib/i18n/lang";
import { pages } from "@/lib/i18n/pages";
import { formLabel, ui } from "@/lib/i18n/ui";
import type { Change } from "@/lib/prices/diff";
import { priceLists } from "@/lib/prices/repository";
import type { Medicine } from "@/lib/prices/types";
import { addressLine, hospital } from "@/lib/site";

/** Three everyday medicines at very different prices, so the scale has somewhere to go. */
const EXAMPLES = [["Pantoprazole", "40 mg", "tablet"], ["Ceftriaxone", "1 g", "injection"], ["Sodium chloride injection", "0.9%", "iv fluid"]] as const;

function pickExamples(items: Medicine[]): Medicine[] {
  const found = EXAMPLES.flatMap(([generic, strength, form]) => items.find((m) => m.generic === generic && m.strength === strength && m.form === form) ?? []);
  return [...new Set([...found, ...items])].slice(0, 3);
}

const CARD_TONES = { ptr: "bg-pale", ptc: "bg-deep text-white", mrp: "bg-cream" } as const;
const CARD_ICONS = { ptr: "list", ptc: "receipt", mrp: "tablet" } as const;

function Block({ title, id, className = "", children }: { title: string; id: string; className?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className={`py-10 sm:py-14 print:py-3 ${className}`}>
      <h2 id={id} className="mb-6 text-[clamp(1.5rem,1.2rem+1.2vw,2.125rem)]">{title}</h2>
      <AnimatedContent>{children}</AnimatedContent>
    </section>
  );
}

export async function HomeView({ lang }: { lang: Lang }) {
  const t = pages[lang];
  const u = ui[lang];
  const { date, items } = await priceLists.getLatest();
  const history = await getHistory();
  const latest = history[0];
  const forms = new Map<string, number>();
  for (const m of items) forms.set(m.form, (forms.get(m.form) ?? 0) + 1);
  const byForm = [...forms].sort((a, b) => b[1] - a[1]);
  const moves = [
    { title: t.changes.up, sign: "▲", list: latest?.diff?.up ?? [] },
    { title: t.changes.down, sign: "▼", list: latest?.diff?.down ?? [] },
  ] satisfies { title: string; sign: string; list: Change[] }[];
  const stats: [string, ReactNode, string?][] = [
    [t.home.items, <CountUp key="n" to={items.length} />, "/prices"],
    ...(latest?.diff ? [[t.home.changes, <CountUp key="c" to={latest.diff.total} />, `/prices/${date}/changes`] as [string, ReactNode, string]] : []),
    [t.home.updates, <CountUp key="u" to={history.length} />, "/prices/history"],
  ];
  const cards = [
    { icon: "receipt", tone: "bg-sun", title: t.home.billTitle, text: t.home.billText, go: t.home.billGo, path: "/bill-check" },
    { icon: "history", tone: "bg-mint", title: t.home.pastTitle, text: t.home.pastText, go: t.home.pastGo, path: "/prices/history" },
    { icon: "licence", tone: "bg-pale", title: t.home.recordTitle, text: t.home.recordText, go: t.home.recordGo, path: "/disclosure/inspector" },
  ];
  const to = (path: string) => href(lang, path);
  const phone = (n: string) => <a className="figures" href={`tel:+${n}`}>{formatPhone(n)}</a>;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Pharmacy",
    name: hospital.pharmacyName.en,
    alternateName: hospital.pharmacyName.hi,
    url: hospital.siteUrl,
    telephone: `+${hospital.phone}`,
    address: { "@type": "PostalAddress", streetAddress: hospital.address.street.en, addressLocality: hospital.address.city.en, addressRegion: hospital.address.state.en, postalCode: hospital.address.postalCode, addressCountry: "IN" },
    openingHours: hospital.openingHoursSpec,
    parentOrganization: { "@type": "Hospital", name: hospital.hospitalName.en },
  };

  return (
    <Shell lang={lang} path="/">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <HomeHero date={date} pricesHref={to("/prices")} examples={pickExamples(items)} t={u} heading={
        <>
          {/* The width keeps the line break in the same place while the font loads. */}
          <h1 className="max-sm:max-w-64"><BlurText text={t.home.title} /></h1>
          <p className="mt-3 mb-7 text-lg text-mint">{fill(t.home.listInfo, { n: items.length, date: formatDate(date, lang) })}</p>
          <div className="*:bg-white *:px-3"><Freshness date={date} template={u.stale} /></div>
        </>
      } />

      <section aria-label={t.home.listTitle} className="band-cream border-0 py-7">
        <dl className="grid grid-cols-1 gap-x-8 gap-y-4 min-[30rem]:grid-cols-3">
          {stats.map(([label, value, path]) => (
            <div key={label} className="flex flex-col-reverse justify-end border-l-4 border-sun pl-4">
              <dt className="text-soft">{label}</dt>
              <dd className="text-4xl leading-tight font-semibold sm:text-5xl"><a href={to(path!)} className="no-underline hover:underline">{value}</a></dd>
            </div>
          ))}
        </dl>
      </section>

      <Block title={t.home.browse} id="browse">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {byForm.map(([form, n]) => (
            <li key={form}>
              <a href={`${to("/prices")}?form=${encodeURIComponent(form)}`} className="lift flex h-full items-center gap-3 rounded-2xl border border-rule bg-white p-3 no-underline max-sm:flex-col max-sm:items-start sm:p-4">
                <MedicineIcon name={form} className="size-14 rounded-xl bg-mint p-1.5 text-deep" />
                <span className="min-w-0 leading-snug"><span className="block font-semibold wrap-break-word">{formLabel(form, u)}</span><span className="figures text-sm text-soft">{fill(t.inspector.medicines, { n })}</span></span>
              </a>
            </li>
          ))}
        </ul>
      </Block>

      <Block title={t.home.readTitle} id="read" className="border-t border-rule">
        <dl className="grid gap-4 md:grid-cols-3">
          {(["ptr", "ptc", "mrp"] as const).map((k) => (
            <div key={k} className={`card ${CARD_TONES[k]}`}>
              <dt className="flex items-center gap-4 text-3xl leading-none font-semibold"><MedicineIcon name={CARD_ICONS[k]} className="size-14 rounded-xl bg-mint p-1.5 text-deep" />{k.toUpperCase()}</dt>
              <dd className="mt-3 text-lg leading-snug text-balance">{u.scale[k]}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 max-w-3xl text-soft">{hospital.priceBasis[lang]}</p>
      </Block>

      <Block title={t.home.tools} id="tools" className="no-print border-t border-rule">
        <div className="grid gap-4 md:grid-cols-3">
          {cards.map((c) => (
            <div key={c.path} className={`card flex flex-col items-start ${c.tone}`}>
              <MedicineIcon name={c.icon} className="size-20 rounded-2xl bg-white/70 p-2.5 text-deep" />
              <h3 className="mt-5 text-2xl leading-tight text-ink">{c.title}</h3>
              <p className="mt-2 mb-5 text-ink">{c.text}</p>
              <a href={to(c.path)} className="btn btn-solid mt-auto">{c.go}</a>
            </div>
          ))}
        </div>
      </Block>

      <Block title={t.home.changed} id="list" className="border-t border-rule">
        <p className="-mt-4 mb-5 text-lg text-soft">{t.home.published}: {formatDate(date, lang)}</p>
        {latest?.diff && (
          <div className="grid gap-4 md:grid-cols-2">
            {moves.map(({ title, sign, list }) => (
              <div key={title} className="card border border-rule">
                <h3 className="mb-3 flex items-center gap-3 text-xl"><span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-sun text-sm text-ink">{sign}</span>{title}: {list.length}</h3>
                <ul>{list.slice(0, 4).map(({ before, after }) => (
                  <li key={after.id} className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-rule py-2.5">
                    <span><span className="font-semibold">{after.brand}</span> {after.strength}</span>
                    <span className="figures text-soft">{formatRupees(before.ptc)} → <span className="text-lg font-semibold text-teal">{formatRupees(after.ptc)}</span></span>
                  </li>
                ))}</ul>
              </div>
            ))}
          </div>
        )}
        <div className="no-print mt-6 flex flex-wrap gap-3">
          <a href={to("/prices")} className="btn btn-solid">{t.home.fullList}</a>
          <a href={`/data/${date}.csv`} download className="btn">{t.home.csv}</a>
          <a href={to(`/prices/${date}/print`)} className="btn">{t.home.print}</a>
        </div>
      </Block>

      <Block title={t.home.licenceTitle} id="licence" className="border-t border-rule">
        <div className="grid items-start gap-x-10 gap-y-8 lg:grid-cols-2">
          <div className="card border-2 border-teal bg-pale">
            <MedicineIcon name="licence" className="mb-4 size-16 text-deep" />
            <Facts items={[
              [t.fields.pharmacy, hospital.pharmacyName[lang]],
              [t.fields.holder, hospital.licenceHolder[lang]],
              ...hospital.licences.map((l) => [fill(t.fields.licence, { form: l.form }), <><strong key="n" className="font-semibold">{l.number}</strong>, {fill(t.fields.validTill, { date: formatDate(l.validTill, lang) })}</>] as const),
              [t.fields.address, `${hospital.hospitalName[lang]}, ${hospital.floor[lang]}, ${addressLine(lang)}`],
            ]} />
            <p className="mt-3"><a href={to("/disclosure")} className="inline-flex min-h-11 items-center font-semibold">{t.meta.disclosure}</a></p>
          </div>
          <Pharmacists lang={lang} />
        </div>
      </Block>

      <div className="grid gap-4 md:grid-cols-2">
        <section aria-labelledby="find" className="card bg-mint">
          <h2 id="find" className="mb-4 text-2xl text-ink">{t.home.findTitle}</h2>
          <p className="text-xl font-semibold">{hospital.floor[lang]}</p>
          <p>{hospital.hours[lang]}</p>
          <p>{phone(hospital.phone)}</p>
          <h3 className="mt-5 mb-3 text-ink">{t.home.fromGate}</h3>
          <ol className="space-y-3">{hospital.directions.map((d, i) => <li key={d.en} className="flex gap-3"><span aria-hidden="true" className="figures flex size-8 shrink-0 items-center justify-center rounded-full bg-deep font-semibold text-white">{i + 1}</span><span>{d[lang]}</span></li>)}</ol>
        </section>
        <section aria-labelledby="question" className="card bg-cream">
          <h2 id="question" className="mb-4 text-2xl text-ink">{t.home.questionTitle}</h2>
          <p>{fill(t.home.questionIntro, { name: hospital.grievance.name[lang] })}</p>
          <ul className="my-3 list-disc space-y-1 pl-5">{t.home.keepReady.map((k) => <li key={k}>{k}</li>)}</ul>
          <p>{t.fields.phone}: {phone(hospital.grievance.phone)}</p>
          <p className="wrap-anywhere">{t.fields.email}: <a href={`mailto:${hospital.grievance.email}`}>{hospital.grievance.email}</a></p>
          <p className="mt-4">{t.home.questionBill} <a href={to("/bill-check")} className="font-semibold">{t.nav.bill}</a></p>
        </section>
      </div>
    </Shell>
  );
}

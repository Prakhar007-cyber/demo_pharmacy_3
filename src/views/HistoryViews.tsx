import { Fragment } from "react";
import { Freshness } from "@/components/Freshness";
import { HistoryMachine, type WeekSummary } from "@/components/HistoryMachine";
import { PageTitle, Section, Shell } from "@/components/Shell";
import { formatDate } from "@/lib/dates";
import { formatRupees } from "@/lib/format";
import { getHistory, type HistoryEntry } from "@/lib/history";
import { fill, plural } from "@/lib/i18n/fill";
import { href, type Lang } from "@/lib/i18n/lang";
import { pages, type PageText } from "@/lib/i18n/pages";
import { packLabel, ui, type UiText } from "@/lib/i18n/ui";
import { difference } from "@/lib/money";
import type { Change } from "@/lib/prices/diff";
import { buildSlots } from "@/lib/prices/timeline";
import type { Medicine } from "@/lib/prices/types";

const SLIDER_LISTS = 26;
const SHOWN_CHANGES = 8;

/** Only what the slider shows, already written out, so the browser does no work. */
function summarise(h: HistoryEntry, lang: Lang): WeekSummary {
  const t = pages[lang].changes;
  const d = h.diff;
  if (!d) return { total: 0, groups: null };
  const name = (m: Medicine) => `${m.brand} ${m.strength}`.trim();
  const moved = (cs: Change[]) => cs.slice(0, SHOWN_CHANGES).map(({ before, after }) => ({ name: name(after), detail: `${formatRupees(before.ptc)} → ${formatRupees(after.ptc)}` }));
  const listed = (ms: Medicine[]) => ms.slice(0, SHOWN_CHANGES).map((m) => ({ name: name(m), detail: `PTC ${formatRupees(m.ptc)}` }));
  const other = d.otherPrice.slice(0, SHOWN_CHANGES).map(({ before, after }) => ({
    name: name(after),
    detail: (["ptr", "mrp"] as const).filter((k) => before[k] !== after[k]).map((k) => `${k.toUpperCase()} ${formatRupees(before[k])} → ${formatRupees(after[k])}`).join(", "),
  }));
  return {
    total: d.total,
    groups: [
      { title: t.up, count: d.up.length, items: moved(d.up) },
      { title: t.down, count: d.down.length, items: moved(d.down) },
      { title: t.added, count: d.added.length, items: listed(d.added) },
      { title: t.removed, count: d.removed.length, items: listed(d.removed) },
      { title: t.other, count: d.otherPrice.length, items: other },
    ],
  };
}

export async function HistoryView({ lang }: { lang: Lang }) {
  const t = pages[lang].history;
  const history = await getHistory();
  const recent = history.slice(0, SLIDER_LISTS).reverse();
  const slots = buildSlots(recent.map((h) => h.date));
  const byDate = new Map(recent.map((h) => [h.date, h]));
  return (
    <Shell lang={lang} path="/prices/history">
      <PageTitle icon="history" lead={t.intro}>{t.title}</PageTitle>
      <Freshness date={history[0]!.date} template={ui[lang].stale} />
      <HistoryMachine slots={slots} weeks={slots.map((s) => (s.missed ? null : summarise(byDate.get(s.date)!, lang)))} t={ui[lang]} />
      <table className="plain max-w-3xl">
        <thead><tr><th scope="col">{t.date}</th><th scope="col" className="num">{t.items}</th><th scope="col" className="num">{t.changes}</th></tr></thead>
        <tbody>
          {history.map((h, i) => (
            <Fragment key={h.date}>
              <tr>
                <th scope="row"><a href={href(lang, `/prices/${h.date}`)} className="inline-flex min-h-8 items-center">{formatDate(h.date, lang)}</a>{i === 0 && <span className="font-normal text-soft"> ({t.current})</span>}</th>
                <td className="num figures">{h.count}</td>
                <td className="num">{h.diff ? <a href={href(lang, `/prices/${h.date}/changes`)} aria-label={`${t.see}: ${formatDate(h.date, lang)}, ${h.diff.total}`} className="figures inline-flex min-h-8 min-w-8 items-center justify-end">{h.diff.total}</a> : <span className="text-soft">{t.first}</span>}</td>
              </tr>
              {h.missed > 0 && h.previous && <tr><td colSpan={3} className="text-amber">{plural(h.missed, t.missed).replace("{from}", formatDate(h.previous, lang)).replace("{to}", formatDate(h.date, lang))}</td></tr>}
            </Fragment>
          ))}
        </tbody>
      </table>
    </Shell>
  );
}

const nameOf = (m: Medicine, u: UiText) => (
  <><span className="font-semibold">{m.brand}</span> <span className="font-normal">{m.strength}</span><span className="block text-[0.9375rem] font-normal text-soft">{m.generic}, {packLabel(m.pack, u)}</span></>
);

function ChangeTable({ rows, t, u }: { rows: Change[]; t: PageText["changes"]; u: UiText }) {
  return (
    <table className="plain">
      <thead><tr><th scope="col">{u.bill.medicine}</th><th scope="col" className="num">{t.before}</th><th scope="col" className="num">{t.after}</th><th scope="col" className="num max-sm:hidden">{t.difference}</th></tr></thead>
      <tbody>
        {rows.map(({ before, after }) => {
          const d = difference(after.ptc, before.ptc);
          return <tr key={after.id}><th scope="row">{nameOf(after, u)}</th><td className="num figures">{formatRupees(before.ptc)}</td><td className="num figures font-semibold text-teal">{formatRupees(after.ptc)}</td><td className="num figures max-sm:hidden">{d.startsWith("-") ? "" : "+"}{formatRupees(d)}</td></tr>;
        })}
      </tbody>
    </table>
  );
}

function OtherTable({ rows, t, u }: { rows: Change[]; t: PageText["changes"]; u: UiText }) {
  return (
    <ul>
      {rows.map(({ before, after }) => (
        <li key={after.id} className="border-b border-rule py-2">{nameOf(after, u)}
          {before.ptr !== after.ptr && <span className="block">{t.ptrBefore} <span className="figures">{formatRupees(before.ptr)}</span>, {t.ptrAfter} <span className="figures">{formatRupees(after.ptr)}</span></span>}
          {before.mrp !== after.mrp && <span className="block">{t.mrpBefore} <span className="figures">{formatRupees(before.mrp)}</span>, {t.mrpAfter} <span className="figures">{formatRupees(after.mrp)}</span></span>}
        </li>
      ))}
    </ul>
  );
}

function ItemList({ rows, u }: { rows: Medicine[]; u: UiText }) {
  return (
    <ul>
      {rows.map((m) => (
        <li key={m.id} className="keep grid gap-x-8 gap-y-1 border-b border-rule py-2.5 sm:grid-cols-2">
          <div>{nameOf(m, u)}</div>
          <p className="grid grid-cols-3 gap-2">
            {(["ptr", "ptc", "mrp"] as const).map((k) => (
              <span key={k} className={k === "ptc" ? "font-semibold text-teal" : ""}><span className="block text-sm font-normal text-soft">{k.toUpperCase()}</span> <span className="figures">{formatRupees(m[k])}</span></span>
            ))}
          </p>
        </li>
      ))}
    </ul>
  );
}

export async function ChangesView({ lang, date }: { lang: Lang; date: string }) {
  const t = pages[lang].changes;
  const u = ui[lang];
  const entry = (await getHistory()).find((h) => h.date === date)!;
  const d = entry.diff;
  const groups = d && ([
    ["up", t.up, d.up.length, <ChangeTable key="t" rows={d.up} t={t} u={u} />],
    ["down", t.down, d.down.length, <ChangeTable key="t" rows={d.down} t={t} u={u} />],
    ["added", t.added, d.added.length, <ItemList key="t" rows={d.added} u={u} />],
    ["removed", t.removed, d.removed.length, <ItemList key="t" rows={d.removed} u={u} />],
    ["other", t.other, d.otherPrice.length, <OtherTable key="t" rows={d.otherPrice} t={t} u={u} />],
  ] as const);
  return (
    <Shell lang={lang} path={`/prices/${date}/changes`}>
      <PageTitle icon="history" lead={entry.previous ? fill(t.intro, { date: formatDate(date, lang), previous: formatDate(entry.previous, lang) }) : t.first}>{t.title}</PageTitle>
      <p className="mb-8"><a href={href(lang, `/prices/${date}`)} className="font-semibold">{t.back}</a></p>
      {groups && <p className="mb-6 text-soft">{t.note}</p>}
      {groups?.map(([id, title, n, table]) => <Section key={id} id={id} title={`${title}: ${n}`}>{n ? table : <p className="text-soft">{t.none}</p>}</Section>)}
    </Shell>
  );
}

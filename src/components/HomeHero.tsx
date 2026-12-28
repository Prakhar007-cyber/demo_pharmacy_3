"use client";

import { useState, type ReactNode } from "react";
import { formatRupees } from "@/lib/format";
import { fill } from "@/lib/i18n/fill";
import { packLabel, type UiText } from "@/lib/i18n/ui";
import type { Medicine } from "@/lib/prices/types";
import { Conveyor } from "./Conveyor";
import { PriceScale } from "./PriceScale";
import { PriceSearch } from "./PriceSearch";
import { DotPattern } from "./ui/dot-pattern";

const nameOf = (m: Medicine) => `${m.brand} ${m.strength}`.trim();

/** Search on the left, the live scale on the right. Both always speak about the same medicine. */
export function HomeHero({ heading, examples, date, pricesHref, t }: { heading: ReactNode; examples: Medicine[]; date: string; pricesHref: string; t: UiText }) {
  const [medicine, setMedicine] = useState(examples[0]!);
  const [notice, setNotice] = useState("");
  const pick = (m: Medicine) => {
    setMedicine(m);
    setNotice(fill(t.scale.showing, { name: nameOf(m), amount: formatRupees(m.ptc), pack: packLabel(m.pack, t) }));
  };
  return (
    <div className="band relative isolate -mt-8 sm:-mt-12">
      <DotPattern id="hero-dots" />
      <div className="grid items-start gap-x-14 gap-y-8 pt-8 pb-8 sm:pt-12 lg:pt-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      {/* On a wide screen the conveyor belt runs under the search, behind the card. */}
      <div className="min-w-0 lg:pt-3 lg:pb-52">
        {heading}
        <PriceSearch date={date} pricesHref={pricesHref} t={t} onPreview={setMedicine} onPick={pick} />
      </div>
      <section aria-labelledby="scale-name" className="card min-w-0 bg-white px-4 py-5 text-ink sm:px-7 [&_:focus-visible]:outline-teal" data-testid="hero-scale">
        <h2 id="scale-name" className="leading-tight">{nameOf(medicine)}</h2>
        <p className="min-h-6 text-soft">{medicine.generic}, {packLabel(medicine.pack, t)}</p>
        <div className="mt-2"><PriceScale prices={medicine} name={nameOf(medicine)} t={t} /></div>
        <p role="status" className="sr-only">{notice}</p>
        <p><a className="inline-flex min-h-11 items-center font-semibold" href={`${pricesHref}?item=${encodeURIComponent(medicine.id)}`}>{t.scale.details}</a></p>
        <div role="group" aria-label={t.scale.examples} className="needs-js mt-3 border-t border-rule pt-3">
          <p aria-hidden="true" className="mb-2 text-sm text-soft">{t.scale.examples}</p>
          <div className="flex flex-wrap gap-2 sm:grid sm:grid-cols-3">
            {examples.map((m) => (
              <button key={m.id} type="button" aria-pressed={m.id === medicine.id} onClick={() => pick(m)}
                className="min-h-11 rounded-lg border border-rule bg-white px-2.5 py-2 text-left text-sm leading-snug transition-[background-color,border-color,transform] hover:border-teal hover:bg-pale active:scale-[0.97] aria-pressed:border-teal aria-pressed:bg-pale">
                <span className="font-semibold text-teal sm:block">{m.generic}</span> {m.strength}
              </button>
            ))}
          </div>
        </div>
      </section>
      </div>
      <Conveyor t={t} />
    </div>
  );
}

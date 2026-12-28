"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { formatRupees } from "@/lib/format";
import { fill, plural } from "@/lib/i18n/fill";
import { packLabel, type UiText } from "@/lib/i18n/ui";
import type { Medicine } from "@/lib/prices/types";
import { usePriceList } from "@/lib/use-price-list";

const SHOWN = 6;

interface Props {
  date: string;
  pricesHref: string;
  t: UiText;
  /** The best match while typing, or the one being pointed at. */
  onPreview: (medicine: Medicine) => void;
  onPick: (medicine: Medicine) => void;
}

export function PriceSearch({ date, pricesHref, t, onPreview, onPick }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [wanted, setWanted] = useState(false);
  const [picked, setPicked] = useState(false);
  const { list, failed, retry } = usePriceList(date, wanted);
  const deferred = useDeferredValue(query.trim());
  const matches = useMemo(() => (list && deferred ? list.index.search(deferred) : null), [list, deferred]);
  const open = !picked && matches !== null;

  // Someone may have typed before this script was ready.
  useEffect(() => {
    const typed = input.current?.value;
    if (typed) {
      setQuery(typed);
      setWanted(true);
    }
  }, []);
  const best = open ? matches[0] : undefined;
  useEffect(() => {
    if (best) onPreview(best);
  }, [best, onPreview]);

  const pick = (m: Medicine) => {
    if (input.current) input.current.value = `${m.brand} ${m.strength}`.trim();
    setPicked(true);
    onPick(m);
    input.current?.focus({ preventScroll: true });
  };

  return (
    <div>
      {/* Without JavaScript, or on Enter, the form opens the price list with this search. */}
      <form action={pricesHref} role="search">
        <label htmlFor="q" className="block font-semibold">{t.searchLabel}</label>
        <p id="q-hint" className="text-[0.9375rem] text-mint">{t.searchHint}</p>
        <div className="mt-2 flex">
          <input ref={input} id="q" name="q" type="search" autoComplete="off" autoCapitalize="off" spellCheck={false} aria-describedby="q-hint"
            onFocus={() => setWanted(true)} onChange={(e) => { setWanted(true); setPicked(false); setQuery(e.target.value); }}
            className="h-14 min-w-0 flex-1 rounded-l-xl rounded-r-none bg-white px-4 text-xl text-ink" />
          <button type="submit" className="h-14 shrink-0 rounded-r-xl bg-sun px-6 font-semibold text-ink transition-[background-color,transform] hover:bg-[#ffd06b] active:scale-[0.97]">{t.searchButton}</button>
        </div>
      </form>

      <div aria-live="polite" className="mt-3 min-h-6 text-[0.9375rem] text-mint">
        {deferred && !list && !failed && t.loading}
        {deferred && failed && <>{t.loadError} <button type="button" className="font-semibold text-white underline" onClick={retry}>{t.retry}</button></>}
        {open && (matches.length ? plural(matches.length, t.matches) : fill(t.noMatch, { q: deferred }))}
      </div>

      {open && matches.length > 0 && (
        <ul className="mt-2 overflow-hidden rounded-xl bg-white text-ink" data-testid="results">
          {matches.slice(0, SHOWN).map((m) => (
            <li key={m.id} className="border-b border-rule last:border-0">
              <a href={`${pricesHref}?item=${encodeURIComponent(m.id)}`} onPointerEnter={(e) => e.pointerType === "mouse" && onPreview(m)} onFocus={() => onPreview(m)}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                  e.preventDefault();
                  pick(m);
                }}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-2.5 px-3 text-ink no-underline transition-colors hover:bg-cream sm:px-4">
                <span>
                  <span className="block text-lg leading-snug"><span className="font-semibold">{m.brand}</span> {m.strength}</span>
                  <span className="block text-[0.9375rem] text-soft">{m.generic}</span>
                  <span className="block text-[0.9375rem] text-soft">PTR <span className="figures">{formatRupees(m.ptr)}</span>, MRP <span className="figures">{formatRupees(m.mrp)}</span></span>
                </span>
                <span className="text-right">
                  <span className="block text-sm text-soft">{t.patientPays} (PTC)</span>
                  <span className="figures block text-3xl font-semibold text-teal">{formatRupees(m.ptc)}</span>
                  <span className="block text-sm text-soft">{fill(t.perPack, { pack: packLabel(m.pack, t) })}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
      {open && matches.length > SHOWN && <p className="mt-3"><a className="inline-flex min-h-11 items-center text-white" href={`${pricesHref}?q=${encodeURIComponent(deferred)}`}>{fill(t.allMatches, { n: matches.length })}</a></p>}
    </div>
  );
}

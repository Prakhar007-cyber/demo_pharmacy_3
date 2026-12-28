"use client";

import { useRouter } from "next/navigation";
import { useDeferredValue, useMemo, useRef, useState } from "react";
import { formatRupees } from "@/lib/format";
import { fill, plural } from "@/lib/i18n/fill";
import { packLabel, type UiText } from "@/lib/i18n/ui";
import { usePriceList } from "@/lib/use-price-list";
import { openItem } from "@/lib/use-url-state";
import { Command, CommandInput, CommandItem, CommandList } from "./ui/command";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "./ui/sheet";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  date: string;
  pricesHref: string;
  t: UiText;
}

export function SearchDialog({ open, onOpenChange, date, pricesHref, t }: Props) {
  const router = useRouter();
  const { list, failed, retry } = usePriceList(date);
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query.trim());
  const matches = useMemo(() => (list && deferred ? list.index.search(deferred) : []), [list, deferred]);
  const leaving = useRef(false);

  const go = (id: string) => {
    leaving.current = true;
    onOpenChange(false);
    setQuery("");
    if (window.location.pathname === pricesHref) openItem(id);
    else router.push(`${pricesHref}?item=${encodeURIComponent(id)}`);
  };
  const status = failed ? t.loadError : !deferred ? t.global.hint : !list ? t.loading : matches.length ? plural(matches.length, t.matches) : fill(t.noMatch, { q: deferred });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="finder" aria-describedby={undefined} onCloseAutoFocus={(e) => {
        // The medicine panel takes the focus next, so it must not jump back to the button.
        if (leaving.current) e.preventDefault();
        leaving.current = false;
      }}>
        <SheetTitle className="sr-only">{t.global.title}</SheetTitle>
        <Command shouldFilter={false} label={t.global.title}>
          <div className="flex items-center border-b-2 border-teal">
            <CommandInput value={query} onValueChange={setQuery} placeholder={t.global.placeholder} />
            <SheetClose className="min-h-11 shrink-0 px-4 font-semibold text-teal underline">{t.global.close}</SheetClose>
          </div>
          <p role="status" className="px-4 py-2 text-[0.9375rem] text-soft">{status} {failed && <button type="button" className="min-h-11 font-semibold text-teal underline" onClick={retry}>{t.retry}</button>}</p>
          <CommandList label={t.global.title}>
            {matches.slice(0, 20).map((m) => (
              <CommandItem key={m.id} value={m.id} onSelect={() => go(m.id)} className="flex items-center justify-between gap-4 px-3 py-2.5">
                <span><span className="font-semibold">{m.brand}</span> {m.strength}<span className="block text-[0.9375rem] text-soft">{m.generic}, {packLabel(m.pack, t)}</span></span>
                <span className="text-right"><span className="block text-xs text-soft">PTC</span><span className="figures text-lg font-semibold text-teal">{formatRupees(m.ptc)}</span></span>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
        <p aria-hidden="true" className="mt-auto hidden border-t border-rule px-4 py-2 text-sm text-soft sm:block">{t.global.keys}</p>
      </SheetContent>
    </Sheet>
  );
}

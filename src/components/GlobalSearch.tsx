"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { UiText } from "@/lib/i18n/ui";

const SearchDialog = dynamic(() => import("./SearchDialog").then((m) => m.SearchDialog), { ssr: false });

/** A button on every page. The search itself loads the first time it is opened. */
export function GlobalSearch({ date, pricesHref, t }: { date: string; pricesHref: string; t: UiText }) {
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const show = () => {
    setUsed(true);
    setOpen(true);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
      const wanted = ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "k") || (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !typing);
      if (!wanted) return;
      e.preventDefault();
      if (!document.querySelector("[role=dialog]")) show();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <>
      <button type="button" onClick={show} aria-haspopup="dialog" aria-keyshortcuts="Control+K /" className="needs-js inline-flex min-h-11 items-center gap-2 font-semibold text-teal transition-transform active:scale-[0.97] sm:rounded-lg sm:border sm:border-teal sm:px-3">
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5 fill-none stroke-current stroke-2"><circle cx="8.5" cy="8.5" r="5.5" /><path d="m13 13 4.5 4.5" /></svg>
        <span className="underline sm:no-underline">{t.global.open}</span>
        <kbd aria-hidden="true" className="hidden font-sans text-xs font-normal text-soft lg:inline">Ctrl K</kbd>
      </button>
      {used && <SearchDialog open={open} onOpenChange={setOpen} date={date} pricesHref={pricesHref} t={t} />}
    </>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import type { UiText } from "@/lib/i18n/ui";

const ROLLERS = 14;

/**
 * Medicines riding a conveyor belt, for ever. One repeating picture moves by exactly its own
 * width, so the loop has no seam, and only CSS transforms move. The button stops it, and
 * it stands still when the reader's system asks for less motion.
 */
export function Conveyor({ t }: { t: UiText }) {
  const [paused, setPaused] = useState(false);
  // Off the screen it stands still, to save the phone's battery.
  const belt = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = belt.current!;
    const observer = new IntersectionObserver(([entry]) => el.toggleAttribute("data-away", !entry!.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  // The same button also stops the icons further down the page.
  useEffect(() => {
    const root = document.documentElement.dataset;
    if (paused) root.still = "";
    else delete root.still;
    return () => {
      delete root.still;
    };
  }, [paused]);
  return (
    <div ref={belt} className="conveyor no-print" data-paused={paused || undefined}>
      <div aria-hidden="true" className="conveyor-track" data-testid="belt" />
      <div aria-hidden="true" className="conveyor-rollers">{Array.from({ length: ROLLERS }, (_, i) => <i key={i} />)}</div>
      <button type="button" aria-label={paused ? t.belt.play : t.belt.pause} title={paused ? t.belt.play : t.belt.pause} onClick={() => setPaused(!paused)} className="conveyor-button needs-js">
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 fill-current"><path d={paused ? "M5 3l12 7-12 7z" : "M4 3h4v14H4zM12 3h4v14h-4z"} /></svg>
      </button>
    </div>
  );
}

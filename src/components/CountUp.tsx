"use client";

import { useRef } from "react";
import { useInViewOnce } from "@/lib/use-in-view-once";

/** From React Bits, rewritten: the real number is in the HTML, and screen readers only ever get that one. */
export function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useInViewOnce(ref, () => {
    const start = performance.now();
    const frame = (now: number) => {
      if (!ref.current) return;
      const t = Math.min(1, (now - start) / 700);
      ref.current.textContent = String(Math.round(to * (1 - (1 - t) ** 3)));
      if (t < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  return (
    <span className="figures">
      <span className="sr-only">{to}</span>
      <span ref={ref} aria-hidden="true" className="inline-block text-left" style={{ minWidth: `${String(to).length}ch` }}>{to}</span>
    </span>
  );
}

"use client";

import { useId, useState } from "react";
import { formatRupees } from "@/lib/format";
import { fill } from "@/lib/i18n/fill";
import type { UiText } from "@/lib/i18n/ui";
import { scaleLayout, type PriceKey, type Prices } from "@/lib/prices/scale";
import { RollingPrice } from "./RollingPrice";

const figure = (v: string) => formatRupees(v).replace("₹", "").replace(/\.00$/, "");

/**
 * The signature: a ruler from zero to a round figure, with PTR and MRP standing
 * on it and PTC hanging below. Marks slide with CSS transforms when prices
 * change. The first drawing is a CSS animation, so it needs no JavaScript.
 */
export function PriceScale({ prices, name, t }: { prices: Prices; name: string; t: UiText }) {
  const id = useId();
  const [picked, setPicked] = useState<PriceKey>("ptc");
  const [hovered, setHovered] = useState<PriceKey | null>(null);
  const layout = scaleLayout(prices);
  const { max, major } = layout.domain;
  const shown = hovered ?? picked;
  const minor = (major.length - 1) * 5;
  const ticks = Array.from({ length: minor + 1 }, (_, i) => `M${(i * 100) / minor} 0V${i % 5 ? 5 : 10}`).join("");

  const mark = (key: PriceKey) => {
    const m = layout[key];
    return (
      <div key={key} data-mark={key} data-at={m.at} className="scale-mark" style={{ transform: `translateX(${m.at}%)` }}>
        <span aria-hidden="true" className={`scale-stem is-${key}`} data-level={m.level} />
        <button type="button" className={`scale-flag is-${key}`} data-side={m.side} data-level={m.level} data-shown={shown === key || undefined}
          aria-pressed={picked === key} aria-describedby={`${id}-${key}`}
          onClick={() => setPicked(key)} onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(key)} onPointerLeave={() => setHovered(null)}
          onFocus={(e) => e.target.matches(":focus-visible") && setHovered(key)} onBlur={() => setHovered(null)}>
          <span className="scale-key">{key === "ptc" ? `PTC, ${t.youPay}` : key.toUpperCase()}</span>
          <RollingPrice amount={prices[key]} />
        </button>
        <span id={`${id}-${key}`} hidden>{t.scale.say[key]}</span>
      </div>
    );
  };

  return (
    <div className="scale" role="group" aria-label={fill(t.scale.label, { name })}>
      <div className="scale-above">{mark("ptr")}{mark("mrp")}</div>
      <div className="scale-ruler" aria-hidden="true">
        <span className="scale-paid" style={{ transform: `scaleX(${layout.ptc.at / 100})` }} />
        <div key={max} className="scale-ticks">
          <svg viewBox="0 0 100 10" preserveAspectRatio="none"><path d={ticks} /></svg>
          {major.map((v, i) => <span key={v} className="figures" style={{ left: `${(i * 100) / (major.length - 1)}%` }}>{i === 0 ? "₹0" : figure(v)}</span>)}
        </div>
      </div>
      <div className="scale-below">{mark("ptc")}</div>
      <p className="scale-say">{t.scale.say[shown]}</p>
    </div>
  );
}

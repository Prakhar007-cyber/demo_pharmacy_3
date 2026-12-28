import type { CSSProperties, ReactNode } from "react";

/* Drawn for this site, two tones: the outline follows the text colour, the fill is marigold. */
const S = "fill-white";
const A = "fill-sun";
const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/* Classes that start with "m-" are the moving parts. Their motion is in globals.css and runs only while the icon has data-play. */
const ICONS: Record<string, ReactNode> = {
  tablet: <><rect className={S} x="8" y="6" width="32" height="36" rx="4" />{[[18, 16], [30, 16], [18, 27], [30, 27]].map(([x, y], i) => <circle key={i} className={`${A} m-pop`} style={d(i * 140)} cx={x} cy={y} r="4" />)}<path d="M8 35h32" strokeDasharray="3 3" /></>,
  capsule: <g transform="rotate(-45 24 24)"><path className={`${S} m-left`} d="M24 15H14a9 9 0 0 0 0 18h10zM12 21h6" /><path className={`${A} m-right`} d="M24 15h10a9 9 0 0 1 0 18H24z" /></g>,
  injection: <g transform="rotate(45 24 24)"><rect className={S} x="17" y="12" width="14" height="22" rx="2" /><path className={`${A} m-drain`} d="M17 22h14v10a2 2 0 0 1-2 2H19a2 2 0 0 1-2-2z" /><path className="m-press" d="M24 12V4M18 4h12" /><path d="M24 34v11M13 12h22M17 17h4" /></g>,
  "iv fluid": <><path d="M24 3v4" /><path className={S} d="M13 7h22v22a6 6 0 0 1-6 6H19a6 6 0 0 1-6-6z" /><path className={`${A} m-drain`} d="M13 19h22v10a6 6 0 0 1-6 6H19a6 6 0 0 1-6-6z" /><path d="M24 35v3M18 13h6" />{[0, 350, 700].map((t) => <circle key={t} className="m-drip fill-sun" style={d(t)} cx="24" cy="40" r="1.500" />)}</>,
  syrup: <g className="m-shake"><path className={S} d="M17 14h14v3l4 5v18a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3V22l4-5z" /><rect className={A} x="16" y="5" width="16" height="9" rx="2" /><path className={A} d="M13 26h22v10H13z" /></g>,
  powder: <><path className={S} d="M10 8h28v32H10z" /><path d="M10 13h28" strokeDasharray="3 3" /><path className={`${A} m-grow`} d="M15 35c2-8 5-12 9-12s7 4 9 12z" /></>,
  inhalation: <><rect className={`${A} m-press`} x="17" y="5" width="12" height="16" rx="2" /><path className={S} d="M15 18h16v14h10v10H15z" /><path d="M20 26h6" />{[0, 180].map((t) => <path key={t} className="m-puff" style={d(t + 250)} d="M42 34v6" />)}</>,
  drops: <g className="m-fall"><path className={A} d="M24 5c8 10 13 16 13 23a13 13 0 0 1-26 0c0-7 5-13 13-23z" /><path d="M18 29a6 6 0 0 0 6 6" /></g>,
  topical: <><path className={`${S} m-squeeze`} d="M12 5h24l-4 29H16z" /><rect className={A} x="17" y="34" width="14" height="9" rx="2" /><path className="m-squeeze" d="M12 10h24M19 19h10" /></>,
  solution: <><path className={S} d="M19 5h10v11l10 20a5 5 0 0 1-5 7H14a5 5 0 0 1-5-7l10-20z" /><path className={A} d="M14 26h20l5 10a5 5 0 0 1-5 7H14a5 5 0 0 1-5-7z" /><path d="M16 5h16" />{[[20, 0], [27, 250], [23, 500]].map(([x, t]) => <circle key={x} className="m-rise fill-white" style={d(t!)} cx={x} cy="37" r="2" />)}</>,
  surgical: <g className="m-shake"><rect className={S} x="4" y="16" width="40" height="17" rx="8.5" transform="rotate(-35 24 24)" /><rect className={A} x="17" y="16" width="14" height="17" transform="rotate(-35 24 24)" /></g>,
  receipt: <g className="m-unroll"><path className={S} d="M10 4h28v40l-4.700-4-4.600 4-4.700-4-4.700 4-4.600-4-4.700 4z" /><path d="M16 13h16M16 20h10" /><path className={`${A} m-pop`} style={d(500)} d="M16 27h16v6H16z" /></g>,
  history: <><path d="M5 42h38" /><rect className={`${S} m-grow`} x="8" y="24" width="8" height="18" /><rect className={`${S} m-grow`} style={d(150)} x="20" y="14" width="8" height="28" /><rect className={`${A} m-grow`} style={d(300)} x="32" y="6" width="8" height="36" /></>,
  licence: <><rect className={S} x="5" y="7" width="38" height="27" rx="3" /><path className="m-draw" pathLength="1" d="M12 15h16" /><path className="m-draw" style={d(200)} pathLength="1" d="M12 22h10" /><g className="m-swing"><path className={A} d="m29 31-2 13 6-4 6 4-2-13z" /><circle className={A} cx="33" cy="27" r="6" /></g></>,
  list: <><rect className={S} x="9" y="6" width="30" height="37" rx="3" /><rect className={A} x="17" y="3" width="14" height="7" rx="2" />{["M16 19h16", "M16 26h16", "M16 33h9"].map((p, i) => <path key={p} className="m-draw" style={d(i * 200)} pathLength="1" d={p} />)}</>,
  poster: <><rect className={S} x="9" y="5" width="30" height="38" rx="2" /><path className="m-draw" pathLength="1" d="M16 12h16" /><path className={`${A} m-pop`} d="M16 20h7v7h-7z" /><path className={`${A} m-pop`} style={d(200)} d="M26 30h6v6h-6z" /><path d="M26 20h6v6M16 32h6v4" /></>,
  pharmacy: <><path className={S} d="M7 20h34v23H7z" /><path className={`${A} m-awning`} d="M5 11h38l2 9a5 5 0 0 1-9 0 6 6 0 0 1-12 0 6 6 0 0 1-12 0 5 5 0 0 1-9 0z" /><path className="m-pop" style={d(250)} d="M24 27v11M18.500 32.500h11" /></>,
};

export function MedicineIcon({ name, className = "size-12" }: { name: string; className?: string }) {
  return (
    <svg aria-hidden="true" data-icon={name} viewBox="0 0 48 48" className={`${className} shrink-0 stroke-current stroke-2`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {ICONS[name] ?? ICONS.list}
    </svg>
  );
}

import { formatRupees } from "@/lib/format";

const REEL = "0\n1\n2\n3\n4\n5\n6\n7\n8\n9";

/**
 * Shows a finished amount with rolling digits. Each digit is a strip of 0 to 9 moved by a CSS
 * transform, so nothing is measured and no script runs while it rolls. Screen readers and paper
 * get the plain final text. Digits are keyed from the right, so rupees stay rupees when the
 * amount gets longer.
 */
export function RollingPrice({ amount, className = "", testId }: { amount: string; className?: string; testId?: string }) {
  const text = formatRupees(amount);
  return (
    <span className={`figures ${className}`}>
      <span className="sr-only print:not-sr-only" data-testid={testId}>{text}</span>
      <span aria-hidden="true" className="reels print:hidden">
        {[...text].map((c, i) => {
          const key = text.length - i;
          if (!/\d/.test(c)) return <span key={c === "₹" ? c : key}>{c}</span>;
          return <span key={key} className="reel"><span className="invisible">0</span><span className="reel-strip" style={{ transform: `translateY(-${c}0%)` }}>{REEL}</span></span>;
        })}
      </span>
    </span>
  );
}

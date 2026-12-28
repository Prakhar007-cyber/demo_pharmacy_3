"use client";

/** With `only`, just that poster is printed. */
export function PrintButton({ label, only, solid }: { label: string; only?: string; solid?: boolean }) {
  return (
    <button type="button" className={`btn no-print ${solid ? "btn-solid" : ""}`} onClick={() => {
      if (only) document.documentElement.dataset.print = only;
      window.print();
      delete document.documentElement.dataset.print;
    }}>{label}</button>
  );
}

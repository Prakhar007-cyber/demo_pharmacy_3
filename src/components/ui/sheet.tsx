"use client";

import { Dialog } from "radix-ui";
import { useRef, type ComponentProps } from "react";

/** From shadcn/ui, restyled. Focus is kept inside, Escape closes, and focus goes back to where it was. */
export const Sheet = Dialog.Root;
export const SheetTitle = Dialog.Title;
export const SheetClose = Dialog.Close;

export function SheetContent({ children, className = "sheet", onCloseAutoFocus, ...props }: ComponentProps<typeof Dialog.Content>) {
  // Radix returns focus only to its own trigger, and these panels open from links, keys and the address.
  const from = useRef<Element | null>(null);
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="overlay" />
      <Dialog.Content className={className} {...props}
        onOpenAutoFocus={() => { from.current = document.activeElement; }}
        onCloseAutoFocus={(e) => {
          onCloseAutoFocus?.(e);
          if (e.defaultPrevented) return;
          e.preventDefault();
          if (from.current instanceof HTMLElement) from.current.focus({ preventScroll: true });
        }}>{children}</Dialog.Content>
    </Dialog.Portal>
  );
}

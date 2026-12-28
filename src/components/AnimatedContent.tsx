"use client";

import { useRef, type ReactNode } from "react";
import { useInViewOnce } from "@/lib/use-in-view-once";

/** From React Bits, rewritten without GSAP: a 16px rise with a fade, once, 400ms. */
export function AnimatedContent({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useInViewOnce(ref, () => ref.current?.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 400, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }));
  return <div ref={ref} className={className}>{children}</div>;
}

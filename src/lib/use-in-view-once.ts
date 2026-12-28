"use client";

import { useEffect, type RefObject } from "react";

export const wantsMotion = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Runs an effect once, when an element that began below the screen scrolls in.
 * Nothing is hidden beforehand, so printing, slow phones and no-JavaScript
 * readers always have the content.
 */
export function useInViewOnce(ref: RefObject<Element | null>, run: () => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !wantsMotion() || el.getBoundingClientRect().top < window.innerHeight) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      run();
    });
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per element, by design
  }, []);
}

"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { wantsMotion } from "@/lib/use-in-view-once";

const PLAY_MS = 1700;
const EVERY_MS = 900;

/** Phones with little memory, or on data saver, play each icon once and then rest. */
function isLightDevice() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return (nav.deviceMemory ?? 8) <= 2 || nav.connection?.saveData === true;
}

/**
 * Plays the drawn icons: once when they come into view, again when their card or link is pointed at.
 * On a page with the belt's stop button they also keep taking turns, so only a few parts ever move at
 * the same time. Without this script, or with reduced motion, every icon is simply still.
 */
export function IconMotion() {
  const path = usePathname();
  useEffect(() => {
    if (!wantsMotion()) return;
    const timers = new Map<Element, ReturnType<typeof setTimeout>>();
    const play = (icon: Element, delay = 0) => {
      if (timers.has(icon) || "still" in document.documentElement.dataset) return;
      timers.set(icon, setTimeout(() => {
        icon.setAttribute("data-play", "");
        timers.set(icon, setTimeout(() => {
          icon.removeAttribute("data-play");
          timers.delete(icon);
        }, PLAY_MS));
      }, delay));
    };

    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      let n = 0;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) visible.delete(target);
        else if (!visible.has(target)) {
          visible.add(target);
          play(target, n++ * 110);
        }
      }
    }, { threshold: 0.6 });
    document.querySelectorAll("[data-icon]").forEach((icon) => observer.observe(icon));

    const takeTurns = document.querySelector(".conveyor") !== null && !isLightDevice();
    const turns = takeTurns ? setInterval(() => {
      const next = visible.values().next().value;
      if (!next || document.hidden) return;
      // To the back of the queue.
      visible.delete(next);
      visible.add(next);
      play(next);
    }, EVERY_MS) : undefined;

    const onPoint = (e: Event) => (e.target as Element).closest?.("a, .card")?.querySelectorAll("[data-icon]").forEach((icon) => play(icon));
    document.addEventListener("pointerover", onPoint, { passive: true });
    document.addEventListener("focusin", onPoint);
    return () => {
      observer.disconnect();
      clearInterval(turns);
      timers.forEach((timer, icon) => {
        clearTimeout(timer);
        icon.removeAttribute("data-play");
      });
      document.removeEventListener("pointerover", onPoint);
      document.removeEventListener("focusin", onPoint);
    };
  }, [path]);
  return null;
}

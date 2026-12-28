"use client";

import { useSyncExternalStore } from "react";

const CHANGED = "pricelist:url";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

/** The query string, or null on the server and before the page is interactive. */
export function useSearchString(): string | null {
  return useSyncExternalStore(subscribe, () => window.location.search, () => null);
}

export function updateUrl(changes: Record<string, string | null>, mode: "push" | "replace" = "replace") {
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(changes)) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
  const query = params.toString();
  const url = `${window.location.pathname}${query ? `?${query}` : ""}`;
  // The mark tells closeItem that the page before is this same list.
  if (mode === "push") window.history.pushState({ panel: true }, "", url);
  else window.history.replaceState(window.history.state?.panel ? { panel: true } : null, "", url);
  window.dispatchEvent(new Event(CHANGED));
}

/** Opening a medicine adds a history entry, so the back button closes it. */
export const openItem = (id: string) => updateUrl({ item: id }, "push");

export function closeItem() {
  if (window.history.state?.panel) window.history.back();
  else updateUrl({ item: null });
}

function subscribeWide(onChange: () => void) {
  const query = window.matchMedia("(min-width: 768px)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function useIsWide(): boolean {
  return useSyncExternalStore(subscribeWide, () => window.matchMedia("(min-width: 768px)").matches, () => false);
}

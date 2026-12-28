import type { Viewport } from "next";
import type { ReactNode } from "react";
import { fontClasses } from "@/app/fonts";
import "@/app/globals.css";

export const viewport: Viewport = { themeColor: "#0F5257" };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" className={fontClasses}><body>{children}</body></html>;
}

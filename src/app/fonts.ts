import { IBM_Plex_Sans, IBM_Plex_Sans_Devanagari } from "next/font/google";

const plex = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-plex", display: "swap" });
// Fetched only when Devanagari text is on the page.
const devanagari = IBM_Plex_Sans_Devanagari({ subsets: ["devanagari"], weight: ["400", "600"], variable: "--font-plex-devanagari", display: "swap", preload: false });

export const fontClasses = `${plex.variable} ${devanagari.variable}`;

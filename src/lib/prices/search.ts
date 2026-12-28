import Fuse from "fuse.js";
import type { Medicine } from "./types";

// Enough Devanagari to turn a typed medicine name into Latin letters.
const CONSONANTS: Record<string, string> = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "n", च: "ch", छ: "chh", ज: "j", झ: "jh", ञ: "n", ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n",
  त: "t", थ: "th", द: "d", ध: "dh", न: "n", प: "p", फ: "f", ब: "b", भ: "bh", म: "m", य: "y", र: "r", ल: "l", व: "v", श: "sh", ष: "sh", स: "s", ह: "h",
};
const VOWELS: Record<string, string> = { अ: "a", आ: "a", इ: "i", ई: "i", उ: "u", ऊ: "u", ए: "e", ऐ: "e", ओ: "o", औ: "o", ऑ: "o", ऍ: "e", ऋ: "ri" };
const SIGNS: Record<string, string> = { "ा": "a", "ि": "i", "ी": "i", "ु": "u", "ू": "u", "े": "e", "ै": "e", "ो": "o", "ौ": "o", "ॉ": "o", "ॅ": "e", "ृ": "ri", "्": "" };

export function romanise(text: string): string {
  const chars = [...text.normalize("NFD").replace(/\u093C/g, "")];
  return chars
    .map((c, i) => {
      if (CONSONANTS[c]) {
        const next = chars[i + 1] ?? " ";
        // The unwritten "a" is spoken between consonants, not at the end of a word.
        return CONSONANTS[c] + (CONSONANTS[next] ? "a" : "");
      }
      if (c === "ं" || c === "ँ") return "n";
      if (c >= "०" && c <= "९") return String(c.charCodeAt(0) - 0x966);
      return VOWELS[c] ?? SIGNS[c] ?? c;
    })
    .join("");
}

/** A rough sound key, so "paracetamol", "parasitamol" and "पैरासिटामोल" meet. */
export function soundKey(text: string): string {
  return romanise(text)
    .toLowerCase()
    .replace(/ph/g, "f").replace(/x/g, "ks").replace(/c(?=[eiy])/g, "s").replace(/ck|q|c(?!h)/g, "k").replace(/z/g, "j").replace(/w/g, "v")
    .replace(/th/g, "t").replace(/[yi]/g, "e").replace(/[^\p{L}\p{N} ]/gu, "")
    .replace(/(.)\1+/g, "$1");
}

interface Entry {
  medicine: Medicine;
  brand: string;
  text: string;
  key: string;
}

export interface SearchIndex {
  search(query: string): Medicine[];
}

/** Plain text matches first, best placed first. Close spellings only when there are none. */
export function createSearchIndex(medicines: readonly Medicine[]): SearchIndex {
  const entries: Entry[] = medicines.map((m) => ({
    medicine: m,
    brand: m.brand.toLowerCase(),
    text: `${m.brand} ${m.generic} ${m.strength}`.toLowerCase(),
    key: "",
  }));
  let fuse: Fuse<Entry> | null = null;

  return {
    search(query) {
      const q = query.trim().toLowerCase().replace(/\s+/g, " ");
      if (!q) return [];
      const tokens = q.split(" ");
      const rank = (e: Entry) => {
        if (e.brand.startsWith(q)) return 0;
        const first = e.text.indexOf(tokens[0]!);
        return first === 0 || e.text[first - 1] === " " ? 1 : 2;
      };
      const exact = entries.filter((e) => tokens.every((t) => e.text.includes(t)));
      if (exact.length) {
        return exact.map((e, i) => ({ e, i, r: rank(e) })).sort((a, b) => a.r - b.r || a.i - b.i).map(({ e }) => e.medicine);
      }
      if (q.length < 3) return [];
      if (!fuse) {
        for (const e of entries) e.key = soundKey(`${e.medicine.brand} ${e.medicine.generic}`);
        fuse = new Fuse(entries, { keys: ["key"], threshold: 0.3, ignoreLocation: true, minMatchCharLength: 3 });
      }
      return fuse.search(soundKey(q)).map((r) => r.item.medicine);
    },
  };
}

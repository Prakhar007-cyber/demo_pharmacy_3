import type { CSSProperties } from "react";

/**
 * From React Bits, rewritten: always by words, since splitting Devanagari by
 * letters breaks its vowel signs. Plain CSS, so the words are in the HTML and
 * need no JavaScript. The last word settles before 700ms however long the text is.
 */
export function BlurText({ text }: { text: string }) {
  const words = text.split(" ");
  const step = Math.min(70, 280 / Math.max(1, words.length - 1));
  return words.map((word, i) => (
    <span key={i}>
      {i > 0 && " "}
      <span className="blur-word" style={{ "--delay": `${Math.round(i * step)}ms` } as CSSProperties}>{word}</span>
    </span>
  ));
}

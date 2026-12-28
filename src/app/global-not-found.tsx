import type { Metadata } from "next";
import { LANGS, href } from "@/lib/i18n/lang";
import { pages } from "@/lib/i18n/pages";
import { fontClasses } from "./fonts";
import "./globals.css";

export const metadata: Metadata = { title: pages.en.notFound.title, robots: { index: false } };

/** An unknown address has no language, so this page speaks both. */
export default function NotFound() {
  return (
    <html lang="en" className={fontClasses}>
      <body>
        <main className="wrap divide-y divide-rule py-10">
          {LANGS.map((lang) => {
            const t = pages[lang].notFound;
            const Title = lang === "en" ? "h1" : "h2";
            return (
              <section key={lang} lang={lang} className="max-w-2xl py-8">
                <Title className="text-3xl">{t.title}</Title>
                <p className="mt-3 mb-4">{t.text}</p>
                <p className="flex flex-wrap gap-x-6"><a href={href(lang, "/")}>{t.home}</a><a href={href(lang, "/prices/history")}>{t.history}</a></p>
              </section>
            );
          })}
        </main>
      </body>
    </html>
  );
}

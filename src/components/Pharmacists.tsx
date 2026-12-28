import Image from "next/image";
import { fill } from "@/lib/i18n/fill";
import type { Lang } from "@/lib/i18n/lang";
import { pages } from "@/lib/i18n/pages";
import { hospital } from "@/lib/site";
import { Facts } from "./Shell";

export function Pharmacists({ lang }: { lang: Lang }) {
  const t = pages[lang].fields;
  return (
    <ul className="divide-y divide-rule">
      {hospital.pharmacists.map((p) => {
        const name = p.name[lang];
        const initials = p.name.en.split(/\s+/).map((w) => w[0]).slice(0, 2).join("");
        const photo = p.photoConsent ? p.photo : null;
        return (
          <li key={p.registrationNumber} className="keep flex gap-5 py-4 first:pt-0 last:pb-0 print:gap-3 print:py-1.5">
            {photo ? (
              <Image src={photo} alt={fill(t.photoOf, { name })} width={80} height={96} unoptimized className="h-24 w-20 shrink-0 rounded-2xl object-cover" />
            ) : (
              <span role="img" aria-label={t.noPhoto} className="flex h-24 w-20 shrink-0 items-center justify-center rounded-2xl bg-mint text-2xl font-semibold text-teal print:h-14 print:w-12 print:text-lg">{initials}</span>
            )}
            <div className="min-w-0 flex-1">
              <h3>{name}</h3>
              <Facts items={[[t.regNo, p.registrationNumber], [t.council, p.council[lang]], [t.qualification, p.qualification], [t.onDuty, p.shift[lang]]]} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

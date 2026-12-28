import { z } from "zod";
import { isIsoDate } from "./dates";

const text = z.string().trim().min(1);
const bilingual = z.object({ en: text, hi: text });
const phone = z.string().regex(/^\d{10,13}$/, "Use digits only, with the country code");

const schema = z.object({
  isDemo: z.boolean(),
  siteUrl: z.url({ protocol: /^https?$/ }).transform((u) => u.replace(/\/+$/, "")),
  hospitalName: bilingual,
  pharmacyName: bilingual,
  licenceHolder: bilingual,
  licences: z.array(z.object({ form: text, number: text, validTill: z.string().refine(isIsoDate, "Use YYYY-MM-DD") })).min(1),
  address: z.object({ street: bilingual, city: bilingual, state: bilingual, postalCode: z.string().regex(/^\d{6}$/) }),
  floor: bilingual,
  directions: z.array(bilingual).min(1),
  phone,
  hours: bilingual,
  openingHoursSpec: text,
  pharmacists: z
    .array(
      z.object({
        name: bilingual,
        registrationNumber: text,
        council: bilingual,
        qualification: text,
        shift: bilingual,
        /** The same shift in 24-hour Indian time, used to mark who is on duty now. */
        dutyHours: z.object({ from: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/), to: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/) }),
        /** A path under /public, for example "/pharmacists/name.jpg". */
        photo: z.string().startsWith("/").nullable(),
        photoConsent: z.boolean(),
      }),
    )
    .min(1),
  grievance: z.object({ name: bilingual, phone, email: z.email() }),
  priceBasis: bilingual,
});

export type HospitalConfig = z.output<typeof schema>;

export function parseHospitalConfig(value: z.input<typeof schema>): HospitalConfig {
  const result = schema.safeParse(value);
  if (!result.success) throw new Error(`content/hospital.config.ts is not valid:\n${z.prettifyError(result.error)}`);
  return result.data;
}

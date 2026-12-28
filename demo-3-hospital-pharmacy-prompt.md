# Build: Demo 3, hospital pharmacy price transparency website

You are building a complete, deployable demo for the in-house pharmacy of a private hospital in Jhansi, Uttar Pradesh. I am a freelance developer. This is my premium demo, shown to hospital administrators on a laptop and to patients' families on phones. It must look serious, exact and trustworthy.

Work in the current empty folder. Build the whole thing, test it, and fix what you find. Use sensible defaults instead of asking me about small choices, and list those choices at the end.

## 1. Why this site exists

The UP Food Safety and Drug Administration (FSDA) issued an order dated 1 October 2026, in force from 1 November 2026. News reports say every retail pharmacy, including hospital pharmacies, must have a public website showing:

- pharmacy name, drug licence number(s), licence holder's name
- address of the licensed premises
- appointed pharmacist's name, registration number and photo
- medicine stock information, updated every week
- the website address and a QR code at the billing counter

**Hospital and in-patient pharmacies must also publish a price list** with, for each medicine: manufacturer, brand name, generic name, purchase rate (PTR, price to retailer) and the price charged to the patient (PTC, price to consumer).

Reports say nine of 13 inspected Lucknow hospital pharmacies had licences suspended, so administrators care about accuracy and records.

Three readers:

1. **A patient's family member**, stressed, on a phone beside a bed, with a bill in hand: "What should this medicine cost?"
2. **A drug inspector**: required details, full price list, date, and proof of weekly updates.
3. **A hospital administrator**: "Will this keep us out of trouble, and does it look worthy of our hospital?"

The site gives information only. No online sale.

## 2. What existing sites do, and what to do differently

I looked at a competitor's live hospital demo. It has a blue banner over a stock image, headed "Medicine price board", which promises PTR and PTC. But the table I saw had **only an MRP column**.

| Weakness seen | What this site does |
|---|---|
| Promises PTR and PTC, shows only MRP | PTR, PTC and MRP are the main content, on phone and desktop |
| Abbreviations never explained | Each is explained in one plain sentence, in Hindi and English |
| No way to check a bill | A bill check tool that runs entirely on the phone |
| No history | Dated versions of the price list that anyone can open |
| Table doesn't suit phones | A phone layout designed for comparing three prices |

Do not copy any competitor's text, images, code or layout.

## 3. Tech stack

- Latest stable Next.js (App Router) with TypeScript in strict mode, static generation
- Tailwind CSS
- `zod`, `papaparse`, `fuse.js`, `qrcode`, `@tanstack/react-virtual` for long lists, `decimal.js` for money
- Vitest and Playwright
- No database or login in this demo. Price lists are dated CSV files in the repo, which gives a permanent, reviewable history through git. Read data through one `PriceListRepository` interface so a database can replace it later.
- No paid API or service. Must run on a free Vercel or Netlify plan.

## 4. Data

**`content/hospital.config.ts`** (zod-validated): `isDemo`, `siteUrl`, hospital name (hi, en), pharmacy name, licence holder, licences (form, number, valid till), address, floor and directions inside the building, phone, hours, pharmacists (name, registration number, council, qualification, shift, photo, `photoConsent`), grievance contact (name, phone, email), and `priceBasis`, a text explaining whether PTR and PTC include GST and which unit they use.

**`content/price-lists/YYYY-MM-DD.csv`**: `brand, generic, manufacturer, form, strength, pack, ptr, ptc, mrp, availability, rx`

Store money as decimal strings and calculate with `decimal.js`, never floating point.

`npm run prices:check` validates every file and reports row numbers:
- **Errors, build fails**: missing required field, invalid number, PTC above MRP, duplicate brand + strength + pack
- **Warnings**: PTC below PTR, PTR above MRP, PTC changed more than 20% since the last list, item count changed more than 30%

`npm run prices:import <file>` converts a CSV or Excel export with configurable column names into the correct format, prints a summary of changes, and never overwrites an existing dated file. For Excel, install SheetJS from its official distribution (`cdn.sheetjs.com`), because the npm registry version is outdated.

## 5. Pages

English at `/`, Hindi at `/hi`. Both complete, not partly translated.

### Home `/`

1. **Header**: hospital and pharmacy name, language switch, phone.
2. **Price search**, dominant: "Check a medicine's price". Accepts brand or generic, results as you type. Each result shows name, strength, pack, and **what the patient pays** as the largest number.
3. **How to read the prices**: one worked example, a static labelled diagram of a single medicine showing PTR, PTC and MRP on one horizontal scale. Built with HTML and CSS and readable by screen readers.
4. **This week's list**: date, item count, links to the full list, downloads and past lists.
5. **Licence and pharmacists**: every required detail, including who is on duty by shift.
6. **Finding the pharmacy**: floor, directions from the main gate, hours.
7. **Question about a bill?**: grievance contact, with what to keep ready.

### Price list `/prices`

- Columns: brand, generic, manufacturer, pack, PTR, PTC, MRP, availability
- Desktop: dense table, sticky header, sticky first column, right-aligned tabular figures, sorting on every column, virtualised rows
- Phone: each row shows brand, strength and pack, then the three prices side by side with labels. PTC is emphasised. No horizontal scrolling.
- Search, plus filters for form and availability. Filters kept in the URL.
- Detail view: all fields, per-unit price (PTC divided by pack count, only when the pack count is clear), and difference from MRP. Present the numbers without judgement: never "overpriced" or "cheap".
- Download CSV, and a clean print layout for the full list with date and page numbers
- The complete list must be reachable without JavaScript through paginated static pages

### Bill check `/bill-check`

The standout feature. The user picks medicines, enters quantity in packs or single units, and optionally the rate on the bill. The tool shows the published PTC, the expected amount and the difference, then a total.

- Runs only in the browser. Nothing is uploaded or stored. Say this clearly.
- Neutral wording: "Your bill shows ₹12.00 more than this list. Reasons can include a different batch, pack or date. Ask the billing counter to explain."
- Lets the user choose the price list for the bill's date
- If the pack count is unclear, only allow whole packs; never guess
- Can be printed to take to the counter
- No photo scanning

### Past lists `/prices/history` and `/prices/[date]`

- Every published list with date, item count and number of changes
- Each list at a permanent address
- "What changed" view: price up, price down, added, removed

### Disclosure `/disclosure`

One printable page for an inspector: every required field, latest list date, last 8 weekly updates with dates, direct links to lists. If a week was missed, show the gap honestly.

### Posters `/posters`

Print layouts: A4 counter poster, A5 desk stand, and a small bedside card. Each has the QR, readable URL, and one Hindi and one English line: "दवा की कीमत यहाँ देखें / Check medicine prices here". QR error correction Q or higher with a proper quiet zone. `noindex`.

### Freshness

If the latest list is over 7 days old, show "This list is X days old. Confirm the current price at the counter." on every page with prices. Work out the age in the browser using Asia/Kolkata, since the pages are static.

## 6. Demo content

- Hospital: **Betwa Multispeciality Hospital** (fictional), Kanpur Road, Jhansi; pharmacy "Betwa Hospital Pharmacy"
- Licences `DEMO-20-0003` and `DEMO-21-0003`; two fictional pharmacists with `DEMO-REG-0003` and `DEMO-REG-0004`; phone `910000000000`
- About 400 medicines typical of a hospital: IV fluids, injections, antibiotics, painkillers, surgical consumables, tablets
- **Use real generic names but invented brand and manufacturer names.** Purchase rates are sensitive, and sample figures must never look like real companies' prices. No Schedule X or narcotic items.
- Keep prices believable and internally consistent: PTR below PTC, PTC at or below MRP
- Generate 8 weekly lists with a deterministic script. Include small price changes, added and removed items, and one missed week, so history and the disclosure page have something real to show.
- While `isDemo` is true, shift list dates relative to the build date so the newest is 2 days old at build. Note in the README that I should rebuild before a client meeting.
- While `isDemo` is true, show a slim strip, "Demo website. Hospital, brands and prices are samples.", and set `noindex`.

No stock photos of doctors or patients. Use neutral initials portraits, and show a real photo only when `photoConsent` is true.

## 7. Design direction

The idea: **a well-designed public document**, closer to a good railway timetable or annual report than a hospital brochure. The data is the design. It earns trust by being clear.

- **Colour**: white background, ink `#16211F`, deep teal `#0F5257` for headings, links and PTC, pale `#EEF3F2` for table bands, amber `#8F5B00` for warnings, `#9C2B2B` for errors. No blue medical gradients.
- **Type**: IBM Plex Sans with IBM Plex Sans Devanagari, and tabular figures for all prices. Large, calm page titles.
- **Signature element**: the PTR / PTC / MRP price scale. Use it on the home page and in medicine details, and nowhere else.
- **Layout**: strong left alignment, thin rules, generous margins around dense tables. No floating cards, shadows or icon grids.
- Do not use a red cross on white; that emblem is legally protected. No emojis, testimonials, ratings, awards or "years of trust" counters.

### Motion: very little

Allowed: 150ms transitions on hover, focus, sorting and filter states, and one 250ms transition when a detail view opens. Not allowed: scroll reveals, parallax, animated counters, carousels, animated charts or animation libraries. Respect `prefers-reduced-motion`.

## 8. Copy rules

- Plain language. Suggested explanations: PTR is "what the pharmacy pays to buy it", PTC is "what you pay here", MRP is "the maximum price printed on the pack".
- Hindi must read naturally, not like a translation. Keep PTR, PTC and MRP in English letters with a Hindi explanation.
- No medical advice, dosage, disease claims, discounts or promotional lines about medicines. Advertising prescription medicines is restricted.
- Never suggest one medicine as a substitute for another.
- Never write "FSDA approved", "verified" or "100% compliant". Allowed: "Information published with reference to the UP FSDA order of 1 October 2026".

## 9. Quality bar

- Smooth with 5,000 rows on a mid-range Android phone; test with a generated file
- Load search data only when needed; keep initial JavaScript on the home page under 170KB gzipped
- WCAG AA: real table markup with header associations, announced sort state, visible focus, full keyboard use, status in words. If virtualised rows harm screen reader use, link to the paginated version.
- Works from 360px to 1600px; prints cleanly on A4
- Lighthouse mobile: 90+ performance, 95+ accessibility
- Metadata, canonical, `hreflang` and `Pharmacy` JSON-LD from config; security headers with a Content Security Policy

## 10. Order of work

1. Write `PLAN.md`: routes, data flow, components, risks. Then continue without waiting.
2. Schemas, check and import scripts, sample data generator.
3. Money, per-unit, comparison and bill check logic as pure functions, with tests first. Cover rounding, unclear packs, missing items and PTC equal to MRP.
4. Price list, detail, history, static pages.
5. Home page and price scale.
6. Bill check.
7. Disclosure, posters, print styles.
8. Hindi for every page, then metadata.
9. Playwright tests: search in both languages, sort and filter, bill check with a difference, open an old list, stale notice, print view.
10. Run lint, types, tests and production build. Take screenshots at 360px, 1280px and in print view, look at them, and fix problems.
11. Write `README.md`: setup, weekly update steps, deploy, onboarding a new hospital, and a 5-minute demo script for an administrator.

Make a local git commit after each step. Do not push or deploy.

## 11. Done means

- [ ] A family member can find what they should pay within 10 seconds
- [ ] PTR, PTC and MRP are visible together on a 360px screen without sideways scrolling
- [ ] An inspector gets everything from `/disclosure`
- [ ] Totals in bill check are exact to the paisa
- [ ] All checks and the build pass; no placeholder text, dead links or console errors

Finish with a short summary: what works, choices you made, measured numbers, and anything you could not verify.

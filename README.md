# Hospital pharmacy price website

A public price list for an in-house hospital pharmacy, in English and Hindi. It shows PTR, PTC and MRP together, lets a family compare a bill with the list, and keeps every weekly list as a record. It gives information only; nothing is sold.

The hospital, brands, manufacturers and prices in this repository are samples.

## Setup

Needs Node 22 or newer. The browser tests use the Google Chrome installed on your computer.

```
npm install
npm run dev          # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run build`, `npm start` | Checks prices, builds, then serves the site |
| `npm run prices:check` | Checks every list. Errors stop the build, warnings do not |
| `npm run prices:import <file>` | Turns a CSV or Excel export into a dated list |
| `npm run sample:generate` | Rebuilds the 8 sample lists (always the same) |
| `npm run lint`, `npm run typecheck`, `npm test` | Lint, types, unit tests |
| `npm run test:e2e` | Browser tests. Run `npm run build` first |
| `npx tsx scripts/screenshots.ts` | Screenshots and PDFs into `screenshots/`. Needs the site running, by default on port 3100 (`npm start -- -p 3100`) |

## Before a client meeting

**Rebuild the site.** While `isDemo` is true, all list dates move so that the newest is 2 days old on the day of the build. If the build is older than about 5 days, the site shows its "This list is X days old" notice. The addresses of dated lists move too, so do not share a link to one list from the demo.

## Every week

1. Export the stock list from the billing software as CSV or Excel.
2. Try it without writing anything:
   `npm run prices:import "C:/exports/stock.xlsx" -- --date 2026-12-31 --dry-run`
3. Read the summary of changes. Run it again without `--dry-run`.
4. Run `npm run prices:check` and look at each warning.
5. Commit the new file in `content/price-lists/` and deploy.

An existing dated file is never overwritten. If the export uses other column names, or words such as "Nil" for out of stock, add them once in `content/import-columns.json`. Prices with more than two decimals stop the import; `--round` rounds them instead. `--sheet` picks an Excel sheet.

| Column | Rule |
|---|---|
| `brand, generic, manufacturer, form, pack` | Required |
| `strength` | May be empty, for example for a dressing kit |
| `ptr, ptc, mrp` | Rupees, such as `12` or `12.50`. PTC may not be above MRP |
| `availability` | `in-stock`, `low-stock` or `out-of-stock` |
| `rx` | `yes` or `no` |

Write packs clearly: `10 tablets`, `500 ml bottle`, `5 x 2 ml ampoules`. For anything with more than one meaning, such as `10 x 10 tablets` or `1 kit`, the site shows no per-unit price and the bill check counts whole packs only.

## Deploy

Works on the free plans of Vercel and Netlify. There is no database, login or paid service.

1. Import the repository. The build command is `npm run build`.
2. Set `SITE_URL` to the final address, for example `https://prices.hospital.in`, and deploy again. QR codes, canonical links and the disclosure page all use it. **Without it, QR codes point to an address that does not exist.**
3. Print one poster and scan it with a phone before printing the rest.

The Content Security Policy limits scripts, connections, fonts and images to the site itself. It has to allow inline scripts, because Next.js puts small ones in static pages and those pages cannot carry a one-time code.

## A new hospital

1. Fill in every field in `content/hospital.config.ts`, in English and Hindi. The build stops if one is missing.
2. Check `priceBasis` with the pharmacy: do PTR and PTC include GST, and are they per pack?
3. Put pharmacist photos in `public/`, set `photo`, and set `photoConsent: true` only with written consent. Without consent, initials are shown.
4. Delete the sample files in `content/price-lists/` and import the hospital's first list.
5. Set `isDemo: false`. This removes the demo strip, stops the date shift and lets search engines in.
6. `npm test` checks the sample lists too. Remove `tests/unit/sample.test.ts`, or adapt it.
7. Ask the hospital to check the site against the order itself. The requirements here come from news reports, not the original text.

## 5-minute demo for an administrator

1. **The live scale (1 min).** Open `/`. Press Ceftriaxone, then Sodium chloride. The marks slide and the digits roll. Point to the large figure: what the patient pays. Tap MRP to show its one-sentence meaning. Switch to हिन्दी and type पैरासिटामोल.
2. **The time machine (1 min).** Press Ctrl+K, type a name, press Enter. Drag the week slider and read the sentence aloud, for example "PTC was ₹4.00 lower on 7 November". Stop at the gap: "It shows a missed week because a record that hides gaps is not trusted." For a medicine whose price moved, pick one from "Price up" on `/prices/history`.
3. **The bill (1 min).** Open "Check a bill" and press "Try a sample bill". Five lines arrive and one is slightly higher. Read the neutral wording aloud. Say that nothing typed here leaves the phone.
4. **The inspector (1 min).** Open `/disclosure` and press "Inspector view": licences, who is on duty now, the latest list and 8 weeks. Scan its QR code with a phone. Print it. Escape goes back.
5. **The weekly work (1 min).** On `/prices/history`, move the slider through the weeks. Finish with the A4 poster.

Do not say the site is approved or guarantees compliance. It publishes the information the reports describe; the hospital remains responsible for its accuracy.

## How it is built

- `src/lib/money.ts`: all calculations, with `decimal.js`. Prices are decimal strings everywhere else.
- `src/lib/prices/`: validation, search, sorting, comparison and bill logic as plain functions.
- `src/lib/prices/repository.ts`: the `PriceListRepository` interface. To use a database, write another class for it.
- `src/lib/prices/scale.ts`: where the three marks stand. Marks are never moved to make room, only their labels.
- `src/lib/prices/timeline.ts`: weekly slots, the missed week and price history. `/data/history.json` holds the last 26 lists.
- `src/components/RollingPrice.tsx`: rolling digits in plain CSS. They only display a finished amount.
- `src/components/ui/`: parts from shadcn/ui and Magic UI, restyled. Running the shadcn CLI again would overwrite them.
- `dutyHours` in `content/hospital.config.ts` decides who is marked "On duty now" in the inspector view.
- `src/lib/i18n/`: all text. Both languages share one type, so a missing translation fails the type check.
- `src/views/`: pages. `src/app/(en)` and `src/app/(hi)/hi` only set the language.

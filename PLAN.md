# Plan: Betwa Hospital Pharmacy price transparency site

Git is off limits for this build. Only the owner commits and pushes. `PROGRESS.md` holds a suggested commit message for each step.

## Routes

English at `/`, Hindi at `/hi`. Every route exists in both.

| Route | What it is | Rendering |
|---|---|---|
| `/` | Search, worked example, this week's list, licence, directions, bill questions | Static |
| `/prices` | Latest list: search, filters, sort, details | Static shell with first rows, then client data |
| `/prices/history` | Every list, with counts and missed weeks | Static |
| `/prices/[date]` | One dated list at a permanent address | Static |
| `/prices/[date]/page/[page]` | The same list, 50 rows a page, no JavaScript needed | Static |
| `/prices/[date]/print` | The whole list as a print document | Static |
| `/prices/[date]/changes` | Price up, price down, added, removed | Static |
| `/bill-check` | Bill check, in the browser only | Static shell, client logic |
| `/disclosure` | One page for an inspector | Static |
| `/posters` | A4, A5 and A6 posters with QR | Static, `noindex` |
| `/data/[date].csv`, `/data/[date].json` | Download, and compact search data | Static files |

## Data flow

```
content/price-lists/*.csv
   -> src/lib/prices/parse.ts      validate every row, normalise money to "0.00" strings
   -> PriceListRepository          interface; CsvPriceListRepository is today's version
        (demo only: shifts dates so the newest list is 2 days old at build)
   -> static pages, and /data/[date].json
   -> browser fetches the JSON only when someone searches, sorts or checks a bill
```

- `prices:check`, `prices:import` and the build all use the same `parse.ts`, so there is one set of rules.
- `prebuild` runs `prices:check`. An error stops the build.
- Money is a decimal string everywhere, calculated only in `src/lib/money.ts` using `decimal.js`.

## Money rules

- A line is `PTC x quantity / pack count`, multiplied before dividing, rounded half up to the paisa once.
- A total is the sum of rounded lines, so it matches what a person gets adding up the printed lines.
- The difference compares only lines that have a bill rate, so unlike amounts are never compared.
- The pack count is read only from clear patterns ("10 tablets", "5 x 2 ml ampoules"). Anything else ("10 x 10 tablets", "1 kit") allows whole packs only.

## Components

- `Shell`: demo strip, header, language switch, footer. Server only.
- `PriceScale`: the signature element. One line from ₹0 to MRP with three drop lines at different depths, so labels cannot collide even if two prices are equal. Used only on home and in medicine details.
- `PriceTable`: one real `<table>`. CSS turns each row into a three-price block on phones. Shared by the live list, paginated pages and print page.
- `PriceExplorer` (client): filters, sort, virtual rows, detail dialog.
- `PriceSearch` (client): home search. Data and Fuse load on first focus.
- `BillCheck` (client), `Freshness` (client), `PrintButton` (client).

## Risks

| Risk | Handling |
|---|---|
| Virtual rows hide content from screen readers and Ctrl+F | Link to paginated pages; real table roles; `aria-rowcount` |
| Static pages go stale | Age worked out in the browser in Asia/Kolkata |
| Next.js needs inline scripts, and static pages cannot carry nonces | CSP allows inline scripts but limits every source to this site; documented in README |
| Home JavaScript budget of 170KB | No decimal.js, Fuse or data in the first load; measured at the end |
| Invented brand happens to match a real one | Unusual coined names; manufacturer names are Hindi or English words for "sample"; cannot be proven, so stated |
| Demo dates move at each build, so `/prices/[date]` links change | Only while `isDemo` is true; documented |
| Page numbers in print use CSS margin boxes | Works in Chrome and Edge; the date is in the repeating table header everywhere |
| 5,000 rows on a cheap phone | Virtual rows, substring search before fuzzy, deferred input; tested with a generated file and CPU throttling |

## Order

As in section 10 of the spec, without the commits.

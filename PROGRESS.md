# Progress

No git command was run. Suggested commit messages are for you to use.

| Done | Step | Suggested commit message |
|---|---|---|
| [x] | 1. Plan | `Add project plan` |
| [x] | 2. Schemas, check and import scripts, sample data | `Add price list validation, import and sample data` |
| [x] | 3. Money, pack, comparison and bill logic, tests first | `Add exact money and bill check logic with tests` |
| [x] | 4. Price list, details, history, paginated and print pages | `Add price list, details and history pages` |
| [x] | 5. Home page and price scale | `Add home page and price scale` |
| [x] | 6. Bill check | `Add browser-only bill check` |
| [x] | 7. Disclosure, posters, print styles | `Add disclosure page, posters and print styles` |
| [x] | 8. Hindi for every page, metadata | `Add Hindi pages and metadata` |
| [x] | 9. Browser tests | `Add browser tests` |
| [x] | 10. Final checks and screenshots | `Fix issues found in final checks` |
| [x] | 11. README | `Add README and demo script` |

One commit instead: `Build hospital pharmacy price transparency demo`


## Upgrade: make it memorable

What looked generic in the first version (screenshots in `screenshots/before/`):

- Home: the right half of the first screen was empty, and the price scale was hidden below it.
- The scale was a drawing. It did not change with the medicine someone searched for.
- History and disclosure were plain tables. The missed week was a line of text.
- The bill check looked like any form.
- Medicine details were a plain sheet with no past prices.
- Search was only on the home page and the list.

| Done | Step | Suggested commit message |
|---|---|---|
| [x] | 1. Audit and screenshots | `Add before screenshots and design audit` |
| [x] | 2. Live price scale, with tests for mark positions | `Add live price scale to the home page` |
| [x] | 3. Search from anywhere, medicine side panel | `Add global search and medicine panel with QR code` |
| [x] | 4. Price time machine, with a missed week test | `Add price time machine to details and history` |
| [x] | 5. Living receipt and sample bill | `Turn bill check into a living receipt` |
| [x] | 6. Inspector view | `Add inspector view` |
| [x] | 7. Small motion, Hindi, reduced motion, no JavaScript | `Add small motion and accessibility checks` |
| [x] | 8. Final checks and screenshots | `Fix issues found in final checks` |

Steps 2 to 7 share files such as `globals.css` and the text files, so one commit is simpler: `Make prices live: scale, time machine, receipt and inspector view`

| Done | Later changes | Suggested commit message |
|---|---|---|
| [x] | Colour, illustrations, icons and a fuller home page | `Give the site colour, illustrations and a fuller home page` |
| [x] | Medicines ride a looping conveyor belt, with a stop button | `Turn the medicine shelf into a moving conveyor belt` |
| [x] | Every drawn icon has its own animation; charts draw themselves | `Animate icons and charts` |
| [x] | Belt rests off screen, unchanged rows are not redrawn | `Reduce work while scrolling and animating` |

import AxeBuilder from "@axe-core/playwright";
import { expect, test as base, type Page } from "@playwright/test";

/** Every test fails on a console error, a page error or a request to another site. */
const test = base.extend<{ clean: void }>({
  clean: [async ({ page }, use) => {
    const problems: string[] = [];
    page.on("console", (m) => m.type() === "error" && !/status of 503/.test(m.text()) && problems.push(m.text()));
    page.on("pageerror", (e) => problems.push(e.message));
    page.on("request", (r) => !/^(http:\/\/localhost|data:|blob:)/.test(r.url()) && problems.push(`external: ${r.url()}`));
    await use();
    expect(problems).toEqual([]);
  }, { auto: true }],
});

interface Row { brand: string; generic: string; strength: string; pack: string; ptr: string; ptc: string; mrp: string }
async function dates(page: Page): Promise<string[]> {
  const html = await (await page.request.get("/prices/history")).text();
  return [...new Set([...html.matchAll(/href="\/prices\/(\d{4}-\d{2}-\d{2})"/g)].map((m) => m[1]!))];
}
async function rows(page: Page, date: string): Promise<Row[]> {
  const { rows } = (await (await page.request.get(`/data/${date}.json`)).json()) as { rows: string[][] };
  return rows.map((r) => ({ brand: r[0]!, generic: r[1]!, strength: r[4]!, pack: r[5]!, ptr: r[6]!, ptc: r[7]!, mrp: r[8]! }));
}
const phone = { width: 360, height: 740 };
const noSideScroll = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

test("home search in English shows what the patient pays", async ({ page }) => {
  await page.setViewportSize(phone);
  await page.goto("/");
  await page.getByRole("searchbox").fill("ceftriax");
  const first = page.getByTestId("results").getByRole("link").first();
  await expect(first).toContainText("Ceftriaxone");
  await expect(first).toContainText("You pay (PTC)");
  const sizes = await first.locator(".figures").evaluateAll((els) => els.map((e) => parseFloat(getComputedStyle(e).fontSize)));
  expect(Math.max(...sizes)).toBe(sizes.at(-1));
  await noSideScroll(page);
  await expect(first).toContainText(/PTR ₹.*MRP ₹/);
  const amount = (await first.locator(".figures").last().textContent())!;
  await first.click();
  // Choosing a result moves the scale. Its details are one link away.
  await expect(page.getByTestId("results")).toHaveCount(0);
  await expect(page.getByTestId("hero-scale")).toContainText(amount);
  await page.getByRole("link", { name: "Details and past prices" }).click();
  await expect(page.getByRole("dialog")).toContainText("PTC is what you pay here.");
});

test("home search in Hindi, typed in Devanagari", async ({ page }) => {
  await page.goto("/hi");
  await expect(page.locator("html")).toHaveAttribute("lang", "hi");
  await page.getByRole("searchbox").fill("पैरासिटामोल");
  await expect(page.getByTestId("results").getByRole("link").first()).toContainText("Paracetamol");
  await page.getByRole("searchbox").press("Enter");
  await expect(page).toHaveURL(/\/hi\/prices\?q=/);
  await expect(page.getByTestId("count")).toContainText("में से");
});

test("search data loads only when someone searches", async ({ page }) => {
  const data: string[] = [];
  page.on("request", (r) => r.url().includes("/data/") && data.push(r.url()));
  await page.goto("/", { waitUntil: "networkidle" });
  expect(data).toEqual([]);
  await page.getByRole("searchbox").focus();
  await expect.poll(() => data.length).toBe(1);
});

test("sort and filter, kept in the address", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/prices");
  await expect(page.getByTestId("count")).toHaveText(/^\d+ medicines/);
  const header = page.getByRole("columnheader", { name: "PTC" });
  await header.getByRole("button").click();
  await expect(header).toHaveAttribute("aria-sort", "ascending");
  await header.getByRole("button").click();
  await expect(header).toHaveAttribute("aria-sort", "descending");
  await expect(page.getByTestId("count")).toContainText("Sorted by PTC");
  await page.getByLabel("Form").selectOption("tablet");
  await page.getByLabel("Availability").selectOption("in-stock");
  await expect(page).toHaveURL(/sort=ptc\.desc&form=tablet&availability=in-stock/);
  const values = await page.locator("tr.row td.ptc").evaluateAll((els) => els.slice(0, 10).map((e) => Number(e.lastChild!.textContent!.replace(/[₹,]/g, ""))));
  expect(values.length).toBe(10);
  expect(values).toEqual([...values].sort((a, b) => b - a));
  const count = (await page.getByTestId("count").textContent())!;
  await page.reload();
  await expect(page.getByTestId("count")).toHaveText(count);
  await page.getByRole("button", { name: "Clear search and filters" }).click();
  await expect(page).not.toHaveURL(/form=/);
});

test("the header and first column stay in view on a wide screen", async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 800 });
  await page.goto("/prices");
  await expect(page.locator("tr.spacer")).toHaveCount(1);
  const box = page.locator(".prices-box");
  await box.evaluate((el) => el.scrollTo(200, 6000));
  await expect.poll(() => page.locator("tr.row").first().getAttribute("data-index").then(Number)).toBeGreaterThan(50);
  const b = (await box.boundingBox())!;
  const h = (await page.getByRole("columnheader", { name: "Brand" }).boundingBox())!;
  expect(Math.abs(h.y - b.y)).toBeLessThan(3);
  expect(Math.abs(h.x - b.x)).toBeLessThan(3);
});

for (const path of ["/prices", "/hi/prices"]) {
  test(`three prices side by side at 360px: ${path}`, async ({ page }) => {
    await page.setViewportSize(phone);
    await page.goto(path);
    await expect(page.locator("tr.spacer")).toHaveCount(1);
    await noSideScroll(page);
    // Includes far rows, where the longest prices are.
    await page.evaluate(() => scrollTo(0, 9000));
    await page.waitForTimeout(200);
    const bad = await page.locator("tr.row").evaluateAll((els) => els.filter((row) => {
      const cells = [...row.querySelectorAll<HTMLElement>("td.num")];
      const boxes = cells.map((c) => c.getBoundingClientRect());
      return cells.length !== 3 || new Set(boxes.map((b) => b.top)).size !== 1 || boxes.some((b) => b.left < 0 || b.right > innerWidth) || cells.some((c) => c.scrollWidth > c.clientWidth);
    }).length);
    expect(bad).toBe(0);
    await noSideScroll(page);
  });
}

test("five-digit prices fit on one line at 360px", async ({ page }) => {
  await page.route("**/data/*.json", async (route) => {
    const list = await (await route.fetch()).json();
    for (const r of list.rows) [r[6], r[7], r[8]] = ["88888.88", "88888.88", "88888.88"];
    await route.fulfill({ json: list });
  });
  await page.setViewportSize(phone);
  await page.goto("/prices");
  await expect(page.locator("tr.row td.ptc").first()).toContainText("₹88,888.88");
  await noSideScroll(page);
  const heights = await page.locator("tr.row").first().locator("td.num").evaluateAll((els) => els.map((e) => {
    const range = document.createRange();
    range.selectNodeContents(e.lastChild!);
    return [range.getClientRects().length, range.getBoundingClientRect().right <= e.getBoundingClientRect().right];
  }));
  expect(heights).toEqual([[1, true], [1, true], [1, true]]);
});

for (const path of ["/disclosure", "/hi/disclosure"]) {
  test(`disclosure prints on two sheets: ${path}`, async ({ page }) => {
    await page.goto(path);
    const pdf = (await page.pdf({ preferCSSPageSize: true })).toString("latin1");
    expect(pdf.match(/\/Type\s*\/Page\b/g)?.length).toBe(2);
  });
}

test("details open from the list and the back button closes them", async ({ page }) => {
  await page.setViewportSize(phone);
  await page.goto("/prices");
  await expect(page.locator("tr.spacer")).toHaveCount(1);
  await page.locator("tr.row a").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page).toHaveURL(/item=/);
  await page.goBack();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page).not.toHaveURL(/item=/);
  await page.locator("tr.row a").first().click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page).not.toHaveURL(/item=/);
  await expect(page.locator("tr.row a").first()).toBeFocused();
});

test("bill check shows an exact difference and sends nothing", async ({ page }) => {
  await page.setViewportSize(phone);
  const [latest] = await dates(page);
  const all = await rows(page, latest!);
  const strip = all.find((r) => r.pack === "15 tablets")!;
  const vial = all.find((r) => r.pack === "1 vial")!;
  await page.goto("/bill-check");
  const requests: string[] = [];
  const add = async (r: Row) => {
    await page.getByLabel("Add a medicine from the bill").fill(`${r.brand} ${r.strength}`);
    await page.getByTestId("bill-results").getByRole("button").first().click();
  };
  await add(strip);
  page.on("request", (r) => requests.push(r.url()));
  await add(vial);
  const lines = page.getByTestId("lines").getByRole("listitem");
  await lines.nth(0).getByLabel("Quantity").fill("4");
  await lines.nth(0).getByLabel("Counted in").selectOption("unit");
  await lines.nth(1).getByLabel("Quantity").fill("3");

  // The expected figures, worked out separately in whole paise.
  const paise = (v: string) => Number(v.replace(".", ""));
  const rupees = (p: number) => `₹${Math.floor(p / 100).toLocaleString("en-IN")}.${String(p % 100).padStart(2, "0")}`;
  const units = Math.round((paise(strip.ptc) * 4) / 15);
  const vials = paise(vial.ptc) * 3;
  await expect(page.getByTestId("expected-total")).toHaveText(rupees(units + vials));

  await lines.nth(1).getByLabel("Rate on the bill").fill(((paise(vial.ptc) + 400) / 100).toFixed(2));
  await expect(page.getByTestId("difference")).toHaveText("Your bill shows ₹12.00 more than this list. Reasons can include a different batch, pack or date. Ask the billing counter to explain.");
  await expect(page.getByTestId("total")).toContainText("Items with a bill rate: 1 of 2");
  await noSideScroll(page);
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length)).toBe(0);
});

test("bill check: unclear pack, bad input, and a medicine missing from an older list", async ({ page }) => {
  const [latest, ...older] = await dates(page);
  const id = (r: Row) => `${r.brand} ${r.strength} ${r.pack}`;
  const now = await rows(page, latest!);
  const first = new Set((await rows(page, older.at(-1)!)).map(id));
  const added = now.find((r) => !first.has(id(r)))!;
  await page.goto("/bill-check");
  const box = page.getByLabel("Add a medicine from the bill");
  await box.fill("dressing kit");
  await page.getByTestId("bill-results").getByRole("button").first().click();
  await expect(page.getByTestId("lines")).toContainText("only whole packs can be counted");
  await expect(page.getByLabel("Counted in")).toHaveCount(0);
  await page.getByLabel("Quantity").fill("1.5");
  await expect(page.getByTestId("lines")).toContainText("Enter a whole number from 1 to 9999.");
  await page.getByLabel("Quantity").fill("1");
  await box.fill(`${added.brand} ${added.strength}`);
  await page.getByTestId("bill-results").getByRole("button").first().click();
  await page.getByLabel("Price list to compare with").selectOption(older.at(-1)!);
  await expect(page.getByTestId("lines")).toContainText("not in the chosen list");
  await expect(page.getByTestId("total")).toContainText("1 item is not counted");
});

test("a past list opens from history, with its changes", async ({ page }) => {
  await page.goto("/prices/history");
  await expect(page.getByText("No list was published for 1 week")).toBeVisible();
  await expect(page.locator("tbody th a")).toHaveCount(8);
  await page.locator("tbody th a").nth(3).click();
  await expect(page.getByText("This is a past list")).toBeVisible();
  await page.getByRole("link", { name: "What changed in this list" }).click();
  await expect(page.getByRole("heading", { name: /^Price up: \d+/ })).toBeVisible();
});

test("the stale notice follows the Indian date", async ({ page }) => {
  const [latest] = await dates(page);
  const at = (days: number, time: string) => new Date(Date.parse(`${latest}T${time}+05:30`) + days * 86_400_000);
  await page.clock.setFixedTime(at(7, "23:59:00"));
  await page.goto("/prices");
  await expect(page.getByTestId("count")).toHaveText(/medicines/);
  await expect(page.getByTestId("stale")).toHaveCount(0);
  await page.clock.setFixedTime(at(8, "00:01:00"));
  for (const path of ["/", "/prices", "/bill-check", "/disclosure", `/prices/${latest}/page/1`]) {
    await page.goto(path);
    await expect(page.getByTestId("stale"), path).toHaveText("This list is 8 days old. Confirm the current price at the counter.");
  }
  await page.goto("/hi");
  await expect(page.getByTestId("stale")).toContainText("8 दिन पुरानी");
});

test("the whole list can be printed and read without JavaScript", async ({ page, browser, baseURL }) => {
  const [latest] = await dates(page);
  const all = await rows(page, latest!);
  await page.goto(`/prices/${latest}/print`);
  await expect(page.locator("tr.row")).toHaveCount(all.length);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("header")).toBeHidden();
  await expect(page.locator("thead tr.print-only")).toBeVisible();

  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const plain = await context.newPage();
  await plain.goto("/prices");
  await plain.getByRole("link", { name: "Read page by page" }).first().click();
  await plain.waitForURL(/\/page\/1$/);
  const seen: string[] = [];
  for (;;) {
    seen.push(...(await plain.locator("tr.row th").allInnerTexts()));
    const next = plain.getByRole("link", { name: "Next page" });
    if (!(await next.count())) break;
    // Read the address first: asking a page that is still loading for its links finds none.
    const to = (await next.getAttribute("href"))!;
    await next.click();
    await plain.waitForURL(`**${to}`);
  }
  expect(seen).toHaveLength(all.length);
  await context.close();
});

test("printing the live list prints every row", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/prices");
  await expect(page.locator("tr.spacer")).toHaveCount(1);
  const total = parseInt(await page.getByTestId("count").innerText());
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await expect(page.locator("tr.row")).toHaveCount(total);
  // Browsers do not repeat buttons in a printed header row.
  await expect(page.locator("thead button")).toHaveCount(0);
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await expect(page.locator("tr.spacer")).toHaveCount(1);
});

test("a failed download can be tried again", async ({ page }) => {
  await page.route("**/data/*.json", (r) => r.fulfill({ status: 503 }));
  await page.goto("/bill-check");
  const retry = page.getByRole("button", { name: "Try again" });
  await expect(retry).toBeVisible();
  await page.unroute("**/data/*.json");
  await retry.click();
  await expect(page.getByText("Nothing added yet")).toBeVisible();
}, );

const PAGES = ["/", "/prices", "/prices/history", "/bill-check", "/disclosure", "/disclosure/inspector", "/posters", "/prices/@", "/prices/@/changes", "/prices/@/page/2", "/prices/@/print"];
for (const lang of ["", "/hi"]) {
  for (const p of PAGES) {
    test(`accessibility, overflow and head tags: ${lang}${p}`, async ({ page }) => {
      const [latest] = await dates(page);
      for (const width of [360, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        const path = `${lang}${p.replace("@", latest!)}`.replace(/(.)\/$/, "$1");
        await page.goto(path);
        await expect(page.locator("h1")).toHaveCount(1);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${path === "/" ? "example/?" : path}$`));
        await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(3);
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
        // Every row is the same component, so the first 40 stand for all of them. Leaving the rest in makes the scan very slow.
        await page.evaluate(() => document.querySelectorAll("tbody tr.row:nth-child(n + 41)").forEach((row) => row.remove()));
        const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
        expect(axe.violations.map((v) => `${path} ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target).join(" | ")}`)).toEqual([]);
      }
    });
  }
}

test("no dead links", async ({ page, baseURL }) => {
  // It opens every page of the site, some 400 addresses.
  test.setTimeout(120_000);
  const seen = new Set<string>();
  const queue = ["/", "/hi"];
  const dead: string[] = [];
  while (queue.length) {
    const batch = queue.splice(0, 16);
    await Promise.all(batch.map(async (path) => {
      if (seen.has(path)) return;
      seen.add(path);
      const r = await fetch(baseURL + path);
      const text = await r.text();
      if (!r.ok) return void dead.push(`${r.status} ${path}`);
      if (!r.headers.get("content-type")?.includes("html")) return;
      for (const [, link] of text.matchAll(/<a [^>]*href="(\/[^"#?]*)/g)) if (!seen.has(link!)) queue.push(link!);
    }));
  }
  expect(dead).toEqual([]);
  expect(seen.size).toBeGreaterThan(200);
  expect((await page.request.get("/prices/1999-01-01")).status()).toBe(404);
});

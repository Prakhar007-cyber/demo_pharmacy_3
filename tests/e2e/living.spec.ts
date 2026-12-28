import AxeBuilder from "@axe-core/playwright";
import { expect, test as base, type Page } from "@playwright/test";

const test = base.extend<{ clean: void }>({
  clean: [async ({ page }, use) => {
    const problems: string[] = [];
    page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
    page.on("pageerror", (e) => problems.push(e.message));
    await use();
    expect(problems).toEqual([]);
  }, { auto: true }],
});

type Week = [string, string, string] | 0 | null;
interface History { dates: string[]; items: Record<string, Week[]> }
const paise = (v: string) => Number(v.replace(".", ""));
const rupees = (p: number) => `₹${Math.floor(p / 100).toLocaleString("en-IN")}.${String(p % 100).padStart(2, "0")}`;
const phone = { width: 360, height: 740 };
const wide = { width: 1366, height: 768 };
const history = async (page: Page) => (await (await page.request.get("/data/history.json")).json()) as History;
const noViolations = async (page: Page) => {
  // Colours are only fair to judge once fades have finished.
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))));
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target).join(" | ")}`)).toEqual([]);
};
/** Prices of the first list against the last, for a medicine whose PTC moved. */
function moved(h: History) {
  for (const [id, weeks] of Object.entries(h.items)) {
    let last: [string, string, string] | null = null;
    const full = weeks.map((w) => (last = w === 0 ? last : w));
    const first = full[0], now = full.at(-1);
    if (first && now && first[1] !== now[1]) return { id, first, now };
  }
  throw new Error("No sample medicine changed its PTC");
}

test("the scale's marks stand at the exact share of the ruler, and slide without starting again", async ({ page }) => {
  await page.setViewportSize(wide);
  await page.goto("/");
  const hero = page.getByTestId("hero-scale");
  const check = async () => {
    await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))));
    const r = await hero.evaluate((el) => {
      const ruler = el.querySelector(".scale-ruler")!.getBoundingClientRect();
      const labels = [...el.querySelectorAll(".scale-ticks span")].map((s) => s.textContent!);
      const max = Number(labels.at(-1)!.replaceAll(",", ""));
      return [...el.querySelectorAll<HTMLElement>("[data-mark]")].map((m) => {
        const stem = m.querySelector(".scale-stem")!.getBoundingClientRect();
        const price = Number(m.querySelector(".sr-only")!.textContent!.replace(/[₹,]/g, ""));
        return { shown: (stem.left + stem.width / 2 - ruler.left) / ruler.width, real: price / max };
      });
    });
    expect(r).toHaveLength(3);
    for (const { shown, real } of r) expect(Math.abs(shown - real)).toBeLessThan(0.004);
  };
  await check();
  await hero.locator("[data-mark=ptc]").evaluate((el) => el.setAttribute("data-same", "yes"));
  for (const name of [/^Ceftriaxone/, /^Sodium chloride/]) {
    await hero.getByRole("button", { name }).click();
    await check();
  }
  await expect(hero.locator("[data-mark=ptc]")).toHaveAttribute("data-same", "yes");
});

test("a mark explains itself by hover, focus and tap", async ({ page }) => {
  await page.goto("/hi");
  const hero = page.getByTestId("hero-scale");
  const say = hero.locator(".scale-say");
  await expect(say).toHaveText("PTC वह कीमत है जो आप यहाँ देते हैं।");
  await hero.getByRole("button", { name: /^MRP/ }).hover();
  await expect(say).toContainText("अधिकतम");
  await page.mouse.move(0, 0);
  await expect(say).toContainText("आप यहाँ देते हैं");
  await hero.getByRole("button", { name: /^PTR/ }).click();
  await page.mouse.move(0, 0);
  await expect(say).toContainText("ख़रीदती");
});

test("search opens from anywhere and works by keyboard alone", async ({ page }) => {
  await page.goto("/posters");
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("combobox")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await page.keyboard.press("/");
  await page.keyboard.type("ceftriax");
  await expect(dialog.getByRole("option").first()).toContainText("Ceftriaxone");
  await expect(dialog.getByRole("option").first()).toContainText("₹");
  await noViolations(page);
  await page.keyboard.press("ArrowDown");
  const name = (await dialog.locator('[role=option][aria-selected=true] .font-semibold').first().textContent())!;
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/prices\?item=/);
  await expect(page.getByRole("dialog").getByRole("heading").first()).toContainText(name);
  // The same search, opened on the price list itself.
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  // A slash typed into a field stays a slash.
  await page.locator("input").first().focus();
  await page.keyboard.press("/");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("search fills the screen on a phone", async ({ page }) => {
  await page.setViewportSize(phone);
  await page.goto("/");
  await page.locator("header").getByRole("button", { name: "Search" }).click();
  await expect(page.getByRole("dialog").getByRole("combobox")).toBeFocused();
  const box = (await page.getByRole("dialog").boundingBox())!;
  expect([box.x, box.y, box.width, box.height]).toEqual([0, 0, 360, 740]);
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.locator("header").getByRole("button", { name: "Search" })).toBeFocused();
});

for (const size of [wide, phone]) {
  test(`time machine in the panel at ${size.width}px: exact change, missed week, QR and focus`, async ({ page }) => {
    await page.setViewportSize(size);
    const h = await history(page);
    const m = moved(h);
    await page.goto(`/prices?item=${encodeURIComponent(m.id)}`);
    const panel = page.getByRole("dialog");
    const machine = panel.getByTestId("time-machine");
    await expect(machine.getByTestId("missed-week")).toHaveCount(1);
    const slider = panel.getByRole("slider");
    await slider.focus();
    await page.keyboard.press("Home");
    const gap = paise(m.first[1]) - paise(m.now[1]);
    await expect(panel.getByTestId("week-sentence")).toContainText(`PTC was ${rupees(Math.abs(gap))} ${gap < 0 ? "lower" : "higher"} on`);
    await expect(slider).toHaveAttribute("aria-valuetext", /PTC was ₹/);
    await expect(panel.locator("[data-mark=ptc]")).toContainText(rupees(paise(m.first[1])));
    // Every press reaches a real list. The missed week is stepped over, both ways.
    const seen = [await panel.getByTestId("prices-on").textContent()];
    for (let i = 1; i < h.dates.length; i++) {
      await page.keyboard.press("ArrowRight");
      await expect(panel.getByTestId("prices-on")).not.toHaveText(seen.at(-1)!);
      seen.push(await panel.getByTestId("prices-on").textContent());
    }
    expect(new Set(seen).size).toBe(h.dates.length);
    await expect(panel.getByTestId("week-sentence")).toContainText("This is the latest list");
    await noViolations(page);
    expect(await panel.getByTestId("medicine-qr").getAttribute("data-url")).toMatch(new RegExp(`/prices\\?item=${encodeURIComponent(m.id)}$`));
    expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
    const box = (await panel.boundingBox())!;
    if (size === phone) expect([box.x, box.width, Math.round(box.y + box.height)]).toEqual([0, 360, 740]);
    else expect(Math.round(box.x + box.width)).toBe(1366);
    // Opened from a link, closing it stays on the list.
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page).toHaveURL(/\/prices$/);
  });
}

test("history slider shows what changed and steps over the missed week", async ({ page }) => {
  await page.goto("/prices/history");
  const machine = page.getByTestId("history-machine");
  await expect(machine.getByTestId("missed-week")).toHaveCount(1);
  const total = parseInt((await machine.getByText(/^\d+ changes$/).textContent())!);
  const counts = await machine.locator("h4 span").allTextContents();
  expect(counts.map(Number).reduce((a, b) => a + b)).toBe(total);
  const slider = machine.getByRole("slider");
  await slider.focus();
  const seen = new Set([await machine.locator("h3").textContent()]);
  for (let i = 0; i < 7; i++) {
    await page.keyboard.press("ArrowLeft");
    seen.add(await machine.locator("h3").textContent());
  }
  expect(seen.size).toBe(8);
  await expect(machine).toContainText("This is the first list");
});

test("sample bill fills five lines, with one small difference, then rolls and closes", async ({ page }) => {
  await page.setViewportSize(phone);
  await page.goto("/bill-check");
  await page.getByRole("button", { name: "Try a sample bill" }).click();
  const lines = page.getByTestId("lines").getByRole("listitem");
  await expect(lines).toHaveCount(5);
  await expect(page.getByTestId("receipt")).toContainText("Sample bill with made-up rates");
  await expect(page.getByTestId("line-difference").filter({ hasText: "more than this list" })).toHaveCount(1);
  await expect(page.getByTestId("line-difference").filter({ hasText: "Same as this list" })).toHaveCount(4);
  // The total stays on a phone's screen.
  await lines.first().scrollIntoViewIfNeeded();
  await expect(page.getByTestId("expected-total").locator("xpath=..")).toBeInViewport();
  await noViolations(page);
  const total = async () => paise((await page.getByTestId("expected-total").textContent())!.replace(/[₹,]/g, ""));
  const before = await total();
  const each = paise(/PTC ₹([\d,.]+)/.exec((await lines.nth(1).textContent())!)![1]!.slice(0).replace(/,/g, "").match(/^\d+\.\d\d/)![0]);
  await lines.nth(1).getByRole("button", { name: /^One more/ }).click();
  expect(await total()).toBe(before + each);
  await lines.nth(1).getByRole("button", { name: /^Remove/ }).click();
  await expect(lines).toHaveCount(4);
  expect(await total()).toBe(before - each);
  await page.getByRole("button", { name: "Clear all" }).click();
  await expect(lines).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Try a sample bill" })).toBeVisible();
});

test("the sample bill prints on one sheet without form controls", async ({ page }) => {
  await page.goto("/bill-check");
  await page.getByRole("button", { name: "Try a sample bill" }).click();
  await expect(page.getByTestId("lines").getByRole("listitem")).toHaveCount(5);
  await page.waitForTimeout(500);
  const pdf = (await page.pdf({ preferCSSPageSize: true })).toString("latin1");
  expect(pdf.match(/\/Type\s*\/Page\b/g)?.length).toBe(1);
  await page.emulateMedia({ media: "print" });
  await expect(page.getByLabel("Quantity").first()).toBeHidden();
});

for (const lang of ["", "/hi"]) {
  test(`inspector view, from a link and back: ${lang || "/"}`, async ({ page }) => {
    await page.goto(`${lang}/disclosure/inspector`);
    const blocks = page.getByTestId("strip").getByRole("listitem");
    await expect(blocks).toHaveCount(8);
    await expect(blocks.getByRole("link")).toHaveCount(7);
    await expect(page.locator(".is-missed")).toContainText(lang ? "छूटा" : "Missed");
    // All blocks are filled within 600ms.
    const ends = await page.evaluate(() => [...document.querySelectorAll(".strip-block")].map((el) => {
      const s = getComputedStyle(el, "::before");
      return (parseFloat(s.animationDelay) + parseFloat(s.animationDuration)) * 1000;
    }));
    expect(Math.max(...ends)).toBeLessThanOrEqual(600);
    await expect(page.getByText(lang ? "अभी ड्यूटी पर" : "On duty now")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(new RegExp(`${lang}/disclosure$`));
    await page.getByRole("link", { name: lang ? "निरीक्षक के लिए" : "Inspector view" }).click();
    await expect(page).toHaveURL(/\/inspector$/);
    await page.getByRole("link", { name: lang ? "बाहर जाएँ" : "Exit" }).click();
    await expect(page).toHaveURL(/\/disclosure$/);
    await page.goto(`${lang}/disclosure/inspector`);
    await blocks.getByRole("link").first().click();
    await expect(page).toHaveURL(/\/prices\/\d{4}-\d\d-\d\d$/);
  });
}

test("reduced motion: final state at once, and everything still works", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize(wide);
  const running = () => page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && Number(a.effect?.getComputedTiming().duration) > 20).length);
  await page.goto("/");
  expect(await running()).toBe(0);
  await page.getByTestId("hero-scale").getByRole("button", { name: /^Ceftriaxone/ }).click();
  expect(await running()).toBe(0);
  await page.goto("/bill-check");
  await page.getByRole("button", { name: "Try a sample bill" }).click();
  await expect(page.getByTestId("lines").getByRole("listitem")).toHaveCount(5, { timeout: 400 });
  await page.getByRole("button", { name: /^Remove/ }).first().click();
  await expect(page.getByTestId("lines").getByRole("listitem")).toHaveCount(4, { timeout: 400 });
  await page.goto("/disclosure/inspector");
  expect(await running()).toBe(0);
});

test("without JavaScript the words, prices, licence and lists are all there", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: phone });
  const page = await context.newPage();
  await page.goto("/hi");
  await expect(page.locator("h1")).toHaveText("दवा की कीमत देखें");
  expect(await page.locator("h1 .blur-word").allTextContents()).toEqual(["दवा", "की", "कीमत", "देखें"]);
  await expect(page.getByTestId("hero-scale")).toContainText(/₹\d/);
  await expect(page.locator("header").getByRole("button")).toBeHidden();
  await page.goto("/disclosure/inspector");
  await expect(page.locator("main")).toContainText("DEMO-20-0003");
  await expect(page.getByTestId("strip").getByRole("link")).toHaveCount(7);
  await page.goto("/prices/history");
  await expect(page.locator("tbody th a")).toHaveCount(8);
  await expect(page.getByTestId("history-machine")).toBeHidden();
  await context.close();
});

for (const size of [phone, wide]) {
  test(`nothing jumps while a page settles, and controls are big enough to touch, at ${size.width}px`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize(size);
    for (const path of ["/", "/hi", "/prices/history", "/bill-check", "/disclosure/inspector"]) {
      await page.goto(path, { waitUntil: "networkidle" });
      const shift = await page.evaluate(() => new Promise<number>((done) => {
        let sum = 0;
        new PerformanceObserver((l) => l.getEntries().forEach((e) => (sum += (e as unknown as { value: number }).value))).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => done(sum), 900);
      }));
      expect(shift, `${path} ${size.width}`).toBeLessThan(0.05);
      const small = await page.locator("main button:visible, header button:visible").evaluateAll((els) => els.filter((e) => e.tabIndex >= 0 && e.getAttribute("role") !== "slider" && e.getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 90)));
      expect(small, path).toEqual([]);
    }
  });
}

test("the conveyor belt runs, stops by its button, and stands still with reduced motion", async ({ page }) => {
  await page.goto("/");
  const x = () => page.getByTestId("belt").evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).e);
  const first = await x();
  await expect.poll(x).toBeGreaterThan(first);
  await page.getByRole("button", { name: "Stop the moving pictures" }).click();
  const stopped = await x();
  await page.waitForTimeout(300);
  expect(await x()).toBe(stopped);
  await page.getByRole("button", { name: "Start the moving pictures" }).click();
  await expect.poll(x).toBeGreaterThan(stopped);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await x()).toBe(0);
});

test("icons play when seen and pointed at, take turns, and stop with the button", async ({ page }) => {
  await page.setViewportSize(wide);
  await page.goto("/");
  const tile = page.locator("#main a", { hasText: "Injection" }).first();
  const icon = tile.locator("[data-icon]");
  await tile.scrollIntoViewIfNeeded();
  await expect(icon).toHaveAttribute("data-play", "");
  await expect(icon).not.toHaveAttribute("data-play", "");
  // Its turn comes round again without anyone touching it.
  await expect(page.locator("#main [data-icon][data-play]").first()).toBeAttached();
  await page.getByRole("button", { name: "Stop the moving pictures" }).evaluate((b) => (b as HTMLElement).click());
  await expect(page.locator("[data-icon][data-play]")).toHaveCount(0);
  await tile.hover();
  await page.waitForTimeout(1200);
  await expect(page.locator("[data-icon][data-play]")).toHaveCount(0);

  // Elsewhere there is no stop button, so an icon plays once and rests until it is pointed at.
  await page.goto("/prices/history");
  const title = page.locator("main .band [data-icon]");
  await expect(title).toHaveAttribute("data-play", "");
  await expect(title).not.toHaveAttribute("data-play", "");
  await page.waitForTimeout(1500);
  await expect(page.locator("[data-icon][data-play]")).toHaveCount(0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForTimeout(1200);
  await expect(page.locator("[data-icon][data-play]")).toHaveCount(0);
});

import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

// Screenshots at 360px and 1280px, and PDFs as printed. Needs the site running.
const base = process.argv[2] ?? "http://localhost:3100";
const out = "screenshots";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const html = await (await fetch(`${base}/prices/history`)).text();
const latest = /href="\/prices\/(\d{4}-\d{2}-\d{2})"/.exec(html)![1]!;
const pages: [string, string][] = [
  ["home", "/"], ["home-hi", "/hi"], ["prices", "/prices"], ["prices-hi", "/hi/prices"], ["history", "/prices/history"], ["changes", `/prices/${latest}/changes`],
  ["bill", "/bill-check"], ["bill-hi", "/hi/bill-check"], ["disclosure", "/disclosure"], ["disclosure-hi", "/hi/disclosure"], ["posters", "/posters"],
];

async function shoot(width: number) {
  const page = await browser.newPage({ viewport: { width, height: width < 500 ? 740 : 800 }, deviceScaleFactor: width < 500 ? 2 : 1 });
  for (const [name, path] of pages) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    if (name.startsWith("bill")) await fillBill(page);
    await page.screenshot({ path: `${out}/${name}-${width}.png`, fullPage: !name.startsWith("prices") });
  }
  for (const [name, path] of [["search", "/"], ["search-hi", "/hi"]] as const) {
    await page.goto(base + path);
    await page.getByRole("searchbox").fill(name === "search" ? "pantop" : "पैंटोप्राज़ोल");
    await page.getByTestId("results").waitFor();
    await page.screenshot({ path: `${out}/${name}-${width}.png` });
  }
  await page.goto(`${base}/prices?q=paracetamol 650`);
  await page.locator("tr.row a").first().click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/detail-${width}.png` });
  await page.close();
}

async function fillBill(page: import("@playwright/test").Page) {
  for (const [q, rate] of [["ceftriaxone 1 g", "62.00"], ["pantoprazole 40", ""], ["dressing kit", "150"]] as const) {
    await page.locator("#add").fill(q);
    await page.getByTestId("bill-results").getByRole("button").first().click();
    if (rate) await page.getByTestId("lines").getByRole("listitem").last().locator('input[inputmode="decimal"]').fill(rate);
  }
}

async function pdfs() {
  const page = await browser.newPage();
  for (const [name, path] of [["print-list", `/prices/${latest}/print`], ["print-list-hi", `/hi/prices/${latest}/print`], ["print-live", "/prices"], ["print-disclosure", "/disclosure"], ["print-disclosure-hi", "/hi/disclosure"], ["print-posters", "/posters"], ["print-bill", "/bill-check"]] as const) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    if (name === "print-bill") await fillBill(page);
    await page.pdf({ path: `${out}/${name}.pdf`, preferCSSPageSize: true });
  }
}
// One at a time: three pages at once can use up the memory of an ordinary laptop.
await shoot(360);
await shoot(1280);
await pdfs();
await browser.close();

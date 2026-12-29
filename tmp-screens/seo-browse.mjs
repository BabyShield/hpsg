import { chromium } from "playwright";

const base = "http://localhost:3002";
const hubs = [
  "/kitchen-renovation/",
  "/bathroom-renovation/",
  "/painting-decorating/",
  "/light-refurbishment/",
];
const combos = [
  "/kitchen-renovation/hampstead/",
  "/bathroom-renovation/st-johns-wood/",
  "/painting-decorating/belsize-park/",
  "/light-refurbishment/west-hampstead/",
];

const browser = await chromium.launch({ headless: true });
const errors = [];

async function checkPage(page, path, { clickToc = false, clickFaq = false } = {}) {
  const res = await page.goto(`${base}${path}`, { waitUntil: "domcontentloaded", timeout: 60000 });
  if (!res || res.status() !== 200) errors.push(`${path} status ${res?.status()}`);
  const h1 = await page.locator("h1").first().textContent();
  if (!h1) errors.push(`${path} missing h1`);
  const toc = page.getByRole("navigation", { name: "On this page" });
  if (!(await toc.count())) errors.push(`${path} missing TOC`);
  const questions = page.locator("#questions");
  if (!(await questions.count())) errors.push(`${path} missing #questions`);
  if (clickToc) {
    const processLink = toc.getByRole("link", { name: /programme runs|how a/i }).first();
    if (await processLink.count()) {
      await processLink.click();
      await page.waitForTimeout(400);
      const process = page.locator("#process");
      if (!(await process.isVisible())) errors.push(`${path} TOC did not reveal #process`);
    }
  }
  if (clickFaq) {
    const buttons = page.locator("#questions button");
    const n = await buttons.count();
    if (n < 4) errors.push(`${path} only ${n} FAQ buttons`);
    if (n > 1) {
      await buttons.nth(1).click();
      const expanded = await buttons.nth(1).getAttribute("aria-expanded");
      if (expanded !== "true") errors.push(`${path} FAQ did not expand`);
    }
  }
  return h1?.trim();
}

const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
for (const path of hubs) {
  const h1 = await checkPage(desktop, path, { clickToc: true, clickFaq: true });
  console.log("HUB", path, h1);
}
for (const path of combos) {
  const h1 = await checkPage(desktop, path, { clickToc: true, clickFaq: true });
  console.log("COMBO", path, h1);
}

await desktop.getByRole("link", { name: /Kitchen renovation in Hampstead NW3/i }).first().click({ timeout: 10000 }).catch(() => {});
// From last combo (refurb west hampstead) go to sibling service
await desktop.goto(`${base}/kitchen-renovation/`, { waitUntil: "domcontentloaded" });
const areaLink = desktop.getByRole("link", { name: "Kitchen renovation in Hampstead NW3" }).first();
if (await areaLink.count()) {
  await areaLink.click();
  await desktop.waitForURL(/kitchen-renovation\/hampstead/);
  console.log("NAV combo", desktop.url());
} else {
  errors.push("could not click Hampstead kitchen combo from hub");
}

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
for (const path of [...hubs, ...combos]) {
  await mobile.goto(`${base}${path}`, { waitUntil: "domcontentloaded", timeout: 60000 });
  const toc = mobile.getByRole("navigation", { name: "On this page" });
  const h1 = mobile.locator("h1");
  if (!(await toc.isVisible()) || !(await h1.isVisible())) {
    errors.push(`${path} mobile missing TOC or h1`);
  }
}
console.log("MOBILE ok");

await browser.close();
console.log(`BROWSE_ERRORS ${errors.length}`);
for (const error of errors) console.log(error);
process.exit(errors.length ? 1 : 0);

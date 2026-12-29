const { chromium } = require("playwright");

const hubs = [
  "/kitchen-renovation/",
  "/bathroom-renovation/",
  "/painting-decorating/",
  "/light-refurbishment/",
];

const combos = [
  "/kitchen-renovation/hampstead/",
  "/bathroom-renovation/maida-vale/",
  "/painting-decorating/highgate/",
  "/light-refurbishment/st-johns-wood/",
  "/kitchen-renovation/frognal/",
  "/light-refurbishment/south-hampstead/",
];

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const results = [];

  for (const path of [...hubs, ...combos]) {
    const page = await context.newPage();
    const logs = [];
    page.on("console", (msg) => {
      if (["error", "warning"].includes(msg.type()) || /same key|hydration|Issue/i.test(msg.text())) {
        logs.push(`${msg.type()}: ${msg.text()}`);
      }
    });
    page.on("pageerror", (err) => logs.push(`pageerror: ${err.message}`));
    const failed = [];
    page.on("response", (res) => {
      if (res.status() >= 400) failed.push(`${res.status()} ${res.url()}`);
    });

    const res = await page.goto(`http://localhost:3000${path}`, {
      waitUntil: "networkidle",
      timeout: 60000,
    });
    await page.waitForTimeout(500);

    const h1 = await page.locator("h1").first().innerText().catch(() => "");
    const overlay = await page.locator("text=1 Issue").count();
    const tbc = await page.locator("text=[TBC").count();
    const verify = await page.locator("text=[VERIFY").count();
    const insurance = await page.locator("text=INSURANCE_TBC").count();
    const amp = await page.locator("text=&amp;").count();
    const faqButtons = await page.locator("h3 button").allInnerTexts();
    const faqSet = new Map();
    const dupFaqs = [];
    for (const q of faqButtons) {
      const key = q.trim();
      faqSet.set(key, (faqSet.get(key) || 0) + 1);
    }
    for (const [q, n] of faqSet) if (n > 1) dupFaqs.push({ q, n });

    const brokenImgs = await page.evaluate(() =>
      [...document.images]
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.src),
    );

    const hrefs = await page.$$eval("a[href^='/']", (as) =>
      [...new Set(as.map((a) => a.getAttribute("href")).filter(Boolean))],
    );

    await page.screenshot({
      path: `tmp-screens/err-${path.replace(/\//g, "_").replace(/^_|_$/g, "")}.png`,
    });

    results.push({
      path,
      status: res?.status(),
      h1,
      overlay,
      tbc,
      verify,
      insurance,
      amp,
      faqCount: faqButtons.length,
      dupFaqs,
      brokenImgs,
      failed: failed.filter((u) => !u.includes("_next/static") || /404/.test(u)).slice(0, 20),
      logs,
      hrefSample: hrefs.filter((h) => h.includes("frognal") || h.includes("south-hampstead")),
    });
    await page.close();
  }

  await browser.close();
  console.log(JSON.stringify(results, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

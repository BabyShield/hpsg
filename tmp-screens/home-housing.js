const { chromium } = require("playwright");
const path = require("path");

(async () => {
  const b = await chromium.launch();
  const desk = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await desk.newPage();
  await p.goto("http://localhost:3000/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await p.waitForTimeout(700);
  await p.locator("h2", { hasText: "Conversions, mansion flats" }).scrollIntoViewIfNeeded();
  await p.evaluate(() => window.scrollBy(0, 420));
  await p.waitForTimeout(250);
  await p.screenshot({ path: path.join(__dirname, "home-v-housing-cards.png") });

  const m = await b.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const mp = await m.newPage();
  await mp.goto("http://localhost:3000/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await mp.waitForTimeout(700);
  await mp.locator("text=Rear-return galley").scrollIntoViewIfNeeded();
  await mp.waitForTimeout(250);
  await mp.screenshot({ path: path.join(__dirname, "home-v-mob-housing-card.png") });

  await p.locator("h3", { hasText: "Kitchen renovation" }).first().scrollIntoViewIfNeeded();
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(__dirname, "home-v-service-cards.png") });

  await b.close();
  console.log("ok");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

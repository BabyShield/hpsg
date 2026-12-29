const { chromium } = require("playwright");
const path = require("path");

const out = path.join(__dirname);

(async () => {
  const b = await chromium.launch();
  const desk = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const mob = await b.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });

  const p = await desk.newPage();
  const logs = [];
  p.on("console", (m) => {
    if (m.type() === "error" || /same key/i.test(m.text())) logs.push(m.text());
  });
  await p.goto("http://localhost:3000/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await p.waitForTimeout(800);

  const h1 = await p.locator("h1").innerText();
  const h2s = await p.locator("h2").allInnerTexts();
  const overlay = await p.locator("text=1 Issue").count();
  const tbc = await p.locator("text=[TBC").count();
  const verify = await p.locator("text=[VERIFY").count();

  await p.screenshot({ path: path.join(out, "home-v-hero.png"), fullPage: false });
  await p.locator("h2", { hasText: "Conversions, mansion flats" }).scrollIntoViewIfNeeded();
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(out, "home-v-housing.png") });
  await p.locator("h2", { hasText: "One visit" }).scrollIntoViewIfNeeded();
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(out, "home-v-method.png") });
  await p.locator("h2", { hasText: "Four services" }).scrollIntoViewIfNeeded();
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(out, "home-v-services.png") });
  await p.locator("h2", { hasText: "North West London neighbourhoods" }).scrollIntoViewIfNeeded();
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(out, "home-v-areas.png") });
  await p.locator("h2", { hasText: "Why HPSG" }).scrollIntoViewIfNeeded();
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(out, "home-v-why.png") });
  await p.locator("h2", { hasText: "Typical rooms" }).scrollIntoViewIfNeeded();
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(out, "home-v-rooms.png") });
  await p.locator("h2", { hasText: "Questions before a visit" }).scrollIntoViewIfNeeded();
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(out, "home-v-faq.png") });
  await p.locator("h2", { hasText: "Request a quote" }).scrollIntoViewIfNeeded();
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(out, "home-v-cta.png") });

  await p.getByRole("link", { name: "Kitchen renovation in Hampstead" }).first().click();
  await p.waitForTimeout(600);
  const kitchenH1 = await p.locator("h1").innerText();
  await p.goto("http://localhost:3000/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await p.waitForTimeout(400);
  await p.getByRole("link", { name: "Light refurbishment in West Hampstead" }).first().click();
  await p.waitForTimeout(600);
  const refurbH1 = await p.locator("h1").innerText();

  const m = await mob.newPage();
  await m.goto("http://localhost:3000/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await m.waitForTimeout(800);
  await m.screenshot({ path: path.join(out, "home-v-mob-hero.png") });
  await m.locator("h2", { hasText: "Conversions, mansion flats" }).scrollIntoViewIfNeeded();
  await m.waitForTimeout(200);
  await m.screenshot({ path: path.join(out, "home-v-mob-housing.png") });
  await m.locator("h2", { hasText: "Four services" }).scrollIntoViewIfNeeded();
  await m.waitForTimeout(200);
  await m.screenshot({ path: path.join(out, "home-v-mob-services.png") });
  await m.locator("h2", { hasText: "Why HPSG" }).scrollIntoViewIfNeeded();
  await m.waitForTimeout(200);
  await m.screenshot({ path: path.join(out, "home-v-mob-why.png") });
  await m.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await m.waitForTimeout(200);
  await m.screenshot({ path: path.join(out, "home-v-mob-end.png") });

  await b.close();
  console.log(
    JSON.stringify(
      { h1, h2s, overlay, tbc, verify, logs, kitchenH1, refurbH1 },
      null,
      2,
    ),
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

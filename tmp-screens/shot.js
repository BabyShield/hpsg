const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const desk = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await desk.newPage();
  await p.goto("http://localhost:3000/", { waitUntil: "networkidle", timeout: 60000 });
  await p.waitForTimeout(500);
  await p.screenshot({ path: "tmp-screens/home-desk.png" });
  await p.locator("footer").scrollIntoViewIfNeeded();
  await p.waitForTimeout(300);
  await p.screenshot({ path: "tmp-screens/home-footer-desk.png" });
  await p.locator("h2", { hasText: "North West London neighbourhoods" }).scrollIntoViewIfNeeded();
  await p.waitForTimeout(300);
  await p.screenshot({ path: "tmp-screens/home-areas-desk.png" });
  await p.goto("http://localhost:3000/kitchen-renovation/hampstead/", { waitUntil: "networkidle" });
  await p.locator("h2", { hasText: "Ten facts about Hampstead" }).scrollIntoViewIfNeeded();
  await p.waitForTimeout(300);
  await p.screenshot({ path: "tmp-screens/combo-facts-desk.png" });
  await p.goto("http://localhost:3000/contact/", { waitUntil: "networkidle" });
  await p.getByLabel("Name").fill("Ross");
  await p.getByLabel("Email").fill("ross@example.com");
  await p.getByLabel("Phone").fill("020 7101 3168");
  await p.selectOption('select[name="area"]', "hampstead");
  await p.selectOption('select[name="service"]', "kitchen-renovation");
  await p.getByLabel("Message").fill("Kitchen in a conversion flat.");
  await p.screenshot({ path: "tmp-screens/contact-filled-desk.png" });
  await p.locator("summary", { hasText: "Areas" }).click();
  await p.waitForTimeout(200);
  await p.screenshot({ path: "tmp-screens/areas-dropdown-desk.png" });

  const mob = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const m = await mob.newPage();
  await m.goto("http://localhost:3000/", { waitUntil: "networkidle", timeout: 60000 });
  await m.waitForTimeout(400);
  await m.screenshot({ path: "tmp-screens/home-mob.png" });
  await m.getByRole("button", { name: "Menu" }).click();
  await m.waitForTimeout(250);
  await m.screenshot({ path: "tmp-screens/nav-mob.png" });
  await m.locator("#mobile-navigation").getByRole("link", { name: "Kitchen Renovation" }).click();
  await m.waitForTimeout(800);
  await m.screenshot({ path: "tmp-screens/kitchen-from-nav-mob.png" });

  await browser.close();
  console.log("ok");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

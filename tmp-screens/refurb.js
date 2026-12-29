const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const desk = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await desk.newPage();
  const issues = [];
  p.on("console", (msg) => {
    if (msg.type() === "error" || /same key/i.test(msg.text())) issues.push(msg.text());
  });
  p.on("pageerror", (err) => issues.push(String(err)));

  await p.goto("http://localhost:3000/light-refurbishment/", { waitUntil: "networkidle", timeout: 60000 });
  await p.waitForTimeout(600);
  await p.screenshot({ path: "tmp-screens/refurb2-hero.png" });

  const overlay = await p.locator("text=1 Issue").count();
  const h1 = await p.locator("h1").innerText();
  const rooms = await p.locator("h2", { hasText: "Typical programmes we take on" }).count();
  const bathroomTile = await p.locator("h3", { hasText: "Bathroom in the programme" }).count();
  const floorsTile = await p.locator("h3", { hasText: "Floors, joinery and decoration" }).count();
  const kitchenLink = await p.getByRole("link", { name: "Kitchen renovation in North West London" }).count();
  const bathLink = await p.getByRole("link", { name: "Bathroom renovation in North West London" }).count();
  const paintLink = await p.getByRole("link", { name: "Painting and decorating in North West London" }).count();
  const licenceH2 = await p.locator("h2", { hasText: "Licence, sequence and the envelope" }).count();
  const faqH2 = await p.locator("h2", { hasText: "Light refurbishment questions" }).count();
  const costButtons = await p.getByRole("button", { name: "What does light refurbishment in North West London cost?" }).count();
  const rentalFaq = await p.getByRole("button", { name: "Do you take empty rental flats between tenancies?" }).count();
  const bedroomImg = await p.locator('img[src*="refurb-bedroom"]').count();
  const bathImg = await p.locator('img[src*="bathroom-renovation"]').count();

  await p.locator("h2", { hasText: "Typical programmes we take on" }).scrollIntoViewIfNeeded();
  await p.waitForTimeout(300);
  await p.screenshot({ path: "tmp-screens/refurb2-rooms.png" });

  await p.locator("h3", { hasText: "Bathroom in the programme" }).scrollIntoViewIfNeeded();
  await p.waitForTimeout(300);
  await p.screenshot({ path: "tmp-screens/refurb2-trades.png" });

  await p.locator("h2", { hasText: "Light refurbishment by housing type" }).scrollIntoViewIfNeeded();
  await p.waitForTimeout(300);
  await p.screenshot({ path: "tmp-screens/refurb2-housing.png" });

  await p.locator("h2", { hasText: "Light refurbishment questions" }).scrollIntoViewIfNeeded();
  await p.waitForTimeout(300);
  await p.screenshot({ path: "tmp-screens/refurb2-faq.png" });

  await p.locator("h2", { hasText: "Request a quote" }).scrollIntoViewIfNeeded();
  await p.waitForTimeout(300);
  await p.screenshot({ path: "tmp-screens/refurb2-cta.png" });

  const mob = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const m = await mob.newPage();
  await m.goto("http://localhost:3000/light-refurbishment/", { waitUntil: "networkidle", timeout: 60000 });
  await m.waitForTimeout(400);
  await m.screenshot({ path: "tmp-screens/refurb2-mob.png" });
  await m.locator("h2", { hasText: "Typical programmes we take on" }).scrollIntoViewIfNeeded();
  await m.waitForTimeout(300);
  await m.screenshot({ path: "tmp-screens/refurb2-rooms-mob.png" });

  await browser.close();
  console.log(
    JSON.stringify(
      {
        h1,
        overlay,
        rooms,
        bathroomTile,
        floorsTile,
        kitchenLink,
        bathLink,
        paintLink,
        licenceH2,
        faqH2,
        costButtons,
        rentalFaq,
        bedroomImg,
        bathImg,
        issues,
      },
      null,
      2,
    ),
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

const { chromium } = require("playwright");

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext();
  const paths = [
    "/kitchen-renovation/hampstead/",
    "/bathroom-renovation/maida-vale/",
    "/painting-decorating/highgate/",
    "/light-refurbishment/west-hampstead/",
    "/areas/st-johns-wood/",
  ];
  const out = [];
  for (const path of paths) {
    const p = await c.newPage();
    const logs = [];
    p.on("console", (m) => {
      if (m.type() === "error" || /same key/i.test(m.text())) logs.push(m.text());
    });
    const res = await p.goto(`http://localhost:3000${path}`, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });
    await p.waitForTimeout(400);
    const h2s = (await p.locator("h2").allInnerTexts()).slice(0, 7);
    const includes = await p.locator("text=that usually means").count();
    const process = await p.locator("text=that order has to absorb").count();
    const council = await p.getByRole("button", { name: /Which council covers/i }).count();
    const xdef = await p.locator('link[hreflang="x-default"]').count();
    out.push({
      path,
      status: res.status(),
      title: await p.title(),
      h2s,
      includes,
      process,
      council,
      xdef,
      overlay: await p.locator("text=1 Issue").count(),
      logs,
    });
    await p.close();
  }
  const s = await c.newPage();
  const r = await s.goto("http://localhost:3000/sitemap.xml", { waitUntil: "domcontentloaded" });
  const xml = await s.content();
  out.push({
    path: "/sitemap.xml",
    status: r.status(),
    imageLoc: xml.includes("image:loc"),
    kitchenHampstead: xml.includes("/kitchen-renovation/hampstead/"),
  });
  await b.close();
  console.log(JSON.stringify(out, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

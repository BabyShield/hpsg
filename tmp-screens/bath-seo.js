const { chromium } = require("playwright");

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext();
  const paths = [
    "/bathroom-renovation/hampstead/",
    "/bathroom-renovation/west-hampstead/",
    "/bathroom-renovation/st-johns-wood/",
    "/bathroom-renovation/maida-vale/",
    "/bathroom-renovation/highgate/",
    "/bathroom-renovation/hampstead-garden-suburb/",
    "/bathroom-renovation/kilburn/",
  ];
  const out = [];
  for (const path of paths) {
    const p = await c.newPage();
    const logs = [];
    p.on("console", (m) => {
      if (m.type() === "error" || /same key/i.test(m.text())) logs.push(m.text());
    });
    await p.goto(`http://localhost:3000${path}`, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });
    await p.waitForTimeout(350);
    const faqs = await p.locator("h3 button").allInnerTexts();
    const tank = faqs.filter((q) => /tank/i.test(q));
    const wet = faqs.filter((q) => /wet room/i.test(q));
    const howLong = faqs.filter((q) => /how long/i.test(q));
    const dup = faqs.filter((q, i) => faqs.indexOf(q) !== i);
    out.push({
      path,
      title: await p.title(),
      h1: await p.locator("h1").innerText(),
      roomsH2: (await p.locator("h2").allInnerTexts())[0],
      tank,
      wet,
      howLong,
      faqCount: faqs.length,
      dup,
      overlay: await p.locator("text=1 Issue").count(),
      tbc: await p.locator("text=[TBC").count(),
      logs,
    });
    await p.close();
  }
  await b.close();
  console.log(JSON.stringify(out, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

const { chromium } = require("playwright");

const areas = [
  "hampstead",
  "west-hampstead",
  "belsize-park",
  "st-johns-wood",
  "maida-vale",
  "swiss-cottage",
  "primrose-hill",
  "highgate",
  "golders-green",
  "queens-park",
  "muswell-hill",
  "crouch-end",
  "kentish-town",
  "kilburn",
  "hampstead-garden-suburb",
];

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext();
  const out = [];
  const titles = [];

  const hub = await c.newPage();
  const hubLogs = [];
  hub.on("console", (m) => {
    if (m.type() === "error" || /same key/i.test(m.text())) hubLogs.push(m.text());
  });
  await hub.goto("http://localhost:3000/kitchen-renovation/", {
    waitUntil: "domcontentloaded",
    timeout: 60000,
  });
  await hub.waitForTimeout(400);
  const hubFaqs = await hub.locator("h3 button").allInnerTexts();
  const hubLinks = await hub.$$eval('a[href^="/kitchen-renovation/"]', (els) =>
    els.map((el) => el.getAttribute("href")).filter(Boolean),
  );
  out.push({
    path: "/kitchen-renovation/",
    title: await hub.title(),
    h1: await hub.locator("h1").innerText(),
    faqCount: hubFaqs.length,
    dup: hubFaqs.filter((q, i) => hubFaqs.indexOf(q) !== i),
    extract: hubFaqs.filter((q) => /extract/i.test(q)),
    howLong: hubFaqs.filter((q) => /how long/i.test(q)),
    overlay: await hub.locator("text=1 Issue").count(),
    tbc: await hub.locator("text=[TBC").count(),
    verify: await hub.locator("text=[VERIFY").count(),
    comboLinks: [...new Set(hubLinks)].sort(),
    logs: hubLogs,
  });
  await hub.close();

  for (const slug of areas) {
    const path = `/kitchen-renovation/${slug}/`;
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
    const h2s = await p.locator("h2").allInnerTexts();
    const title = await p.title();
    titles.push(title);
    const jsonld = await p.locator('script[type="application/ld+json"]').allInnerTexts();
    const joined = jsonld.join("\n");
    out.push({
      path,
      title,
      h1: await p.locator("h1").innerText(),
      roomsH2: h2s.find((h) => /galleys, chimney breasts/i.test(h)) || h2s[0],
      questionsH2: h2s.find((h) => /questions/i.test(h)),
      howLong: faqs.filter((q) => /how long/i.test(q)),
      extract: faqs.filter((q) => /extract/i.test(q)),
      island: faqs.filter((q) => /island/i.test(q)),
      chimney: faqs.filter((q) => /chimney/i.test(q)),
      fit: faqs.filter((q) => /fit kitchens/i.test(q)),
      faqCount: faqs.length,
      dup: faqs.filter((q, i) => faqs.indexOf(q) !== i),
      overlay: await p.locator("text=1 Issue").count(),
      tbc: await p.locator("text=[TBC").count(),
      verify: await p.locator("text=[VERIFY").count(),
      hasFaqSchema: /FAQPage/.test(joined),
      hasServiceSchema: /"@type":"Service"/.test(joined),
      logs,
    });
    await p.close();
  }

  const titleDup = titles.filter((t, i) => titles.indexOf(t) !== i);
  await b.close();
  console.log(JSON.stringify({ titleDup, pages: out }, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

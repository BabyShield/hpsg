const { chromium } = require("playwright");

const hubs = [
  "/kitchen-renovation/",
  "/bathroom-renovation/",
  "/painting-decorating/",
  "/light-refurbishment/",
];

const combos = [
  "/kitchen-renovation/hampstead/",
  "/bathroom-renovation/hampstead/",
  "/painting-decorating/hampstead/",
  "/light-refurbishment/hampstead/",
  "/kitchen-renovation/st-johns-wood/",
  "/bathroom-renovation/maida-vale/",
  "/painting-decorating/highgate/",
  "/light-refurbishment/hampstead-garden-suburb/",
  "/kitchen-renovation/kilburn/",
  "/bathroom-renovation/crouch-end/",
];

function factsFrom(page) {
  return page.locator("section").filter({ has: page.locator("h2", { hasText: /facts/i }) }).locator("ol li p").allInnerTexts();
}

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext();
  const out = [];

  for (const path of [...hubs, ...combos]) {
    const p = await c.newPage();
    const logs = [];
    p.on("console", (m) => {
      if (m.type() === "error" || /same key/i.test(m.text())) logs.push(m.text());
    });
    await p.goto(`http://localhost:3000${path}`, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });
    await p.waitForTimeout(400);
    const facts = await factsFrom(p);
    const dup = facts.filter((f, i) => facts.indexOf(f) !== i);
    out.push({
      path,
      title: await p.title(),
      h1: await p.locator("h1").innerText(),
      factCount: facts.length,
      factHead: facts[0],
      dup,
      overlay: await p.locator("text=1 Issue").count(),
      tbc: await p.locator("text=[TBC").count(),
      verify: await p.locator("text=[VERIFY").count(),
      logs,
    });
    await p.close();
  }

  const kitchenH = out.find((x) => x.path === "/kitchen-renovation/hampstead/");
  const bathH = out.find((x) => x.path === "/bathroom-renovation/hampstead/");
  const p = await c.newPage();
  await p.goto("http://localhost:3000/kitchen-renovation/hampstead/", {
    waitUntil: "domcontentloaded",
    timeout: 60000,
  });
  const kitFacts = await factsFrom(p);
  await p.close();
  const p2 = await c.newPage();
  await p2.goto("http://localhost:3000/bathroom-renovation/hampstead/", {
    waitUntil: "domcontentloaded",
    timeout: 60000,
  });
  const bathFacts = await factsFrom(p2);
  await p2.close();

  const shared = kitFacts.filter((f) => bathFacts.includes(f));

  await b.close();
  console.log(JSON.stringify({ pages: out, hampsteadSharedFacts: shared.length, shared }, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

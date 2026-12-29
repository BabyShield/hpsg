const urls = [
  "http://localhost:3002/kitchen-renovation/hampstead/",
  "http://localhost:3002/kitchen-renovation/hampstead-garden-suburb/",
  "http://localhost:3002/painting-decorating/hampstead/",
  "http://localhost:3002/bathroom-renovation/maida-vale/",
];

for (const url of urls) {
  const html = await (await fetch(url)).text();
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const geo = html.match(/geo.placename" content="([^"]+)/)?.[1];
  const faq = html.includes('"@type":"FAQPage"') || html.includes('"@type": "FAQPage"');
  console.log(title, "|", geo, "| faq", faq);
}

const hub = await (await fetch("http://localhost:3002/kitchen-renovation/")).text();
const scripts = [...hub.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(
  (match) => JSON.parse(match[1]),
);
const svc = scripts.find((item) => item["@type"] === "Service");
const faq = scripts.find((item) => item["@type"] === "FAQPage");
const how = scripts.find((item) => item["@type"] === "HowTo");
const page = scripts.find((item) => item["@type"] === "WebPage");
console.log({
  catalog: svc.hasOfferCatalog?.itemListElement?.length,
  related: svc.isRelatedTo?.length,
  channel: Boolean(svc.availableChannel),
  id: svc["@id"],
  faqs: faq.mainEntity.length,
  howToSteps: how.step.length,
  mainEntity: page.mainEntity,
  significant: page.significantLink,
});

const combo = await (await fetch("http://localhost:3002/kitchen-renovation/hampstead/")).text();
const comboScripts = [...combo.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(
  (match) => JSON.parse(match[1]),
);
const comboFaq = comboScripts.find((item) => item["@type"] === "FAQPage");
console.log("combo faqs", comboFaq.mainEntity.length, comboFaq.mainEntity.slice(0, 4).map((q) => q.name));

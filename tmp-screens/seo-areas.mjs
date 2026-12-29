const base = "http://localhost:3004";
const slugs = [
  "hampstead",
  "st-johns-wood",
  "west-hampstead",
  "hampstead-garden-suburb",
  "archway",
  "frognal",
];

function pick(html, re) {
  return html.match(re)?.[1] ?? "";
}

async function inspect(path) {
  const res = await fetch(`${base}${path}`);
  const html = await res.text();
  const types = [...html.matchAll(/"@type":"([^"]+)"/g)].map((m) => m[1]);
  return {
    status: res.status,
    title: pick(html, /<title>([^<]*)<\/title>/),
    canonical: pick(html, /rel="canonical" href="([^"]+)"/),
    robots: pick(html, /name="robots" content="([^"]+)"/),
    faq: types.includes("FAQPage"),
    how: types.includes("HowTo"),
    service: types.includes("Service"),
    toc: html.includes("On this page"),
    questions: html.includes('id="questions"'),
    keywords: pick(html, /name="keywords" content="([^"]+)"/).slice(0, 80),
  };
}

console.log(JSON.stringify(await inspect("/areas/"), null, 2));
for (const slug of slugs) {
  console.log(JSON.stringify({ slug, ...(await inspect(`/areas/${slug}/`)) }));
}

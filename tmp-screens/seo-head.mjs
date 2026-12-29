const base = "http://localhost:3003";

function pick(html, re) {
  const match = html.match(re);
  return match ? match[1] : "";
}

async function inspect(path) {
  const res = await fetch(`${base}${path}`);
  const html = await res.text();
  const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((match) => {
      try {
        return JSON.parse(match[1]);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
  const crumbs = scripts.filter((item) => item["@type"] === "BreadcrumbList");
  return {
    status: res.status,
    title: pick(html, /<title>([^<]*)<\/title>/),
    canonical: pick(html, /rel="canonical" href="([^"]+)"/),
    hreflang: pick(html, /hreflang="en-GB" href="([^"]+)"/),
    robots: pick(html, /name="robots" content="([^"]+)"/),
    og: pick(html, /property="og:url" content="([^"]+)"/),
    crumbNames: crumbs[0]?.itemListElement?.map((item) => item.name) ?? [],
    crumbId: crumbs[0]?.["@id"] ?? "",
    aria: html.includes('aria-current="page"'),
    webpageBreadcrumb: scripts.some((item) => item["@type"] === "WebPage" && item.breadcrumb),
  };
}

const robots = await (await fetch(`${base}/robots.txt`)).text();
console.log("ROBOTS\n" + robots);
const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
console.log("sitemap privacy", sitemap.includes("/privacy/"));
console.log("sitemap kitchen", sitemap.includes("https://hpsg.co.uk/kitchen-renovation/"));
console.log("sitemap lastmod", sitemap.match(/<lastmod>([^<]+)/)?.[1]);

const paths = [
  "/",
  "/kitchen-renovation/",
  "/kitchen-renovation/hampstead/",
  "/bathroom-renovation/",
  "/bathroom-renovation/st-johns-wood/",
  "/painting-decorating/",
  "/light-refurbishment/",
  "/light-refurbishment/maida-vale/",
  "/areas/hampstead/",
  "/privacy/",
  "/contact/",
  "/guides/",
];

for (const path of paths) {
  console.log(JSON.stringify({ path, ...(await inspect(path)) }));
}

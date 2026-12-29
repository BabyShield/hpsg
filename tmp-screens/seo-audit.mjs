const base = "http://localhost:3002";
const services = [
  "kitchen-renovation",
  "bathroom-renovation",
  "painting-decorating",
  "light-refurbishment",
];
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
const paths = [
  ...services.map((slug) => `/${slug}/`),
  ...services.flatMap((slug) => areas.map((area) => `/${slug}/${area}/`)),
];

function jsonLdTypes(html) {
  const out = [];
  const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  let match;
  while ((match = re.exec(html))) {
    try {
      const data = JSON.parse(match[1].replace(/\\u003c/g, "<"));
      const type = data["@type"];
      out.push(Array.isArray(type) ? type.join(",") : type);
    } catch {
      out.push("PARSE_ERROR");
    }
  }
  return out;
}

function meta(html, name) {
  const named = html.match(new RegExp(`<meta name="${name}" content="([^"]*)"`, "i"));
  const property = html.match(new RegExp(`<meta property="${name}" content="([^"]*)"`, "i"));
  return named?.[1] || property?.[1] || "";
}

const problems = [];
const hubs = [];

for (const path of paths) {
  const res = await fetch(`${base}${path}`);
  const html = await res.text();
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] || "";
  const desc = meta(html, "description");
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] || "";
  const ld = jsonLdTypes(html);
  const visible = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ");
  const flags = [];
  if (res.status !== 200) flags.push(`status ${res.status}`);
  if (!title) flags.push("no title");
  if (title.length > 65) flags.push(`title ${title.length}`);
  if (!desc) flags.push("no description");
  if (desc.length > 170) flags.push(`desc ${desc.length}`);
  if (!canonical.includes(`hpsg.co.uk${path}`)) flags.push(`canonical ${canonical}`);
  if (!ld.includes("FAQPage")) flags.push("no FAQPage");
  if (!ld.includes("HowTo")) flags.push("no HowTo");
  if (!ld.includes("Service")) flags.push("no Service");
  if (!ld.includes("WebPage")) flags.push("no WebPage");
  if (!html.includes("On this page")) flags.push("no TOC");
  if (!html.includes('id="questions"')) flags.push("no #questions");
  if (!html.includes('id="process"')) flags.push("no #process");
  if (!html.includes("#service")) flags.push("no #service id");
  if (/\[TBC[:\]]|\[VERIFY|\[INSURANCE_TBC\]/.test(visible)) flags.push("draft token");
  if (/aggregateRating|"@type"\s*:\s*"Review"/.test(html)) flags.push("review schema");
  if (flags.length) problems.push(`${path} :: ${flags.join("; ")}`);
  if (services.includes(path.slice(1, -1))) {
    hubs.push({
      path,
      title,
      titleLen: title.length,
      descLen: desc.length,
      desc,
      ld,
      keywords: meta(html, "keywords"),
    });
  }
}

console.log(`PAGES ${paths.length}`);
console.log("HUBS");
for (const hub of hubs) console.log(JSON.stringify(hub, null, 2));
console.log(`PROBLEMS ${problems.length}`);
for (const problem of problems) console.log(problem);
process.exit(problems.length > 0 ? 1 : 0);

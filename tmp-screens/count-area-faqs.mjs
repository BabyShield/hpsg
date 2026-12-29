import fs from "node:fs";
const text = fs.readFileSync("src/data/area-detail.ts", "utf8");
const keys = [...text.matchAll(/^  "([a-z0-9-]+)": \{/gm)].map((m) => m[1]);
console.log("areas", keys.length);
for (const key of keys) {
  const start = text.indexOf(`  "${key}": {`);
  const next = keys[keys.indexOf(key) + 1];
  const end = next ? text.indexOf(`  "${next}": {`) : text.length;
  const chunk = text.slice(start, end);
  const count = (chunk.match(/^\s+q: /gm) || []).length;
  if (count < 6) console.log("SHORT", key, count);
  else process.stdout.write(".");
}
console.log("\nchecked");

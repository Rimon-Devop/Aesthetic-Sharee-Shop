// Scans public/media and writes lib/media-index.json: { section: [slug, ...] }.
// Run after adding or removing photos: node scripts/gen-media-index.mjs
import fs from "node:fs";
import path from "node:path";

const root = path.join(process.cwd(), "public", "media");
const index = {};
for (const section of fs.readdirSync(root).sort()) {
  const dir = path.join(root, section);
  if (!fs.statSync(dir).isDirectory()) continue;
  index[section] = fs
    .readdirSync(dir)
    .filter((f) => /\.(webp|mp4)$/.test(f) && !f.endsWith("-poster.webp"))
    .map((f) => f.replace(/\.(webp|mp4)$/, ""))
    .sort();
}
fs.writeFileSync(path.join(process.cwd(), "lib", "media-index.json"), JSON.stringify(index, null, 2) + "\n");
console.log(Object.entries(index).map(([k, v]) => `${k}: ${v.length}`).join(", "));

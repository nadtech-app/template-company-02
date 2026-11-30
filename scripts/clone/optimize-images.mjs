// Usage: node scripts/clone/optimize-images.mjs
// Deletes unreferenced images, merges byte-identical duplicates, and caps width at 1920px (WebP q80).
import { readdir, readFile, writeFile, unlink, rename } from "node:fs/promises";
import { createHash } from "node:crypto";
import sharp from "sharp";

const DIR = "public/images";
const refFiles = ["src/data/chrome.json", "public/site/site.css", ...(await readdir("src/data/pages")).map((f) => `src/data/pages/${f}`)];
const texts = new Map();
for (const f of refFiles) texts.set(f, await readFile(f, "utf8"));
const all = [...texts.values()].join("\n");

let removed = 0, merged = 0, resized = 0;
const byHash = new Map();
const rewrite = new Map();
for (const name of (await readdir(DIR)).sort()) {
  const p = `${DIR}/${name}`;
  if (!all.includes(`/images/${name}`)) { await unlink(p); removed++; continue; }
  const hash = createHash("md5").update(await readFile(p)).digest("hex");
  const keep = byHash.get(hash);
  if (keep) { rewrite.set(`/images/${name}`, `/images/${keep}`); await unlink(p); merged++; continue; }
  byHash.set(hash, name);
  const { width } = await sharp(p).metadata();
  if (width > 1920) {
    await sharp(p).resize({ width: 1920 }).webp({ quality: 80 }).toFile(`${p}.tmp`);
    await rename(`${p}.tmp`, p);
    resized++;
  }
}
for (const [f, t] of texts) {
  let out = t;
  for (const [from, to] of rewrite) out = out.replaceAll(from, to);
  if (out !== t) await writeFile(f, out);
}
console.log({ removed, merged, resized, kept: byHash.size });

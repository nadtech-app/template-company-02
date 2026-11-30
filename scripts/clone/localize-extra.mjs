// Usage: node scripts/clone/localize-extra.mjs <data-dir>...  (run before extract writes site.css to public/)
// Downloads remaining same-origin assets the image script skips: fonts -> public/site/fonts,
// SVG images -> rasterized WebP q80 in public/images. Unreachable ones are replaced with "".
import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const origin = process.env.SOURCE_ORIGIN;
if (!origin) throw new Error("Set SOURCE_ORIGIN to the origin of the imported pages.");
const escapedOrigin = origin.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const RE = new RegExp(String.raw`${escapedOrigin}\/wp-[^"'\s)<>\\]+?\.(woff2?|ttf|eot|otf|svg)(?:[?#][^"'\s)<>\\]*)?(?=["'\s)<>\\])`, "gi");
await mkdir("public/site/fonts", { recursive: true });
await mkdir("public/images", { recursive: true });
const files = [];
for (const d of process.argv.slice(2)) for (const f of await readdir(d)) if (f.endsWith(".json")) files.push(path.join(d, f));
const urls = new Set();
for (const f of files) for (const u of (await readFile(f, "utf8")).match(RE) ?? []) urls.add(u);

const map = new Map();
for (const url of urls) {
  const clean = url.replace(/[?#].*/, "");
  const ext = path.extname(clean).slice(1).toLowerCase();
  const base = clean.replace(/^https:\/\/[^/]+\//, "").replace(/[^a-z0-9.]+/gi, "-").replace(/\.[^.]+$/, "").toLowerCase();
  let local = "";
  try {
    const res = await fetch(clean, { headers: { "User-Agent": "Mozilla/5.0" } });
    if (!res.ok) throw new Error(res.status);
    const buf = Buffer.from(await res.arrayBuffer());
    if (ext === "svg") {
      local = `/images/${base}.webp`;
      await sharp(buf, { density: 144 }).webp({ quality: 80 }).toFile(`public${local}`);
    } else {
      local = `/site/fonts/${base}.${ext}${url.slice(clean.length)}`;
      await writeFile(`public/site/fonts/${base}.${ext}`, buf);
    }
  } catch (e) { console.warn("skip", url, e.message); }
  map.set(url, local);
}
for (const f of files) {
  const src = await readFile(f, "utf8");
  const out = src.replace(RE, (u) => map.get(u) ?? u);
  if (out !== src) await writeFile(f, out);
}
console.log(map.size, "assets");

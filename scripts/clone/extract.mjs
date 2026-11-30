// Usage: node scripts/clone/extract.mjs <raw-html-dir>
// Turns crawled WordPress pages into src/data/pages/*.json (main content per page) and
// src/data/chrome.json (header/footer per language), and downloads the site CSS to public/site/.
import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

// shortcut: keeps only the Vietnamese site (en/zh dropped on request); see git history to restore.
const ORIGIN = process.env.SOURCE_ORIGIN;
if (!ORIGIN) throw new Error("Set SOURCE_ORIGIN to the origin of the imported pages.");
const creditHost = process.env.SOURCE_CREDIT_HOST ?? new URL(ORIGIN).hostname.split(".").slice(-2).join(".");
const creditHostPattern = creditHost.replaceAll(".", "\\.");
const raw = process.argv[2];
// Detect the upstream asset mount from the captured homepage.
const sampleHtml = await readFile(path.join(raw, "index.html"), "utf8").catch((error) => {
  if (error.code === "ENOENT") return "";
  throw error;
});
const contentRoot = sampleHtml.match(/(\/[a-z0-9-]+)\/(?:uploads|plugins|themes)\//i)?.[1] ?? "/content";

const NAD = { phone: "0859 571 638", tel: "tel:0859571638", email: "nad.duyna@gmail.com", fb: "https://www.facebook.com/Saccapabha", zalo: "https://zalo.me/0859571638", web: "https://nadtech.app/" };

const between = (s, start, end) => {
  const i = s.indexOf(start);
  if (i < 0) return "";
  const j = s.indexOf(end, i);
  return s.slice(i, j < 0 ? undefined : j + end.length);
};

function clean(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<noscript>([\s\S]*?)<\/noscript>/gi, "")
    // lazy-load: promote real sources, drop placeholders
    .replace(/\s(?:src|srcset|sizes)=("[^"]*"|'[^']*')(?=[^>]*\sdata-(?:lazy-)?src=)/gi, "")
    .replace(/\sdata-(?:lazy-)?src=/gi, " src=")
    .replace(/\sdata-(?:lazy-)?srcset=/gi, " srcset=")
    .replace(/\s(?:srcset|sizes)=("[^"]*"|'[^']*')/gi, "")
    .replace(/\sdata-bg=("|')([^"']+)\1/gi, ' style="background-image:url($2)"')
    // absolute asset urls so localize-images can find them; relative page links
    .replace(new RegExp(String.raw`(["'(])(${contentRoot}|/wp-includes)/`, "g"), `$1${ORIGIN}$2/`)
    .replace(new RegExp(`href=(["'])${ORIGIN.replace(/\./g, "\\.")}`, "g"), "href=$1")
    // contact info -> NAD
    .replace(/tel:[0-9+.\s]+/g, NAD.tel)
    .replace(/mailto:[^"']+/g, `mailto:${NAD.email}`)
    .replace(/0981[.\s]?427[.\s]?229/g, NAD.phone)
    .replace(new RegExp(String.raw`hello@${creditHostPattern}`, "g"), NAD.email)
    .replace(/108 Trần Đình Xu, Cầu Ông Lãnh, Hồ Chí Minh/g, "NAD Technologies — nadtech.app")
    .replace(/https?:\/\/(www\.)?facebook\.com\/[^"']*/g, NAD.fb)
    .replace(/https?:\/\/(www\.)?youtube\.com\/[^"']*/g, NAD.web)
    .replace(/https?:\/\/(www\.)?(linkedin\.com|zalo\.me)\/[^"']*/g, NAD.zalo)
    .replace(new RegExp(String.raw`https?:\/\/${creditHostPattern}\/?`, "g"), NAD.web)
    .replace(/NAD/g, "NAD");
}

const files = (await readdir(raw)).filter((f) => f.endsWith(".html"));
await mkdir("src/data/pages", { recursive: true });
const chrome = {};
const routes = [];
let cssHrefs = new Set();
let inlineCss = "";
for (const f of files) {
  const html = await readFile(path.join(raw, f), "utf8");
  const route = f === "index.html" ? "" : f.replace(/\.html$/, "").replaceAll("__", "/");
  const lang = /^(en|zh)(\/|$)/.exec(route)?.[1] ?? "vi";
  const title = /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? "";
  const description = /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? "";
  const bodyClass = /<body class="([^"]*)"/.exec(html)?.[1] ?? "";
  const main = clean(between(html, '<main id="main"', "</main>"));
  if (!main) continue;
  if (!chrome[lang]) {
    chrome[lang] = { header: clean(between(html, '<header id="header"', "</header>")), footer: clean(between(html, '<footer id="footer"', "</footer>")) };
    for (const [, href] of html.matchAll(/<link rel='stylesheet' id='[^']*' href='([^']+)' type='text\/css' media='all' \/>/g)) cssHrefs.add(href);
    if (lang === "vi") inlineCss = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
  }
  routes.push(route);
  await writeFile(`src/data/pages/${route.replaceAll("/", "__") || "index"}.json`, JSON.stringify({ route, lang, title, description, bodyClass, main }));
}
await writeFile("src/data/chrome.json", JSON.stringify(chrome));
await writeFile("src/data/routes.json", JSON.stringify(routes.sort(), null, 1));

// CSS: fetch, absolutize relative url()s, concatenate into one local file
await mkdir("public/site", { recursive: true });
let css = "";
for (const href of [...cssHrefs]) {
  const abs = new URL(href, ORIGIN);
  const res = await fetch(abs, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) { console.warn("css skip", abs.href); continue; }
  const text = (await res.text()).replace(/@charset[^;]+;/g, "").replace(/url\((['"]?)(?!data:|https?:|#)([^'")]+)\1\)/g, (_, q, u) => `url(${q}${new URL(u, abs).href}${q})`);
  css += `/* ${abs.pathname} */\n${text}\n`;
}
css += "\n" + inlineCss.replace(new RegExp(String.raw`(["'(])(${contentRoot}|/wp-includes)/`, "g"), `$1${ORIGIN}$2/`);
await writeFile("public/site/site.css", css);
console.log(routes.length, "pages,", Object.keys(chrome), "chrome,", cssHrefs.size, "css files");

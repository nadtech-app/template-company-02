#!/usr/bin/env python3
"""Convert the backed-up WordPress snapshots into structured AIG page data."""
import html
import json
import re
from pathlib import Path

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
BACKUP = ROOT.parent / ".wp-dump-backup-2026-11-30" / ROOT.name / "src/data/pages"
BACKUP_CHROME = ROOT.parent / ".wp-dump-backup-2026-11-30" / ROOT.name / "src/data/chrome.json"
OUT = ROOT / "src/data"


def clean_body(node):
    if not node:
        return ""
    for bad in node.select("script, style, iframe, form, input, button, select, textarea, noscript, object, embed"):
        bad.decompose()
    for tag in [node, *node.find_all(True)]:
        attrs = {key: value for key, value in tag.attrs.items() if key in {"href", "src", "alt", "title", "colspan", "rowspan"}}
        if attrs.get("href", "").strip().lower().startswith(("javascript:", "data:")):
            attrs.pop("href")
        if attrs.get("src", "").strip().lower().startswith(("javascript:", "data:")):
            attrs.pop("src")
        tag.attrs = attrs
    return str(node)


def text(el):
    return html.unescape(el.get_text(" ", strip=True)) if el else ""


def image(el):
    if not el:
        return None
    src = el.get("data-src") or el.get("src") or ""
    if not src or src.startswith("data:"):
        return None
    return {"src": src, "alt": el.get("alt", "")}


def cards(soup):
    result, seen = [], set()
    for link in soup.select("a[href]"):
        img = link.select_one("img")
        href = link.get("href", "")
        pic = image(img)
        title = text(link) or (pic or {}).get("alt", "")
        if not pic or not href.startswith("/") or not title or href in seen:
            continue
        seen.add(href)
        result.append({"title": title, "href": href, "image": pic["src"], "alt": pic["alt"]})
    return result


def sections(soup):
    output = []
    for section in soup.select("main section"):
        if section.find_parent("section"):
            continue
        classes = section.get("class", [])
        if "breadcrumbs" in classes or "relate_post" in classes or "product_detail_3" in classes:
            continue
        heading = section.select_one("h1,h2,h3,h4")
        imgs, seen = [], set()
        for img in section.select("img"):
            pic = image(img)
            if pic and pic["src"] not in seen:
                seen.add(pic["src"])
                imgs.append(pic)
        paragraphs = [text(p) for p in section.select("p") if text(p)]
        items = [text(x) for x in section.select("h3,h4") if text(x) and x is not heading]
        output.append({"title": text(heading), "text": " ".join(paragraphs[:5]), "items": list(dict.fromkeys(items))[:24], "images": imgs[:12]})
    return output


pages = []
for path in sorted(BACKUP.glob("*.json")):
    raw = json.loads(path.read_text())
    route = raw.get("route", "")
    if not route and path.stem != "index":
        continue
    soup = BeautifulSoup(raw.get("main", ""), "html.parser")
    classes = raw.get("bodyClass", "")
    if "single-product" in classes:
        kind = "product"
        body = soup.select_one(".product_detail_2") or soup.select_one(".woocommerce-product-details__short-description")
        hero = image(soup.select_one(".product-gallery img"))
    elif "single-post" in classes:
        kind = "article"
        body = soup.select_one(".main_content_post")
        hero = image(soup.select_one(".banner_post img")) or image(soup.select_one(".main_content_post img"))
    elif any(x in classes for x in ("archive", "tax-", "product-category", "blog-archive")):
        kind = "listing"
        body, hero = None, image(soup.select_one(".banner_component img"))
    else:
        kind = "home" if route == "" else "page"
        body, hero = None, image(soup.select_one(".banner_wrap img"))
        if kind == "home":
            hero = image(soup.select_one(".banner_home img"))
    page = {
        "route": route,
        "title": html.unescape(re.sub(r"\s+-\s+AIG$", "", raw.get("title", ""))),
        "description": html.unescape(raw.get("description", "")),
        "kind": kind,
        "hero": hero,
        "sections": sections(soup),
        "cards": cards(soup),
    }
    if body:
        page["body"] = clean_body(body)
    if kind == "product":
        page["gallery"] = list(dict.fromkeys(x["src"] for x in (image(i) for i in soup.select(".product-gallery img")) if x))
    pages.append(page)

chrome = json.loads(BACKUP_CHROME.read_text())["vi"]
header = BeautifulSoup(chrome["header"], "html.parser")
footer = BeautifulSoup(chrome["footer"], "html.parser")
nav = []
for a in header.select(".header-nav-main a[href]"):
    label, href = text(a), a.get("href", "")
    if label and href.startswith("/") and not any(x["href"] == href for x in nav):
        nav.append({"label": label, "href": href})
contacts = []
for a in footer.select('a[href^="tel:"],a[href^="mailto:"]'):
    contacts.append({"label": text(a), "href": a.get("href")})
site = {
    "name": "Asia Ingredients Group",
    "logo": "/images/logo_aig.webp",
    "navigation": nav,
    "contacts": contacts,
    "footerText": "Tập đoàn Nguyên liệu Á Châu AIG",
}
(OUT / "pages.json").write_text(json.dumps(pages, ensure_ascii=False, indent=2) + "\n")
(OUT / "site.json").write_text(json.dumps(site, ensure_ascii=False, indent=2) + "\n")
(OUT / "routes.json").write_text(json.dumps([p["route"] for p in pages if p["route"]], ensure_ascii=False, indent=2) + "\n")
print(f"Extracted {len(pages)} pages ({sum(p['kind']=='home' for p in pages)} home, {sum(p['kind']=='page' for p in pages)} content, {sum(p['kind']=='listing' for p in pages)} listings, {sum(p['kind']=='product' for p in pages)} products, {sum(p['kind']=='article' for p in pages)} articles)")

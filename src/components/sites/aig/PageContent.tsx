import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import pages from "@/data/pages.json";

type PageData = (typeof pages)[number];
type Card = PageData["cards"][number];

function Image({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" className={className} />;
}

function PageHero({ page }: { page: PageData }) {
  return <section className="relative isolate overflow-hidden bg-[#0a2360] text-white">
    {page.hero && <Image src={page.hero.src} alt={page.hero.alt || page.title} className="absolute inset-0 -z-10 size-full object-cover opacity-35" />}
    <div className="mx-auto max-w-7xl px-5 py-14 sm:py-20"><p className="mb-3 text-xs font-semibold uppercase tracking-[.18em] text-[#e2b53a]">Asia Ingredients Group</p><h1 className="max-w-4xl text-3xl font-bold leading-tight sm:text-5xl">{page.title}</h1>{page.description && <p className="mt-4 max-w-3xl text-sm leading-7 text-white/85 sm:text-base">{page.description}</p>}</div>
  </section>;
}

function Cards({ items, title }: { items: Card[]; title?: string }) {
  const visible = items.filter((item) => item.href !== "/").slice(0, 12);
  if (!visible.length) return null;
  return <section className="mx-auto max-w-7xl px-5 py-10"><h2 className="mb-6 text-2xl font-bold text-[#0a2360]">{title || "Khám phá thêm"}</h2><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visible.map((card) => {
    const route = card.href.replace(/^\//, "").replace(/\/$/, "").replace(/\.html$/, "");
    const available = pages.some((page) => page.route === route);
    const item = <><Image src={card.image} alt={card.alt || card.title} className="aspect-[16/10] w-full object-cover" /><div className="flex min-h-20 items-center justify-between gap-3 p-4"><h3 className="font-semibold leading-6 text-[#0a2360]">{card.title}</h3>{available && <ArrowRight size={18} className="shrink-0" />}</div></>;
    return available ? <Link key={card.href} href={card.href} className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">{item}</Link> : <article key={card.href} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">{item}</article>;
  })}</div></section>;
}

function Sections({ page }: { page: PageData }) {
  return <div>{page.sections.map((section, i) => {
    const cards = page.cards.slice(i * 3, i * 3 + 3);
    const content: ReactNode = <div className="space-y-5">{section.title && <h2 className="text-2xl font-bold text-[#0a2360] sm:text-3xl">{section.title}</h2>}{section.text && <p className="max-w-4xl text-[15px] leading-8 text-slate-700">{section.text}</p>}{section.items.length > 0 && <ul className="grid gap-3 sm:grid-cols-2">{section.items.map((item) => <li key={item} className="rounded-lg bg-white px-4 py-3 font-medium text-[#0a2360] shadow-sm">{item}</li>)}</ul>}</div>;
    if (!section.title && !section.text && section.images.length === 0) return null;
    return <section key={`${section.title}-${i}`} className={`mx-auto grid max-w-7xl gap-8 px-5 py-10 ${i % 2 ? "lg:grid-cols-[1fr_1.1fr]" : "lg:grid-cols-[1.1fr_1fr]"}`}>
      <div className={i % 2 ? "lg:order-2" : ""}>{content}</div>
      {section.images.length > 0 && <div className={`grid gap-3 ${section.images.length > 1 ? "grid-cols-2" : ""}`}>{section.images.slice(0, 4).map((img) => <Image key={img.src} src={img.src} alt={img.alt || section.title} className="max-h-[380px] w-full rounded-xl object-cover" />)}</div>}
      {cards.length > 0 && <div className="lg:col-span-2"><Cards items={cards} /></div>}
    </section>;
  })}</div>;
}

export default function PageContent({ page }: { page: PageData }) {
  const cards = page.cards.filter((card) => card.href !== "/");
  return <>
    <PageHero page={page} />
    {page.kind === "product" ? <>
      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-10 lg:grid-cols-2">
        <div className="grid grid-cols-2 gap-3">{((page.gallery ?? []).length ? page.gallery ?? [] : [page.hero?.src || ""]).filter(Boolean).slice(0, 8).map((src) => <Image key={src} src={src} alt={page.title} className="aspect-square w-full rounded-xl bg-slate-50 object-contain p-3" />)}</div>
        <div><p className="mb-4 text-sm uppercase tracking-wide text-[#b1861c]">AIG · Nguyên liệu chất lượng</p><h2 className="mb-5 text-2xl font-bold text-[#0a2360]">{page.title}</h2><p className="leading-8 text-slate-700">{page.description}</p><a href="/lien-he/" className="mt-7 inline-flex rounded-full bg-[#0a2360] px-7 py-3 font-semibold text-white">Liên hệ tư vấn</a></div>
      </section>
      {page.body && <section className="mx-auto max-w-5xl px-5 py-8"><h2 className="mb-5 text-2xl font-bold text-[#0a2360]">Thông tin sản phẩm</h2><div className="rich-content" dangerouslySetInnerHTML={{ __html: page.body }} /></section>}
      <Cards items={cards} title="Sản phẩm liên quan" />
    </> : page.kind === "article" ? <>
      <article className="mx-auto max-w-4xl px-5 py-10"><p className="mb-8 text-sm text-slate-500">Tin tức và sự kiện · Asia Ingredients Group</p>{page.body && <div className="rich-content" dangerouslySetInnerHTML={{ __html: page.body }} />}</article><Cards items={cards} title="Tin tức liên quan" />
    </> : page.kind === "listing" ? <>
      <Sections page={page} />
      <Cards items={cards} title={page.title} />
    </> : <>
      <Sections page={page} />
      {page.route === "lien-he" && <section className="mx-auto max-w-4xl px-5 py-10"><h2 className="mb-5 text-2xl font-bold text-[#0a2360]">Gửi yêu cầu tư vấn</h2><form action="mailto:info@aig.com.vn" method="post" encType="text/plain" className="grid gap-4 sm:grid-cols-2"><input required name="name" placeholder="Họ và tên" className="rounded-lg border border-slate-300 px-4 py-3" /><input required type="email" name="email" placeholder="Email" className="rounded-lg border border-slate-300 px-4 py-3" /><textarea required name="message" placeholder="Nội dung liên hệ" rows={5} className="rounded-lg border border-slate-300 px-4 py-3 sm:col-span-2" /><button className="rounded-full bg-[#0a2360] px-7 py-3 font-semibold text-white sm:col-span-2 sm:justify-self-start">Gửi liên hệ</button></form></section>}
      {page.kind === "home" && <Cards items={cards} title="Tin tức và hoạt động" />}
    </>}
  </>;
}

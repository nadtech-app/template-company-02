import Link from "next/link";
import site from "@/data/site.json";

export default function Footer() {
  return <footer className="mt-16 bg-[#0a2360] text-white">
    <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:grid-cols-2 lg:grid-cols-3">
      <div>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={site.logo} alt="AIG" className="mb-4 h-12 w-auto rounded bg-white p-1" /><p className="max-w-sm text-sm leading-7 text-white/80">{site.footerText}</p></div>
      <div><h2 className="mb-4 text-lg font-bold">Liên hệ</h2>{site.contacts.map((item) => <a key={item.href} href={item.href} className="mb-2 block text-sm text-white/85 hover:text-white">{item.label}</a>)}</div>
      <div><h2 className="mb-4 text-lg font-bold">Khám phá</h2>{site.navigation.slice(0, 6).map((item) => <Link key={item.href} href={item.href} className="mb-2 block text-sm text-white/85 hover:text-white">{item.label}</Link>)}</div>
    </div>
    <div className="border-t border-white/20 px-5 py-4 text-center text-xs text-white/70">© Asia Ingredients Group · <a className="underline" href="https://nadtech.app/">Design &amp; development by NAD</a></div>
  </footer>;
}

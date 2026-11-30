import Link from "next/link";
import { Menu } from "lucide-react";
import site from "@/data/site.json";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-3">
        <Link href="/" aria-label="Asia Ingredients Group home" className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}<img src={site.logo} alt="AIG" className="h-12 w-auto object-contain" />
        </Link>
        <nav className="hidden items-center gap-x-6 gap-y-2 lg:flex">
          {site.navigation.slice(0, 8).map((item) => <Link key={item.href} href={item.href} className="text-sm font-medium text-[#333] transition hover:text-[#0a2360]">{item.label}</Link>)}
        </nav>
        <details className="group relative lg:hidden">
          <summary aria-label="Open navigation" className="grid size-11 cursor-pointer list-none place-items-center rounded-full border border-slate-200 text-[#0a2360]"><Menu size={22} /></summary>
          <nav className="absolute right-0 top-14 flex max-h-[75vh] w-[min(90vw,360px)] flex-col overflow-auto rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
            {site.navigation.map((item) => <Link key={item.href} href={item.href} className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-slate-50">{item.label}</Link>)}
          </nav>
        </details>
      </div>
    </header>
  );
}

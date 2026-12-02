import { readFileSync } from "node:fs";
import path from "node:path";
import routes from "@/data/routes.json";

export type Script = { src: string | null; code: string };
export type Page = { route: string; lang: string; bodyClass: string; title: string; description: string; style: string; html: string; scripts: Script[] };
export type Layout = { header: string; footer: string; scripts: Script[] };

const DATA = path.join(process.cwd(), "src/data");
const read = <T,>(f: string): T => JSON.parse(readFileSync(path.join(DATA, f), "utf8"));
const toRoute = (slug?: string[]) => (slug?.length ? `/${slug.map(decodeURIComponent).join("/")}/` : "/");

export const allSlugs = () => routes.map((r) => ({ slug: r.route === "/" ? [] : r.route.split("/").filter(Boolean) }));
export const getPage = (slug?: string[]): Page | null => {
  const r = routes.find((x) => x.route === toRoute(slug));
  return r ? read<Page>(`pages/${r.slug}.json`) : null;
};
export const getLayout = () => read<Layout>("layout-vi.json");

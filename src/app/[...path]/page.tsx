import type { Metadata } from "next";
import { notFound } from "next/navigation";
import pages from "@/data/pages.json";
import PageContent from "@/components/sites/aig/PageContent";

type Props = { params: Promise<{ path: string[] }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return pages.filter((page) => page.route).map((page) => ({ path: page.route.split("/") }));
}

function findPage(route: string) {
  return pages.find((page) => page.route === route);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = findPage((await params).path.join("/"));
  return page ? { title: page.title, description: page.description } : {};
}

export default async function RoutePage({ params }: Props) {
  const page = findPage((await params).path.join("/"));
  if (!page) notFound();
  return <PageContent page={page} />;
}

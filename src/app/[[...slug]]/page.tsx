import type { Metadata } from "next";
import { allSlugs, getPage } from "@/lib/site";

type Props = { params: Promise<{ slug?: string[] }> };
export const generateStaticParams = allSlugs;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = getPage((await params).slug);
  return { title: page?.title, description: page?.description };
}

export default async function Page({ params }: Props) {
  const page = getPage((await params).slug)!;
  return <div style={{ display: "contents" }} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: page.html }} />;
}

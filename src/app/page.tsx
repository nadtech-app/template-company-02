import pages from "@/data/pages.json";
import PageContent from "@/components/sites/aig/PageContent";

const home = pages.find((page) => page.kind === "home")!;

export default function HomePage() {
  return <PageContent page={home} />;
}

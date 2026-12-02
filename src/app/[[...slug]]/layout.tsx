import Script from "next/script";
import { notFound } from "next/navigation";
import { getLayout, getPage } from "@/lib/site";
import ScriptLoader from "@/components/ScriptLoader";
import "../globals.css";

export const dynamicParams = false;

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug?: string[] }> }) {
  const page = getPage((await params).slug);
  if (!page) notFound();
  const layout = getLayout();
  return (
    <html lang={page.lang} className="loading-site js" suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/v5-font-face.min.css" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css" /><link rel="stylesheet" href="/fa-icon-size.css" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swiper@11.1.4/swiper-bundle.min.css" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/lite-youtube-embed@0.3.3/src/lite-yt-embed.css" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&display=swap" />
        <link rel="stylesheet" href="/css/site.css" />
        <style suppressHydrationWarning dangerouslySetInnerHTML={{ __html: page.style }} />
      </head>
      <body className={page.bodyClass} suppressHydrationWarning>
        <div id="wrapper" suppressHydrationWarning>
          <div style={{ display: "contents" }} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: layout.header }} />
          {children}
          <div style={{ display: "contents" }} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: layout.footer }} />
        </div>
        <ScriptLoader scripts={[...layout.scripts, ...page.scripts]} />
        <Script src="/gsap-fx.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}

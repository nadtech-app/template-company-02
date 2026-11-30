import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  async rewrites() {
    return [
      { source: "/:path*/:slug.html", destination: "/:path*/:slug" },
      { source: "/:slug.html", destination: "/:slug" },
    ];
  },
};

export default nextConfig;

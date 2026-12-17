import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  compress: true,
  // The dedicated launch domain opens the ceremony directly, without changing the main site.
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/",
          has: [{ type: "host", value: "tecra-launch\\.vercel\\.app" }],
          destination: "/launch",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  turbopack: {
    root: path.join(__dirname),
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 80],
    remotePatterns: [{ protocol: "https", hostname: "weofqoauh1e2cv4b.public.blob.vercel-storage.com", pathname: "/uploads/**" }],
    localPatterns: [
      {
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;

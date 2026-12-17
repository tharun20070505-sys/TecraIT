import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  compress: true,
  async redirects() {
    // Preserve old links after migrating the existing public images.
    return [
      "/uploads/hero/9a8fbf56-1ac6-44e1-b3ec-0c7f6c7c4202-1600.webp",
      "/uploads/hero/9a8fbf56-1ac6-44e1-b3ec-0c7f6c7c4202-2400.webp",
      "/uploads/hero/9a8fbf56-1ac6-44e1-b3ec-0c7f6c7c4202-960.webp",
      "/uploads/img-20261005-131858-jpg-1791382402037.jpeg",
      "/uploads/img-20261005-131858-jpg-1791382432389.jpeg",
      "/uploads/img-20261005-131858-jpg-1791382525492.jpeg",
      "/uploads/img-20261005-131858-jpg-1791382853632.jpeg",
    ].map(source => ({
      source,
      destination: "https://weofqoauh1e2cv4b.public.blob.vercel-storage.com" + source,
      permanent: false,
    }));
  },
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

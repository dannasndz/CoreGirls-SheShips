import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enlaces compartidos antes de que cada proyecto tuviera su propia página.
  redirects: async () => [
    { source: "/projects", has: [{ type: "query", key: "p", value: "(?<id>[\\w-]+)" }], destination: "/projects/:id", permanent: false },
  ],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.public.blob.vercel-storage.com",
      },
      {
        protocol: "https",
        hostname: "**.blob.vercel-storage.com",
      },
    ],
  },
};

export default nextConfig;

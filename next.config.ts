import type { NextConfig } from "next";

// STATIC_EXPORT=1 builds the storefront as plain files for GitHub Pages (see scripts/build-pages.mjs).
const isStatic = process.env.STATIC_EXPORT === "1";
const basePath = process.env.PAGES_BASE_PATH || "";

const nextConfig: NextConfig = isStatic
  ? {
      output: "export",
      basePath,
      trailingSlash: true,
      images: { unoptimized: true },
      env: { NEXT_PUBLIC_STATIC: "1", NEXT_PUBLIC_BASE_PATH: basePath },
    }
  : {
      serverExternalPackages: ["stripe", "@libsql/client", "libsql"],
    };

export default nextConfig;

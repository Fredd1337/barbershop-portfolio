import type { NextConfig } from "next";
import { privatePaths } from "./src/features/public-site/seo";

const workersPreview = process.env.CABINET_CLOUDFLARE_PREVIEW === "1";

const nextConfig: NextConfig = {
  ...(workersPreview && {
    env: { CABINET_CLOUDFLARE_PREVIEW: "1" },
    outputFileTracingExcludes: {
      "/**": [
        "node_modules/@electric-sql/**",
        "node_modules/@prisma/dev/**",
        "node_modules/@prisma/studio-core/**",
        "node_modules/@prisma/schema-engine-wasm/**",
        "node_modules/@prisma/prisma-schema-wasm/**",
        "node_modules/**/query_compiler_*_bg.{mysql,sqlserver,sqlite,cockroachdb}.wasm",
      ],
    },
  }),
  async headers() {
    return privatePaths.map((path) => ({
      source: `${path.replace(/\/$/, "")}/:path*`,
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    }));
  },
};

export default nextConfig;

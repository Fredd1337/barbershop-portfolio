import type { MetadataRoute } from "next";
import { getPublicIndexingConfig } from "../features/public-site/indexing";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { base, canIndex, indexable } = await getPublicIndexingConfig();
  if (!base || !canIndex) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: { userAgent: "*", allow: "/" },
    ...(indexable && { sitemap: new URL("/sitemap.xml", base).href }),
  };
}

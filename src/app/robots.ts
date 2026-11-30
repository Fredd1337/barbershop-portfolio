import type { MetadataRoute } from "next";
import { privatePaths, publicSiteConfig } from "../features/public-site/seo";

export default function robots(): MetadataRoute.Robots {
  const { base, indexable } = publicSiteConfig();
  if (!base || !indexable) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: { userAgent: "*", allow: "/", disallow: [...privatePaths] },
    sitemap: new URL("/sitemap.xml", base).href,
  };
}

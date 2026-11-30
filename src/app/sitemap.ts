import type { MetadataRoute } from "next";
import {
  publicPaths,
  publicSiteConfig,
  publicUrl,
} from "../features/public-site/seo";

import { hasPublicReviews } from "../features/reviews/public";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { base, indexable } = publicSiteConfig();
  if (!base || !indexable) return [];

  const includeReviews = await hasPublicReviews();
  return publicPaths
    .filter((path) => path !== "/reviews" || includeReviews)
    .map((path) => ({ url: publicUrl(path, base) }));
}

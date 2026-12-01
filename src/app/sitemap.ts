import type { MetadataRoute } from "next";
import { publicPaths, publicUrl } from "../features/public-site/seo";

import {
  getPublicServices,
  serviceDetailsPath,
} from "../features/booking/public-catalog";
import { getPublicIndexingConfig } from "../features/public-site/indexing";
import { hasPublicReviews } from "../features/reviews/public";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { base, indexable } = await getPublicIndexingConfig();
  if (!base || !indexable) return [];

  const [includeReviews, services] = await Promise.all([
    hasPublicReviews(),
    getPublicServices(),
  ]);
  const servicePaths = services.flatMap(
    (service) => serviceDetailsPath(service) ?? [],
  );
  return [
    ...publicPaths.filter((path) => path !== "/reviews" || includeReviews),
    ...servicePaths,
  ].map((path) => ({ url: publicUrl(path, base) }));
}

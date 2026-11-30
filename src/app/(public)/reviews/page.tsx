import { ReviewCards } from "../../../components/layout/review-cards";
import {
  publicMetadata,
  publicSiteConfig,
} from "../../../features/public-site/seo";
import { publicReviews } from "../../../features/reviews/public";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const metadata = publicMetadata("/reviews");
  if (publicSiteConfig().indexable && (await publicReviews()).length === 0) {
    metadata.robots = { index: false, follow: true };
  }
  return metadata;
}

export default async function ReviewsPage() {
  const reviews = await publicReviews();
  return (
    <main className="site-container site-section">
      <h1 className="site-heading">Відгуки клієнтів</h1>
      {reviews.length === 0 ? (
        <p>Опублікованих відгуків поки немає.</p>
      ) : (
        <ReviewCards reviews={reviews} />
      )}
    </main>
  );
}

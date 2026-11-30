import type { publicReviews } from "../../features/reviews/public";

export function ReviewCards({
  reviews,
  rail = false,
}: {
  reviews: Awaited<ReturnType<typeof publicReviews>>;
  rail?: boolean;
}) {
  return (
    <ul
      className={rail ? "review-rail__list" : "site-cards"}
      aria-label="Опубліковані відгуки"
    >
      {reviews.map(({ id, displayName, rating, body, appointment }) => (
        <li key={id} className="site-card review-card">
          <figure className="grid gap-3">
            <figcaption className="site-muted">
              {displayName.replace(/\s+\(тестовий відгук\)$/iu, "")} ·{" "}
              {appointment.service.name}
            </figcaption>
            <p className="site-card__details">
              <span aria-hidden="true" className="review-card__stars">
                {"★".repeat(rating)}
                {"☆".repeat(5 - rating)}
              </span>
              <span className="sr-only">{rating} з 5</span>
            </p>
            <blockquote className="whitespace-pre-wrap">{body}</blockquote>
          </figure>
        </li>
      ))}
    </ul>
  );
}

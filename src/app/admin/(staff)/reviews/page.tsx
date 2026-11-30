import Link from "next/link";
import { requireAdmin } from "../../../../features/admin/access";
import { AdminForm } from "../../../../features/admin/form";
import { bookingDatabase } from "../../../../features/booking/database";
import { moderateReview } from "../../../../features/reviews/moderation";

export const metadata = { title: "Модерація відгуків" };

const statuses = {
  PENDING: "На модерації",
  APPROVED: "Опубліковано",
  REJECTED: "Приховано",
};

export default async function ReviewModeration() {
  await requireAdmin();
  const reviews = await bookingDatabase().review.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }, { id: "desc" }],
    select: {
      id: true,
      displayName: true,
      rating: true,
      body: true,
      status: true,
      appointmentId: true,
      appointment: { select: { service: { select: { name: true } } } },
    },
  });
  return (
    <main className="max-w-3xl space-y-5">
      <h1 className="text-3xl font-bold">Модерація відгуків</h1>
      {reviews.length === 0 ? (
        <p>Відгуків поки немає.</p>
      ) : (
        <ul className="grid min-w-0 gap-3">
          {reviews.map((review) => {
            const action = moderateReview.bind(null, review.id, review.status);
            return (
              <li
                key={review.id}
                className="grid gap-3 admin-panel p-4 wrap-anywhere"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <h2 className="text-xl font-semibold">
                    {review.displayName}
                  </h2>
                  <p className="text-stone-300">{statuses[review.status]}</p>
                </div>
                <p>
                  {review.rating} з 5 · {review.appointment.service.name}
                </p>
                <p className="whitespace-pre-wrap">{review.body}</p>
                <Link
                  className="inline-flex min-h-11 items-center justify-self-start underline"
                  href={`/admin/appointments/${review.appointmentId}`}
                >
                  Запис №{review.appointmentId}
                </Link>
                <div className="flex flex-wrap gap-3">
                  {review.status !== "APPROVED" && (
                    <AdminForm action={action} submit="Схвалити й опублікувати">
                      <input type="hidden" name="status" value="APPROVED" />
                    </AdminForm>
                  )}
                  {review.status !== "REJECTED" && (
                    <AdminForm
                      action={action}
                      submit={
                        review.status === "APPROVED"
                          ? "Приховати із сайту"
                          : "Відхилити"
                      }
                    >
                      <input type="hidden" name="status" value="REJECTED" />
                    </AdminForm>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}

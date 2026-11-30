import { notFound } from "next/navigation";
import { bookingDatabase } from "../../../../features/booking/database";
import { reviewAppointmentId } from "../../../../features/reviews/invitation";
import { ReviewForm } from "./review-form";
import { business } from "../../../../features/public-site/business";

export const dynamic = "force-dynamic";
export const metadata = {
  title: `Залишити відгук | ${business.name}`,
  description: `Поділися враженнями після візиту до ${business.name}.`,
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};

export default async function ReviewInvitation({
  params,
}: PageProps<"/review/[token]">) {
  const { token } = await params;
  const id = reviewAppointmentId(token);
  if (!id || !process.env.DATABASE_URL) notFound();
  const appointment = await bookingDatabase().appointment.findUnique({
    where: { id, status: "COMPLETED" },
    select: {
      service: { select: { name: true } },
      review: { select: { id: true } },
    },
  });
  if (!appointment) notFound();
  return (
    <main className="site-container site-section max-w-2xl">
      <h1 className="site-heading">
        {appointment.review ? "Дякуємо за відгук" : "Залишити відгук"}
      </h1>
      {appointment.review ? (
        <p>Ми отримали твій відгук.</p>
      ) : (
        <>
          <p className="site-muted wrap-anywhere">
            Послуга · {appointment.service.name}
          </p>
          <ReviewForm token={token} />
        </>
      )}
    </main>
  );
}

import { notFound, redirect } from "next/navigation";
import {
  reviewAppointmentId,
  reviewInvitationPath,
} from "../../../../features/reviews/invitation";

export const metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};

export default async function LegacyReviewInvitation({
  params,
}: PageProps<"/review-invite/[token]">) {
  const { token } = await params;
  const id = reviewAppointmentId(token);
  const path = id && reviewInvitationPath(id);
  if (!path) notFound();
  redirect(path);
}

"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { Prisma } from "../../generated/booking/client";
import { bookingDatabase } from "../booking/database";
import { reviewAppointmentId, reviewInvitationPath } from "./invitation";

const reviewInput = z.object({
  displayName: z.string().trim().min(2).max(60),
  rating: z
    .string()
    .regex(/^[1-5]$/)
    .transform(Number),
  body: z.string().trim().min(10).max(1000),
  consent: z.literal("on"),
});

export async function submitReview(
  token: string,
  _: { error?: string },
  form: FormData,
): Promise<{ error?: string }> {
  const appointmentId = reviewAppointmentId(token);
  const invitationPath = appointmentId && reviewInvitationPath(appointmentId);
  if (!appointmentId || !invitationPath)
    return { error: "Посилання для відгуку недійсне." };

  const input = reviewInput.safeParse({
    displayName: form.get("displayName"),
    rating: form.get("rating"),
    body: form.get("body"),
    consent: form.get("consent"),
  });
  if (!input.success)
    return {
      error: "Перевір ім’я, оцінку, текст відгуку та згоду на публікацію.",
    };

  const db = bookingDatabase();
  const appointment = await db.appointment.findUnique({
    where: { id: appointmentId, status: "COMPLETED" },
    select: { review: { select: { id: true } } },
  });
  if (!appointment)
    return { error: "Відгук доступний після завершення послуги." };
  if (!appointment.review) {
    const { displayName, rating, body } = input.data;
    try {
      await db.review.create({
        data: { appointmentId, displayName, rating, body },
      });
    } catch (error) {
      if (!(
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ))
        throw error;
    }
  }

  redirect(invitationPath);
}

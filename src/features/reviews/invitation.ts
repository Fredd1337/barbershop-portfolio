import { createHmac, timingSafeEqual } from "node:crypto";
import { bookingId } from "../booking/availability";
import { publicSiteConfig } from "../public-site/seo";

const idBytes = 4;
const signatureBytes = 12;

function signature(appointmentId: number, secret: string, version: 1 | 2) {
  return createHmac("sha256", secret)
    .update(`barbershop:review-invitation:v${version}:${appointmentId}`)
    .digest();
}

export function reviewInvitationPath(appointmentId: number) {
  const secret = process.env.BOOKING_AUTH_SECRET;
  if (!secret) return null;
  const payload = Buffer.alloc(idBytes + signatureBytes);
  payload.writeUInt32BE(appointmentId);
  signature(appointmentId, secret, 2).copy(payload, idBytes, 0, signatureBytes);
  return `/review/${payload.toString("base64url")}`;
}

export function reviewInvitationUrl(appointmentId: number) {
  const base = publicSiteConfig().base ?? process.env.BOOKING_AUTH_URL;
  const path = reviewInvitationPath(appointmentId);
  return base && path ? new URL(path, base).href : null;
}

export function reviewAppointmentId(token: string) {
  const secret = process.env.BOOKING_AUTH_SECRET;
  if (!secret) return null;

  if (token.length === 22 && /^[A-Za-z\d_-]+$/.test(token)) {
    const payload = Buffer.from(token, "base64url");
    if (payload.toString("base64url") !== token) return null;
    const id = bookingId.safeParse(payload.readUInt32BE());
    if (!id.success) return null;
    const expected = signature(id.data, secret, 2).subarray(0, signatureBytes);
    return timingSafeEqual(payload.subarray(idBytes), expected)
      ? id.data
      : null;
  }

  const parts = /^([1-9]\d{0,9})\.([A-Za-z\d_-]{43})$/.exec(token);
  if (!parts || parts[0] !== token) return null;
  const id = bookingId.safeParse(parts[1]);
  if (!id.success) return null;
  return timingSafeEqual(
    Buffer.from(parts[2]),
    Buffer.from(signature(id.data, secret, 1).toString("base64url")),
  )
    ? id.data
    : null;
}
